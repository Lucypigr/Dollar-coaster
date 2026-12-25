"""Freeze a populated park and isolate shadow, terrain, and viewport costs."""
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
    p.wait_for_function("debugPark().stone.lightMap.image?.width===1024")
    result=p.evaluate("""()=>{
      const {renderer:r,cam,park,views}=debugPark(),map=r.shadowMap,gl=r.getContext()
      const scene=views.values().next().value.root.parent
      const ground=scene.children.find(m=>m.geometry?.parameters?.widthSegments===144 && m.receiveShadow)
      const pixel=new Uint8Array(4),rows=[],w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
      const order=ground.renderOrder
      function sample(mode,record){
        map.autoUpdate=mode==='full'
        map.needsUpdate=false
        ground.visible=mode!=='noGround'
        ground.renderOrder=mode==='late'?1:order
        r.setViewport(0,0,...(mode==='small'?[84,39]:[w,h]))
        const begin=performance.now()
        r.render(scene,cam)
        const submitted=performance.now()
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        if(record)rows.push({mode,ms:performance.now()-begin,submit:submitted-begin,calls:r.info.render.calls,triangles:r.info.render.triangles})
      }
      const modes=['full','main','small','noGround','late']
      for(let i=0;i<9;i++)for(const mode of (i%2?modes:[...modes].reverse()))sample(mode,i>0)
      map.autoUpdate=true;ground.visible=true;ground.renderOrder=order;r.setViewport(0,0,w,h)
      return {rows,w,h,guests:park.people.length,error:gl.getError()}
    }""")
    import statistics
    for mode in sorted(set(r['mode'] for r in result['rows'])):
        print(mode,*[round(statistics.median(x[k] for x in result['rows'] if x['mode']==mode),2) for k in ('ms','submit','calls','triangles')])
    (out/'profile.json').write_text(json.dumps(result,indent=2)+'\n')
    assert result['guests']>=100 and not result['error'] and not errors,errors
    browser.close()
