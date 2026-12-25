"""Compare connected pavement at fixed eye heights and times of day."""
from pathlib import Path
import sys,base64,json
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
    p.set_default_timeout(150000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text[:300]) if e.type=='error' else None)
    p.add_init_script("""{
        const raf=requestAnimationFrame.bind(window), now=performance.now.bind(performance);
        performance.now=()=>1000;
        addEventListener('DOMContentLoaded',()=>performance.now=now,{once:true});
        window.requestAnimationFrame=cb=>raf(cb.name==='frame'?()=>cb(1000):cb);
    }""")
    p.goto(sys.argv[1],wait_until='networkidle')
    p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    # Exercise outer corners, a T and a filled plaza with the real save importer.
    park=p.evaluate("debugPark().park")
    custom={**park,"people":[],"items":[],"open":False}
    cells=[(0,z) for z in range(48,27,-4)]+[(x,28) for x in range(4,21,4)]+[(12,32),(12,36),(16,36),(12,40),(16,40)]
    for n,(x,z) in enumerate(cells):
        custom["items"].append({**park["items"][0],"id":n+1,"x":x,"z":z})
    def capture(state):
      p.locator("#menu").tap()
      p.locator("#file").set_input_files({"name":"road.json","mimeType":"application/json","buffer":json.dumps(state).encode()})
      p.wait_for_function("debugPark().park.items.length==="+str(len(state["items"])))
      return p.evaluate("""async custom=>{
      const {cam,renderer,park,views}=debugPark(),{clock}=await import('/finishes.ts')
      park.open=false;park.time=9;park.people.length=0
      const first=views.values().next().value,detail=first?.detail,draw=renderer.render,rows=[]
      const samples=custom?[
        ['bend',[0,7,28.01],[0,0,28]],
        ['tee',[12,9,28.01],[12,0,28]],
        ['plaza',[14,12,38.01],[14,0,38]],
        ['end',[17,1.74,26],[22,.12,28]]
      ]:[
        ['entry',[0,1.74,47],[0,.58,40]],
        ['edge',[2.7,.76,43],[1.73,.09,41]],
        ['joint',[-1.5,1.74,51.8],[0,0,49.8]],
        ['cross',[0,1.74,35],[0,0,32]],
        ['wide',[0,23,33],[0,0,32]],
        ['dusk',[0,1.74,37],[0,.4,31]],
        ['night',[0,1.74,37],[0,.4,31]]
      ]
      // The road-only fixture has no attraction views.
      const aimCamera=()=>{
        const [name,eye,aim]=samples[0]
        if(name==='dusk'||name==='night')document.querySelector('#sun').click()
        cam.position.set(...eye);cam.lookAt(...aim)
        if(first)detail(cam.position.distanceTo(first.root.position))
      }
      if(first)first.detail=aimCamera
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          if(!first)aimCamera()
          draw.call(this,scene,camera)
          if(camera!==cam)return
          const [name]=samples.shift()
          rows.push({name,time:clock.value,cam:cam.matrixWorld.toArray(),calls:this.info.render.calls,triangles:this.info.render.triangles,jpg:this.domElement.toDataURL().split(',')[1]})
          if(!samples.length){this.render=draw;if(first)first.detail=detail;resolve(rows)}
        }
      })
    }""",state is custom)
    rows=capture(custom)+capture(park)
    for r in rows:(out/(r['name'] +'.png')).write_bytes(base64.b64decode(r.pop('jpg')))
    (out/'poses.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    b.close()
