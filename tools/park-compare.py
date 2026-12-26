"""A/B the stationary instance hooks in one fixed local 120-guest park."""
import base64,json,subprocess,sys,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
url=sys.argv[1]
out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
fixture=subprocess.check_output(["node","tools/fixture.mjs"]).decode()
if "custom" in sys.argv:
 source=json.loads(fixture)
 coaster=next(b for b in source['items'] if b['k']==1)
 coaster["points"]=json.loads(subprocess.check_output(["node","--input-type=module","-e","import {design} from './flight.ts';console.log(JSON.stringify(design(0)))"]))
 fixture=json.dumps(source)
probe="""
window.editProbe=(source)=>{
 load(source);speed=0;last=1000;acc=0;
 const gl=renderer.getContext(),pixel=new Uint8Array(4);
 // screenBatch also owns onBeforeRender for trees. Never disable that
 // visibility pass when toggling the fixedShadow furniture path.
 const hooks=batches.filter(m=>m.onBeforeShadow!==T.Object3D.prototype.onBeforeShadow&&m.onBeforeRender!==T.Object3D.prototype.onBeforeRender).map(m=>[m,m.onBeforeRender]);
 if(park.people.length!==JSON.parse(source).people.length)throw Error("fixture not loaded"); return (window.drawBatch=(mode,view,shot)=>{
   for(const [m,fn] of hooks)m.onBeforeRender=mode==='old'?T.Object3D.prototype.onBeforeRender:fn;
   const [yaw0,pitch0,dist0,phase0]=view;
   yaw=yaw0;pitch=pitch0;dist=dist0;phase=phase0;light();
   const t=performance.now();
   // Advance camera and LOD only during warm-up, then replay the identical scene.
   if(mode==='warm'||mode==='live')frame(1000);
   else renderer.render(scene,cam);
   const submit=performance.now()-t;
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
   const ms=performance.now()-t,info=renderer.info.render;
   return {mode,view,ms,submit,event:park.items.find(o=>o.incident)?.incident.kind??null,guests:park.people.length,triangles:info.triangles,calls:info.calls,error:gl.getError(),
    png:shot?renderer.domElement.toDataURL().split(',')[1]:null}
 }),hooks.length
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

 if "incident" in sys.argv:
  pair=json.loads(subprocess.check_output(["node","tools/expanded-cost.mjs" if "expanded" in sys.argv else "tools/risk-park.mjs"],input=fixture.encode()))
  for name,source in zip(["normal","incident"],pair):
   assert page.evaluate('s=>editProbe(s)',json.dumps(source))>0
   rows=[]
   for i in range(8):
    row=page.evaluate("([shot,d])=>drawBatch('live',[-.32,.61,d,0],shot)",[i==7,190 if "expanded" in sys.argv else 104])
    assert row['guests']>=100 and not row['error'] and not errors,errors
    assert row["event"]==("脫軌" if name=="incident" else None)
    png=row.pop("png")
    if png:(out/(name+".png")).write_bytes(base64.b64decode(png))
    if i>=3:rows.append(row)
   (out/(name+".json")).write_text(json.dumps(rows,indent=2)+"\n")
   print(name, {k:statistics.median(r[k] for r in rows) for k in ["guests","ms","submit","calls","triangles"]})
  b.close()
  sys.exit(0)
 assert page.evaluate('s=>editProbe(s)',fixture)>0
 rows=[]
 for name,view in [('park',[-.32,.61,104,0]),('dusk',[.45,.48,65,1]),('night',[-.32,.61,104,2]),('close',[1,.42,17,0])]:
  def draw(mode,shot=False):
   data=page.evaluate('a=>drawBatch(...a)',[mode,view,shot])
   assert not data['error'] and data['guests']==120 and not errors,errors
   png=data.pop('png')
   if png:(out/(name+'-'+mode+'.png')).write_bytes(base64.b64decode(png))
   return data
  draw('warm');draw('warm');draw('warm')
  old=draw('old',True);new=draw('new',True)
  print(name,old,new,flush=True)
  assert old['calls']==new['calls'] and old['triangles']>=new['triangles']
  assert (out/(name+'-old.png')).read_bytes()==(out/(name+'-new.png')).read_bytes(),name
  if name=='park':
   for mode in ['old','new','new','old']*2:rows.append(draw(mode))
   for mode in ['old','new']:
    print(mode,{k:statistics.median(r[k] for r in rows if r['mode']==mode) for k in ['ms','submit','triangles','calls']},flush=True)
  rows.extend([old,new])
 (out/'batch.json').write_text(json.dumps(rows,indent=2)+'\n')
 b.close()
