"""Acceptance flow in production Chrome, no injection of game state."""

from playwright.sync_api import sync_playwright
import json, os
from pathlib import Path

url = os.environ.get("BASE_URL", "http://127.0.0.1:4173/")
db = json.loads(Path("public/db.json").read_text())
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROME_BIN", "/usr/bin/chromium"),
        args=["--no-sandbox"],
    )
    page = browser.new_page(
        viewport={"width": 320, "height": 780}, service_workers="block"
    )
    friend = browser.new_page(
        viewport={"width": 1366, "height": 880}, service_workers="block"
    )
    for tab in (page, friend):
        tab.set_default_timeout(12000)
        tab.goto(url)
        tab.wait_for_selector(".cards")

    def act(a, v=None, tab=page):
        selector = (
            '[data-act="'
            + a
            + '"]'
            + ("" if v is None else '[data-v="' + str(v) + '"]')
        )
        tab.locator(selector).first.evaluate("el=>el.click()")

    def state(tab=page):
        return tab.evaluate("JSON.parse(localStorage.bk1)")

    def current(tab=page):
        tab.wait_for_selector(".board")
        return state(tab)["active"][str(m)]

    def home():
        act("home")
        page.wait_for_selector(".cards")

    def wrong():
        for n in (
            ["Manchester City", "Barcelona", "Liverpool", "Arsenal"]
            if m == 8
            else [
                "Lionel Messi",
                "Cristiano Ronaldo",
                "Mohamed Salah",
                "David Villa",
                "Gianluigi Buffon",
                "Emre Can",
                "Gareth Bale",
            ]
        ):
            page.fill("#query", n)
            value = page.locator("#options button").first.get_attribute("data-v")
            if (
                value not in current()["answers"]
                and json.dumps(value, ensure_ascii=False) not in current()["seen"]
            ):
                page.press("#query", "ArrowDown")
                page.press("#query", "Enter")
                return
        raise AssertionError("no search result")

    # Nonzero streak must survive exits, reloads and skips.
    m = 7
    act("game", m)
    current()
    for i in range(5):
        act("pair", "0-" + str(i))
        act("pair", "1-" + str(i))
    stats = state()["stats"]
    assert stats["all"]["run"] == 1
    home()
    for m in (0, 1, 2, 3, 5, 6, 7, 8, 9):
        act("game", m)
        start = current()
        if m in (0, 2, 5, 8):
            wrong()
            if m == 8:
                assert not page.locator(".avatar").count()
                wrong()
                assert page.locator(".avatar").count() == 1
                assert (
                    not page.locator(".board .line")
                    .nth(start["index"])
                    .locator(".badge")
                    .count()
                )
        if m == 1:
            assert page.locator(".four .avatar").count() == 16
            assert (
                len(
                    {
                        round(b["y"])
                        for b in page.locator(".four button").evaluate_all(
                            "els=>els.map(x=>x.getBoundingClientRect().toJSON())"
                        )
                    }
                )
                == 4
            )
            mistake = start["groups"][0]["ids"][:3] + [start["groups"][1]["ids"][0]]
            for pick in mistake:
                act("select", pick)
            act("check")
            assert page.locator("#toast").inner_text() == "Один игрок лишний"
            for pick in reversed(mistake):
                act("select", pick)
            act("check")
            assert current()["errors"] == 1
        if m == 2:
            for i in range(3):
                act("skip")
            assert page.locator("[data-act=skip]").is_disabled()
            assert current()["errors"] == 1 and page.locator(".avatar").count() == 5
        if m == 3:
            act("pick", next(p for p in start["order"] if p not in start["answers"]))
        if m == 5:
            assert page.locator(".field .avatar").count() == 10
            act("hide", 3)
            assert current()["n"] == 3 and current()["topic"] != start["topic"]
            assert page.locator(".field .avatar").count() == 8
            wrong()
        if m in [6, 7]:
            act("pair", "0-0")
            act("pair", "1-2")
        if m == 9:
            act("check")
        before = current()
        assert before["errors"] >= 1 and not before["done"]
        oldurl = page.url
        act("lang", 1)
        act("settings")
        act("close")
        page.reload()
        assert current() == before and page.url == oldurl
        assert page.locator("[data-act=next]").first.inner_text() == "New challenge"
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        act("lang", 0)
        home()
        act("game", m)
        after = current()
        assert (
            after["key"] != before["key"] and not after["errors"] and not after["hints"]
        )
        if m == 5:
            assert after["n"] == 3
        act("next")
        last = current()
        assert (
            last["key"] not in (before["key"], after["key"])
            and last["topic"] != after["topic"]
        )
        assert state()["stats"] == stats
        assert state()["recent"][str(m)]["recent"][0]["key"] == last["key"]
        # The second visitor already has different local history.
        act("game", m, friend)
        current(friend)
        friend.goto(page.url)
        friend.wait_for_function(
            "hash=>JSON.parse(localStorage.bk1).active[hash[1]].seed===Number(hash[2])",
            arg=page.url.split("#")[1].split("-"),
        )
        assert current(friend) == last
        address = friend.url
        act("next", tab=friend)
        assert friend.url != address and current(friend)["key"] != last["key"]
        act("home", tab=friend)
        home()
        print("menu, skip, reload, language, independent challenge", m, flush=True)
    page.route("**/*.webp", lambda route: route.abort())
    m = 1
    act("game", m)
    current()
    page.wait_for_function('document.querySelectorAll(".avatar img").length===0')
    assert page.locator(".avatar").count() == 16
    for p in current()["groups"][0]["ids"]:
        act("select", p)
    act("check")
    assert len(current()["found"]) == 1 and state()["stats"] == stats
    act("give")
    act("next")
    assert not current()["done"] and state()["stats"]["all"]["games"] == 2
    print("fallback and explicit surrender passed")
    browser.close()
