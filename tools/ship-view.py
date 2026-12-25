"""Compare head turns from the same seat. Test the original anchor at three phases."""
from pathlib import Path
import sys,base64,json
from playwright.sync_api import sync_playwright
root=Path(sys.argv[2]);root.mkdir(parents=True,exist_ok=True)
full='--full' in sys.argv
angles=[float(a) for a in sys.argv[3:] if a!='--full']
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':844,'height':500},has_touch=True)
    page.set_default_timeout(120000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(sys.argv[1],wait_until='networkidle')
    page.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    rows=page.evaluate("""async ([angles,full])=>{
        const {clock}=await import('/finishes.ts')
        const {park,cam,views,renderer}=debugPark()
        for(let i=0;i<3;i++)document.querySelector('#speed').click()
        const offset=clock.value-park.time;park.open=false;park.people.length=0;park.time=9-offset
        const b=park.items.find(o=>o.k===6),ride=views.get(b.id),eye=ride.seats[0],tick=ride.tick
        const first=views.values().next().value,detail=first.detail,draw=renderer.render
        const samples=[0,.45,.55].flatMap(t=>angles.map(yaw=>({t,yaw}))),rows=[]
        if(full){
          for(let i=1;i<ride.seats.length;i++)park.people.push({state:'ride',target:b.id,seat:i,outfit:i%5,happy:80})
          b.batch=ride.seats.length
        }
        ride.tick=()=>{
          if(full)b.clock=5+offset+(1-Math.max(.01,samples[0].t))*b.cycle
          tick(samples[0].t*ride.duration)
        }
        first.detail=()=>{
            eye.getWorldPosition(cam.position);eye.getWorldQuaternion(cam.quaternion)
            cam.rotateY(samples[0].yaw);if(full&&samples[0].yaw<0)cam.rotateX(.085);detail(cam.position.distanceTo(first.root.position))
        }
        return new Promise(resolve=>{
            renderer.render=function(scene,camera){
                draw.call(this,scene,camera)
                if(camera!==cam)return
                rows.push({...samples.shift(),pos:cam.position.toArray(),jpg:this.domElement.toDataURL('image/jpeg',.96).split(',')[1]})
                if(!samples.length){this.render=draw;first.detail=detail;ride.tick=tick;resolve(rows)}
            }
        })
    }""",[angles,full])
    for r in rows:
        (root/f"{r['t']}-{r['yaw']}.jpg").write_bytes(base64.b64decode(r.pop('jpg')))
    (root/'poses.json').write_text(json.dumps(rows)+'\n')
    assert not errors,errors
    browser.close()
