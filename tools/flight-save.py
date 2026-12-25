"""Import a previous build's synthetic ride, save locally and read back via touch."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
import sys,json,tempfile,shutil
html,fixture=map(Path,sys.argv[1:3])
original=json.loads(fixture.read_text())
def state(park):
    b=next(b for b in park['items'] if b['k']==5)
    return [park['cash'],b['batch'],b['earned'],sorted((p['seat'],p['money']) for p in park['people'] if p['target']==b['id'] and p['state']=='ride')]
with tempfile.TemporaryDirectory() as root,sync_playwright() as pw:
    shutil.copy(html,Path(root)/'index.html')
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
    Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(viewport={'width':844,'height':390},has_touch=True)
    p.set_default_timeout(120000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto('http://127.0.0.1:%d/'%server.server_port)
    for _ in range(3):p.locator('#speed').tap()
    p.locator('#menu').tap()
    p.locator('#file').set_input_files(fixture)
    p.wait_for_function('document.querySelector("aside").hidden')
    p.locator('#menu').tap()
    for label in ['存檔','讀檔','存檔']:
        if not p.locator('aside').is_visible():p.locator('#menu').tap()
        p.get_by_text(label,exact=True).tap()
        saved=json.loads(p.evaluate('localStorage.getItem("dreamscape.v1")'))
        assert state(saved)==state(original)
        ride=next(v for v in saved['items'] if v['k']==5)
        assert ride['paired'] is False and ride['clock']>6
        print(label,ride['clock'],state(saved))
    assert not errors,errors
    b.close()
    server.shutdown()
