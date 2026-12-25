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
    rows=p.evaluate("""async travel=>{
      const {cam,renderer,park,views}=debugPark(),{clock}=await import('/finishes.ts')
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      park.open=false;park.time=9;park.people.length=0
      const first=views.values().next().value,detail=first.detail,draw=renderer.render,rows=[]
      const samples=[
        ['entry',[0,1.74,59],[0,1.74,51]],
        ['post',[4,1.74,54],[5,1.15,51]],
        ['reverse',[-10,1.74,47],[-6,1.1,51]],
        ['along',[10,1.74,53],[3,1.2,51]],
        ['wide',[0,10,78],[0,2,51]],
        ['dusk',[0,1.74,59],[0,2.8,51]],
        ['night',[0,1.74,59],[0,2.8,51]],
        ['brass',[4,1.74,54],[5,1.15,51]]
      ]
      if(travel){
        samples.length=0
        const distances=[23,22,21,20,19,18,17,16,15,16,17,18,19,20,21,22,23]
        distances.forEach((d,i)=>samples.push(['travel-'+String(i).padStart(2,'0'),[4.84,1.74,51-d],[4.84,1.36,51]]))
      }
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
    }""", "--travel" in sys.argv)
    for r in rows:(out/(r['name'] +'.png')).write_bytes(base64.b64decode(r.pop('jpg')))
    (out/'poses.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    b.close()
