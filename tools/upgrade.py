"""Simulate a returning visitor. Pass a directory containing the previous bk2 or bk3 static release."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]).resolve()
assert (root / "sw.js").is_file() and Path("dist/sw.js").is_file()


class Serve(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root), **kwargs)

    def log_message(self, *args):
        pass

    def end_headers(self):
        if not self.path.startswith("/sw.js"):
            self.send_header("Cache-Control", "public, max-age=600")
        super().end_headers()


with ThreadingHTTPServer(("127.0.0.1", 0), Serve) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROME_BIN", "/usr/bin/chromium"),
        args=["--no-sandbox"],
    )
    p = browser.new_page()
    p.goto("http://127.0.0.1:" + str(server.server_port) + "/")
    p.wait_for_selector(".cards")
    p.wait_for_function("navigator.serviceWorker.controller?.state === 'activated'")

    def act(action):
        p.locator("[data-act=" + action + "]").first.evaluate("el=>el.click()")

    act("game")
    p.wait_for_selector(".board")
    act("give")
    p.wait_for_selector(".result")
    act("home")
    p.locator('[data-act=lang][data-v="1"]').click()
    old = p.evaluate("JSON.parse(localStorage.bk1)")
    assert old["edition"] in ("bk2", "bk3") and old["stats"]["all"]["games"] == 1
    root = Path("dist").resolve()
    p.evaluate("""() => new Promise(async (resolve,reject)=>{
        const timeout=setTimeout(()=>reject(new Error('Upgrade did not activate')),30000)
        navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timeout); resolve(true)},{once:true})
        const reg=await navigator.serviceWorker.getRegistration()
        await reg.update()
    })""")
    p.wait_for_function("navigator.serviceWorker.controller?.state === 'activated'")
    p.context.set_offline(True)
    p.reload()
    p.wait_for_selector(".cards")
    new = p.evaluate("JSON.parse(localStorage.bk1)")
    assert (
        new["edition"] == "bk4"
        and new["stats"] == old["stats"]
        and new["en"] == old["en"]
    )
    act("game")
    p.wait_for_selector(".ranking")
    assert p.locator(".ranking li").count() == 10
    assert (
        p.evaluate(
            "caches.keys().then(keys=>keys.filter(x=>x.startsWith('bk-')).length)"
        )
        == 1
    )
    print(
        "bk2/bk3 to bk4 upgrade with a fresh HTTP cache, retained stats and language, offline game passed"
    )
    browser.close()
    server.shutdown()
