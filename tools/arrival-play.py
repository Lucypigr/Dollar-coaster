"""Run from an evidence directory against the packaged local site."""
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    page = browser.new_page(viewport={"width": 844, "height": 390}, has_touch=True)
    page.set_default_timeout(180000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on("requestfailed", lambda r: errors.append((r.url, r.failure)))
    try:
        response = page.goto(sys.argv[1], wait_until="networkidle")
        print(response.status, page.url, page.title(), browser.version)
        assert response.status == 200
        page.locator("#open").tap()
        page.wait_for_function("document.querySelector('#open').innerText.includes('營業中')")
        page.locator("#audio").tap()
        page.wait_for_load_state("networkidle")
        page.screenshot(path="live-park.jpg")
        page.get_by_text("漫遊",exact=True).tap()
        page.locator("#pad").wait_for()
        page.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))")
        for width,height,name in [(390,844,"portrait"),(844,390,"first")]:
            page.set_viewport_size({"width":width,"height":height})
            page.wait_for_function("document.querySelector('canvas').width===innerWidth")
            box=page.locator("footer").bounding_box()
            pad=page.locator("#pad").bounding_box()
            assert box["x"]>max(width/2,pad["x"]+pad["width"])
            assert box["x"]+box["width"]<=width-11 and box["y"]+box["height"]<=height-13
            print(width,height,box)
            page.screenshot(path=name+".jpg",quality=94)
        page.keyboard.down("w")
        page.evaluate("()=>new Promise(resolve=>{let n=11;function next(){if(--n)requestAnimationFrame(next);else resolve(true)}; requestAnimationFrame(next)})")
        page.keyboard.up("w")
        page.screenshot(path="inside.jpg",quality=94)
        page.get_by_text("↩ 返回管理",exact=True).tap()
        page.locator("#pad").wait_for(state="hidden")
        print("walk and return ok")
        page.locator("#menu").tap()
        page.locator("aside").wait_for()
        menu = page.locator("aside").inner_text()
        print("營業中", menu.splitlines()[0])
        assert menu.splitlines()[0].strip() == "夢境樂園 · 0.4.53"
        assert not errors, errors
    finally:
        print("Page errors", errors)
        page.screenshot(path="live-menu.jpg")
        browser.close()
