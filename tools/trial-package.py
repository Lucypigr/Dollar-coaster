"""Exercise trial links in a production ZIP mounted under the Pages subpath."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json
import sys
import tempfile
import zipfile

from playwright.sync_api import sync_playwright

with tempfile.TemporaryDirectory() as root, sync_playwright() as pw:
    out = Path(sys.argv[2])
    out.mkdir(exist_ok=True, parents=True)
    zipfile.ZipFile(sys.argv[1]).extractall(Path(root) / "Dollar-coaster")
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/Dollar-coaster/"
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    p = browser.new_page(viewport={"width": 844, "height": 390}, has_touch=True, is_mobile=True)
    p.set_default_timeout(90000)
    errors, requests = [], []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("request", lambda r: requests.append(r.url) if r.url.endswith(".json") else None)
    p.add_init_script("""if (!localStorage['dreamscape.v1']) {
      localStorage['dreamscape.v1']='personal';
      localStorage['dreamscape.v1.bak']='backup';
    }""")
    def tap(label):
        p.get_by_text(label, exact=True).tap()

    def intact():
        assert p.evaluate("[localStorage['dreamscape.v1'],localStorage['dreamscape.v1.bak']]") == ["personal", "backup"]
        assert not errors, errors

    try:
        p.goto(base + "?trial=unknown")
        p.locator("#open").filter(has_text="營業中").wait_for()
        assert not requests
        p.route("**/mixed-*.json", lambda r: r.fulfill(status=503), times=1)
        p.goto(base + "?trial=mixed")
        p.get_by_text("試玩載入失敗").wait_for()
        intact()
        for key in ["mixed", "all24", "52", "100", "155"]:
            requests.clear()
            if key == "mixed":
                tap("重試")
            else:
                p.goto(base + "?trial=" + key)
            p.get_by_text("下載數據 JSON", exact=True).wait_for()
            assert len(requests) == 1, requests
            p.screenshot(path=out / f"{key}.jpg")
            assert p.locator("aside").evaluate("e=>e.scrollHeight<=e.clientHeight+1")
            assert p.get_by_text("關閉",exact=True).evaluate("e=>e.getBoundingClientRect().bottom<=e.closest('aside').getBoundingClientRect().bottom")
            with p.expect_download() as result:
                tap("下載數據 JSON")
            path = out / f"{key}.json"
            result.value.save_as(path)
            report = json.loads(path.read_text())
            assert report["trialEntry"] == key and report["durationMs"] >= 15000
            assert report["buildings"] == {"mixed": 40, "all24": 184}.get(key,125)
            assert report["fps"] > 0 and report["p95Ms"] > 0 and report["speed"] == 1
            assert report["simMeanMs"] >= 0 and report["submitMeanMs"] > 0
            print(key, report["version"], report["fps"], report["p95Ms"], report["minGuests"], report["maxGuests"])
            tap("關閉")
            p.locator("#menu").tap()
            tap("存檔")
            p.wait_for_function("k=>!!localStorage['dreamscape.trial.'+k]", arg=key)
            if key=="all24":
                saved=p.evaluate("JSON.parse(localStorage['dreamscape.trial.all24'])")
                def inventory(park):
                    return sorted((b["id"], b["k"], b["earned"], b["livery"]) for b in park["items"] if b["k"]>=14)
                assert sorted(b[1] for b in inventory(saved))==list(range(14,38))
                tap("讀檔")
                p.locator("aside").wait_for(state="hidden")
                p.locator("#menu").tap()
                tap("存檔")
                p.wait_for_function("!!localStorage['dreamscape.trial.all24.bak']")
                loaded=p.evaluate("JSON.parse(localStorage['dreamscape.trial.all24'])")
                for before,after in zip(inventory(saved),inventory(loaded),strict=True):
                    assert before[:2]==after[:2] and before[2]<=after[2] and before[3]==after[3]
                print("24 IDs, income and liveries checked after live reload")
            intact()
        print("Trial metrics, retry and save isolation passed", errors)
    finally:
        p.screenshot(path=out / "last.jpg", timeout=15000)
        browser.close()
        server.shutdown()
