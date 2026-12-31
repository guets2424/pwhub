"""Browser smoke test: python -m pip install playwright; chromium required or playwright install chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os, shutil
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
handler=partial(SimpleHTTPRequestHandler,directory=str(ROOT.parent))
server=ThreadingHTTPServer(('127.0.0.1',0),handler)
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/{ROOT.name}/'
try:
    with sync_playwright() as p:
        executable=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium')
        browser=p.chromium.launch(executable_path=executable,headless=True,args=['--no-sandbox'])
        context=browser.new_context(viewport={'width':393,'height':852},is_mobile=True,has_touch=True)
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
        page.goto(url)
        expect(page.get_by_role('heading',name='Bienvenue sur PWHub')).to_be_visible()
        page.evaluate("caches.open('unrelated-app')")
        page.wait_for_function("navigator.serviceWorker.controller !== null")
        expect(page.locator('#offlineStatus')).to_have_text('Interface disponible hors ligne.')
        assert page.evaluate("caches.has('unrelated-app')")
        page.get_by_role('navigation').get_by_role('link',name='Catégories').click()
        page.locator('#categoryName').fill('Astronomie')
        page.get_by_role('button',name='Ajouter').click()
        expect(page.get_by_text('Astronomie',exact=True)).to_be_visible()
        page.locator('#categoryName').fill('astronomie')
        page.get_by_role('button',name='Ajouter').click()
        expect(page.locator('#notice')).to_have_text('Ce nom existe déjà.')
        page.get_by_role('button',name='Modifier Astronomie').click()
        page.get_by_role('textbox',name='Nouveau nom').fill('Ciel')
        page.get_by_role('button',name='Enregistrer').click()
        expect(page.get_by_text('Ciel',exact=True)).to_be_visible()
        page.locator('#categoryName').fill('<img src=x onerror=alert(1)>')
        page.get_by_role('button',name='Ajouter').click()
        assert page.locator('#categoryList img').count()==0
        page.get_by_role('button',name='Supprimer <img src=x onerror=alert(1)>').click()
        page.get_by_role('navigation').get_by_role('link',name='Réglages').click()
        page.locator('#theme').select_option('oled')
        page.locator('#density').select_option('compact')
        assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()")=='#000'
        page.reload()
        expect(page.locator('#theme')).to_have_value('oled')
        expect(page.locator('#density')).to_have_value('compact')
        page.evaluate("localStorage.setItem('pwhub:legacy','keep');localStorage.setItem('other','keep')")
        page.locator('#reset').click()
        page.get_by_role('button',name='Annuler').click()
        expect(page.locator('#theme')).to_have_value('oled')
        page.locator('#reset').click()
        page.get_by_role('dialog').get_by_role('button',name='Réinitialiser').click()
        expect(page.locator('#theme')).to_have_value('system')
        assert page.evaluate("localStorage.getItem('pwhub:v2')===null && localStorage.getItem('other')==='keep' && localStorage.getItem('pwhub:legacy')==='keep'")
        page.get_by_role('navigation').get_by_role('link',name='Catégories').click()
        expect(page.get_by_text('Ciel',exact=True)).to_have_count(0)
        page.get_by_role('navigation').get_by_role('link',name='Accueil').click()
        context.set_offline(True)
        page.reload()
        expect(page.get_by_role('heading',name='Bienvenue sur PWHub')).to_be_visible()
        expect(page.locator('#connectionText')).to_have_text('Hors ligne')
        context.set_offline(False)
        for width in [320,393,768,1280]:
            page.set_viewport_size({'width':width,'height':852})
            for view in ['Accueil','Catégories','Réglages']:
                page.get_by_role('navigation').get_by_role('link',name=view).click()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(width,view)
        assert not errors,errors
        print('PASS: navigation, categories CRUD, literal text, settings persistence, scoped reset, offline reload, cache isolation, 4 responsive widths, no console errors')
        browser.close()
finally:
    server.shutdown()
