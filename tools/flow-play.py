"""Normal open park, repeatable clock and camera only. Arguments: dev URL, output dir, save, stem, fps."""
import sys,json,subprocess,tempfile
from playwright.sync_api import sync_playwright
from pathlib import Path
url,folder,save,name,fps=sys.argv[1:]
fps=int(fps)
out=Path(folder);out.mkdir(exist_ok=True,parents=True)
probe="""
window.beginFlow=(s)=>{
 load(s);speed=0;acc=0
 if(park.people.length!==JSON.parse(s).people.length)throw Error("rejected")
 let seed=71; Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32
}
window.flow=([tick,street,wide])=>{
 const start=performance.now()
 for(let i=0;i<tick;i++)step(park,net,.2,mode==="漫遊"?pos:undefined)
 if(street){
   if(mode!=="漫遊"){enter(0);speed=0;pos.set(1.58,1.74,40);tilt=-.18;look=.21}
 }else{
   pitch=1.31;focus.set(0,0,wide?36:30);dist=wide?26:29;yaw=0
 }
 frame(last);hud()
 const submit=performance.now()-start
 const gl=renderer.getContext()
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 const people=park.people
 return [park.time,people.length,people.filter(p=>p.state==="queue").length,submit,performance.now()-start,gl.getError(),mode]
}
"""
with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
 b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
 def patch(route):
  r=route.fetch();route.fulfill(response=r,body=r.text()+'\n'+probe)
 p.route('**/main.ts*',patch)
 p.goto(url,wait_until='networkidle')
 p.wait_for_function('window.flow && debugPark().stone.lightMap.image?.width===1024',timeout=90000)
 p.evaluate('s=>beginFlow(s)',Path(save).read_text())
 trace=[];last=0
 for i in range(({'square':20,'street':24}.get(name,60))*fps+1):
  target=round(i*5/fps)
  row=p.evaluate('x=>flow(x)',[target-last,'street' in name,'square' in name])
  last=target
  assert not errors and not row[5],(errors,row)
  trace.append(row)
  p.screenshot(path=Path(tmp)/('%04d.jpg'%i),quality=90)
  if i%(10*fps)==0:print(i,row,flush=True)
 b.close()
 (out/(name+'.json')).write_text(json.dumps(trace,indent=1)+'\n')
 subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(fps),'-i',tmp+'/%04d.jpg','-vf','scale=out_range=tv,format=yuv420p','-color_range','tv','-c:v','libx264','-crf','18','-movflags','faststart',str(out/(name+'.mp4'))],check=True)
