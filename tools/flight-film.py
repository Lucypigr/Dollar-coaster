"""Render a full flight through the real transfer and crowd pipeline."""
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
    p.goto(sys.argv[1],wait_until='networkidle')
    p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    rows=p.evaluate("""async close=>{
      const {cam,renderer,park,views}=debugPark(),{clock}=await import('/finishes.ts')
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      const offset=clock.value-park.time
      park.open=false;park.time=9-offset
      const ride=park.items.find(o=>o.k===5),v=views.get(ride.id),tick=v.tick
      ride.exitOffset=0;ride.batch=12;ride.paired=true
      park.people.length=0
      for(let j=0;j<12;j++)park.people.push({state:'ride',seat:j,target:ride.id,outfit:j%5,happy:80,lane:0})
      const first=views.values().next().value,detail=first.detail,draw=renderer.render
      const samples=[],rows=[]
      for(const dir of ['enter','exit'])for(let i=0;i<=(close?15:18);i++){const t=close?.72+.018*i:.04+.05*i;samples.push({dir,i,t:dir==='enter'?t:(close?1.71:.98)-t})}
      v.tick=()=>{
        const {dir,t}=samples[0]
        ride.clock=offset+(dir==='enter'?ride.cycle+12-6*t:6*t)
        tick(0,offset)
      }
      first.detail=()=>{
        const shift=0
        const point=(x,y,z)=>v.root.localToWorld(cam.position.clone().set(x+shift,y,z))
        cam.position.copy(close?point(2.1,3.58,5.14):point(7.7,7.7,10.2));cam.lookAt(close?point(.1,2.89,3.52):point(0,1.4,6.35))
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
    }""","--close" in sys.argv)
    for r in rows:(out/(r['name']+'.jpg')).write_bytes(base64.b64decode(r.pop('jpg')))
    (out/'poses.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    b.close()
