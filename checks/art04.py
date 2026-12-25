from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    page = browser.new_page(viewport={"width": 844, "height": 390}, has_touch=True)
    page.set_default_timeout(90000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on("requestfailed", lambda r: errors.append((r.url, r.failure)))
    try:
        response = page.goto("http://127.0.0.1:5187/", wait_until="networkidle")
        print(response.status, page.url, page.title(), browser.version)
        assert response.status == 200
        page.locator("#open").tap()
        page.wait_for_function("document.querySelector('#open').innerText.includes('營業中')")
        page.locator("#audio").tap()
        page.wait_for_load_state("networkidle")
        page.screenshot(path="review-park.jpg")
        page.locator("#menu").tap()
        page.locator("aside").wait_for()
        menu = page.locator("aside").inner_text()
        print("營業中", menu.splitlines()[0])
        assert "0.4" in menu
        assert not errors, errors
    finally:
        print("Page errors", errors)
        page.screenshot(path="review-menu.jpg")
        browser.close()
