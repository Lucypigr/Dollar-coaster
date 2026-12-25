"""Check that a single tap only selects the ride, even under the future button."""
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':676,'height':400},has_touch=True)
    page.set_default_timeout(150000)
    page.goto(sys.argv[1])
    page.wait_for_function('window.debugPark && debugPark().renderer.info.render.frame>4')
    page.locator('#open').tap()
    x,y=page.evaluate('''()=>{
        window.events=[]
        for(const type of ['pointerdown','pointerup','touchend','click'])document.addEventListener(type,e=>events.push([e.type,e.target.tagName,e.target.innerText?.slice(0,12),e.clientX,e.clientY]),true)
        const {park,cam}=debugPark(),b=park.items.find(o=>o.k===5)
        const p=cam.position.clone().set(b.x,0,b.z).project(cam)
        return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]}''')
    page.touchscreen.tap(x,y)
    page.wait_for_timeout(900)
    print(page.evaluate('events'),flush=True)
    assert page.evaluate("debugPark().mode")== "管理"
    assert page.locator('aside').is_visible()
    page.get_by_text('搭乘',exact=True).tap()
    page.wait_for_function("debugPark().mode==='乘坐'")
    print("pass")
    browser.close()
