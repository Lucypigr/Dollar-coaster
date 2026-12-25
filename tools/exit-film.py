"""Capture the demonstration carousel as ten riders walk to its right exit."""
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
    p.goto(sys.argv[1],wait_until='networkidle')
    p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    rows=p.evaluate("""async()=>{
      const {cam,renderer,park,views}=debugPark(),{clock}=await import('/finishes.ts')
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      const offset=clock.value-park.time;park.open=false;park.time=9-offset
      const first=views.values().next().value,detail=first.detail,draw=renderer.render
      const ride=park.items.find(o=>o.k===3),v=views.get(ride.id),tick=v.tick,seat=v.seats[0]
      const samples=[],rows=[]
      for(let i=0;i<=20;i++)samples.push(["out"+i,.48-i*.018,true])
      if(ride.exitOffset!==4)throw Error("exit "+ride.exitOffset);ride.batch=10
      park.people.length=0
      for(let j=0;j<10;j++)park.people.push({state:'ride',seat:j,target:ride.id,outfit:j%5,happy:80,lane:0})
      v.tick=()=>{
        const [,u,exit]=samples[0]
        park.time=9-offset+(exit?5+ride.cycle-5*u:5*u);ride.clock=(exit?5*u:ride.cycle+10-5*u)+offset
        tick(exit?ride.cycle:0,offset)
      }
      first.detail=()=>{
        const exit=samples[0][2]
        const at=(x,y,z)=>v.root.localToWorld(cam.position.clone().set(x,y,z))
        const full=samples[0][0].startsWith("body")
        cam.position.copy(full?at(1.55,1.48,7.65):at(6.65,2.78,7.15));cam.lookAt(full?at(0,2.04,4):at(3.3,1.15,4.25))
        detail(cam.position.distanceTo(first.root.position))
      }
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          draw.call(this,scene,camera)
          if(camera!==cam)return
          const [name]=samples.shift()
          rows.push({name,time:clock.value,cam:cam.matrixWorld.toArray(),calls:this.info.render.calls,triangles:this.info.render.triangles,jpg:this.domElement.toDataURL('image/jpeg',.97).split(',')[1]})
          if(!samples.length){this.render=draw;first.detail=detail;v.tick=tick;resolve(rows)}
        }
      })
    }""")
    for r in rows:(out/(r['name']+'.jpg')).write_bytes(base64.b64decode(r.pop('jpg')))
    (out/'poses.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    b.close()
