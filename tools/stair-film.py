"""Render a single boarding passenger through the real transfer and crowd pipeline."""
import sys,json,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':704,'height':420},has_touch=True)
    p.set_default_timeout(240000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text[:300]) if e.type=='error' else None)
    if "--wheel" in sys.argv or "--tower" in sys.argv:
        p.add_init_script("""{
          const raf=requestAnimationFrame.bind(window), now=performance.now.bind(performance);
          performance.now=()=>1000;
          addEventListener('DOMContentLoaded',()=>performance.now=now,{once:true});
          window.requestAnimationFrame=cb=>raf(cb.name==='frame'?()=>cb(1000):cb);
        }""")
    p.goto(sys.argv[1],wait_until='networkidle')
    p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    rows=p.evaluate("""async ([wheel,tower])=>{
      const {cam,renderer,park,views}=debugPark(),{clock}=await import('/finishes.ts')
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      const offset=clock.value-park.time
      park.open=false;park.time=9-offset
      const ride=park.items.find(o=>o.k===(tower?4:wheel?2:5)),v=views.get(ride.id),tick=v.tick
      ride.exitOffset=0;ride.batch=1
      park.people.length=0
      park.people.push({state:'ride',seat:0,target:ride.id,outfit:0,happy:80,lane:0})
      const first=views.values().next().value,detail=first.detail,draw=renderer.render
      const samples=[],rows=[]
      for(const dir of ['enter','exit'])for(let i=0;i<=(wheel?16:24);i++)samples.push({dir,i,t:wheel?(dir==="enter"?.55+.01*i:.765-.008*i):dir==='enter'?.195+.015*i:.60-.015*i})
      if(tower){
        samples.length=0
        for(const dir of ['enter','exit'])for(let i=0;i<=20;i++)samples.push({dir,i,t:dir==='enter'?i/20:1-i/20})
      }
      v.tick=()=>{
        const {dir,t}=samples[0]
        ride.clock=offset+(dir==='enter'?ride.cycle+12-6*t:6*t)
        if(wheel){
          const elapsed=dir==='enter'?5*t:ride.cycle+10-5*t
          ride.clock=offset+ride.cycle+10-elapsed
          park.time=9+elapsed-offset
        }
        if(tower){
          const elapsed=dir==='enter'?4*t:ride.cycle+8-4*t
          ride.clock=offset+ride.cycle+8-elapsed
          park.time=9+elapsed-offset
        }
        tick(0)
      }
      first.detail=()=>{
        const shift=samples[0].dir==='enter'?-.7:.73
        const point=(x,y,z)=>v.root.localToWorld(cam.position.clone().set(x+shift,y,z))
        cam.position.copy(point(3.9,2.75,7.9));cam.lookAt(point(0,1.86,6.18))
        if(wheel){
          const at=(x,y,z)=>v.root.localToWorld(cam.position.clone().set(x+shift*.4,y+ride.h,z))
          cam.position.copy(at(1.58,1.06,4.99));cam.lookAt(at(0,.74,4.08))
        }
        if(tower){
          const at=(x,y,z)=>v.root.localToWorld(cam.position.clone().set(x,y+ride.h,z))
          cam.position.copy(at(shift*5.7,2.39,4.94));cam.lookAt(at(shift*.51,1.42,3.39))
        }
        detail(cam.position.distanceTo(first.root.position))
      }
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          draw.call(this,scene,camera)
          if(camera!==cam)return
          const {dir,i,t}=samples.shift()
          rows.push({name:dir+'-'+String(i).padStart(2,'0'),t,cam:cam.matrixWorld.toArray(),jpg:this.domElement.toDataURL('image/jpeg',.95).split(',')[1]})
          if(!samples.length){this.render=draw;first.detail=detail;v.tick=tick;resolve(rows)}
        }
      })
    }""",["--wheel" in sys.argv,"--tower" in sys.argv])
    for r in rows:(out/(r['name']+'.jpg')).write_bytes(base64.b64decode(r.pop('jpg')))
    (out/'poses.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    b.close()
