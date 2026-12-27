"""Record the simulation clock, not the speed of the software renderer."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, subprocess, tempfile, json
src,out=map(Path,sys.argv[1:3])
out.mkdir(exist_ok=True,parents=True)
probe="""
window.setup=(raw)=>{
 mode="管理";park=validate(JSON.parse(raw));speed=1;acc=0;focus.set(0,4,0);pitch=.53;yaw=-.44;dist=35;
 update();hud();
 const b=park.items.at(-1);
 const base=park.people[0];
 for(let j=1;j<types[b.k][4];j++)park.people.push({...structuredClone(base),uid:park.nextGuest++,outfit:j%5,wait:base.wait-j*.08});
 Math.random=()=>.99;
 spacing.remember(park);step(park,net,.2);
 if(b.batch!==types[b.k][4])throw Error("batch "+b.batch)
 return [b.clock,b.cycle,b.batch]
}
window.sample=(ticks,part,fp,draw)=>{
 const b=park.items.at(-1)
 for(let i=0;i<ticks;i++){spacing.remember(park);step(park,net,.2)}
 acc=part
 if(fp&&mode!=="乘坐")enter(b.id)
 if(draw){hud();frame(last);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}
 if(!cam.position.toArray().every(Number.isFinite)||gl.getError())throw Error("draw")
 return [b.k,b.clock,b.batch,b.earned,mode,park.people.filter(p=>p.state==="ride").length]
}
"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
 def patch(route):
  r=route.fetch();route.fulfill(response=r,body=r.text()+'\n'+probe)
 p.route('**/main.ts*',patch)
 p.goto("http://127.0.0.1:5160",wait_until='networkidle')
 p.wait_for_function('window.setup&&debugPark().stone.lightMap.image?.width===1024')
 for k in map(int,sys.argv[3:]):
  total,cycle,n=p.evaluate('setup',(src/f'queue{k}.json').read_text())
  dwell=(total-cycle)/2
  print(k,total,cycle,n,flush=True)
  with tempfile.TemporaryDirectory() as temp:
   last=0
   # Record arrival, then the complete powered cycle and unload, at 2 Hz.
   for i in range(2*total+1):
    t=i/2; tick=int(t*5)
    fp=dwell+cycle*.36<=t<total-dwell
    if t>=total-dwell:p.evaluate('if(debugPark().mode==="乘坐")document.querySelector("footer button").click()')
    state=p.evaluate('x=>sample(...x)',[tick-last,t-tick*.2,fp,True])
    last=tick
    if i%12==0:print(i,state,flush=True)
    p.screenshot(path=Path(temp)/f'{i:04}.jpg',quality=92)
   state=p.evaluate('sample(1,0,false,false)')
   print(state,errors,flush=True)
   assert not errors and state[5]==0
   subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','2','-i',temp+'/%04d.jpg','-vf','scale=out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-movflags','faststart',str(out/f'Dreamscape-0.6.0-{k}.mp4')],check=True)
 b.close()
