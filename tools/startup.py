"""Profile a temporary production build. Does not modify the game tree."""
from pathlib import Path
from tempfile import TemporaryDirectory
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import json, shutil, subprocess, sys
src=Path(sys.argv[1]).resolve()
with TemporaryDirectory() as folder:
    root=Path(folder)
    for pattern in ['*.ts','*.css','*.json','index.html']:
        for p in src.glob(pattern):shutil.copy(p,root)
    shutil.copytree(src/'public',root/'public')
    (root/'node_modules').symlink_to(src/'node_modules',target_is_directory=True)
    p=root/'main.ts'
    s=p.read_text()
    marks=[('entry','const $ = (id)'),('webgl','renderer.shadowMap.type = T.PCFShadowMap;'),
           ('terrain','coast(scene);'),('ridge','understory(scene);'),
           ('lowPlants','understory(scene);\n'),('setup','rebuild();\nreset();\nhud();'),
           ('park','hud();\nrequestAnimationFrame(frame);'),('draw','renderer.render(scene, cam);')]
    for label,needle in marks:
        assert s.count(needle)==1,needle
        at=s.index(needle)
        if label in ('lowPlants','draw'):at+=len(needle)
        s=s[:at]+f'\nperformance.mark("{label}");\n'+s[at:]
    p.write_text(s)
    subprocess.run(['node_modules/.bin/vite','build','--base=./'],cwd=root,check=True,capture_output=True)
    subprocess.run(['python',str(src/'tools/offline.py'),'play.html'],cwd=root,check=True)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=folder))
    Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        page=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(e.stack))
        page.goto('http://127.0.0.1:%d/play.html'%server.server_port,timeout=120000)
        page.wait_for_function("performance.getEntriesByName('draw').length>0",timeout=90000)
        t=page.evaluate("names=>names.map(name=>performance.getEntriesByName(name)[0].startTime)",[n for n,_ in marks])
        assert not errors and t==sorted(t),errors
        print(json.dumps({n:round(t[i]-(t[i-1] if i else 0),1) for i,(n,_) in enumerate(marks)}))
        b.close()
    server.shutdown()
