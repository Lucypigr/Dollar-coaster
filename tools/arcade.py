"""Audit lamp occlusion in an isolated park and with the same lights removed."""
from pathlib import Path
import json,sys,base64,subprocess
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
 frames=[]
 single="--single" in sys.argv
 for control in ([False] if single else [False,True]):
  fixture=subprocess.check_output(['node','tools/arcade.mjs']+(['--single'] if single else [])+(['--control'] if control else []))
  p.locator('#menu').tap()
  p.locator('#file').set_input_files({'name':'arcade.json','mimeType':'application/json','buffer':fixture})
  p.wait_for_function('debugPark().park.items.length==='+str(len(json.loads(fixture)['items'])))
  p.evaluate("""()=>{
   const {views,cam,renderer}=debugPark(),draw=renderer.render
   const probe={root:{position:cam.position},detail(){
     if(!window.v)return
     cam.position.set(...v.slice(0,3));cam.lookAt(...v.slice(3))
   }}
   views.set(-1,probe)
   window.photo=v=>new Promise(resolve=>{
     window.v=v
     renderer.render=function(scene,camera){
       draw.call(this,scene,camera)
       if(camera!==cam)return
       this.render=draw
       resolve([this.domElement.toDataURL('image/png'),cam.matrixWorld.toArray(),this.info.render.calls])
     }
   })
   window.removeProbe=()=>views.delete(-1)
  }""")
  def snap(name,v):
   if control:name='unlit-'+name
   url,m,c=p.evaluate('v=>photo(v)',v)
   (out/(name+'.png')).write_bytes(base64.b64decode(url.split(',')[1]))
   frames.append(dict(name=name,camera=m,calls=c))
   print(name,flush=True)
  if not control:
   if not single:snap('day',[0,1.7,38,0,2,32])
   for _ in range(2):p.locator('#sun').tap()
  if single:
   snap('isolated',[7.3,7.5,25,.8,.7,31])
   break
  snap('counter',[0,1.7,38,0,2,32])
  snap('door',[18,1.8,32,12,2,32])
  snap('angle',[6,2,38,0,1.5,32])
  snap('alley',[7.3,7.5,25,.8,.7,31])
  snap('street',[6,15,47,6,0,32])
  p.evaluate('removeProbe()')
 assert not errors,errors
 (out/('single.json' if single else 'trace.json')).write_text(json.dumps(frames))
 b.close()
