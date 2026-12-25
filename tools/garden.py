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
      const first=views.values().next().value, detail=first.detail
      window.inspectView=([x,y,z,a,b,c])=>{
        first.detail=()=>{
          cam.position.set(x,y,z);cam.lookAt(a,b,c)
          detail(cam.position.distanceTo(first.root.position))
        }
      }
    }""")
    data={}
    for name,view in [('park',[6,57,67,0,0,0]),('border',[-4.4,1.54,22.9,-4,.76,20]),('lamps',[-.1,1.74,27,-5,3.75,23]),('dusk',None),('night',None)]:
        if view:p.evaluate('v=>inspectView(v)',view)
        else:p.locator('#sun').tap()
        p.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
        p.screenshot(path=out/(name+'.jpg'),quality=96)
        data[name]=p.evaluate('()=>{const {park,renderer,cam}=debugPark();return {matrix:cam.matrixWorld.elements,guests:park.people.length,...renderer.info.render}}')
        assert data[name]['guests']==0
        print(name,data[name]['triangles'],flush=True)
    assert not errors,errors
    (out/'draw.json').write_text(json.dumps(data,indent=2))
    b.close()
