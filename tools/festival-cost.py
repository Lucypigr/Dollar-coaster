"""Measure submission separately from blocking readback. 844x390 SwiftShader."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,os
probe="""
window.mixInit=s=>{
 park=validate(JSON.parse(s));update();speed=0;acc=0;dist=107;focus.set(0,1,0);pitch=.89;yaw=-.4;hud();
 let seed=71;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32
}
window.mixFrame=()=>{
 const start=performance.now();spacing.remember(park);step(park,net,.2);const sim=performance.now()-start;
 frame(last);const submit=performance.now()-start-sim;
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 const {calls,triangles}=renderer.info.render
 return {people:park.people.length,sim,submit,elapsed:performance.now()-start,calls,triangles,error:gl.getError(),heap:performance.memory?.usedJSHeapSize}
}
"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-precise-memory-info'])
 p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
 p.add_init_script('''{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)}''')
 def patch(route):
  r=route.fetch();route.fulfill(response=r,body=r.text()+'\n'+probe)
 p.route('**/main.ts*',patch)
 p.goto(os.getenv("PARK_URL","http://127.0.0.1:5162"),wait_until="networkidle")
 p.wait_for_function('window.mixInit&&debugPark().stone.lightMap.image?.width===1024')
 p.evaluate("mixInit",Path(sys.argv[1]).read_text())
 rows=[p.evaluate('mixFrame()') for _ in range(15)][3:]
 assert all(r['error']==0 for r in rows)
 if len(sys.argv)>2:p.screenshot(path=sys.argv[2])
 print(json.dumps(rows,indent=2))
 b.close()
