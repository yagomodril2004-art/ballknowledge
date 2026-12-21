"""Check a real static subdirectory with slow database and blocked video."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from pathlib import Path
from tempfile import TemporaryDirectory
from time import sleep
from playwright.sync_api import sync_playwright

with TemporaryDirectory() as tmp,sync_playwright() as pw:
    Path(tmp,'ballknowledge').symlink_to(Path('dist').resolve(),target_is_directory=True)
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=tmp))
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(service_workers='block',viewport={'width':375,'height':740})
    page.route('**/*.mp4',lambda route:route.abort())
    def slow(route):
        sleep(2)
        route.continue_()
    page.route('**/db.json*',slow)
    page.goto(f'http://127.0.0.1:{server.server_port}/ballknowledge/#bk2-4-234-1-1')
    page.wait_for_selector('#broken')
    page.locator('[data-act="pass"]').click()
    page.wait_for_selector('#broken')
    assert page.evaluate("JSON.parse(localStorage.bk1).active[4].errors") == 0
    assert not page.evaluate("JSON.parse(localStorage.bk1).stats.all")
    page.locator('.brand').click()
    page.locator('.card').nth(2).click()
    page.wait_for_selector('#query')
    page.reload()
    page.wait_for_selector('#query')
    print('subdirectory, delay, blocked video, refresh passed')
    browser.close()
    server.shutdown()
