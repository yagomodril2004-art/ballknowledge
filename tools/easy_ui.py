"""Verify default difficulty, an upgrade, and option buttons with no typing."""
from playwright.sync_api import sync_playwright
import os

url=os.getenv('BASE_URL','http://127.0.0.1:4173/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'), args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':320,'height':800})
    page.goto(url)
    page.wait_for_selector('.levels')
    assert page.locator('.levels .active').inner_text()=='Лёгкий'
    page.evaluate("""localStorage.bk1=JSON.stringify({en:0,d:1,history:[],active:{0:{done:0,d:1}},stats:{all:{games:7,wins:3,loss:4,correct:8,hints:2,errors:6,run:0,best:2}}})""")
    page.reload()
    def state():
        return page.evaluate('JSON.parse(localStorage.bk1)')
    def act(a,v=None):
        selector='[data-act="'+a+'"]'+('' if v is None else '[data-v="'+str(v)+'"]')
        page.locator(selector).first.click()
    assert state()['d']==0 and state()['stats']['all']['games']==7 and not state()['active']
    for m in [0,2,4,5,8]:
        act('game',m)
        page.wait_for_selector('.picks')
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        game=state()['active'][str(m)]
        assert game['d']==0
        if m==2:
            for query,expected in [('ме','Lionel Messi'),('ron','Cristiano Ronaldo'),('мб','Kylian Mbappé')]:
                page.fill('#query',query)
                assert page.locator('#options button').first.inner_text()==expected
            page.fill('#query','')
        for answer in game['answers']:
            act('option',answer)
        page.wait_for_selector('.result')
        assert state()['active'][str(m)]['done']==1
        act('home')
    assert state()['stats']['all']['games']==12
    act('difficulty',2)
    act('game',0)
    page.wait_for_selector('#query')
    assert page.locator('.picks').count()==0
    act('home')
    act('difficulty',0)
    act('game',0)
    page.wait_for_selector('.picks')
    assert state()['active']['0']['d']==0
    print('migration, popular search, five choice modes, level switching passed')
    browser.close()
