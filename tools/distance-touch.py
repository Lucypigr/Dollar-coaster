"""Exercise actual quality controls at mobile DPR and compare to the fixed render probe."""
import sys,json,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[2])
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(viewport={'width':844,'height':390},device_scale_factor=3,is_mobile=True,has_touch=True)
    p.set_default_timeout(180000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script('''{const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=cb=>cb.name==='frame'?0:raf(cb)}''')
    def patch(route):
        response=route.fetch()
        route.fulfill(response=response,body=response.text()+"""
        window.capture=(zoom)=>{
          speed=0;acc=0;last=1000;park.time=9;if(zoom)dist=zoom;
          frame(1000);
          return {buffer:[canvas.width,canvas.height],shadow:sun.shadow.mapSize.x,mode,wide,
            error:gl.getError(),png:canvas.toDataURL().split(',')[1]};
        }
        """)
    p.route('**/main.ts*',patch)
    p.goto(sys.argv[1],wait_until='networkidle')
    p.wait_for_function('window.capture && debugPark().stone.lightMap.image?.width===1024')
    def tap(t):p.get_by_text(t,exact=True).first.tap()
    def check(name,size,zoom=0,shadow=1024,reference=None):
        row=p.evaluate('z=>capture(z)',zoom)
        png=base64.b64decode(row.pop('png'))
        print(name,row,flush=True)
        assert not row['error'] and row['buffer']==size and row['shadow']==shadow and not errors,errors
        if reference:
            (root/(name+'.png')).write_bytes(png)
            assert png==(root/'base'/('park-'+reference+'.png')).read_bytes(),name
    low=[844,390];wide=[1055,487]
    check('default',low,reference='0')
    p.locator('#menu').tap();tap('遠景 · 標準')
    tap('關閉')
    check('clear',wide,reference='1.25')
    check('near',low,60)
    check('far',wide,104)
    tap('漫遊');check('walk',low)
    tap('↩ 返回管理');check('return',wide)
    p.set_viewport_size({'width':390,'height':844})
    p.wait_for_function('document.querySelector("canvas").width===487')
    check('portrait',[487,1055])
    p.locator('#menu').tap();tap('遠景 · 清晰');check('standard',[390,844])
    tap('畫質 · 省電');check('high',[643,1392],shadow=2048)
    tap('畫質 · 高');check('restore',[390,844])
    assert not errors,errors
    b.close()
