"""Count actual WebGL submissions including the pass reset by three.js r180."""
from pathlib import Path
import base64,json,subprocess,sys
from playwright.sync_api import sync_playwright
fixture=subprocess.check_output(["node","tools/fixture.mjs"])
out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    p=browser.new_page(viewport={"width":844,"height":390},is_mobile=True,has_touch=True)
    p.set_default_timeout(180000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text[:300]) if e.type=='error' or 'GL_INVALID' in e.text else None)
    # Pin only the simulation frame clock, including its initial timestamp.
    # Wall-time intervals here are diagnostic only, not an FPS benchmark.
    p.add_init_script("""{
        const raf=requestAnimationFrame.bind(window), now=performance.now.bind(performance);
        performance.now=()=>1000;
        addEventListener('DOMContentLoaded',()=>performance.now=now,{once:true});
        window.requestAnimationFrame=cb=>raf(cb.name==='frame'?()=>cb(1000):cb);
    }""")
    p.goto(sys.argv[1],wait_until="networkidle")
    p.locator('#menu').tap()
    p.locator('#file').set_input_files({"name":"crowd.json","mimeType":"application/json","buffer":fixture})
    p.wait_for_function('debugPark().park.people.length>=100 && debugPark().stone.lightMap.image?.width===1024')
    rows=p.evaluate("""async()=>{
      const {renderer:r,cam,park,views}=debugPark(),gl=r.getContext()
      for(let i=0;i<3;i++) document.querySelector('#speed').click()
      const {clock}=await import('/finishes.ts')
      park.open=false;park.time=50
      const saved=JSON.parse(window.saved);park.people=saved.people;park.items.forEach((b,i)=>Object.assign(b,saved.items[i]))
      const draw=r.render, submit=r.renderBufferDirect, result=[]
      const phases=['day','dusk','night']
      let frame=0,last=performance.now(),row
      const labels=new Map()
      for(const b of park.items)views.get(b.id)?.root.traverse(o=>labels.set(o,'item-'+b.k))

      r.renderBufferDirect=function(camera,scene,geo,mat,obj,group){
        const stats=this.info.render,t=stats.triangles,n=stats.calls
        submit.apply(this,arguments)
        if(!row)return
        const pass=camera===cam?'main':'shadow'
        row[pass].calls+=stats.calls-n
        row[pass].triangles+=stats.triangles-t
        if(row.i===4){
          const name=labels.get(obj)||obj.name||obj.material.name||obj.material.type
          const id=[name,obj.count??1,geo.attributes.position.count,Object.keys(geo.attributes).join(',')].join('/')
          const cost=row[pass].objects??={}
          cost[id]=(cost[id]||0)+stats.triangles-t
        }
      }
      return new Promise(resolve=>{
        r.render=function(scene,camera){
          if(camera!==cam)return draw.apply(this,arguments)
          const phase=phases[Math.floor(frame/5)],i=frame%5
          row={phase,i,clock:clock.value,guests:park.people.length,main:{calls:0,triangles:0},shadow:{calls:0,triangles:0}}
          draw.apply(this,arguments)
          const now=performance.now()
          row.interval=now-last;last=now
          if(i===4||i===2)row.image=this.domElement.toDataURL().split(',')[1]
          row.error=gl.getError()
          result.push(row);row=null;frame++
          if(frame===15){r.render=draw;r.renderBufferDirect=submit;resolve(result)}
          else if(i===4)document.querySelector('#sun').click()
        }
      })
    }""".replace("JSON.parse(window.saved)",json.dumps(json.loads(fixture))))
    for row in rows:
        if 'image' in row:(out/(row['phase']+str(row['i'])+'.png')).write_bytes(base64.b64decode(row.pop('image')))
    (out/'draw.json').write_text(json.dumps(rows,indent=2)+'\n')
    print(rows[3])
    assert all(abs(r["clock"]-50)<1e-7 for r in rows)
    assert not errors and not any(r['error'] for r in rows),errors
    browser.close()
