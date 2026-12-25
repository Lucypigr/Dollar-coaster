"""Fixed standby poses on the entrance promenade, through the game's crowd renderer."""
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
    rows=p.evaluate("""async(walk)=>{
      const {cam,renderer,park,views}=debugPark(),{clock}=await import('/finishes.ts')
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      const offset=clock.value-park.time;park.open=false;park.time=9-offset
      const first=views.values().next().value,detail=first.detail,draw=renderer.render
      const ride=park.items.find(o=>o.k===5),v=views.get(ride.id)
      const samples=[['back',3.14159,0],['angle',2.34,3],['profile',1.57,0],['front',0,0],['teal',.57,3],['pocket',-.6,2],['day',2.7,3,2.4],['seated',1.48,0],['shoulder',.48,3],['dusk',2.7,0,1.2],['night',.42,3,1.2]],rows=[]
      if(walk){
        samples.length=0
        for(let j=0;j<12;j++)samples.push(['step'+j,2.15+.72*Math.sin(Math.PI*j/11),3,1.99])
      }
      first.detail=()=>{
        const [name,yaw,i,d=.89]=samples[0]
        if(name==='dusk'||name==='night')document.querySelector('#sun').click()
        park.people.length=0
        if(name==='seated'||name==='shoulder'){
          ride.clock=ride.cycle+5.9+offset;ride.batch=1;v.tick(0,offset)
          park.people.push({state:'ride',seat:0,target:ride.id,outfit:i,happy:80,lane:0})
          const chair=v.seats[0].parent
          const at=(...xyz)=>chair.localToWorld(cam.position.clone().set(...xyz))
          cam.position.copy(at(Math.sin(yaw)*1.36,.91,Math.cos(yaw)*1.36));cam.lookAt(at(0,.63,0))
        }else{
          if(walk)park.time=9-offset+(12-samples.length)*2*Math.PI/(8.9*12)
          park.people.push({state:walk?'walk':'choose',x:0,z:39,yaw,outfit:i,happy:80})
          cam.position.set(0,1.46,39+d);cam.lookAt(0,1.24,39)
        }
        detail(cam.position.distanceTo(first.root.position))
      }
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          draw.call(this,scene,camera)
          if(camera!==cam)return
          const [name]=samples.shift()
          rows.push({name,time:clock.value,cam:cam.matrixWorld.toArray(),calls:this.info.render.calls,triangles:this.info.render.triangles,jpg:this.domElement.toDataURL('image/jpeg',.97).split(',')[1]})
          if(!samples.length){this.render=draw;first.detail=detail;resolve(rows)}
        }
      })
    }""","--walk" in sys.argv)
    for r in rows:(out/(r['name']+'.jpg')).write_bytes(base64.b64decode(r.pop('jpg')))
    (out/'poses.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    b.close()
