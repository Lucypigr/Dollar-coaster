"""Hold the park, LOD, shadows and camera fixed. Vary drawing buffer density only."""
from pathlib import Path
import base64,json,sys
from playwright.sync_api import sync_playwright
root=Path(sys.argv[2]);root.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':844,'height':390},device_scale_factor=3,is_mobile=True,has_touch=True)
    page.set_default_timeout(150000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script('''{const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=cb=>cb.name==='frame'?0:raf(cb)}''')
    def patch(route):
        response=route.fetch()
        route.fulfill(response=response,body=response.text()+"""
        window.distant=(ratio)=>{
          speed=0;acc=0;last=1000;park.time=9;
          if(ratio)renderer.setPixelRatio(ratio);
          frame(1000);
          const maps=new Map();
          scene.traverse(o=>{
            const tex=o.material?.map;
            if(tex)maps.set(tex.id,[tex.image?.width,tex.generateMipmaps,tex.minFilter,tex.anisotropy]);
          });
          return {ratio:renderer.getPixelRatio(),dpr:devicePixelRatio,css:[innerWidth,innerHeight],
            buffer:[canvas.width,canvas.height],shadow:sun.shadow.mapSize.x,maps:[...maps.values()],
            pose:cam.matrixWorld.toArray(),lod:[...views.values()].map(v=>v.root.children[0].children.map(o=>o.geometry?.attributes.position.count)),
            error:gl.getError(),png:canvas.toDataURL().split(',')[1]};
        }
        """)
    page.route('**/main.ts*',patch)
    page.goto(sys.argv[1],wait_until='networkidle')
    page.wait_for_function('window.distant && debugPark().stone.lightMap.image?.width===1024')
    rows=[]
    for ratio in [0,1.25,1.65]:
        row=page.evaluate('r=>distant(r)',ratio)
        (root/('park-'+str(ratio)+'.png')).write_bytes(base64.b64decode(row.pop('png')))
        assert not errors and not row['error'],errors
        rows.append(row)
        print(row['ratio'],row['buffer'],row['shadow'],flush=True)
    for key in ['shadow','pose','lod','maps']:
        assert all(x[key]==rows[0][key] for x in rows),key
    (root/'resolution.json').write_text(json.dumps(rows,indent=2)+'\n')
    browser.close()
