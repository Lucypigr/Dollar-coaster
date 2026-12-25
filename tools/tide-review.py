"""Render matching stops, turns and ride cameras through the game renderer."""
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
      park.open=false;park.time=9-offset
      const ride=park.items.find(o=>o.k===5),v=views.get(ride.id),tick=v.tick
      ride.batch=12;park.people.length=0
      for(let j=0;j<12;j++)park.people.push({state:'ride',seat:j,target:ride.id,outfit:j%5,happy:80,lane:0})
      const first=views.values().next().value,detail=first.detail,draw=renderer.render
      const samples=[
        ['rear',32,[-1.6,3.4,5.2],[0,3.3,3.5]],
        ['collar',32,[-1.5,5.2,5.7],[0,5.9,3.5]],
        ['open',30.4,[2.1,3.58,5.14],[.1,2.89,3.52]],
        ['sliding',30.16,[2.1,3.58,5.14],[.1,2.89,3.52]],
        ['closed',30,[2.1,3.58,5.14],[.1,2.89,3.52]],
        ['front',30,[1.35,2.56,3.64],[0,2.59,3.5]],
        ['side',23,[10,3.1,3],[0,4.2,0]],
        ['top',18,[10,14,13],[0,3,0]],
        ['far',18,[26,34,42],[0,3,0]],
        ['release',5.84,[2.1,3.58,5.14],[.1,2.89,3.52]]
      ],rows=[]
      v.tick=()=>{let left=samples[0][1];ride.clock=left+offset;tick(Math.max(0,Math.min(24,30-left)),offset)}
      first.detail=()=>{
        const point=xyz=>v.root.localToWorld(cam.position.clone().set(...xyz))
        cam.position.copy(point(samples[0][2]));cam.lookAt(point(samples[0][3]))
        detail(cam.position.distanceTo(first.root.position))
      }
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          draw.call(this,scene,camera)
          if(camera!==cam)return
          const [name,left]=samples.shift()
          rows.push({name,left,cam:cam.matrixWorld.toArray(),triangles:this.info.render.triangles,calls:this.info.render.calls,png:this.domElement.toDataURL('image/png').split(',')[1]})
          if(!samples.length){this.render=draw;first.detail=detail;v.tick=tick;resolve(rows)}
        }
      })
    }""")
    for r in rows:(out/(r['name']+'.png')).write_bytes(base64.b64decode(r.pop('png')))
    (out/'poses.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    b.close()
