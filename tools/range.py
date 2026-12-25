"""Fixed cameras including the upper wheel cabin and a coast seam."""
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
 p.evaluate("""async()=>{
  const {cam,park,net,views}=debugPark(),first=views.values().next().value,refresh=first.detail
  park.people.length=0;park.open=false;park.time=9
  const wheel=views.get(park.items.find(b=>b.k===2).id),cycle=wheel.tick
  wheel.tick=()=>cycle(wheel.duration*.5)
  window.shot=([x,y,z,tx,ty,tz,phase])=>{
    if(phase) document.querySelector('#sun').click()
    first.detail=()=>{
      if(x===null){
        wheel.seats[0].getWorldPosition(cam.position)
        wheel.seats[0].getWorldQuaternion(cam.quaternion)
      }else{
        cam.position.set(x,y,z);cam.lookAt(tx,ty,tz)
      }
      refresh(cam.position.distanceTo(first.root.position))
    }
  }
  window.snap=()=>new Promise(resolve=>{
    const {renderer}=debugPark(),draw=renderer.render
    let count=0
    renderer.render=function(scene,camera){
      draw.call(this,scene,camera)
      if(camera!==cam||++count<1)return
      this.render=draw
      this.getContext().finish()
      resolve(this.domElement.toDataURL("image/jpeg",.95))
    }
  })
 }""")
 frames=[]
 for name,n in [
  ('shallow',[0,26.90,177.98,0,0,0,0]),
  ('north',[0,1.74,-32,0,7,-74,0]),
  ('wheel',[None,0,0,0,0,0,0]),
  ('east',[38,15,25,99,15,44,0]),
  ('park',[-31,36,70,0,14,-5,0]),
  ('pass',[0,48,-36,0,18,-158,0]),
  ('dusk',[0,1.74,-32,0,7,-74,1]),
  ('night',[0,1.74,-32,0,7,-74,1])]:
  if len(sys.argv)>3 and name not in sys.argv[3:]: continue
  p.evaluate("n=>shot(n)",n)
  # Read pixels in the same animation frame, before the WebGL buffer clears.
  img=p.evaluate("snap()")
  (out/(name+'.jpg')).write_bytes(base64.b64decode(img.split(',')[1]))
  frames.append(dict(name=name,**p.evaluate('()=>{const {cam,park}=debugPark();return {camera:cam.matrixWorld.elements,calls:debugPark().renderer.info.render.calls,triangles:debugPark().renderer.info.render.triangles}}')))
  print(name,flush=True)
 assert not errors,errors
 (out/'trace.json').write_text(json.dumps(frames))
 b.close()
