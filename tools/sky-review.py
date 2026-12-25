"""Replay fixed sun, cross-light, and low horizon views for every phase."""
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
      const {cam,renderer,park,views}=debugPark(),{clock}=await import('/finishes.ts')
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      park.open=false;park.people.length=0
      const first=views.values().next().value,detail=first.detail,draw=renderer.render,rows=[]
      let phase=0
      const viewsAt=['day','dusk','night'].flatMap((phase,k)=>[
        [phase+'-gate',k,0,1.69,36,0,12,4,9],
        [phase+'-cross',k,0,28,2,-30,39,15,9],
        [phase+'-sun',k,-8,17,-12,16,17+[35,13.5,27.5][k],13,9],
        [phase+'-drift',k,0,28,2,-30,39,15,69]])
      if(film){
        document.querySelector('#sun').click();phase=1
        viewsAt.length=0
        for(let i=0;i<=30;i++)viewsAt.push(['wind'+String(i).padStart(2,'0'),1,0,28,2,-30,39,15,9+i*2])
      }
      first.detail=()=>{
        const [name,k,x,y,z,a,b,c,t]=viewsAt[0]
        if(k!==phase){document.querySelector('#sun').click();phase=k}
        park.time=t
        cam.position.set(x,y,z);cam.lookAt(a,b,c)
        detail(cam.position.distanceTo(first.root.position))
      }
      return new Promise(resolve=>{
        renderer.render=function(scene,camera){
          draw.call(this,scene,camera)
          if(camera!==cam)return
          const [name]=viewsAt.shift()
          rows.push({name,phase,time:clock.value,cam:cam.matrixWorld.toArray(),png:this.domElement.toDataURL().split(',')[1]})
          if(!viewsAt.length){this.render=draw;first.detail=detail;resolve(rows)}
        }
      })
    }""","--film" in sys.argv)
    for r in rows:(out/(r['name']+'.png')).write_bytes(base64.b64decode(r.pop('png')))
    (out/'sky.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    b.close()

if '--film' in sys.argv:
    assert [r['time'] for r in rows]==list(range(9,70,2))
    assert all(r['cam']==rows[0]['cam'] for r in rows)
    assert len({(out/(r['name']+'.png')).read_bytes() for r in rows})==len(rows)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','6','-i',str(out/'wind%02d.png'),'-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(out/'wind.mp4')],check=True)
