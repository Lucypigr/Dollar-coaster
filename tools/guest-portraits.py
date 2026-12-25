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
    rows=p.evaluate("""async()=>{
      const {cam,renderer,park,views}=debugPark(),{clock}=await import('/finishes.ts')
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      park.open=false;park.time+=9-clock.value
      const first=views.values().next().value,detail=first.detail,draw=renderer.render
      const samples=[],rows=[]
      for(const yaw of [0,1.15,3.14])for(let i=0;i<5;i++)samples.push({yaw,i,d:.86,phase:0})
      for(const phase of [0,1,2])for(const d of [2.85,17,37])samples.push({yaw:.25,i:2,d,phase})
      let last=0
      first.detail=()=>{
        const {yaw,i,d,phase}=samples[0]
        if(phase!==last){document.querySelector('#sun').click();last=phase}
        park.people.length=0
        for(let j=0;j<5;j++)park.people.push({state:'choose',x:(j-2)*.83,z:39,yaw,outfit:j,happy:80})
        const x=(i-2)*.83
        cam.position.set(x,1.74,39+d);cam.lookAt(x,d<1?1.65:1.17,39)
        detail(cam.position.distanceTo(first.root.position))
      }
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          draw.call(this,scene,camera)
          if(camera!==cam)return
          const {yaw,i,d,phase}=samples.shift()
          rows.push({name:[i,yaw,d,phase].join('-'),time:clock.value,cam:cam.matrixWorld.toArray(),calls:this.info.render.calls,triangles:this.info.render.triangles,jpg:this.domElement.toDataURL('image/jpeg',.97).split(',')[1]})
          if(!samples.length){this.render=draw;first.detail=detail;resolve(rows)}
        }
      })
    }""")
    for r in rows:(out/(r['name']+'.jpg')).write_bytes(base64.b64decode(r.pop('jpg')))
    (out/'poses.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    b.close()
