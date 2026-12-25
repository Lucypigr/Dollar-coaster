"""Match camera, viewport and sun between locally served release builds."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
base,label=sys.argv[1:3]
out=Path('/tmp')/label
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1120,'height':700})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda e:print(e.text[:600],flush=True) if e.type=='error' else None)
 p.goto(base,wait_until='networkidle')
 p.set_default_timeout(90000)
 def shot(name):
  p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))')
  p.screenshot(path=out/(name+'.jpg'),quality=95,timeout=90000)
  print(name,flush=True)
 for i in range(3):p.locator('#speed').click()
 shot('day')
 for t in ['dusk','night']:
  p.locator('#sun').click()
  shot(t)
 p.locator('#sun').click()
 p.get_by_text('漫遊',exact=True).click()
 shot('walk')
 print(errors)
 assert not errors
 b.close()
