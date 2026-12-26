"""Touch replay with reproducible needs and an observation camera. No animation injection."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,tempfile,subprocess
url,folder=sys.argv[1:3]
out=Path(folder);out.mkdir(exist_ok=True,parents=True)
probe="""
window.prepare=(source)=>{
 load(source);speed=0;acc=0
 if(park.people.length!==JSON.parse(source).people.length)throw Error('fixture rejected')
}
window.capture=([name,steps])=>{
 const random=Math.random
 // Isolate guests from new admissions. No forced goals or body positions.
 Math.random=()=>.99
 for(let i=0;i<steps;i++)step(park,net)
 Math.random=random
 const p=park.people[0],t=park.time
 if(!p)throw Error("actor left at "+t)
 const b=park.items.find(o=>o.id===p.target)
 const seat=views.get(p.target)?.seats[p.seat*2]
 const train=p.state==="ride"&&b.k===1&&passenger(b,p.seat).phase==="seated"
 focus.set(p.x,1,p.z);dist=5;pitch=.23;yaw=.5
 if(name==="chat"){focus.x+=.55;focus.y=1.4;dist=4.8;yaw=.18}
 if(name==="walk"){yaw=-2.3;dist=6}
 if(name==="cross"){dist=14;pitch=.75;focus.set(t<10?0:10,0,36);yaw=0}
 if(["wc","bench","food","photo","toss"].includes(name)){
  focus.set(3.6,1.31,34.8);dist=4.9;yaw=["photo","toss"].includes(name)?1.62:name==="food"?.32:.52
 }
 if(name==="sick"||name==="ride"){
  if(train){views.get(b.id).tick(ridePhase(b),0);seat.getWorldPosition(focus);dist=5;pitch=.21;yaw=.74}
  else if(p.state==="ride"&&b.k===9){focus.set(12,1,33);dist=5}
  else if(p.state==="ride"){focus.set(0,2,31);dist=9}
  else if(p.action==="retch"){yaw=.6;dist=4}
 }
 frame(last);hud()
 const a=new T.Vector3(p.x,1.23,p.z).project(cam)
 return {time:+t.toFixed(1),action:p.action,intent:p.intent,state:p.state,health:+p.sick.toFixed(1),money:p.money,thought:p.thought,people:park.people.length,xy:[(1+a.x)*innerWidth/2,(1-a.y)*innerHeight/2],draws:renderer.info.render.calls,gl:gl.getError()}
}
"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
 p.set_default_timeout(65000)
 p.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
 def patch(route):
  r=route.fetch();route.fulfill(response=r,body=r.text()+'\n'+probe)
 p.route('**/main.ts*',patch)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 try:
  p.goto(url,wait_until="networkidle")
  p.wait_for_function("window.capture && debugPark().stone.lightMap.image?.width===1024")
  print(b.version)
  for name in sys.argv[3:]:
   print(name,flush=True)
   source=subprocess.check_output(['node','tools/day-fixture.mjs',name]).decode()
   p.evaluate("s=>prepare(s)",source)
   trace=[]
   with tempfile.TemporaryDirectory() as tmp:
    for i in range(130):
     t=trace[-1]['time'] if trace else 0
     steps=1 if name in ("photo","toss") else 2
     if name=='cross':steps=3
     if name in ('ride','sick'):
      steps=5 if t<12 or 17<t< (41 if name=='sick' else 33) or t>=50 else 2
     v=p.evaluate('x=>capture(x)',[name,steps]);trace.append(v)
     assert not v['gl'] and not errors,errors
     p.screenshot(path=Path(tmp)/('%03d.jpg'%i),quality=90)
     if i==3 and name=="chat":
      p.touchscreen.tap(*v['xy'])
      p.locator('#guestInfo').wait_for()
      p.screenshot(path=out/'inspector.jpg')
      print(p.locator('#guestInfo').inner_text())
      p.get_by_text('關閉',exact=True).tap()
     if i==4 and name=='food':
      p.locator('#menu').tap();p.get_by_text('存檔',exact=True).tap()
      saved=p.evaluate('localStorage.getItem("dreamscape.v1")')
      p.get_by_text('讀檔',exact=True).tap()
      assert p.evaluate('JSON.stringify(debugPark().park.people)')==json.dumps(json.loads(saved)['people'],ensure_ascii=False,separators=(',',':'))
     if v['time']>={'photo':6,'toss':5,'food':11,'chat':6,'walk':9,'wc':12,'bench':14,'ride':40,'sick':72,'cross':20}[name]:break
    print(len(trace),trace[-1])
    (out/(name+'.json')).write_text(json.dumps(trace,ensure_ascii=False,indent=1)+'\n')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','5','-i',tmp+'/%03d.jpg','-vf','scale=out_range=tv,format=yuv420p','-color_range','tv','-c:v','libx264','-pix_fmt','yuv420p','-movflags','faststart',str(out/(name+'.mp4'))],check=True)
 finally:
  print('errors',errors);p.screenshot(path=out/('last-'+sys.argv[3]+'.jpg'));b.close()
