"""Seat-relative inspection views. Fixtures place a passenger without testing boarding."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
 p.set_default_timeout(120000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(e.stack))
 p.goto(sys.argv[2],wait_until='networkidle')
 p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
 p.evaluate("""()=>{
   for(let i=0;i<3;i++)document.querySelector('#speed').click()
   const {cam,park,views}=debugPark(),first=views.values().next().value,detail=first.detail
   let previous=null,original=null
   window.inspectGrip=([k,phase,x,y,z])=>{
     if(previous){previous.clock=0;previous.batch=0;views.get(previous.id).tick=original}
     const item=park.items.find(o=>o.k===k),ride=views.get(item.id),seat=ride.seats[0]
     previous=item;original=ride.tick;ride.tick=()=>original(item.cycle*phase);item.batch=1;item.clock=item.cycle*(1-phase)+[0,4,5,5,4,6,5][k]
     park.people.length=0
     park.people.push({state:'ride',target:item.id,seat:0,outfit:1,happy:80})
     first.detail=()=>{
       detail(3)
       const point=(a,b,c)=>seat.localToWorld(cam.position.clone().set(-a,b,-c))
       cam.position.copy(point(x,y,z));cam.lookAt(point(0,-.41,.18))
     }
   }
 }""")
 data={}
 for name,view in [('coaster',[1,.28,1.26,-.13,1.17]),('mount',[3,.5,1.65,-.12,.75]),('tower',[4,.45,.87,-.04,1.24]),('swing',[5,.41,.97,-.1,1.19]),('boat',[6,.38,.91,-.21,.94]),('wheel',[2,.48,.58,-.05,.83])]:
  p.evaluate('v=>inspectGrip(v)',view)
  p.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
  p.screenshot(path=out/(name+'.jpg'),quality=95)
  data[name]=p.evaluate('()=>debugPark().cam.matrixWorld.elements')
  print(name,flush=True)
 assert not errors,errors
 (out/'camera.json').write_text(json.dumps(data,indent=2))
 b.close()
