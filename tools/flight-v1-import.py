"""Read-only input produced by node <0.4.58>/tools/fixture.mjs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
import sys,json,tempfile,shutil,hashlib
html,fixture=map(Path,sys.argv[1:3])
original=json.loads(fixture.read_text())
def rides(s):
    return [o for o in s["items"] if 1<=o['k']<=6]
def audit(s):
    assert len(s['people'])==120
    for key in ['version','time','cash','cost','income','next','people','land']:
        assert s[key]==original[key],key
    assert len(s['items'])==len(original['items'])
    for a,b in zip(s['items'],original['items']):
        for k in b:
            if k in ['clock','cycle','test']:
                assert abs(a[k]-b[k])<1e-8,(k,a[k],b[k])
            else:assert a[k]==b[k],k
    assert len(rides(s))==6 and rides(s)[0]['batch']==2
    print("preserved",len(s['items']),len(s['people']),s['cash'],[(o['k'],o['batch'],round(o['clock'],3)) for o in rides(s)])
with tempfile.TemporaryDirectory() as root,sync_playwright() as pw:
    shutil.copy(html,Path(root)/'index.html')
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
    Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
    p.set_default_timeout(120000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto('http://127.0.0.1:%d/'%server.server_port)
    print(b.version,hashlib.sha256(html.read_bytes()).hexdigest(),hashlib.sha256(fixture.read_bytes()).hexdigest())
    for _ in range(3):p.locator('#speed').tap()
    p.wait_for_function('document.querySelector("#speed").textContent==="Ⅱ"')
    def click(label):p.get_by_text(label,exact=True).tap()
    def read():return p.evaluate('localStorage.getItem("dreamscape.v1")')
    p.locator('#menu').tap()
    with p.expect_file_chooser() as fc:click("匯入")
    fc.value.set_files(fixture)
    p.locator('aside').wait_for(state="hidden")
    p.locator('#menu').tap()
    click("存檔");audit(json.loads(read()))
    click("讀檔");p.locator('aside').wait_for(state="hidden")
    p.screenshot(path="park.jpg")
    p.locator('#menu').tap();click("存檔");audit(json.loads(read()))
    data=read()
    corrupt=json.loads(data);rides(corrupt)[0]['points'][0][0]=77
    with p.expect_file_chooser() as fc:click("匯入")
    fc.value.set_files({'name':'invalid.json','mimeType':'application/json','buffer':json.dumps(corrupt).encode()})
    p.wait_for_function('document.querySelector("#hint").textContent.includes("無法載入")')
    assert read()==data
    click('存檔');audit(json.loads(read()))
    print("rejected invalid platform, preserved active and saved park",errors)
    assert not errors
    b.close();server.shutdown()
