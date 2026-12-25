"""Interleave full and optimized scene renders, with a synchronous one-pixel read."""
from pathlib import Path
import base64,json,subprocess,sys
from playwright.sync_api import sync_playwright
fixture=subprocess.check_output(["node","tools/fixture.mjs"])
out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    p=browser.new_page(viewport={"width":844,"height":390},is_mobile=True,has_touch=True)
    p.set_default_timeout(180000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text[:300]) if e.type=='error' or 'GL_INVALID' in e.text else None)
    p.goto(sys.argv[1],wait_until="networkidle")
    p.locator("#menu").tap()
    p.locator("#file").set_input_files({"name":"crowd.json","mimeType":"application/json","buffer":fixture})
    p.wait_for_function("debugPark().park.people.length>=100")
    result=p.evaluate("""()=>{
      const {renderer:r,cam,park,views}=debugPark(),map=r.shadowMap,gl=r.getContext()
      const scene=views.values().next().value.root.parent
      const pixel=new Uint8Array(4),rows=[]
      function sample(full,record) {
        const begin=performance.now()
        map.autoUpdate=!full
        map.needsUpdate=true
        r.render(scene,cam)
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        const ms=performance.now()-begin
        if(record)rows.push({full,ms})
      }
      for(const full of [true,false,false,true,true,false,false,true]){
        sample(full,false)
        for(let i=0;i<4;i++)sample(full,true)
      }
      map.autoUpdate=true
      return {rows,guests:park.people.length,error:gl.getError()}
    }""")
    import statistics
    for full in [True,False]:
        values=[x['ms'] for x in result['rows'] if x['full']==full]
        print(full,statistics.median(values),statistics.mean(values))
    (out/'timing.json').write_text(json.dumps(result,indent=2)+'\n')
    assert result['guests']>=100 and not result['error'] and not errors,errors
    browser.close()
