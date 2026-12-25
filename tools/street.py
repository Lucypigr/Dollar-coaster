"""Compare the same 25 posed walkers at three distances, using the game's camera."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
 p.set_default_timeout(120000)
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.goto(sys.argv[2],wait_until='networkidle')
 p.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
 p.evaluate("""()=>{
   for(let i=0;i<3;i++)document.querySelector('#speed').click()
   const {park,views,cam}=debugPark(),v=views.values().next().value,refresh=v.detail
   park.people.length=0;park.time=11
   for(let j=0;j<25;j++)park.people.push({state:'walk',happy:70,path:[],x:(j%5-2)*.7,z:35-Math.floor(j/5)*.98,outfit:(j+Math.floor(j/5))%5})
   window.distanceView=d=>v.detail=()=>{
     cam.position.set(0,2.25,35+d)
     cam.lookAt(0,1,34)
     refresh(cam.position.distanceTo(v.root.position))
   }
 }""")
 data={}
 for d in [4,14]:
  p.evaluate('d=>distanceView(d)',d)
  p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
  p.screenshot(path=out/('street%d.jpg'%d),quality=96)
  data[d]=p.evaluate('()=>{const {renderer,cam}=debugPark();return {matrix:cam.matrixWorld.elements,...renderer.info.render}}')
  print(d,data[d]['triangles'],flush=True)
 assert not errors,errors
 (out/'street.json').write_text(json.dumps(data,indent=2))
 b.close()
