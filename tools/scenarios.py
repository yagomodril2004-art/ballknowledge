from playwright.sync_api import sync_playwright
import os

url = os.environ.get("BASE_URL", "http://127.0.0.1:4173/")
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    p = b.new_page(viewport={"width": 390, "height": 844}, has_touch=True)
    p.set_default_timeout(12000)
    p.goto(url)
    p.wait_for_selector(".cards")

    def act(a, i=0):
        p.locator('[data-act="' + a + '"]').nth(i).evaluate("el=>el.click()")

    def state():
        return p.evaluate("JSON.parse(localStorage.bk1)")

    def round_state():
        return state()["active"][str(m)]

    def wrong(i):
        candidates = (
            ["Manchester United", "Barcelona", "Ajax", "Arsenal"]
            if m == 8
            else [
                "Lionel Messi",
                "Cristiano Ronaldo",
                "Miroslav Klose",
                "Kylian Mbappé",
                "Mohamed Salah",
                "Harry Kane",
                "Kaká",
            ]
        )
        for name in candidates:
            p.fill("#query", name)
            for j, el in enumerate(p.locator("#options button").all()):
                value = el.get_attribute("data-v")
                if (
                    value not in round_state()["answers"]
                    and '"' + value + '"' not in round_state()["seen"]
                ):
                    act("pick", j)
                    return
        raise AssertionError("missing option")

    for m in [8, 2, 5, 3]:
        act("game", [0, 1, 2, 3, 5, 6, 7, 8, 9].index(m))
        p.wait_for_selector(".board")
        if m == 5:
            act("hide", 0)
        start = round_state()
        friend = b.new_page()
        friend.goto(p.url)
        friend.wait_for_selector(".board")
        assert (
            friend.evaluate("JSON.parse(localStorage.bk1)")["active"][str(m)] == start
        )
        friend.close()
        if m == 3:
            for id in start["answers"]:
                p.locator('[data-v="' + id + '"]').first.click()
            assert round_state()["done"] == 1
        else:
            for i in range(start["max"]):
                wrong(i)
                assert round_state()["errors"] == i + 1
                if m == 8:
                    assert (start["person"] in p.locator(".board").inner_text()) == (
                        i >= 1
                    )
            assert round_state()["done"] == -1
        p.reload()
        p.wait_for_selector(".result")
        act("home")
        print("scenarios", m, flush=True)
    assert state()["stats"]["all"]["games"] == 4
    b.close()
