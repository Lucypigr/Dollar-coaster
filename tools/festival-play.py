"""Vite only. Prepare road fixtures and drive the normal controls with frozen RAF."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,os
src,out=map(Path,sys.argv[1:3])
out.mkdir(exist_ok=True,parents=True)
probe="""
window.fixture=(raw,k)=>{
 mode="管理";phase=0;light();speed=0;acc=0;focus.set(0,k>=31?2:3,0);pitch=.49;yaw=-.45
 dist=k===0?115:types[k][1]*(k>=31?5.6:4.52)+(k>=31?6:9)
 if(k>=31){focus.y=k===35?4:k===37?4:2.7;dist=k>=35&&k!==36?26:10.8}
 if(k===22){focus.y=6.8;dist=30}
 park=validate(JSON.parse(raw));update();hud();
 if(!k)return park.people.length;
 return [festivalInfo[k].zone,types[k][0]+" $"+types[k][2]+" · "+types[k][1]+"×"+types[k][1]]
}
window.checkBuild=k=>{
 const b=park.items.at(-1);
 if(b.k!==k||b.livery!==(k+1)%5||!net.linked(b))throw Error("build "+k);
 let save=JSON.stringify(park);load(save);if(park.items.at(-1)===b||park.items.at(-1).livery!==b.livery)throw Error("reload "+k);
 inspect(park.items.at(-1));hud();
}
window.drawTest=(f,lightMode=0)=>{
 const b=park.items.at(-1);
 if(f>=0){b.clock=b.cycle*(1-f);if(mode==="管理")reset()}
 speed=0;phase=lightMode;light();hud();frame(last);
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 if(gl.getError()||!cam.position.toArray().every(Number.isFinite))throw Error("frame")
 return [mode,...cam.position.toArray().map(n=>n.toFixed(2))]
}
window.rideLoop=()=>{
 const b=park.items.at(-1),v=views.get(b.id)
 let min=Infinity,max=-Infinity
 for(let i=0;i<=100;i++){
   b.clock=b.cycle*(1-i/100);if(i===100)b.clock=1e-7
   v.tick(ridePhase(b));camera(0)
   if(cam.position.distanceTo(v.seats[0].getWorldPosition(new T.Vector3()))>.001||!cam.quaternion.toArray().every(Number.isFinite))throw Error("seat")
   min=Math.min(min,cam.position.y);max=Math.max(max,cam.position.y)
 }
 return [min,max]
}
window.removeTest=()=>{mode="管理";let b=park.items.at(-1);b.clock=0;inspect(b);hud()}
"""
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 page=browser.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
 page.set_default_timeout(45000)
 errors=[]
 page.on("pageerror",lambda e:(print(e),errors.append(str(e))))
 page.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
 def patch(route):
  r=route.fetch();route.fulfill(response=r,body=r.text()+'\n'+probe)
 page.route('**/main.ts*',patch)
 page.goto(os.getenv("PARK_URL","http://127.0.0.1:5163"),wait_until='networkidle')
 page.wait_for_function('window.fixture && debugPark().stone.lightMap.image?.width===1024')
 def hit(t):
  a=page.get_by_text(t,exact=True)
  if not a.count():raise ValueError(t,page.locator('body').inner_text())
  a.tap()
 def shot(name):page.screenshot(path=out/(name+'.jpg'),quality=91)
 def draw(f,h=0):return page.evaluate('([f,h])=>drawTest(f,h)',[f,h])
 try:
  for k in map(int,sys.argv[3:] or range(14,38)):
   zone,title=page.evaluate('([s,k])=>fixture(s,k)',[(src/f'{k}.json').read_text(),k])
   hit('＋ 建造');hit(zone);hit(title);page.get_by_text('配色 · ',exact=False).tap();hit('確認')
   page.evaluate('checkBuild',k)
   if k<31:
    hit('搭乘')
    limits=page.evaluate('rideLoop()')
    pose=draw(.5 if k in (27,29) else .43)
    assert pose[0]=='乘坐'
    shot(f'fp{k}');pose.append(limits)
    page.evaluate('removeTest()')
   else:pose=None
   draw(.37);shot(f'park{k}')
   if k in (14,22,23,26,29,31,32,33,34,35,36,37):draw(.54,2);shot(f'night{k}')
   page.evaluate('removeTest()');hit('拆除')
   assert page.evaluate('debugPark().park.items.at(-1).k===0')
   assert not errors,errors
   print(k,title,pose,"built linked reloaded removed")
  print("mixed",page.evaluate('s=>fixture(s,0)',(src/'mixed.json').read_text()))
  draw(-1);shot('mixed')
 finally:
  shot('last')
  browser.close()
