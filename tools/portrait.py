"""Fixed inspection angles in the live demo. Posed figures are for mesh review only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width':960,'height':600},has_touch=True)
    page.set_default_timeout(120000)
    errors = []
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.goto(sys.argv[2],wait_until='networkidle')
    page.get_by_text('漫遊',exact=True).tap()
    for _ in range(3): page.locator('#speed').tap()
    page.wait_for_function("document.querySelector('#speed').textContent==='Ⅱ'")
    page.wait_for_function('debugPark().stone.lightMap.image?.width===1024')
    page.evaluate("""()=>{
      const {park,views,renderer,cam}=debugPark(), b=park.items.find(b=>b.k===3), ride=views.get(b.id)
      const p=ride.seats[0].parent,detail=ride.detail
      window.setShot=(name)=>{
        park.people.length=0;park.time=10
        if(name==='portrait')for(let j=0;j<3;j++)park.people.push({state:'walk',happy:80,path:[],x:(j-1)*.83,z:44,outfit:j+1})
        if(name==='rider'){
          b.batch=1;b.clock=b.cycle*.5+5
          park.people.push({state:'ride',happy:80,target:b.id,seat:0,outfit:1})
        }
        ride.detail=()=>{
          {
            detail(2)
            const portrait=name==='portrait',seat=name==='rider'
            cam.position.copy(portrait ? cam.position.clone().set(0,1.49,46.05) :
                p.localToWorld(cam.position.clone().set(.8,seat?.7:.4,3.1)))
            cam.lookAt(portrait ? cam.position.clone().set(0,1.32,44) :
                p.localToWorld(cam.position.clone().set(.03,seat?.39:.16,0)))
          }

        }
      }
    }""")
    for name in ['portrait','carving','rider']:
        page.evaluate('(name)=>window.setShot(name)',name)
        page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))')
        page.screenshot(path=out/(name+'.jpg'),quality=96)
        print(name,flush=True)
    assert not errors,errors
    browser.close()
