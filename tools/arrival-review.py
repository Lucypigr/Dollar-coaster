"""Compare entrance masonry at fixed eye heights and times of day."""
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
    def capture(height):
      if height:
        park=p.evaluate("debugPark().park")
        park["land"]={"0,15":height}
        p.locator('#menu').tap()
        p.locator('#file').set_input_files({"name":"arrival.json","mimeType":"application/json","buffer":json.dumps(park).encode()})
        p.wait_for_function("debugPark().park.land['0,15']==="+str(height))
      return p.evaluate("""async height=>{
      const {cam,renderer,park,views}=debugPark(),{clock}=await import('/finishes.ts')
      park.open=false;park.time=9;park.people.length=0
      const first=views.values().next().value,detail=first.detail,draw=renderer.render,rows=[]
      const samples=height?[[height>0?'rise':'cut',[6,4.8,61],[0,height*.5,57]]]:[
        ['entry',[0,1.74,59],[0,1.74,51]],
        ['step',[.25,1.74,57],[0,0,54]],
        ['edge',[3,.73,56],[1.6,.12,53]],
        ['joint',[-1.5,1.74,51.8],[0,0,49.8]],
        ['plan',[0,8,55.01],[0,0,55]],
        ['return',[0,1.74,50],[0,.35,55]],
        ['dusk',[0,1.74,59],[0,.6,54]],
        ['night',[0,1.74,59],[0,.6,54]]
      ]
      first.detail=()=>{
        const [name,eye,aim]=samples[0]
        if(name==='dusk'||name==='night')document.querySelector('#sun').click()
        cam.position.set(...eye);cam.lookAt(...aim)
        detail(cam.position.distanceTo(first.root.position))
      }
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          draw.call(this,scene,camera)
          if(camera!==cam)return
          const [name]=samples.shift()
          rows.push({name,time:clock.value,cam:cam.matrixWorld.toArray(),calls:this.info.render.calls,triangles:this.info.render.triangles,jpg:this.domElement.toDataURL().split(',')[1]})
          if(!samples.length){this.render=draw;first.detail=detail;resolve(rows)}
        }
      })
    }""",height)
    rows=capture(4)+capture(-2)
    park=p.evaluate("debugPark().park")
    park["land"]={}
    p.locator("#menu").tap()
    p.locator("#file").set_input_files({"name":"flat.json","mimeType":"application/json","buffer":json.dumps(park).encode()})
    p.wait_for_function("Object.keys(debugPark().park.land).length===0")
    rows+=capture(0)
    for r in rows:(out/(r['name'] +'.png')).write_bytes(base64.b64decode(r.pop('jpg')))
    (out/'poses.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    b.close()
