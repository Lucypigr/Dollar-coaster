"""Fixed ten-passenger simulation, with a paused camera for matched captures."""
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
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("""document.addEventListener('DOMContentLoaded',()=>{
   for(let i=0;i<3;i++)document.querySelector('#speed').click()
 })""")
 p.goto(sys.argv[2],wait_until='networkidle')
 p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
 p.evaluate("""async()=>{
  const {cam,park,net,views}=debugPark(),first=views.values().next().value,refresh=first.detail
  const {step}=await import('/sim.ts')
  const ride=park.items.find(b=>b.k===3)
  park.people.length=0;park.open=false;park.time=9;ride.clock=1;ride.batch=10
  for(let i=0;i<10;i++)park.people.push({state:'ride',target:ride.id,seat:i,outfit:i%5,happy:80,lane:(i*7%10-4.5)/5,x:-12,z:12,visits:1,hunger:4,tired:3,money:80,path:[]})
  first.detail=()=>{cam.position.set(-3,5.6,19);cam.lookAt(-6,1,11.8);refresh(20)}
  window.advance=n=>{for(let i=0;i<n;i++)step(park,net)}
  window.snap=()=>new Promise(resolve=>{
    const {renderer}=debugPark(),draw=renderer.render
    let count=0
    renderer.render=function(scene,camera){
      draw.call(this,scene,camera)
      if(camera!==cam||++count<2)return
      this.render=draw
      this.getContext().finish()
      resolve(this.domElement.toDataURL("image/jpeg",.95))
    }
  })
 }""")
 frames=[]
 for name,n in [('gate',0),('apron',4),('release',2),('walk',6),('bend',8)]:
  p.evaluate("n=>advance(n)",n)
  # Read pixels in the same animation frame, before the WebGL buffer clears.
  img=p.evaluate("snap()")
  (out/(name+'.jpg')).write_bytes(base64.b64decode(img.split(',')[1]))
  frames.append(p.evaluate('()=>{const {cam,park}=debugPark();return {camera:cam.matrixWorld.elements,people:park.people.map(p=>[p.state,p.x,p.z,p.visits])}}'))
  print(name,flush=True)
 assert not errors,errors
 (out/'trace.json').write_text(json.dumps(frames))
 b.close()
