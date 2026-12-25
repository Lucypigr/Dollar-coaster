"""Warm the WebGL models, then repeat the same real import and inspect resource counts."""
from pathlib import Path
import sys, json, subprocess
from playwright.sync_api import sync_playwright

data=json.loads(subprocess.check_output(['node','tools/fixture.mjs']))
data['open']=False
fixture=json.dumps(data).encode()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
    page.set_default_timeout(180000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(sys.argv[1], wait_until='networkidle')
    page.wait_for_function("debugPark().stone.lightMap.image?.width===1024")
    rows=[]
    for i in range(4):
        page.locator('#menu').tap()
        page.evaluate('void (window.previousPark=debugPark().park)')
        page.locator('#file').set_input_files({'name':'crowd.json','mimeType':'application/json','buffer':fixture})
        page.wait_for_function('previousPark!==debugPark().park && document.querySelector("aside").hidden')
        rows.append(page.evaluate("""async()=>{
          window.previousPark=null
          const {renderer:r,views,park}=debugPark()
          const coaster=views.get(park.items.find(b=>b.k===1).id)
          const bodies=coaster.seats.filter((_,i)=>!(i%2)).map(s=>s.parent.children.find(c=>c.isMesh))
          for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)
          return {geometries:r.info.memory.geometries,textures:r.info.memory.textures,
            cars:bodies.length,unique:new Set(bodies.map(b=>b.geometry)).size,gl:r.getContext().getError()}
        }"""))
    Path(sys.argv[2]).write_text(json.dumps(rows,indent=2)+'\n')
    print(rows,errors)
    assert not errors and all(r['cars']==4 and r['unique']==1 and not r['gl'] for r in rows)
    assert rows[-1]['geometries']<=rows[1]['geometries']
    browser.close()
