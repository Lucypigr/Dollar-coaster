"""Walk through the arch and take the wheel from the normal management view."""
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
 p.set_default_timeout(180000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda e:errors.append(e.text[:500]) if e.type=='error' and 'THREE' in e.text else None)
 p.goto(sys.argv[2],wait_until='networkidle')
 p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
 def tap(t):p.get_by_text(t,exact=True).first.tap()
 def snap(name):
  p.screenshot(path=out/(name+'.jpg'),quality=94)
  print(name,p.evaluate('()=>[debugPark().mode,...debugPark().cam.position.toArray()]'),flush=True)
 p.locator('#open').tap()
 snap('manage')
 tap('漫遊')
 p.wait_for_function('debugPark().cam.position.z===59')
 pad=p.locator('#pad').bounding_box()
 x,y=pad['x']+47,pad['y']+47
 touch=p.context.new_cdp_session(p)
 def point(kind,coords):
  touch.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':coords})
 point('touchStart',[{'x':x,'y':y}])
 point('touchMove',[{'x':x,'y':y-46}])
 p.wait_for_function('debugPark().cam.position.z<44')
 point('touchEnd',[])
 p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
 stop=p.evaluate('debugPark().cam.position.z')
 snap('avenue')
 assert p.evaluate('debugPark().cam.position.z')==stop
 tap('↩ 返回管理')
 p.wait_for_function('debugPark().mode==="管理"&&debugPark().cam.position.y>20')
 x,y=p.evaluate('''()=>{const {park,cam}=debugPark(),b=park.items.find(o=>o.k===2),pt=cam.position.clone().set(b.x,0,b.z).project(cam)
 return [(1+pt.x)*innerWidth/2,(1-pt.y)*innerHeight/2]}''')
 p.touchscreen.tap(x,y)
 assert p.locator('aside h2').text_content()=='晨曦之輪'
 tap('搭乘')
 p.wait_for_function('debugPark().mode==="乘坐"')
 snap('dock')
 p.locator('#speed').tap()
 p.locator('#speed').tap()
 p.wait_for_function('debugPark().cam.position.y>20')
 snap('summit')
 tap('↩ 返回管理')
 p.wait_for_function('debugPark().mode==="管理"')
 assert not errors,errors
 print('pass',flush=True)
 b.close()
