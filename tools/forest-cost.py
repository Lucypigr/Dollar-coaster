"""Diagnostic only. Replay one frozen scene, isolating receiver, caster and frond costs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from statistics import median
import json, sys
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=browser.new_page(viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text[:450]) if e.type=='error' else None)
    p.goto(sys.argv[1],wait_until='networkidle',timeout=120000)
    p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    p.evaluate("""()=>{
        const {views,cam,renderer}=debugPark(),v=views.values().next().value,detail=v.detail
        v.detail=()=>{cam.position.set(0,1.74,60);cam.lookAt(0,3,92);detail(cam.position.distanceTo(v.root.position))}
        const draw=renderer.render
        renderer.render=function(scene,camera){
          draw.call(this,scene,camera)
          if(camera===cam&&cam.position.z===60){window.forest=scene;this.render=draw}
        }
    }""")
    p.wait_for_function("window.forest!==undefined")
    data=p.evaluate("""()=>{
       const {cam,renderer}=debugPark(),scene=window.forest
       const meshes=scene.children.filter(o=>o.name==='Coastal timber')
       if(meshes.length!==2||meshes.some(o=>!o.visible))throw Error('wrong grove')
       const gl=renderer.getContext(),pixel=new Uint8Array(4)
       const groups=meshes.map(m=>{
          const g=m.geometry,uv=g.attributes.uv
          const wood=g.clone(),indices=Array.from(g.index.array)
          wood.setIndex(indices.filter(i=>uv.getX(i)<.5&&uv.getY(i)>.5))
          return {m,g,wood}
       })
       const rows=[]
       for(const mode of ['full','noCast','noReceive','unshadowed','woodOnly','hidden','restored']){
          for(const {m,g,wood} of groups){
             m.visible=mode!=='hidden'
             m.castShadow=!['noCast','unshadowed','woodOnly'].includes(mode)
             m.receiveShadow=!['noReceive','unshadowed','woodOnly'].includes(mode)
             m.geometry=mode==='woodOnly'?wood:g
          }
          const ms=[]
          for(let i=0;i<7;i++){
             const start=performance.now()
             renderer.render(scene,cam)
             gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
             if(i>=2)ms.push(performance.now()-start)
          }
          rows.push({mode,ms,triangles:renderer.info.render.triangles,calls:renderer.info.render.calls})
       }
       return rows
    }""")
    assert not errors,errors
    assert data[0]['triangles']==data[-1]['triangles']
    for r in data: print(r['mode'],round(median(r['ms']),1),r['triangles'])
    Path(sys.argv[2]).write_text(json.dumps(data,indent=2)+'\n')
    browser.close()
