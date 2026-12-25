"""Solve each UI using its saved fixture. Check locks and local scoring."""

from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os

players = json.loads(Path("public/db.json").read_text())["players"]
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.environ.get("CHROME_BIN", "/usr/bin/chromium"),
        args=["--no-sandbox"],
    )
    page = browser.new_page(viewport={"width": 768, "height": 1024}, has_touch=True)
    page.goto(os.environ.get("BASE_URL", "http://127.0.0.1:4173/"))

    def click(selector):
        page.locator(selector).first.evaluate("el=>el.click()")

    def act(action, value=None):
        click(
            '[data-act="'
            + action
            + '"]'
            + ("" if value == None else '[data-v="' + str(value) + '"]')
        )

    def current():
        return page.evaluate("JSON.parse(localStorage.bk1).active[" + str(mode) + "]")

    for mode in (0, 1, 2, 3, 5, 6, 7, 8, 9):
        act("game", mode)
        page.wait_for_selector(".board")
        r = current()
        if mode == 1:
            for group in r["groups"]:
                for pid in group["ids"]:
                    act("select", pid)
                act("check")
        elif mode in [6, 7]:
            for i in range(5):
                act("pair", "0-" + str(i))
                act("pair", "1-" + str(i))
        elif mode == 9:
            before = r["order"]
            page.locator('[data-grip="0"]').drag_to(page.locator('[data-row="1"]'))
            assert current()["order"][:2] == before[:2][::-1]
            for i in range(len(before)):
                j = current()["order"].index(i)
                while j > i:
                    act("up", j)
                    j -= 1
            act("check")
        elif mode == 3:
            for pid in r["answers"]:
                act("pick", pid)
        else:
            for pid in r["answers"]:
                page.fill("#query", pid if mode == 8 else players[pid])
                act("pick", pid)
        assert current()["done"] == 1, mode
        act("home")
        print("won", mode, flush=True)
    assert page.evaluate("JSON.parse(localStorage.bk1).stats.all.run") == 9
    browser.close()
