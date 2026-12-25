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
  print(name,p.evaluate('()=>[debugPark().park.land,debugPark().park.items.map(b=>[b.k,b.x,b.z])]'),flush=True)
 def point(x,z,y=0):
  u,v=p.evaluate("""([x,y,z])=>{const {cam}=debugPark(),q=cam.position.clone().set(x,y,z).project(cam)
   return [(q.x+1)*innerWidth/2,(1-q.y)*innerHeight/2]}""",[x,y,z])
  print('tap',round(u),round(v),flush=True)
  p.touchscreen.tap(u,v)
 def road(x,z):
  tap('步道');point(x,z);tap('確認');tap('取消')
  assert p.evaluate('([x,z])=>{let b=debugPark().park.items.at(-1);return b.k===0&&b.x===x&&b.z===z}',[x,z])
 p.locator('#menu').tap();tap('經營新局');tap('建立')
 p.wait_for_function('debugPark().park.items.length===1&&debugPark().cam.position.y<40')
 land="debugPark().park.land['-3,7']"
 tap('地形');point(-12,28);assert p.evaluate(land)==1
 point(-12,28,1);tap('完成');snap('raised');assert p.evaluate(land)==2
 road(0,44)
 p.locator('#menu').tap();tap('存檔');tap('關閉')
 assert p.evaluate("JSON.parse(localStorage['dreamscape.v1']).land['-3,7']") == 2
 tap('地形');tap('整平');point(-12,28,2);tap('完成');assert p.evaluate(land)==0
 road(-12,28);snap('paved');tap('↶ 復原')
 assert p.evaluate('debugPark().park.items.length===2')
 p.reload(wait_until='networkidle');p.locator('#menu').tap();tap('讀檔');snap('loaded')
 assert p.evaluate(land)==2 and p.evaluate('debugPark().park.items.length===2&&debugPark().park.items[1].z===44')
 assert not errors,errors
 b.close()
 print("pass")
