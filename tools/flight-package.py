"""Unmodified production ZIP, game UI only, ephemeral localhost subpath."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import tempfile,sys,zipfile
with tempfile.TemporaryDirectory() as root,sync_playwright() as pw:
 out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
 zipfile.ZipFile(sys.argv[1]).extractall(Path(root)/"Dollar-coaster")
 srv=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=root))
 Thread(target=srv.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
 p=b.new_page(viewport=dict(width=844,height=390),is_mobile=True,has_touch=True)
 p.set_default_timeout(120000)
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.on("response",lambda r:errors.append(r.status) if r.status>=400 else None)
 def hit(text):p.get_by_text(text,exact=True).tap()
 try:
  assert p.goto(f"http://127.0.0.1:{srv.server_port}/Dollar-coaster/",wait_until="networkidle").status==200
  p.locator("#menu").tap();print(p.locator('h2').inner_text(),b.version)
  assert "0.6.15" in p.locator('h2').inner_text()
  hit("沙盒新局");hit("建立");p.wait_for_timeout(3500)
  hit("＋ 建造");hit("星環飛車 $5200");p.touchscreen.tap(400,158)
  hit("自由軌道工坊");hit("雙灣交錯")
  assert "$0" in p.locator('h2').inner_text()
  assert "可試車" in p.locator("aside p").inner_text()
  hit('專業編輯');hit('從月台開始');hit('放置這段');hit('彎道')
  assert '可放置' in p.locator('#buildState').inner_text()
  p.screenshot(path=out/'building.jpg')
  hit('雙灣交錯');hit('逐段建造')
  p.screenshot(path=out/'crossing.jpg')
  hit('確認');hit('親乘試車')
  for i in range(3):
   p.wait_for_timeout(2300);p.screenshot(path=out/f'ride{i}.jpg')
   print(p.locator('#hint').inner_text())
  assert 'km/h' in p.locator('#hint').inner_text()
  hit('↩ 返回管理');p.locator('#menu').tap();hit('存檔')
  p.reload(wait_until='networkidle');p.locator('#menu').tap();hit('讀檔')
  p.screenshot(path=out/'reloaded.jpg')
  assert '∞' in p.locator('#stats').inner_text()
  assert not errors,errors
  print('sandbox, crossing, telemetry, persistence passed')
 finally:
  print('errors',errors);b.close();srv.shutdown()
