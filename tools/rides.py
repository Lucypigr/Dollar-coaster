"""Touch each attraction in the demo and verify that the eye moves with a real cycle."""
from playwright.sync_api import sync_playwright
import os
from pathlib import Path

out=Path(os.getenv('RIDE_DIR','/tmp'))
out.mkdir(parents=True,exist_ok=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':844,'height':500},has_touch=True)
    page.set_default_timeout(180000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(os.getenv('PARK_URL','http://127.0.0.1:5173'))
    page.wait_for_function('window.debugPark && debugPark().renderer.info.render.frame>4')
    page.locator('#open').tap()
    for k,title in enumerate(['星環飛車','晨曦之輪','月桂木馬','極光塔','潮汐飛椅','星河海盜船'],1):
        if os.getenv("RIDES") and str(k) not in os.environ["RIDES"].split(","):
            continue
        for dx,dz in [(0,0),(4,1),(-4,0),(0,3),(-2,-2)]:
            x,y=page.evaluate('''([k,dx,dz])=>{
            const {park,cam}=debugPark(),b=park.items.find(o=>o.k===k)
            const p=cam.position.clone().set(b.x+dx,0,b.z+dz).project(cam)
            return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]}''',[k,dx,dz])
            page.touchscreen.tap(x,y)
            if page.locator('aside').is_visible() and page.locator('aside h2').text_content()==title:
                break
            if page.locator('aside').is_visible():
                page.get_by_text('關閉',exact=True).first.tap()
        assert page.locator('aside h2').text_content()==title,title
        page.get_by_text('搭乘',exact=True).tap()
        page.wait_for_function('debugPark().mode==="乘坐"')
        page.wait_for_function('(k)=>debugPark().park.items.find(o=>o.k===k).clock>0',arg=k)
        def pose():
            return page.evaluate('debugPark().cam.matrixWorld.elements.slice()')
        start=pose()
        if 'RIDE_DIR' in os.environ:
            page.screenshot(path=out/f'board{k}.jpg',quality=91)
        if k==4 and 'RIDE_DIR' in os.environ:
            page.locator('#speed').tap()
            page.locator('#speed').tap()
            page.wait_for_function('debugPark().cam.position.y>23')
            page.locator('#speed').tap()
            height=page.evaluate('debugPark().cam.position.y')
            assert height>20,height
            page.screenshot(path=out/'summit4.jpg',quality=95)
            print('tower camera height',height,flush=True)
            page.locator('#speed').tap()
        if k==2:
            page.locator('#speed').tap()
            page.locator('#speed').tap()
            page.wait_for_function('debugPark().park.items.find(b=>b.k===2).clock<24')
            page.locator('#speed').tap()
            page.locator('#speed').tap()
        page.wait_for_timeout(1200)
        page.screenshot(path=out/f'seat{k}.jpg',quality=91)
        assert pose()!=start
        page.get_by_text('↩ 返回管理',exact=True).tap()
        page.wait_for_function('debugPark().mode==="管理"')
        print('pass',title,flush=True)
    assert not errors,errors
    browser.close()
