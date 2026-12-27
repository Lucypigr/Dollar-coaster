"""Compare matching saves at a stationary camera, including dynamic crowd submission."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,statistics
source,out=map(Path,sys.argv[1:3])
flow="--flow" in sys.argv
out.mkdir(exist_ok=True,parents=True)
probe="""
window.sceneForCost=(s,d)=>{
 load(s); if(park.people.length!==JSON.parse(s).people.length)throw Error("bad fixture")
 let seed=830
 const random=Math.random
 Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32
 if(d===29){Math.random=()=>.99;step(park,net)}
 else for(let i=0;i<55;i++)step(park,net)
 Math.random=random;speed=0;acc=0;dist=d;yaw=-.32;pitch=.61;focus.set(0,0,0)
 if(d===29){yaw=0;pitch=1.31;focus.z=30}
 hud()
 if(!document.querySelector("#stats").textContent.includes("♟ "+park.people.length+"　"))throw Error("stale guest count")
}
window.drawCost=()=>{
 const start=performance.now()
 frame(last)
 const submit=performance.now()-start
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 return {ms:performance.now()-start,submit,people:park.people.length,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,error:gl.getError()}
}
"""
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 for version,url in zip(['before','after'],sys.argv[3:]):
  page=browser.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
  page.set_default_timeout(90000)
  page.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
  def patch(route):
   r=route.fetch();route.fulfill(response=r,body=r.text()+'\n'+probe)
  page.route('**/main.ts*',patch)
  page.goto(url,wait_until='networkidle')
  page.wait_for_function('window.drawCost && debugPark().stone.lightMap.image?.width===1024')
  for name in (['park52','park100','park155'] if flow else ['demo','big']):
   s=json.loads((source/(name+'.json')).read_text())
   if name=='big':s=s[0]
   page.evaluate('([s,d])=>sceneForCost(s,d)',[json.dumps(s),29 if flow else 190 if name=='big' else 104])
   rows=[page.evaluate('drawCost()') for _ in range(14 if flow else 7)][2:]
   assert all(not r["error"] and (r["people"]==len(s["people"]) if flow else r["people"]>=100) for r in rows)
   print(version,name,{k:round(statistics.median(r[k] for r in rows),2) for k in rows[0]})
   page.screenshot(path=out/(version+'-'+name+'.jpg'))
   (out/(version+'-'+name+'.json')).write_text(json.dumps(rows,indent=1)+'\n')
  page.close()
 browser.close()
