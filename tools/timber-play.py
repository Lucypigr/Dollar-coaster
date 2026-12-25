"""Turn to the outer grove, approach it on the touch pad and return to management."""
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
 point('touchStart',[{'x':102,'y':183}])
 for offset in (150,320,470,628):
  point('touchMove',[{'x':102+offset,'y':183}])
 point('touchEnd',[])
 p.wait_for_function("debugPark().cam.matrixWorld.elements[10]<-.95")
 snap('turn')
 point('touchStart',[{'x':x,'y':y}])
 point('touchMove',[{'x':x,'y':y-46}])
 p.wait_for_function('debugPark().cam.position.z>60')
 point('touchEnd',[])
 p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
 stop=p.evaluate('debugPark().cam.position.toArray()')
 snap('near')
 assert 60<stop[2]<61 and stop==p.evaluate('debugPark().cam.position.toArray()')
 tap('↩ 返回管理')
 p.wait_for_function('debugPark().mode==="管理"&&debugPark().cam.position.y>20')
 snap('return')
 assert not errors,errors
 print('pass')
 b.close()
