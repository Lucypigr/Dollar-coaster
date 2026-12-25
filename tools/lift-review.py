"""Compare the same drop carriage through ascent, braking and return."""
from pathlib import Path
import sys,base64,json,subprocess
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
    rows=p.evaluate("""async film=>{
      const {cam,renderer,park,views}=debugPark()
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      park.open=false;park.people.length=0;park.time=9
      const tower=park.items.find(o=>o.k===4),v=views.get(tower.id),base=v.root.children[0]
      const first=views.values().next().value,detail=first.detail,draw=renderer.render,rows=[],tick=v.tick
      const shots=[
       ['landing',0,5,2.1,6.4,0,1.44,0],
       ['platform',0,1.8,2.05,4.2,0,1.22,1.84],
       ['under',.45,4,-3,4,0,-.2,0],
       ['rail',.42,3.7,-1.6,.7,1.3,-.3,0],
       ['top',.7,4,4.7,4,0,.4,0],
       ['oblique',.55,5,1.2,5,0,.2,0],
       ['drop',.86,-6,-3,4,0,.4,0],
       ['return',1,-5,1.4,5,0,.4,0],
       ['far',.63,36,-7,34,0,-9,0],
       ['dusk',.46,-4,-2,6,0,.3,0],
       ['night',.46,-4,-2,6,0,.3,0]]
      if(!film)shots.unshift(["warmup",...shots[0].slice(1)])
      if(film){
        shots.length=0
        for(let i=0;i<=40;i++)shots.push(['frame'+String(i).padStart(2,'0'),i/40,3.65,.77,4.03,0,.22,0])
      }
      v.tick=()=>tick(v.duration*shots[0][1])
      first.detail=()=>{
        const [name,f,x,y,z,tx,ty,tz]=shots[0]
        if(name==='dusk'||name==='night')document.querySelector('#sun').click()
        const h=v.seats[0].parent.parent.position.y
        const point=(x,y,z)=>base.localToWorld(cam.position.clone().set(x,y+h,z))
        cam.position.copy(point(x,y,z));cam.lookAt(point(tx,ty,tz))
        detail(cam.position.distanceTo(first.root.position))
      }
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          draw.call(this,scene,camera)
          if(camera!==cam)return
          const [name,f]=shots.shift()
          rows.push({name,f,height:v.seats[0].parent.parent.position.y,cam:cam.matrixWorld.toArray(),calls:this.info.render.calls,triangles:this.info.render.triangles,png:this.domElement.toDataURL().split(',')[1]})
          if(!shots.length){this.render=draw;first.detail=detail;v.tick=tick;resolve(rows)}
        }
      })
    }""","--film" in sys.argv)
    for r in rows:(out/(r['name']+'.png')).write_bytes(base64.b64decode(r.pop('png')))
    (out/'poses.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    b.close()
