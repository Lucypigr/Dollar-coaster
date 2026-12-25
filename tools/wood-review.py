"""Render matching coastal paths, turns and overviews through the game renderer."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,base64
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':800,'height':480},has_touch=True)
    p.set_default_timeout(180000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("console",lambda e:errors.append(e.text[:300]) if e.type=='error' else None)
    p.goto(sys.argv[1],wait_until="networkidle")
    p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    rows=p.evaluate("""async()=>{
      const {cam,renderer,park,views}=debugPark(),{clock}=await import('/finishes.ts')
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      const offset=clock.value-park.time
      park.open=false;park.people.length=0;park.time=9-offset
      const first=views.values().next().value,detail=first.detail,draw=renderer.render
      const samples=[
        ['high',9,[30,58,64],[0,0,0]],
        ['near',9,[0,1.74,60],[0,3,92]],
        ['step',9,[.001,1.74,60],[0,3,92]],
        ['turn',9,[.001,1.74,60],[35,4,60]],
        ['back',9,[0,1.74,60],[0,3,0]],
        ['side',9,[58,1.74,0],[76,4,3]],
        ['edge',9,[55,4,0],[60,4,30]],
        ['above',9,[55,8,0],[60,4,30]],
        ['return',9,[0,1.74,60],[0,3,92]],
        ['park',9,[10,28,44],[0,1,0]]
      ],rows=[]
      first.detail=()=>{
        cam.position.set(...samples[0][2]);cam.lookAt(...samples[0][3])
        detail(cam.position.distanceTo(first.root.position))
      }
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          if(camera!==cam)return draw.call(this,scene,camera)
          let submitted=0,casters=0,versions=[]
          const restore=[]
          scene.traverseVisible(m=>{
            if(m.name!=='Coastal timber')return
            versions.push([m.instanceMatrix.version,m.instanceColor.version])
            const paint=m.onBeforeRender,shadow=m.onBeforeShadow
            m.onBeforeRender=function(...args){paint.apply(this,args);submitted+=m.count}
            m.onBeforeShadow=function(...args){shadow.apply(this,args);casters+=m.count}
            restore.push(()=>{m.onBeforeRender=paint;m.onBeforeShadow=shadow})
          })
          draw.call(this,scene,camera)
          restore.forEach(f=>f())
          const [name,left]=samples.shift()
          rows.push({name,left,submitted,casters,versions,cam:cam.matrixWorld.toArray(),triangles:this.info.render.triangles,calls:this.info.render.calls,png:this.domElement.toDataURL('image/png').split(',')[1]})
          if(!samples.length){this.render=draw;first.detail=detail;resolve(rows)}
        }
      })
    }""")
    for r in rows:(out/(r['name']+'.png')).write_bytes(base64.b64decode(r.pop('png')))
    (out/'poses.json').write_text(json.dumps(rows)+'\n')
    sweep=p.evaluate("""async()=>{
      const {coast}=await import('/grove.ts')
      const sceneRoot=debugPark().views.values().next().value.root
      const scene=new sceneRoot.constructor(),update=coast(scene,true),cam=debugPark().cam.clone()
      const trees=scene.children.filter(m=>m.name==='Coastal timber')
      let shown=0,casters=0,updates=0,triangles=0
      for(let j=0;j<360;j++){
        const a=j*Math.PI/180
        cam.position.set(2*Math.sin(a),1.74,59+Math.cos(a))
        cam.lookAt(cam.position.x+Math.sin(a),1.8,cam.position.z+Math.cos(a))
        cam.updateMatrixWorld()
        const versions=trees.map(m=>m.instanceMatrix.version)
        update(cam)
        trees.forEach((m,i)=>{
          if(!m.visible)return
          casters+=m.count
          updates+=Number(m.instanceMatrix.version!==versions[i])
          m.onBeforeRender()
          shown+=m.count
          triangles+=m.count*(m.geometry.index?.count??m.geometry.attributes.position.count)/3
          m.onAfterRender()
        })
      }
      return {samples:360,shown,casters,updates,triangles}
    }""")
    (out/'sweep.json').write_text(json.dumps(sweep)+'\n')
    assert not errors,errors
    b.close()
