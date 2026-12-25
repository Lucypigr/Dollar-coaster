"""Touch the production menu without changing renderer state or time."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(viewport={'width':844,'height':390},device_scale_factor=3,is_mobile=True,has_touch=True)
    p.set_default_timeout(150000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1],wait_until='networkidle')
    def tap(name):p.get_by_text(name,exact=True).first.tap()
    p.locator('#menu').tap()
    tap('遠景 · 標準')
    p.get_by_text('遠景 · 清晰',exact=True).scroll_into_view_if_needed()
    p.screenshot(path=Path(sys.argv[2])/'setting.jpg',quality=93,scale='css')
    tap('關閉')
    p.wait_for_function("document.querySelector('canvas').width===1055")
    tap('漫遊')
    p.wait_for_function("document.querySelector('canvas').width===844")
    tap('↩ 返回管理')
    p.wait_for_function("document.querySelector('canvas').width===1055")
    assert not errors,errors
    print('844×390 DPR 3, opt in, roam, return passed')
    b.close()
