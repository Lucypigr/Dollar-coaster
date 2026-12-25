"""Record submitted main and shadow geometry for a populated Vite park."""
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
      const {renderer:r,cam,park,views}=debugPark(),scene=views.values().next().value.root.parent,rows=[]
      const orig=r.renderBufferDirect
      r.renderBufferDirect=function(c,s,g,m,o,a){
       const tri=Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)*(o.isInstancedMesh?o.count:1)/3
       rows.push([c===cam?"main":"sun",tri,m.type,m.id,o.id,o.name,g.type,o.count,g.attributes.position.count,o.renderOrder,g.boundingSphere?.radius])
       return orig.apply(this,arguments)
      }
      r.render(scene,cam);return rows
    }""")
    (out/'draw.json').write_text(json.dumps(result))
    for phase in ['main','sun']:
        part=[x for x in result if x[0]==phase]
        print(phase,sum(x[1] for x in part))
        for x in sorted(part,key=lambda x:-x[1])[:13]:print(*x[1:])
    assert not errors,errors
