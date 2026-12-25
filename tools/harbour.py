"""Replay identical orbital and first-row views, excluding live guest randomness."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json,base64
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
    p.set_default_timeout(150000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text[:350]) if e.type=='error' else None)
    p.goto(sys.argv[1],wait_until='networkidle')
    p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    rows=p.evaluate("""async()=>{
      const {clock}=await import('/finishes.ts')
      const {cam,renderer,park,views}=debugPark()
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      park.open=false;park.time+=9-clock.value;park.people.length=0
      const targets=[5,6].map(k=>park.items.find(o=>o.k===k))
      for(const o of park.items){o.clock=o.batch=0}
      for(const o of targets){
        const v=views.get(o.id),tick=v.tick
        v.tick=()=>tick(o.cycle*.45)
      }
      const first=views.values().next().value,detail=first.detail,draw=renderer.render
      const queue=[]
      for(const phase of [0,1,2])for(const k of [5,6])for(const d of phase===0?[58,45,38,3]:[58,3])queue.push({phase,k,d})
      let last=0
      const rows=[]
      first.detail=()=>{
        const {phase,k,d}=queue[0],o=targets[k-5],v=views.get(o.id)
        if(phase!==last){document.querySelector('#sun').click();last=phase}
        if(d===3){
          const eye=v.seats[0]
          eye.getWorldPosition(cam.position);eye.getWorldQuaternion(cam.quaternion)
          cam.rotateY(k===5?-.67:.78);if(k===5)cam.rotateX(-.08)
        }else{
          cam.position.set(.23,.49,.84).normalize().multiplyScalar(d).add(v.root.position)
          cam.lookAt(o.x,5,o.z)
        }
        detail(cam.position.distanceTo(first.root.position))
      }
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          draw.call(this,scene,camera)
          if(camera!==cam)return
          const {phase,k,d}=queue.shift()
          rows.push({name:[k,d,phase].join('-'),time:clock.value,cam:cam.matrixWorld.toArray(),calls:this.info.render.calls,triangles:this.info.render.triangles,png:this.domElement.toDataURL().split(',')[1]})
          if(!queue.length){this.render=draw;first.detail=detail;resolve(rows)}
        }
      })
    }""")
    for r in rows:
        (out/(r['name']+'.png')).write_bytes(base64.b64decode(r.pop('png')))
    (out/'data.json').write_text(json.dumps(rows,indent=2)+'\n')
    assert not errors,errors
    print(len(rows))
    b.close()
