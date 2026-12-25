"""In-engine capture of identical paused gate lighting and service buildings."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':960,'height':540},has_touch=True)
 p.set_default_timeout(90000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda e:print(e.text[:350],flush=True) if e.type=='error' else None)
 p.goto('http://127.0.0.1:5173',wait_until="networkidle")
 def shot(name):
  p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))')
  p.screenshot(path='/tmp/'+name+'.jpg',quality=95)
  print(name,flush=True)
 p.locator('#open').tap()
 p.get_by_text('漫遊',exact=True).tap()
 p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
 p.evaluate('debugPark().stone.lightMapIntensity=0')
 shot('gate-off04')
 p.evaluate('debugPark().stone.lightMapIntensity=2')
 shot('gate-on04')
 p.keyboard.down('w')
 p.wait_for_function('debugPark().cam.position.z<45')
 p.keyboard.up('w')
 shot('plaza04')
 p.mouse.move(480,260);p.mouse.down();p.mouse.move(725,270,steps=2);p.mouse.up()
 shot('kiosk04')
 print(errors)
 assert not errors
 b.close()
