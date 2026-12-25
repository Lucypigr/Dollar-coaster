"""Deterministic full-load cycle samples. Actual touch boarding is tested separately."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,base64
root=Path(sys.argv[1]);root.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=browser.new_page(viewport={'width':844,'height':500},has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text[:500]) if e.type=='error' and 'THREE' in e.text else None)
    p.set_default_timeout(150000)
    p.goto(sys.argv[2],wait_until='networkidle')
    p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    shots=[]
    for k,phases in [(6,[0,.45,.5,.55,.27,.75,1]),(5,[0,.25,.5,.75,1])]:
        for mode in ['seat','side','joint']:
            for t in (phases if mode=='seat' else ([0,.45,.55] if mode=='side' else [.48])):
                shots.append([k,mode,t])
    if '--both' in sys.argv or '--gate' in sys.argv:
        if '--both' not in sys.argv:shots=[]
        shots+=[[k,'gate',t] for k in [5,6] for t in [.24,.35,.5,.65,.83,.95,1]]
    p.evaluate("""async()=>{
      const {clock}=await import('/finishes.ts')
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      const {renderer,cam,views,park}=debugPark()
      const first=views.values().next().value,detail=first.detail,draw=renderer.render
      const items=[5,6].map(k=>park.items.find(o=>o.k===k))
      const ticks=items.map(b=>views.get(b.id).tick)
      const offset=clock.value-park.time;park.open=false;park.time=9-offset
      window.series=shots=>new Promise(resolve=>{
        let index=0,records=[],eye,b,ride,phase,mode
        const prepare=()=>{
          const [k,m,t]=shots[index]
          mode=m;phase=t
          for(const o of items){o.clock=o.batch=0;views.get(o.id).tick=ticks[o.k-5]}
          b=items[k-5];ride=views.get(b.id);eye=ride.seats[0]
          b.batch=ride.seats.length;b.clock=(1-phase)*b.cycle+offset+(k===5?6:5)
          ride.tick=()=>ticks[k-5](phase*b.cycle)
          if(mode==='gate'){
            b.batch=1;b.clock=b.cycle+(k===5?6:5)*(2-phase)+offset
            ride.tick=()=>ticks[k-5](0)
          }
          park.people.length=0
          for(let i=mode==='seat'?1:0;i<b.batch;i++)park.people.push({state:'ride',target:b.id,seat:i,outfit:i%5,happy:80})
        }
        prepare()
        first.detail=()=>{
          detail(3)
          const point=(x,y,z)=>ride.root.localToWorld(cam.position.clone().set(x,y,z))
          const seat=(x,y,z)=>eye.localToWorld(cam.position.clone().set(-x,y,-z))
          if(mode==='seat'){
            eye.getWorldPosition(cam.position);eye.getWorldQuaternion(cam.quaternion)
            cam.rotateY(b.k===5?-.67:.78);if(b.k===5)cam.rotateX(-.08)
          }else if(mode==='gate'){
            cam.position.copy(b.k===5?point(4,3,8.4):point(5.4,6,6.8))
            cam.lookAt(b.k===5?point(0,2.45,5.1):point(2.4,5,2.8))
          }else if(mode==='side'){
            cam.position.copy(point(6,8,21));cam.lookAt(point(0,5,0))
          }else{
            cam.position.copy(seat(.95,.12,1.03));cam.lookAt(seat(0,-.42,.04))
          }
        }
        renderer.render=function(scene,camera){
          draw.call(this,scene,camera)
          if(camera!==cam)return
          const name=shots[index].join('-')
          records.push({name,time:clock.value,eye:[...eye.matrixWorld.elements],camera:[...cam.matrixWorld.elements],
            image:this.domElement.toDataURL('image/jpeg',.95).split(',')[1]})
          if(++index===shots.length){this.render=draw;resolve(records)}
          else prepare()
        }
      })
    }""")
    records=p.evaluate('s=>series(s)',shots)
    for r in records:
        assert abs(r['time']-9)<1e-6,r['time']
        folder=root
        if '--both' in sys.argv and '-gate-' in r['name']:
            folder=root.parent/('approachOld' if root.name=='old' else 'approach')
            folder.mkdir(exist_ok=True)
        (folder/(r['name']+'.jpg')).write_bytes(base64.b64decode(r.pop('image')))
    assert not errors,errors
    if '--both' in sys.argv:
        (folder/'trace.json').write_text(json.dumps(records[-14:])+'\n')
        records=records[:-14]
    (root/'trace.json').write_text(json.dumps(records)+'\n')
    print(len(records))
    browser.close()
