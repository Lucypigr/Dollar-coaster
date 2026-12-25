"""Touch-only player path on a Vite development URL."""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(150000)
    p.goto(sys.argv[1],wait_until='networkidle')
    p.get_by_text('漫遊',exact=True).tap()
    pad=p.locator('#pad')
    pad.wait_for()
    session=p.context.new_cdp_session(p)
    def touch(kind,points):
        session.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
    def read():
        return p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(debugPark().cam.position.z))))')
    for w,h,end in [(844,390,'touchEnd'),(390,844,'touchCancel')]:
        p.set_viewport_size({'width':w,'height':h})
        before=read()
        box=pad.bounding_box()
        x=box['x']+box['width']/2
        y=box['y']+box['height']/2
        touch('touchStart',[{'x':x,'y':y}])
        touch('touchMove',[{'x':x,'y':y-36}])
        moved=read()
        touch(end,[])
        released=read()
        stopped=read()
        print(w,h,end,before,moved,released,stopped,flush=True)
        assert moved<before and stopped==released
    p.get_by_text('↩ 返回管理',exact=True).tap()
    pad.wait_for(state='hidden')
    assert not errors and p.evaluate("debugPark().mode==='管理'"),errors
    b.close()
