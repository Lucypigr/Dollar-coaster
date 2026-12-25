"""Move, remove and restore a ride with the simulation paused for visual comparison."""
from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path('/tmp/sunline')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda e:print(e.text[:600],flush=True) if e.type=='error' else None)
 p.set_default_timeout(180000)
 p.goto('http://127.0.0.1:5173',wait_until='networkidle')
 def tap(t):p.get_by_text(t,exact=True).first.tap()
 def point(x,z):
  xy=p.evaluate('''([x,z])=>{let {cam}=debugPark(),pt=cam.position.clone().set(x,0,z).project(cam);return [(pt.x+1)*innerWidth/2,(1-pt.y)*innerHeight/2]}''',[x,z])
  p.touchscreen.tap(*xy)
 def shot(n):
  p.wait_for_function('document.querySelector("aside").hidden')
  p.screenshot(path=out/(n+'.jpg'),quality=95)
  print(n,flush=True)
 for _ in range(3):p.locator('#speed').tap()
 p.wait_for_function("document.querySelector('#speed').textContent==='Ⅱ'")
 shot('placed')
 point(-12,4);tap('移動');point(-28,28)
 assert '位置重疊' in p.locator('aside').inner_text()
 tap('確認')
 assert p.evaluate("debugPark().park.items.some(b=>b.k===3&&b.x===-12&&b.z===4)")
 point(-28,24);tap('確認');tap('關閉')
 assert p.evaluate("debugPark().park.items.some(b=>b.k===3&&b.x===-28&&b.z===24)")
 shot('moved')
 point(-28,24);tap('拆除')
 assert p.evaluate("!debugPark().park.items.some(b=>b.k===3)")
 shot('removed')
 tap('↶ 復原');tap('↶ 復原')
 assert p.evaluate("debugPark().park.items.some(b=>b.k===3&&b.x===-12&&b.z===4)")
 shot('restored')
 assert not errors,errors
 b.close()
