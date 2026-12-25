"""Compare static view filtering with the original colour index stream."""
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
      const {renderer:r,cam,park,views}=debugPark(),scene=views.values().next().value.root.parent,rows=[],gl=r.getContext()
      const original=r.renderBufferDirect,pixel=new Uint8Array(4)
      let bypass=false,cut=0,removed=0
      r.renderBufferDirect=function(c,s,g,m,o,a){
        if(c===cam && g.drawRange.start>0 && g.drawRange.start*1.5===g.index?.count){
          const full=g.drawRange.start/2
          removed+=(full-g.drawRange.count)/3;cut++
          if(bypass)g.setDrawRange(0,full)
        }
        return original.apply(this,arguments)
      }
      function draw(raw){
        bypass=raw;cut=removed=0
        const start=performance.now()
        r.render(scene,cam)
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        return {raw,ms:performance.now()-start,tri:r.info.render.triangles,cut,removed}
      }
      const images={}
      for(const [name,eye,target] of [['park'],['gate',[3,2,60],[0,3,51]],['walk',[0,1.72,50.94],[5,3,51]],['rear',[-3,2,42],[0,3,51]],['aerial',[0,75,69],[0,0,0]]]){
        if(eye){cam.position.set(...eye);cam.lookAt(...target);cam.updateMatrixWorld()}
        draw(false)
        for(const raw of [true,false]){
          const row=draw(raw);rows.push({name,...row})
          images[name+(raw?'-old':'')]=r.domElement.toDataURL().split(',')[1]
        }
        if(name==='park')for(let i=0;i<6;i++)for(const raw of [i%2===0,i%2!==0])rows.push({name:'timing',...draw(raw)})
      }
      return {rows,images,guests:park.people.length,error:gl.getError()}
    }""")
    images=result.pop('images')
    for name,img in images.items():(out/(name+'.png')).write_bytes(base64.b64decode(img))
    (out/'view.json').write_text(json.dumps(result,indent=2)+'\n')
    print(result,flush=True)
    assert not errors and not result['error'] and result['guests']>=100,errors
    for name,img in images.items():
        if name.endswith('-old'):assert img==images[name[:-4]],name
    assert result['rows'][1]['removed']>0
    browser.close()
