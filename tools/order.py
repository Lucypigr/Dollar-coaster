"""Inspect three synthetic orders on the actual promenade. Sample a paused four-second service."""
from pathlib import Path
import json,sys,base64
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
 p.set_default_timeout(120000)
 errors=[]
 p.on("console",lambda m:errors.append(m.text[:600]) if m.type=="error" and "THREE" in m.text else None)
 p.on('pageerror' ,lambda e:errors.append(str(e)))
 p.add_init_script("""document.addEventListener('DOMContentLoaded',()=>{
   for(let i=0;i<3;i++)document.querySelector('#speed').click()
 })""")
 p.goto(sys.argv[2],wait_until='networkidle')
 p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
 p.evaluate("""()=>{
 const {park,views,cam,renderer}=debugPark(),b=park.items.find(o=>o.k===7&&o.x===-8)
 park.open=false;park.people.length=0;park.time=9
 for(let seat=0;seat<3;seat++) park.people.push({x:-8,z:32,outfit:seat,state:'ride',seat,target:b.id,lane:0})
 const first=views.values().next().value,detail=first.detail,draw=renderer.render
 let view,done
 first.detail=()=>{cam.position.set(...view.slice(0,3));cam.lookAt(...view.slice(3));detail(cam.position.distanceTo(first.root.position))}
 renderer.render=function(scene,camera){
   draw.call(this,scene,camera)
   if(camera===cam&&done){
    done([this.domElement.toDataURL('image/jpeg',.95),cam.matrixWorld.toArray(),this.info.render.triangles])
    done=null
   }
 }
 view=[-5.85,1.58,30.19,-7.53,1.34,29.52]
 window.order=([v,t])=>new Promise(resolve=>{view=v;b.clock=4-t;done=resolve})
 }""")
 shots=[('case',[-7.45,1.93,29.73,-8,1.3,29],1.5),('group',[-5.4,2.2,32.1,-8,1.4,29.2],1.5)]
 for i in ([0] if '--old' in sys.argv else range(40)):
  shots.append(('frame%02d'%i,[-5.85,1.58,30.19,-7.53,1.34,29.52],i/10))
 trace=[]
 for name,v,t in shots:
  url,cam,tris=p.evaluate("args=>order(args)",[v,t])
  (out/(name+'.jpg')).write_bytes(base64.b64decode(url.split(',')[1]))
  trace.append(dict(name=name,seconds=t,camera=cam,triangles=tris))
  print(name,flush=True)
 assert not errors,errors
 (out/'trace.json').write_text(json.dumps(trace))
 b.close()
