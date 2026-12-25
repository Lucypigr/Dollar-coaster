"""Render paused inspection angles. No production camera shortcuts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
    p.set_default_timeout(150000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack))
    p.goto(sys.argv[2],wait_until='networkidle')
    p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    p.evaluate("""()=>{
      for(let i=0;i<3;i++)document.querySelector('#speed').click()
      const {park,cam,views}=debugPark()
      park.people.length=0
      const train=views.get(park.items.find(o=>o.k===1).id)
      const detail=train.detail, car=train.seats[0].parent
      window.inspectView=([phase,x,y,z,a,b,c])=>{
        train.detail=()=>{
          train.tick(phase*train.duration);detail(3)
          car.updateWorldMatrix(true,false)
          const at=(i,j,k)=>car.localToWorld(cam.position.clone().set(i,j,k))
          cam.position.copy(at(x,y,z));cam.lookAt(at(a,b,c))
        }
      }
    }""")
    data={}
    for name,view in [('bow',[0,2.8,1.48,3.5,0,.65,0]),('wheel',[.32,2.1,.31,1,.6,.33,.15]),('turn',[.65,3.7,2.6,2,0,.65,-2]),('rear',[0,-.46,1.84,-2.48,-.46,.95,2])]:
        p.evaluate('v=>inspectView(v)',view)
        p.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
        p.screenshot(path=out/(name+'.jpg'),quality=96)
        data[name]=p.evaluate('()=>{const {cam,renderer}=debugPark();return {camera:cam.matrixWorld.elements,...renderer.info.render}}')
        print(name,data[name]['calls'],flush=True)
    assert not errors,errors
    (out/'draw.json').write_text(json.dumps(data,indent=2))
    b.close()
