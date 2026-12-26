"""Normal pointer/touch path, manual frame clock for software rendering only."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
url,folder,device=sys.argv[1:4]
out=Path(folder);out.mkdir(exist_ok=True,parents=True)
touch=device=='mobile'
probe="""
Object.defineProperty(window,"park",{get:()=>park});Object.defineProperty(window,"net",{get:()=>net});Object.assign(window,{step,profile,ridePhase,load})
window.sample=()=>({park,mode,points:draft?.points,closed:sketch?.closed,issue:invalid(),index:sketch?.index})
window.frameAt=(seconds=0)=>{
 for(let i=0;i<Math.round(seconds*5);i++)step(park,net)
 frame(last);hud()
}
window.projectGround=([x,z])=>{let v=new T.Vector3(x,0,z).project(cam);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]}
window.nodePoint=a=>sketch.screen(a);window.nodeAt=i=>sketch.screen(sketch.nodes[i])
"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844 if touch else 1240,'height':390 if touch else 740},has_touch=touch,is_mobile=touch)
 p.set_default_timeout(60000)
 p.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
 def patch(route):
  r=route.fetch();route.fulfill(response=r,body=r.text()+'\n'+probe)
 p.route('**/main.ts*',patch)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('dialog',lambda d:d.accept("晴灣特快"))
 def play():
  p.goto(url,wait_until="networkidle")
  p.wait_for_function("window.sample && debugPark().stone.lightMap.image?.width===1024")
 def draw(name='',t=0):
  p.evaluate("t=>frameAt(t)",t)
  if name:p.screenshot(path=out/(name+'.jpg'),quality=90)
  assert not errors,errors
 def click(s):
  el=p.locator(s) if s.startswith("#") else p.get_by_text(s,exact=True)
  (el.tap if touch else el.click)()
 def tap(x,y):(p.touchscreen.tap if touch else p.mouse.click)(x,y)
 def land(x,z):tap(*p.evaluate('a=>projectGround(a)',[x,z]))
 def state():return p.evaluate('sample()')
 import subprocess,tempfile
 cases=json.loads(subprocess.check_output(['node','tools/trial-fixtures.mjs'],text=True))
 try:
  play()
  for key in sys.argv[4:]:
   fixture=cases[key.split('-')[0]]
   p.evaluate('s=>load(s)',json.dumps(fixture))
   click('#menu');click('回到全景');draw()
   land(0,38)
   def car():return state()['park']['items'][-1]
   assert car()['points']==fixture['items'][-1]['points']
   cab=key.endswith('-cab')
   click('親乘試車' if cab else '開始試車')
   if not cab:click('觀察列車')
   draw(key+'-start')
   assert car()['test']
   trace=[]
   with tempfile.TemporaryDirectory() as tmp:
    for j in range(160):
     o=car();ev=o.get('incident')
     if not o['test']:break
     interval=.2 if ev or key.startswith('wave') or key.startswith('stall') else .4
     draw('',interval)
     p.screenshot(path=Path(tmp)/('%03d.jpg'%j),quality=87)
     e=car().get('incident')
     if e:
      frames=e.get('frames')
      trace.append([e['elapsed'],e.get('hit'),e.get('rollback'),frames[-1][0] if frames else None])
      if len(trace) in [1,4,10,18,26]:draw(key+'-'+str(len(trace)))
    o=car()
    print(key,o.get('trialReport'),len(trace),errors,flush=True)
    assert not o['test'] and o['tested'] and o['earned']==0 and o['trialReport']
    if not cab:
     click('#menu');click('回到全景');draw();land(0,38)
    draw(key+'-report')
    (out/(key+'.json')).write_text(json.dumps([o['trialReport'],trace],ensure_ascii=False))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','5','-i',tmp+'/%03d.jpg','-c:v','libx264','-pix_fmt','yuv420p','-movflags','faststart',str(out/(key+'.mp4'))],check=True)
    if cab:
     click('重試');draw();assert car()['test']
     click('↩ 返回管理')
 finally:
  print('errors',errors);print(p.locator('aside').inner_text()[:180]);p.screenshot(path=out/'last.jpg');b.close()
