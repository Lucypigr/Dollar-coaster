"""Inspect the hint during the click itself, before the next animation frame."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=browser.new_page(viewport={'width':676,'height':400},has_touch=True)
    p.set_default_timeout(150000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1])
    p.wait_for_function('window.debugPark && debugPark().renderer.info.render.frame>4')
    p.locator('#open').tap()
    p.wait_for_function('document.querySelector("#hint").innerText.includes("開園")')
    p.evaluate("""()=>{
      window.hints=[]
      document.addEventListener('click',event=>{
        if(event.target.tagName==='BUTTON')hints.push([event.target.textContent,debugPark().mode,document.querySelector('#hint').textContent])
      })
    }""")
    def tap(label):p.get_by_text(label,exact=True).first.tap()
    tap('漫遊')
    p.wait_for_function('document.querySelector("#hint").innerText.includes("漫遊")')
    tap('↩ 返回管理')
    p.wait_for_function('document.querySelector("#hint").innerText.includes("開園")')
    # HUD now changes inside the handler. Wait for the orbital camera before projecting the next target.
    p.wait_for_function('debugPark().mode==="管理" && debugPark().cam.position.y>10')
    x,y=p.evaluate("""()=>{
       const {park,cam}=debugPark(),b=park.items.find(o=>o.k===5)
       const v=cam.position.clone().set(b.x,0,b.z).project(cam)
       return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
    }""")
    p.touchscreen.tap(x,y)
    tap('搭乘')
    p.wait_for_function('document.querySelector("#hint").innerText.includes("乘坐")')
    p.screenshot(path=out/'hint.jpg',quality=95)
    tap('↩ 返回管理')
    rows=p.evaluate('hints')
    (out/'hint.json').write_text(json.dumps(rows,ensure_ascii=False)+'\n')
    assert not errors,errors
    assert [r[1] for r in rows]==['漫遊','管理','乘坐','管理']
    result=[('開園' if mode=='管理' else mode) in hint for _,mode,hint in rows]
    print(result)
    if '--baseline' not in sys.argv:assert all(result)
    browser.close()
