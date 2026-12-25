"""Check a real static subdirectory with slow database and retired links."""

from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from pathlib import Path
from tempfile import TemporaryDirectory
from time import sleep
from playwright.sync_api import sync_playwright

with TemporaryDirectory() as tmp, sync_playwright() as pw:
    Path(tmp, "ballknowledge").symlink_to(
        Path("dist").resolve(), target_is_directory=True
    )
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=tmp)
    )
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(
        executable_path="/usr/bin/chromium", args=["--no-sandbox"]
    )
    page = browser.new_page(
        service_workers="block", viewport={"width": 375, "height": 740}
    )

    def slow(route):
        sleep(2)
        route.continue_()

    page.route("**/db.json*", slow)
    page.goto(f"http://127.0.0.1:{server.server_port}/ballknowledge/#bk2-4-234-1-1")
    page.wait_for_selector(".cards")
    assert page.locator(".card").count() == 9
    assert page.locator('[data-act=game][data-v="4"]').count() == 0
    assert not page.evaluate("JSON.parse(localStorage.bk1).stats.all")
    assert not page.evaluate("location.hash")
    page.goto(
        f"http://127.0.0.1:{server.server_port}/ballknowledge/play.html#bk3-4-123-0-1"
    )
    page.wait_for_selector(".cards")
    assert not page.evaluate("location.hash")
    page.locator(".card").nth(2).click()
    page.wait_for_selector("#query")
    page.reload()
    page.wait_for_selector("#query")
    print("subdirectory, delay, retired links, refresh passed")
    browser.close()
    server.shutdown()
