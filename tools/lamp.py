"""Move, remove and restore a lamp at night with the simulation paused for visual comparison."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
out=Path(sys.argv[1])
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':844,'height':500},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda e:print(e.text[:600],flush=True) if e.type=='error' else None)
 p.set_default_timeout(180000)
 p.goto(sys.argv[2],wait_until='networkidle')
 def tap(t):p.get_by_text(t,exact=True).first.tap()
 def point(x,z):
  xy=p.evaluate('''([x,z])=>{let {cam}=debugPark(),pt=cam.position.clone().set(x,0,z).project(cam);return [(pt.x+1)*innerWidth/2,(1-pt.y)*innerHeight/2]}''',[x,z])
  p.touchscreen.tap(*xy)
 def shot(n):
  p.wait_for_function('document.querySelector("aside").hidden')
  p.screenshot(path=out/(n+'.jpg'),quality=95)
  print(n,flush=True)
 for _ in range(3):p.locator('#speed').tap()
 p.wait_for_function("document.querySelector('#speed').textContent==='Ⅱ'")
 for _ in range(2):p.locator('#sun').tap()
 checks={}
 def verify(label):
  shot(label)
  checks[label]=p.evaluate("""()=>{
   const {views,park}=debugPark(),scene=views.values().next().value.root.parent
   const pool=scene.children.find(c=>c.isInstancedMesh&&c.geometry.type==='PlaneGeometry'&&c.geometry.parameters.width===11)
   const stamps=Array.from({length:pool.count},(_,i)=>[pool.instanceMatrix.array[i*16+12],pool.instanceMatrix.array[i*16+14]])
   const lamps=park.items.filter(b=>b.k===12).map(b=>[b.x,b.z])
   return {stamps,lamps,visible:pool.visible}
  }""")
  r=checks[label]
  assert r['visible'] and sorted(r['stamps'])==sorted(r['lamps']),r
 verify('placed')
 point(-4,24);tap('移動');point(-8,24);tap('確認');tap('關閉')
 verify('moved')
 assert [-8,24] in checks['moved']['lamps'] and [-4,24] not in checks['moved']['lamps']
 point(-8,24);tap('拆除')
 verify('removed')
 assert len(checks['removed']['lamps'])==len(checks['placed']['lamps'])-1
 tap('↶ 復原');tap('↶ 復原')
 verify('restored')
 assert checks['restored']==checks['placed']
 (out/'lights.json').write_text(json.dumps(checks))
 assert not errors,errors
 b.close()
