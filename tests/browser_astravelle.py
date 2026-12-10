"""Contrôler la navigation de la V4 et les décors servis sur le web et hors ligne."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
SCENES = {
    'deck': 'academie',
    'campaign': 'campagne',
    'tower': 'tour',
    'dungeons': 'donjons',
    'trials': 'sanctuaire',
    'alchemy': 'alchimie',
    'forge': 'atelier',
    'developer': 'salle-essais',
    'guide': 'archives',
}
SCENE_IMAGE = '''async (body, key) => {
  const styles = getComputedStyle(body);
  const citadel = key.startsWith('citadelle');
  const scene = citadel ? getComputedStyle(body.querySelector('.citadel-plane'), '::before').backgroundImage
    : styles.getPropertyValue('--astravelle-room').trim();
  if (!citadel && scene !== styles.getPropertyValue('--astravelle-' + key).trim()) {
    throw new Error('Fond incorrect : ' + key);
  }
  const image = new Image();
  image.src = scene.slice(4, -1).replace(/^["']|["']$/g, '');
  await image.decode();
  const embedded = image.src.startsWith('data:image/webp;');
  return [image.naturalWidth, image.naturalHeight, embedded, embedded ? '' : image.src.split('/').pop()];
}'''


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def check_citadel(page, body, offline):
    portrait = page.evaluate("matchMedia('(orientation: portrait)').matches")
    art = 'citadelle-portrait' if portrait else 'citadelle'
    width, height, embedded, basename = body.evaluate(SCENE_IMAGE, art)
    assert (width, height) == ((941, 1672) if portrait else (1672, 941)) and embedded is offline
    assert offline or basename == f'{art}.webp'

    fullscreen = page.locator('[data-astravelle-fullscreen]')
    fullscreen.click()
    expect(fullscreen).to_have_attribute('aria-label', 'Quitter le plein écran')
    page.wait_for_function('document.fullscreenElement === document.documentElement')
    assert page.evaluate('''([width, height]) => {
      const scene = document.querySelector('.citadel-scene').getBoundingClientRect();
      const art = document.querySelector('.citadel-plane').getBoundingClientRect();
      const portrait = matchMedia('(orientation: portrait)').matches;
      return art.width <= scene.width * (portrait ? 1.49 : 1) + 1
        && (portrait || art.top >= scene.top - 1 && art.bottom <= scene.bottom + 1)
        && Math.abs(art.width / art.height - width / height) < .01;
    }''', [width, height])
    assert page.evaluate('document.scrollingElement.scrollHeight <= innerHeight + 1')
    expect(page.get_by_role('button', name='Continuer la campagne')).to_be_in_viewport()
    if page.viewport_size['width'] >= 1200:
        expect(page.locator('.citadel-place:not([inert])')).to_have_count(10)
    assert page.locator('.citadel-place:not([inert]) .citadel-sign').evaluate_all('''signs =>
      signs.length > 0 && signs.every(sign => {
        const r = sign.getBoundingClientRect();
        const target = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return target?.closest('.citadel-place') === sign.parentElement;
      })
    ''')
    forge = page.locator('.citadel-place[data-section="atelier-forge"]:not([inert])')
    if forge.count():
        forge.click()
        expect(page.locator('#atelier-forge')).to_be_focused()
    else:
        page.locator('.citadel-place[data-destination="campaign"]:not([inert])').click()
        expect(body).to_have_attribute('data-game-screen', 'campaign')
    expect(fullscreen).to_have_attribute('aria-label', 'Quitter le plein écran')
    page.locator('#nav [data-page="home"]').click()
    fullscreen.click()
    expect(fullscreen).to_have_attribute('aria-label', 'Plein écran')
    page.wait_for_function('document.fullscreenElement === null')


def visit(browser, url, viewport, offline=False):
    context = browser.new_context(viewport=viewport, offline=offline, reduced_motion='reduce')
    try:
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(url)
        welcome = page.locator('[data-action="welcome-guide"]')
        welcome.click()
        body = page.locator('body')
        nav = page.locator('#nav')
        nav.locator('[data-page="home"]').click()
        expect(page.locator('#citadel-title')).to_be_visible()
        expect(page.locator('#view > *')).to_have_class('citadel-scene')
        expect(page.get_by_role('button', name='Continuer la campagne')).to_be_in_viewport()
        assert page.evaluate('document.scrollingElement.scrollHeight <= innerHeight + 1')
        check_citadel(page, body, offline)

        # Les enseignes ajustées à l’étroitesse de l’écran ont toujours un accès dans le menu.
        expect(nav.locator('button[data-page]')).to_have_count(11)
        if viewport['width'] >= 1200:
            page.get_by_role('button', name='Salle du trône').click()
            hero = page.locator('#atelier-heros')
            expect(hero).to_be_focused()
            expect(hero).to_contain_text('Niveau 1 / 12')
            expect(hero).to_contain_text('Victoires · 0')
            nav.locator('[data-page="home"]').click()
            page.get_by_role('button', name='Porte du royaume').click()
            expect(body).to_have_attribute('data-game-screen', 'campaign')

        saved_before = page.evaluate("localStorage.getItem('couronnes_arcanes_v1')")
        for screen, art in SCENES.items():
            link = nav.locator(f'[data-page="{screen}"]')
            if screen == 'deck':
                link.press('Enter')
            else:
                link.click()
            expect(body).to_have_attribute('data-game-screen', screen)
            width, height, embedded, basename = body.evaluate(SCENE_IMAGE, art)
            assert (width, height) == (1672, 941), (screen, width, height)
            assert embedded is offline, (screen, embedded)
            if not offline:
                assert basename == f'{art}.webp', (screen, basename)

        expect(page.get_by_role('heading', name='Premiers pas')).to_be_visible()
        page.get_by_role('button', name='Sauvegardes').click()
        saves = page.locator('#guide-sauvegarde')
        expect(saves).to_be_focused()
        expect(saves.get_by_role('button', name='Nouvelle partie', exact=False)).to_be_visible()
        nav.locator('[data-page="collection"]').click()
        expect(page.locator('.collection-hero')).to_be_visible()
        expect(page.locator('.collection-toolbar')).to_contain_text('cartes découvertes')
        assert page.evaluate("localStorage.getItem('couronnes_arcanes_v1')") == saved_before
        nav.locator('[data-page="campaign"]').click()
        challenge = page.locator('.campaign-progress')
        expect(challenge).to_contain_text('Le Sentier des Brumes')
        expect(challenge).to_contain_text('0/12')
        challenge.get_by_role('button', name='Jouer cette mission').click()
        expect(body).to_have_attribute('data-game-screen', 'battle')
        expect(page.locator('.battle-grid')).to_be_visible()
        storage_key = 'couronnes_arcanes_bataille_v1'
        state = json.loads(page.evaluate('key => localStorage.getItem(key)', storage_key))
        page.reload()
        expect(body).to_have_attribute('data-game-screen', 'battle')
        resumed = json.loads(page.evaluate('key => localStorage.getItem(key)', storage_key))
        assert resumed == state, 'Le combat sauvegardé diffère après reprise'
        assert not errors, errors
    finally:
        context.close()


def main():
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=ROOT)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch()
                try:
                    web = f'http://127.0.0.1:{server.server_port}/index.html'
                    offline = (ROOT / 'JOUER.html').as_uri()
                    visit(browser, web, {'width': 1440, 'height': 850})
                    visit(browser, offline, {'width': 1440, 'height': 850}, offline=True)
                    visit(browser, offline, {'width': 1920, 'height': 820}, offline=True)
                    visit(browser, offline, {'width': 390, 'height': 844}, offline=True)
                    visit(browser, offline, {'width': 844, 'height': 390}, offline=True)
                finally:
                    browser.close()
        finally:
            server.shutdown()
    print('Astravelle V4 vérifiée sur le web et hors ligne sur ordinateur, portrait et paysage.')


if __name__ == '__main__':
    main()
