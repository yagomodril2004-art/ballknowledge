"""Check hidden answers, search, reload and disclosure on surrender."""

from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os

url = os.getenv("BASE_URL", "http://127.0.0.1:4173/")
players = json.loads(Path("public/db.json").read_text())["players"]
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROME_BIN", "/usr/bin/chromium"),
        args=["--no-sandbox"],
    )
    page = browser.new_page(viewport={"width": 320, "height": 800})
    page.goto(url + "play.html#bk2-0-5000000000-0-1")
    page.wait_for_selector(".ranking")

    def game(m):
        return page.evaluate(f"JSON.parse(localStorage.bk1).active[{m}]")

    def act(a, v=None):
        selector = (
            '[data-act="'
            + a
            + '"]'
            + ("" if v is None else '[data-v="' + str(v) + '"]')
        )
        page.locator(selector).first.click()

    assert "Carlo Ancelotti" in page.locator(".board h2").inner_text()
    assert page.locator(".ranking li").all_text_contents() == [
        str(i) for i in range(1, 11)
    ]
    assert (
        page.locator("#options button, .picks, .ranking strong, .ranking b").count()
        == 0
    )
    page.wait_for_function(
        "document.querySelectorAll('.ranking img').length===10 && [...document.querySelectorAll('.ranking img')].every(el=>el.complete&&el.naturalWidth>0)"
    )
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.screenshot(path="/tmp/top10-mobile.png", full_page=True)
    for query, expected in [
        ("ме", "Lionel Messi"),
        ("ron", "Cristiano Ronaldo"),
        ("мб", "Kylian Mbappé"),
    ]:
        page.fill("#query", query)
        assert page.locator("#options button").first.inner_text() == expected
    page.fill("#query", "Modrić")
    act("pick", "P-29491")
    page.wait_for_selector(".ranking .yes")
    assert page.locator(".ranking li").nth(2).inner_text().split() == [
        "3",
        "Luka",
        "Modrić",
        "128",
    ]
    assert page.locator(".ranking strong").count() == 1
    act("lang", 1)
    page.reload()
    page.wait_for_selector(".ranking .yes")
    assert page.locator(".ranking strong").count() == 1
    act("give")
    assert page.locator(".ranking strong").count() == 10
    act("next")
    assert "Carlo Ancelotti" not in page.locator(".board h2").inner_text()
    act("home")
    for mode in (1, 2, 5, 6, 7, 8, 9):
        act("game", mode)
        page.wait_for_selector(".board")
        assert (
            page.locator('.picks, [data-act="option"],.stack button small').count() == 0
        )
        state = game(mode)
        if mode in [2, 5, 8]:
            page.wait_for_selector("#query")
            assert not page.locator("#options button").count()
        if mode == 1:
            assert not page.locator(".board p").count()
        if mode == 2:
            assert not page.locator(".board h2").count()
        if mode == 9:
            assert (
                page.locator("[data-row]").count()
                == page.locator(".board .line").count()
            )
        act("home")
    page.goto(url + "play.html#bk4-0-2-0-1")
    page.wait_for_selector(".ranking")
    assert game(0)["q"][0] == "double"
    assert not page.locator(".ranking small, .ranking strong").count()
    page.fill("#query", "дембеле")
    page.locator("#options button").first.click()
    assert page.locator(".ranking .yes small").inner_text() == "WC 2018"
    act("lang", 0)
    assert page.locator(".ranking .yes small").inner_text() == "ЧМ 2018"
    act("give")
    assert page.locator(".ranking strong").count() == 10
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    print(
        "10 blank flags, name entry, reload, results, bilingual trophy proof and no unsolicited hints passed"
    )
    browser.close()
