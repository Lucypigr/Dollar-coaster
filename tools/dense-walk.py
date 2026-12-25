"""Deterministic crowd stress fixture. Full scene, stationary cameras and identical limb phases."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,base64
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
    p.set_default_timeout(180000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text[:300]) if e.type=='error' else None)
    p.goto(sys.argv[1],wait_until='networkidle')
    p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    rows=p.evaluate("""async()=>{
      const {cam,renderer,park,views}=debugPark(),{clock}=await import('/finishes.ts')
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      const offset=clock.value-park.time
      park.open=false;park.time=9-offset
      for(const o of park.items)o.clock=o.batch=0
      park.people.length=0
      for(let row=0;row<24;row++)for(let lane=0;lane<5;lane++){
        const sign=lane%2?1:-1
        park.people.push({x:(lane-2)*.71,z:24+row*.93+.14*lane,yaw:sign>0?0:Math.PI,state:'walk',path:[],outfit:(row+lane)%5,happy:80})
      }
      const first=views.values().next().value,detail=first.detail,draw=renderer.render
      const samples=[
       ['all',0,6,51,0,1,34],['front',0,1.74,42,0,1.4,30],['cross',0,1.74,35,10,1.55,35],
       ['back',0,1.74,28,0,1.5,40],['low',.65,1,39,0,1.2,24],['edge',-1.6,1.74,35,1,1.74,30],
       ['dusk',0,1.74,35,4,1.6,30],['night',0,1.74,35,4,1.6,30]]
      const rows=[],gl=renderer.getContext(),pixel=new Uint8Array(4)
      let phase=0
      first.detail=()=>{
        const [name,x,y,z,tx,ty,tz]=samples[0]
        const next=name==='night'?2:name==='dusk'?1:0
        if(next!==phase){document.querySelector('#sun').click();phase=next}
        cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);detail(cam.position.distanceTo(first.root.position))
      }
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          if(camera!==cam)return draw.call(this,scene,camera)
          const name=samples.shift()[0],ms=[]
          for(let j=0;j<(['all','front','cross'].includes(name)?5:1);j++){
            const start=performance.now()
            draw.call(this,scene,camera)
            gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
            if(j>0)ms.push(performance.now()-start)
          }
          rows.push({name,ms,people:park.people.length,cam:cam.matrixWorld.toArray(),time:clock.value,calls:this.info.render.calls,triangles:this.info.render.triangles,png:this.domElement.toDataURL().split(',')[1]})
          if(!samples.length){this.render=draw;first.detail=detail;resolve(rows)}
        }
      })
    }""")
    for r in rows:(out/(r['name']+'.png')).write_bytes(base64.b64decode(r.pop('png')))
    (out/'data.json').write_text(json.dumps(rows,indent=2)+'\n')
    assert not errors,errors
    b.close()
