"""Compare cached shadows and full redraws after scene mutations."""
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
    p.locator('#menu').tap()
    p.locator('#file').set_input_files({"name":"crowd.json","mimeType":"application/json","buffer":fixture})
    p.wait_for_function("debugPark().park.people.length>=100 && debugPark().stone.lightMap.image?.width===1024")
    rows=p.evaluate("""async w=>{
      const {renderer:r,cam,park,views}=debugPark(),gl=r.getContext()
      r.setSize(160,90,false);const b=park.items.find(b=>b.k===3),v=views.get(b.id),scene=v.root.parent
      const sun=scene.children.find(m=>m.isDirectionalLight),s=sun.shadow,map=r.shadowMap
      s.map?.dispose();s.map=null;s.mapSize.set(w,w)
      const data=new Uint8Array(w*w*4),results=[],old=v.root.position.clone()
      function draw(){
        scene.updateMatrixWorld(true)
        map.needsUpdate=true
        r.render(scene,cam)
        r.readRenderTargetPixels(s.map,0,0,w,w,data)
        if(gl.getError())throw Error('WebGL error')
      }
      const cases=[
       ['baseline',()=>{}],['spin',()=>v.tick(4.3)],['move',()=>v.root.position.x+=13],
       ['remove',()=>scene.remove(v.root)],['restore',()=>{scene.add(v.root);v.root.position.copy(old)}],
       ['near',()=>v.detail(2)],['far',()=>v.detail(90)],
       ['dusk',()=>sun.position.y=27],['night',()=>sun.position.y=55]]
      for(const [name,mutate] of cases){
        map.autoUpdate=true
        draw()
        mutate();draw()
        const saved=data.slice()
        if(!saved.some(x=>x!==255))throw Error("empty shadow map")
        map.autoUpdate=false;draw()
        let changed=0
        for(let i=0;i<data.length;i++)if(data[i]!==saved[i])changed++
        results.push({name,changed})
      }
      map.autoUpdate=true
      return results
    }""",2048 if "--high" in sys.argv else 1024)
    print(rows,errors)
    (out/'checks.json').write_text(json.dumps(rows,indent=2)+'\n')
    assert not errors and not any(r['changed'] for r in rows)
    browser.close()
