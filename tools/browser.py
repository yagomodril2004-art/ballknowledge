from playwright.sync_api import sync_playwright
from pathlib import Path
import os

url = os.environ.get("BASE_URL", "http://127.0.0.1:4173/")
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    c = b.new_context(has_touch=True)
    p = c.new_page()
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(20000)

    def act(a, i=0):
        p.locator('[data-act="' + a + '"]').nth(i).evaluate("el=>el.click()")

    def state():
        return p.evaluate("JSON.parse(localStorage.bk1)")

    def screen(w, k):
        p.evaluate("document.fonts.ready")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (w, k)
        if w in [320, 390, 1366]:
            p.screenshot(path=f"/tmp/ball-{w}-{k}.png", full_page=True)

    p.goto(url)
    p.wait_for_selector(".cards")
    for w in [1366, 320, 390, 375, 430, 768, 1920]:
        p.set_viewport_size({"width": w, "height": 860})
        screen(w, "home")
        for k, m in enumerate([0, 1, 2, 3, 5, 6, 7, 8, 9]):
            act("game", k)
            p.wait_for_selector(".board")
            screen(w, m)
            if w == 1366:
                if m == 2:
                    for _ in range(4):
                        act("skip")
                    assert state()["active"]["2"]["errors"] == 0
                if m == 5:
                    act("hide", 1)
                if m == 1:
                    for j in range(4):
                        act("select", j)
                    act("check")
                if m in (6, 7):
                    act("pair")
                    act("pair", 5)
                if m == 9:
                    if any(
                        before != after
                        for before, after in enumerate(state()["active"]["9"]["order"])
                    ):
                        act("check")
                if m in (0, 2, 5, 8):
                    p.fill("#query", "МЮ" if m == 8 else "Куарежма")
                    if (
                        p.locator("#options button").first.get_attribute("data-v")
                        in state()["active"][str(m)]["answers"]
                    ):
                        p.fill("#query", "Arsenal" if m == 8 else "Zinedine Zidane")
                    p.locator("#options button").first.click()
                before = state()["active"][str(m)]
                act("lang", 1)
                p.reload()
                p.wait_for_selector(".board")
                assert state()["active"][str(m)] == before
                act("rules")
                act("close")
                act("lang", 0)
            act("give")
            p.wait_for_selector(".result")
            screen(w, "end" + str(m))
            act("next")
            act("home")
        print("passed", w, flush=True)
    assert state()["stats"]["all"]["games"] == 63
    act("stats")
    act("close")
    p.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    c.set_offline(True)
    p.reload()
    p.wait_for_selector(".card")
    for k, m in enumerate([0, 1, 2, 3, 5, 6, 7, 8, 9]):
        act("game", k)
        p.wait_for_selector(".board")
        act("home")
    assert not errors, errors
    print("offline passed")
    b.close()
