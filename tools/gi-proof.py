"""Fixed-time comparison of actual runtime lightmap contribution on the local Vite site."""
import base64, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport={'width':844,'height':500},has_touch=True)
    p.set_default_timeout(180000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script('''{const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=cb=>cb.name==='frame'?0:raf(cb)}''')
    def patch(route):
        response=route.fetch()
        route.fulfill(response=response,body=response.text()+"""
        window.inspectArch=(n)=>{
          const arc=scene.getObjectByProperty("material",stone);
          if(!arc||!arc.geometry.attributes.uv1||!scene.environment)return false;
          phase=n;light();speed=0;acc=0;last=1000;frame(1000);
          cam.position.set(1.1,1.74,59);cam.lookAt(0,3.3,51);
          const strength=stone.lightMapIntensity,shots=[];
          for(const power of [0,strength]){
            stone.lightMapIntensity=power;
            renderer.render(scene,cam);
            shots.push(renderer.domElement.toDataURL().split(',')[1])
          }
          const ext=gl.getExtension('WEBGL_debug_renderer_info');
          return {strength,shots,uv:arc.geometry.attributes.uv1.count,
            size:gi.image.width,channel:gi.channel,renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),error:gl.getError()};
        }
        """)
    p.route('**/main.ts*',patch)
    p.goto(sys.argv[1],wait_until='networkidle')
    p.wait_for_function('window.inspectArch && debugPark().stone.lightMap.image?.width===1024')
    data={}
    for i,name in enumerate(['day','dusk','night']):
        row=p.evaluate('i=>inspectArch(i)',i)
        assert row and row['channel']==1 and row['size']==1024 and row['error']==0
        files=[]
        for state,raw in zip(['off','on'],row.pop('shots')):
            path=out/f'{name}-{state}.png'
            path.write_bytes(base64.b64decode(raw))
            files.append(Image.open(path).convert('RGB'))
        diff=ImageChops.difference(*files)
        row['changed']=sum(sum(x)>0 for x in diff.getdata())
        row['bounds']=diff.getbbox()
        assert row['changed']>0 and not errors,errors
        data[name]=row
        print(name,row,flush=True)
    (out/'result.json').write_text(json.dumps(data,indent=2)+'\n')
    browser.close()
