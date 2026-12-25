"""Separate callback work, renderer submission and gaps on the dev server."""
from pathlib import Path
import json,subprocess,sys
from playwright.sync_api import sync_playwright

fixture=subprocess.check_output(["node","tools/orchard.mjs" if "--orchard" in sys.argv else "tools/fixture.mjs"])
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
    p=browser.new_page(viewport={"width":844,"height":390},is_mobile=True,has_touch=True)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.set_default_timeout(180000)
    p.add_init_script("""{
      const raf=window.requestAnimationFrame.bind(window);
      let start;
      window.requestAnimationFrame=cb=>raf(time=>{
        start=performance.now();
        cb(time);
      });
      window.profile=()=>{
        const {renderer,cam,park}=debugPark();
        const original=renderer.render;
        let last=null, skipped=0;
        window.results=[];
        renderer.render=function(scene,camera){
          if(camera!==cam)return original.apply(this,arguments);
          const before=performance.now();
          original.apply(this,arguments);
          const after=performance.now();
          if(skipped++>=5 && results.length<24)results.push({
            guests:park.people.length,interval:start-last.start,
            outside:start-last.after,setup:before-start,submit:after-before,
            calls:renderer.info.render.calls,triangles:renderer.info.render.triangles});
          last={start,after};
        };
      };
    }""")
    p.goto(sys.argv[1],wait_until="networkidle")
    p.locator("#menu").tap()
    p.locator("#file").set_input_files({"name":"crowd.json","mimeType":"application/json","buffer":fixture})
    p.wait_for_function('debugPark().park.people.length>=100')
    if "--orchard" in sys.argv:
        p.evaluate("""()=>{
         const {views,cam,park}=debugPark(),v=views.values().next().value,detail=v.detail
         if(park.items.filter(b=>b.k===11).length!==97)throw Error('wrong fixture')
         v.detail=()=>{cam.position.set(14,1.74,38);cam.lookAt(16,2,23);detail(cam.position.distanceTo(v.root.position))}
        }""")
    elif "--timber" in sys.argv:
        p.evaluate("""()=>{
         const {views,cam}=debugPark(),v=views.values().next().value,detail=v.detail
         v.detail=()=>{cam.position.set(0,1.74,60);cam.lookAt(0,3,92);detail(cam.position.distanceTo(v.root.position))}
        }""")
    elif "--avenue" in sys.argv:
        p.evaluate("""()=>{
         const {views,cam}=debugPark(),v=views.values().next().value,detail=v.detail
         v.detail=()=>{cam.position.set(0,1.74,44);cam.lookAt(0,3,30);detail(cam.position.distanceTo(v.root.position))}
        }""")
    p.evaluate("profile()")
    p.wait_for_function("results.length===24")
    rows=p.evaluate("results")
    assert not errors and min(x["guests"] for x in rows)>=100,errors
    Path(sys.argv[2]).write_text(json.dumps(rows,indent=2)+"\n")
    for k in ("interval","outside","setup","submit"):
        samples=sorted(r[k] for r in rows)
        print(k,"median",round((samples[11]+samples[12])/2,2),"max",round(samples[-1],2))
    browser.close()
