"""Fixed camera review of both passenger canopies and their rotation."""
import base64, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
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
        window.awning=(k,view,t,n)=>{
          const b=park.items.find(o=>o.k===k),v=views.get(b.id);
          phase=n;light();speed=0;acc=0;last=1000;park.time=9;
          park.people.length=0;
          b.batch=1;b.clock=b.cycle*(1-t)+(k===3?5:6);
          if(view==='seat') {
            riding=b.id;mode="乘坐";look=k===5?-.67:0;tilt=k===5?-.08:0;
          }else{
            mode="管理";dist=view==='roof'?13:10;pitch=view==='roof'?.58:.07;
            yaw=.26;focus.set(b.x,k===3?3.2:7.5,b.z);
          }
          frame(1000);
          return {eye:cam.matrixWorld.toArray(),triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,
            error:gl.getError(),png:renderer.domElement.toDataURL().split(',')[1]};
        }
        """ + "\n")
    p.route('**/main.ts*',patch)
    p.goto(sys.argv[1],wait_until='networkidle')
    p.wait_for_function('window.awning && debugPark().stone.lightMap.image?.width===1024')
    rows={}
    for k in [3,5]:
        for view,t,n in [('roof',.38,0),('edge',.38,0),('seat',.38,0),('edge',.38,1),('edge',.38,2)]+([('edge',.36+i*.005,0) for i in range(13)] if '--motion' in sys.argv else []):
            name=f'{k}-{view}-{n}-{round(t*1000)}'
            row=p.evaluate('args=>awning(...args)',[k,view,t,n])
            assert not row['error'] and not errors,errors
            (out/(name+'.png')).write_bytes(base64.b64decode(row.pop('png')))
            rows[name]=row
    (out/'frames.json').write_text(json.dumps(rows,indent=2)+'\n')
    browser.close()
