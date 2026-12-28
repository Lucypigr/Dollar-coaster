"""Measure submission separately from blocking readback. 844x390 SwiftShader."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,os
probe="""
window.mixInit=s=>{
 park=validate(JSON.parse(s));update();speed=0;acc=0;dist=107;focus.set(0,1,0);pitch=.89;yaw=-.4;hud();
 let seed=71;Math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32
}
window.shopInit=raw=>{
 mode="管理";phase=0;light();mixInit(raw);
 const b=park.items.at(-1);
 if(b.k<31||b.k>37)throw Error("service fixture");
 const large=types[b.k][1]>1;
 focus.set(b.x,large?4:2.7,b.z);dist=large?26:10.8;pitch=.49;yaw=-.45;
};
window.showInit=raw=>{
 mode="管理";phase=0;light();mixInit(raw);
 const b=park.items.at(-1);
 Math.random=()=>.99;
 spacing.remember(park);step(park,net,.2);
 if(![18,22,25,26,27,28,29].includes(b.k)||!b.clock)throw Error("dispatch");
 enter(b.id);speed=0;
 const middle=b.clock/2,steps=Math.floor(middle*5)-15;acc=middle-(steps+15)*.2;
 for(let i=0;i<steps;i++){spacing.remember(park);step(park,net,.2)}
};
window.nightFrame=phaseIndex=>{
 const b=park.items.at(-1);
 if(mode!=="乘坐"||Math.abs(ridePhase(b,acc)/b.cycle-.5)>.001)throw Error("phase");
 phase=phaseIndex;light();hud();frame(last);
 if(gl.getError())throw Error("draw");
};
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
 if len(sys.argv)>3 and os.getenv("COST_STORES"):
  for k in range(31,38):
   p.evaluate("shopInit",(Path(sys.argv[3])/f'queue{k}.json').read_text())
   rows=[p.evaluate('mixFrame()') for _ in range(15)][3:]
   assert all(r['error']==0 for r in rows)
   base=Path(sys.argv[2]).with_suffix('')
   Path(f"{base}-{k}.json").write_text(json.dumps(rows,indent=2)+'\n')
   p.screenshot(path=f"{base}-{k}.jpg",quality=92)
 elif len(sys.argv)>3:
  for k in [int(k) for k in os.getenv("COST_RIDES","27,29").split(",")]:
   p.evaluate("showInit",(Path(sys.argv[3])/f'queue{k}.json').read_text())
   rows=[p.evaluate('mixFrame()') for _ in range(15)][3:]
   assert all(r['error']==0 for r in rows)
   base=Path(sys.argv[2]).with_suffix('')
   Path(f"{base}-{k}.json").write_text(json.dumps(rows,indent=2)+'\n')
   for phase in range(3):
    p.evaluate('nightFrame',phase)
    p.screenshot(path=f"{base}-{k}-{phase}.jpg",quality=92)
 b.close()
