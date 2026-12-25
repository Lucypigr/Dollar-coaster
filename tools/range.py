"""Fixed cameras including the upper wheel cabin and a coast seam."""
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
 if '--all-timber' in sys.argv:
  # Diagnostic only. Retain every nearby tree in the main pass, just as
  # the shadow pass does, without changing camera or vertex transforms.
  p.add_init_script('window.fullTimber=true')
 if '--no-msaa' in sys.argv:
  p.add_init_script("""{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,options,...args){
      if(type==="webgl2")options={...options,antialias:false};
      return original.call(this,type,options,...args)
    }
  }""")
 p.goto(sys.argv[2],wait_until='networkidle')
 p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
 if '--orchard' in sys.argv:
  fixture=subprocess.check_output(['node','tools/orchard.mjs'])
  p.locator('#menu').tap()
  p.locator('#file').set_input_files({'name':'grove.json','mimeType':'application/json','buffer':fixture})
  p.wait_for_function('debugPark().park.items.filter(b=>b.k===11).length===97')
  p.evaluate("""()=>{
   const {renderer,cam}=debugPark(),base=renderer.renderBufferDirect;
   window.audit={};
   renderer.renderBufferDirect=function(camera,scene,g,m,obj,group){
    if(obj.isInstancedMesh){
     let name=obj.name==='Maple branchlets'?'tips':obj.material.bumpScale===.023?'wood':obj.children.some(c=>c.name==='Maple branchlets')?'core':null;
     if(obj.name==='Coastal timber'){name='timber';if(camera===cam)audit.coverage=m.alphaToCoverage;if(camera===cam)audit.stems=(audit.stems||0)+obj.count}
     if(g.attributes.patchOrigin){
      name='ridge'
      audit.cards=(audit.cards||0)+obj.count
     }
     if(m.isMeshLambertMaterial&&!m.map&&obj.instanceMatrix.count===4500)name='grass'
     if(name){
      const key=(camera===cam?'eye':'sun')+name
      audit[key]=(audit[key]||0)+obj.count*g.index.count/3
     }
    }
    return base.apply(this,arguments)
   }
  }""")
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
  window.snap=(lossless)=>new Promise((resolve,reject)=>{
    const guard=setTimeout(()=>reject(new Error("no rendered camera frame")),30000)
    const {renderer}=debugPark(),draw=renderer.render
    let count=0
    renderer.render=function(scene,camera){
      if(window.fullTimber){
        for(const m of scene.children)if(m.name==='Coastal timber')m.onBeforeRender=()=>{}
      }
      const gl=renderer.getContext()
      window.groveSamples=gl.getParameter(gl.SAMPLES)
      window.audit={};draw.call(this,scene,camera)
      if(camera!==cam||++count<1)return
      window.frameAudit={...audit,samples:window.groveSamples,camera:[...cam.matrixWorld.elements],calls:this.info.render.calls,triangles:this.info.render.triangles}
      this.render=draw
      this.getContext().finish()
      clearTimeout(guard)
      resolve(this.domElement.toDataURL(lossless?"image/png":"image/jpeg",.95))
    }
  })
 }""")
 frames=[]
 views=[
  ('shallow',[0,26.90,177.98,0,0,0,0]),
  ('north',[0,1.74,-32,0,7,-74,0]),
  ('wheel',[None,0,0,0,0,0,0]),
  ('east',[38,15,25,99,15,44,0]),
  ('park',[-31,36,70,0,14,-5,0]),
  ('pass',[0,48,-36,0,18,-158,0]),
  ('dusk',[0,1.74,-32,0,7,-74,1]),
  ('night',[0,1.74,-32,0,7,-74,1])]
 if '--meadow' in sys.argv:
  views=[
   ('shallow',[0,26.90,177.98,0,0,0,0]),
   ('lawn',[12,1.74,42,14,.06,39,0]),
   ('verge',[1,1.74,-29,4,.1,-31,0]),
   ('low',[13,1.74,43,8,1,25,0]),
   ('park',[-31,36,70,0,14,-5,0]),
   ('field',[26,12,48,22,0,39,0]),
   ('dusk',[13,1.74,43,8,1,25,1]),
   ('night',[13,1.74,43,8,1,25,1])]
 if '--wind' in sys.argv:
  views=[('wind'+str(i),[12,.42,42,13,.06,40,0]) for i in range(5)]
 if '--stride' in sys.argv:
  views=[('step'+str(i),[12+i*.42,1.74,42-i*.36,14+i*.42,.06,39-i*.36,0]) for i in range(7)]
 if '--maple' in sys.argv:
  views=[
   ('root',[9.3,.55,37.15,8,.36,36,0]),
   ('trunk',[8.96,1.74,36.86,8,1.61,36,0]),
   ('fork',[10,1.74,37,8,2.5,36,0]),
   ('full',[13,1.74,42,8,2.6,36,0]),
   ('park',[-31,36,70,0,14,-5,0]),
   ('walk',[6,1.74,39,8,1.8,36,0]),
   ('dusk',[6,1.74,39,8,1.8,36,1]),
   ('night',[6,1.74,39,8,1.8,36,1])]
 if '--canopy' in sys.argv:
  views=[
   ('under',[8.84,1.74,36.84,8.55,4.75,36.25,0]),
   ('rim',[9.98,1.74,36.39,9.35,3.37,36,0]),
   ('walk',[6,1.74,39,8,2.71,36,0]),
   ('full',[13,1.74,42,8,2.6,36,0]),
   ('avenue',[0,1.74,44,0,3,30,0]),
   ('park',[-31,36,70,0,14,-5,0]),
   ('dusk',[6,1.74,39,8,2.71,36,1]),
   ('night',[6,1.74,39,8,2.71,36,1])]
 if '--gust' in sys.argv:
  views=[('gust'+str(i),[9.98,1.74,36.39,9.35,3.37,36,0]) for i in range(5)]
 if '--orchard' in sys.argv:
  views=[
   ('overhead',[-30,63,68,0,4,24,0]),
   ('lane',[0,1.74,42,0,2,25,0]),
   ('cross',[14,1.74,38,16,2,23,0]),
   ('under',[9.2,1.74,36.9,9,4,37,0]),
   ('reverse',[14,1.74,38,12,2,53,0]),
   ('dusk',[14,1.74,38,16,2,23,1]),
   ('night',[14,1.74,38,16,2,23,1])]
 if '--foliage' in sys.argv:
  assert '--orchard' in sys.argv
  views=[('crest',[-35,52,101,0,4,26,0]),('edge',[0,2.1,60,0,4,93,0]),('slope',[83,22,8,0,1,3,0]),('rim',[8.9,1.74,36.95,8,4,36,0])]+views
 if '--outline' in sys.argv:
  assert '--foliage' in sys.argv
  views[2:2]=[('turn'+str(i),[0,2.1,60,1.5+i*1.5,4,93,0]) for i in range(4)]
 if '--shops' in sys.argv:
  views=[
   ('gelato',[-6.1,1.74,34.6,-8,2.32,28,0]),
   ('case',[-8.42,1.74,30.75,-8,1.42,28.8,0]),
   ('wc',[14.45,1.74,34.35,16,2.1,28,0]),
   ('door',[16.23,1.74,30.87,16.67,1.86,29,0]),
   ('roof',[-12,6.4,32,-8,2.48,28,0]),
   ('side',[21,2.4,30,16,2,28,0]),
   ('park',[-31,36,70,0,14,-5,0]),
   ('dusk',[-6.1,1.74,34.6,-8,2.32,28,1]),
   ('night',[14.45,1.74,34.35,16,2.1,28,1]),
   ('lit',[-6.1,1.74,34.6,-8,2.32,28,0])]
 if '--light' in sys.argv:
  front=[-6.1,1.74,34.6,-8,2.32,28]
  lane=[.9,1.74,42,0,2,25]
  sky=[0,2,38,48,57,88]
  views=[
   ('day',front+[0]),('street',lane+[0]),('sun',sky+[0]),
   ('dusk',front+[1]),('evening',lane+[0]),
   ('lit',front+[1]),('walk',lane+[0]),('moon',sky+[0]),
   ('wc',[14.45,1.74,34.35,16,2.1,28,0]),
   ('lamp',[-1.6,1.74,37.9,-4,3.3,32,0]),
   ('roof',[-12,6.4,32,-8,2.48,28,0]),
   ('park',[-31,36,70,0,14,-5,0]),
   ('return',front+[1])]
 if '--timber' in sys.argv:
  assert '--outline' in sys.argv
  views += [('northGrove',[0,1.74,-59,0,4,-82,0]),('westGrove',[-59,1.74,0,-84,3,0,0]),('eastGrove',[59,1.74,0,85,4,0,0])]
  views += [('trail'+str(i),[0,1.74,z,0,3,92,0]) for i,z in enumerate([42,46,50,54,58,60])]
  views += [('evening',[0,1.74,60,0,3,92,1]),('dark',[0,1.74,60,0,3,92,1])]
  if '--extra' in sys.argv:views=views[-11:]
  else:views[-11][1][-1]=1
  if '--study' in sys.argv:
   views=[views[1],*views[-11:-8],views[-3]];views[1][1][-1]=0
 if '--all-timber' in sys.argv:
  assert '--study' in sys.argv
  views=[v for v in views if v[0]=='northGrove']
 for name,n in views:
  if '--wind' in sys.argv or '--gust' in sys.argv:
   p.evaluate('(i)=>debugPark().park.time=9+i*.35',len(frames))
  if len(sys.argv)>3 and not any(arg.startswith('--') for arg in sys.argv[3:]) and name not in sys.argv[3:]: continue
  p.evaluate("n=>shot(n)",n)
  # Read pixels in the same animation frame, before the WebGL buffer clears.
  lossless="--outline" in sys.argv
  img=p.evaluate("v=>snap(v)",lossless)
  (out/(name+('.png' if lossless else '.jpg'))).write_bytes(base64.b64decode(img.split(',')[1]))
  frames.append(dict(name=name,**p.evaluate("window.frameAudit")))
  print(name,flush=True)
 assert not errors,errors
 (out/'trace.json').write_text(json.dumps(frames))
 b.close()
