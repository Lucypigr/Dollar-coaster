from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    page = browser.new_page(viewport={"width": 844, "height": 390}, has_touch=True)
    page.set_default_timeout(180000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on("requestfailed", lambda r: errors.append((r.url, r.failure)))
    try:
        response = page.goto("https://lucypigr.github.io/Dollar-coaster/", wait_until="networkidle")
        print(response.status, page.url, page.title(), browser.version)
        assert response.status == 200
        page.locator("#open").tap()
        page.wait_for_function("document.querySelector('#open').innerText.includes('營業中')")
        page.locator("#audio").tap()
        page.wait_for_load_state("networkidle")
        page.screenshot(path="live-park.jpg")
        page.locator("#menu").tap()
        page.locator("aside").wait_for()
        menu = page.locator("aside").inner_text()
        print("營業中", menu.splitlines()[0])
        assert menu.splitlines()[0].strip() == "夢境樂園 · 0.6.20"
        page.screenshot(path="live-version.jpg")
        def tap(label):
            page.get_by_text(label, exact=True).tap()

        tap("沙盒新局")
        tap("建立")
        page.wait_for_function("document.querySelector('#stats').textContent.includes('∞')")
        tap("＋ 建造")
        tap("刺激")
        tap("大型迴旋擺錘 $3950 · 7×7")
        assert "配色" in page.locator("aside").inner_text()
        page.screenshot(path="live-pendulum.jpg")
        tap("取消")
        tap("＋ 建造")
        tap("經典")
        tap("星環飛車 $5200")
        page.touchscreen.tap(400, 158)
        tap("自由軌道工坊")
        assert page.get_by_text("長灣縱走", exact=True).is_visible()
        assert page.get_by_text("車站與配色", exact=True).is_visible()
        tap("雙灣交錯")
        assert "可試車" in page.locator("aside p").inner_text()
        before = page.locator("aside p").inner_text()
        tap("專業編輯")
        assert page.locator("aside p").inner_text() == before
        tap("從月台開始")
        tap("放置這段")
        page.wait_for_function("document.querySelector('#buildState')?.textContent.includes('可放置')")
        page.screenshot(path="live-construction.jpg")
        print("3D", page.locator("#buildState").inner_text())
        tap("雙灣交錯")
        tap("逐段建造")
        assert page.locator("aside p").inner_text() == before
        print("雙模式",before)
        page.screenshot(path="live-studio.jpg")
        tap("確認")
        tap("親乘試車")
        page.wait_for_function("document.querySelector('#hint').textContent.includes('km/h')")
        print("雙灣交錯", page.locator("#hint").inner_text())
        page.screenshot(path="live-trial.jpg")
        tap("↩ 返回管理")
        page.locator("#menu").tap()
        assert not errors, errors
        # Check the first decoded frame on the public URLs, independently of game assets.
        player = browser.new_page()
        recordings = {
            "park": ("0.5.9", 65),
            "photo": ("0.5.8", 6),
            "toss": ("0.5.8", 5),
            "14": ("0.6.0", 48),
            "24": ("0.6.0", 43),
            "17": ("0.6.1", 24),
            "16": ("0.6.2", 24),
            "flow-14": ("0.6.2", 48),
            "21": ("0.6.3", 30),
            "24-water": ("0.6.4", 43),
            "18": ("0.6.5", 40),
            "turn-17": ("0.6.6", 6),
            "gate-14": ("0.6.7", 6),
            "rear-20": ("0.6.7", 6),
            "aisle-21": ("0.6.8", 6),
            "tour": ("0.6.12", 106),
            "service": ("0.6.13", 27),
            "theatre": ("0.6.14", 24),
            "midway": ("0.6.15", 36),
            "crossing": ("0.6.16", 6),
            "slide": ("0.6.17", 34),
            "dawn": ("0.6.18", 40),
            "midnight": ("0.6.19", 40),
            "shops": ("0.6.20", 27),
            "speech-14": ("0.6.12", 6),
            "queue-14": ("0.6.11", 6),
            "lock-15": ("0.6.10", 6),
            "lens-15": ("0.6.9", 6),
            "lens-27": ("0.6.9", 6),
        }
        for clip, (version, minimum) in recordings.items():
            src = page.url + "video/Dreamscape-" + version + "-" + clip + ".mp4"
            player.set_content(f'<video muted playsinline autoplay src="{src}"></video>')
            player.wait_for_function("document.querySelector('video').currentTime > 0", timeout=20000)
            info = player.locator("video").evaluate("v=>[v.videoWidth,v.videoHeight,v.duration]")
            print("MP4", src, info)
            assert info[:2] == [844, 456 if clip in ("tour", "service", "theatre", "midway") else 390] and info[2] >= minimum
    finally:
        print("Page errors", errors)
        page.screenshot(path="live-menu.jpg")
        browser.close()
