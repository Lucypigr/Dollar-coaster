"""Run the standalone HTML via an isolated loopback server. Verify the exported frame data."""
import json, math, subprocess, sys
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright

html=Path(sys.argv[1]).resolve()
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(html.parent)))
Thread(target=server.serve_forever,daemon=True).start()
sample=subprocess.check_output(["node","tools/fixture.mjs"])
prefix=Path(sys.argv[2]) if len(sys.argv)>2 else Path("/tmp/metrics04")
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
    page.set_default_timeout(180000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:%d/%s'%(server.server_port,html.name))
    def tap(label):page.get_by_text(label,exact=True).first.tap()
    def menu():page.locator('#menu').tap()
    menu()
    page.locator('#file').set_input_files({'name':'crowd.json','mimeType':'application/json','buffer':sample})
    page.wait_for_function('document.querySelector("aside").hidden')
    if "--night" in sys.argv:
        for _ in range(2):page.locator("#sun").tap()
    menu();tap('本機效能');tap('開始量測')
    page.wait_for_function('document.querySelector("#hint").innerText.includes("量測完成")')
    menu();tap('本機效能')
    page.screenshot(path=prefix.with_suffix('.jpg'),quality=92)
    with page.expect_download() as dl:tap('下載數據 JSON')
    dl.value.save_as(prefix.with_suffix('.json'))
    report=json.loads(Path(prefix.with_suffix('.json')).read_text())
    frames=report.pop('intervalsMs')
    print(report,flush=True)
    assert report["phase"]==(2 if "--night" in sys.argv else 0)
    assert report['minGuests']>=100 and report['durationMs']>=15000
    assert report['frames']==len(frames)
    assert abs(1000*len(frames)/sum(frames)-report['fps'])<.02
    assert sorted(frames)[math.ceil(.95*len(frames))-1]==report['p95Ms']
    tap('關閉')
    assert not errors,errors
    browser.close()
server.shutdown()
