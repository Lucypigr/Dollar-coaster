"""Normal open park, repeatable clock and camera only. Arguments: dev URL, output dir, save, stem, fps."""
import sys,json,subprocess,tempfile
from playwright.sync_api import sync_playwright
from pathlib import Path
url,folder,save,name,fps=sys.argv[1:]
fps=int(fps)
out=Path(folder);out.mkdir(exist_ok=True,parents=True)
probe="""
window.beginFlow=(s)=>{
 load(s);speed=1;acc=0
 if(park.people.length!==JSON.parse(s).people.length)throw Error("rejected")
 let seed=71; Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32
}
window.flow=([tick,street,remainder,t])=>{
 const start=performance.now()
 for(let i=0;i<tick;i++){spacing.remember(park);step(park,net,.2,mode==="漫遊"?pos:undefined)}
 acc=remainder
 if(street){
   if(mode!=="漫遊")throw Error("mode");tilt=-.16;look=0;if(t>0){for(let j=0;j<4;j++)camera(1/(4*FPS))}
 }else{
   pitch=1.14;focus.set(0,0,34);dist=23;yaw=0
 }
 frame(last);hud()
 const submit=performance.now()-start
 const gl=renderer.getContext()
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 const people=park.people
 return [park.time,people.length,people.filter(p=>p.state==="queue").length,submit,performance.now()-start,gl.getError(),mode,pos.x,pos.z,street?Math.min(...park.people.filter(p=>p.state!=="ride").map(p=>{const q=p.flow&&(p.state==="walk"||p.state==="queue")?spacing.sample(p,acc,park.time):p;return Math.hypot(q.x-pos.x,q.z-pos.z)})):null]
}
"""
with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
 b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
 def patch(route):
  r=route.fetch();route.fulfill(response=r,body=r.text()+'\n'+probe.replace('4*FPS','4*'+str(fps)))
 p.route('**/main.ts*',patch)
 p.goto(url,wait_until='networkidle')
 p.wait_for_function('window.flow && debugPark().stone.lightMap.image?.width===1024',timeout=90000)
 p.evaluate('s=>beginFlow(s)',Path(save).read_text())
 trace=[];last=0
 for i in range(65*fps):
  target=i*5//fps
  if i==44*fps:
   p.get_by_text('漫遊',exact=True).tap(timeout=15000)
   p.keyboard.down("w")
  if i==49*fps:p.keyboard.up("w")

  row=p.evaluate('x=>flow(x)',[target-last,i>=44*fps,i/fps-target/5,i/fps-44])
  last=target
  assert not errors and not row[5],(errors,row)
  trace.append(row)
  p.screenshot(path=Path(tmp)/('%04d.jpg'%i),quality=90)
  if i%(5*fps)==0:print(i,row,flush=True)
 b.close()
 (out/(name+'.json')).write_text(json.dumps(trace,indent=1)+'\n')
 subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(fps),'-i',tmp+'/%04d.jpg','-vf','scale=out_range=tv,format=yuv420p','-color_range','tv','-c:v','libx264','-crf','18','-movflags','faststart',str(out/(name+'.mp4'))],check=True)
