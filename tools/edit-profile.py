"""Profile a fixed simulation instant during road edits on a local Vite server.
The probe is appended to the test page response only. No production hooks.
"""
import base64,json,subprocess,sys,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
url=sys.argv[1]
out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
fixture=subprocess.check_output(["node","tools/fixture.mjs"]).decode()
probe="""
window.editProbe=(op,source)=>{
 const buildings=park.items.length,rides=[...views.values()].map(v=>v.root.id);
 const click=label=>{
  const b=[...document.querySelectorAll("button")].find(b=>b.innerText===label)
  if(!b)throw Error(label)
  b.click()
 };
 const startTime=performance.now();
 if(op==="load"){load(source);speed=0;last=1000;acc=0;}
 if(op==="add"){start(0);tap(4,48);commit();reset();}
 if(op==="remove"){tap(4,48);click("拆除");}
 const edit=performance.now()-startTime;
 if((op==="add"||op==="remove")&&park.items.length!==buildings+(op==="add"?1:-1))throw Error(op);
 frame(1000);
 const info=renderer.info;
 const gl=renderer.getContext();
 gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 return {op,edit,guests:park.people.length,history:history.length,tiles:net.reach.size,
  kept:rides.filter((id,i)=>id===[...views.values()][i]?.root.id).length,
  ...info.memory,programs:info.programs.length,calls:info.render.calls,triangles:info.render.triangles,
  shot:op==="load"||op==="add"&&history.length===1?renderer.domElement.toDataURL().split(',')[1]:null,
  error:gl.getError()}
};
"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--enable-precise-memory-info"])
 page=b.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True)
 page.set_default_timeout(150000)
 page.add_init_script("""{
   const raf=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb)
 }""")
 def patch(route):
  response=route.fetch()
  route.fulfill(response=response,body=response.text()+'\n'+probe)
 page.route("**/main.ts*",patch)
 errors=[]
 page.on("pageerror",lambda e:errors.append(str(e)))
 page.on("console",lambda e:errors.append(e.text[:300]) if e.type=="error" else None)
 page.goto(url,wait_until="networkidle")
 page.wait_for_function("window.editProbe && debugPark().stone.lightMap.image?.width===1024")
 cdp=page.context.new_cdp_session(page)
 def memory():
  data=cdp.send("Runtime.getHeapUsage")
  return [data[k] for k in ("usedSize","backingStorageSize")]
 rows=[]
 for i,op in enumerate(["load"]+["add","remove"]*15):
  row=page.evaluate("([op,s])=>window.editProbe(op,s)",[op,fixture if i==0 else None])
  shot=row.pop("shot")
  if shot:(out/(op+'.png')).write_bytes(base64.b64decode(shot))
  row["before"]=memory()
  if i in (0,2,10,18,24,30):
   cdp.send("HeapProfiler.collectGarbage")
   row["after"]=memory()
   print(i,row,flush=True)
  rows.append(row)
  (out/'samples.json').write_text(json.dumps(rows,indent=1)+'\n')
  assert not errors and row["guests"]==120 and not row["error"],errors
  assert row["tiles"]==rows[0]["tiles"]+i%2
 print('median edit ms',statistics.median(r['edit'] for r in rows[1:]))
 b.close()
