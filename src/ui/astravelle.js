// Habillage des écrans d’Astravelle. Chaque destination utilise la navigation du jeu.
const places = [
  ['Bibliothèque', 'collection', '', [28, 32, 12, 12], [23.2, 36.7], 'gold'],
  ['Salle du trône', 'forge', 'atelier-heros', [51, 30.5, 16, 16], [49.8, 35.9], 'gold'],
  ['Académie', 'deck', '', [68.5, 31.7, 13, 14], [71.4, 37.2], 'blue'],
  ['Tour des Couronnes', 'tower', '', [82.4, 38, 13, 17], [88, 40.2], 'gold'],
  ['Forge', 'forge', 'atelier-forge', [31.7, 48, 13, 12], [29.8, 46.3], 'fire'],
  ['Sanctuaire', 'trials', '', [62.3, 48, 12, 15], [65.9, 47.1], 'violet'],
  ['Marchand', 'forge', 'atelier-marchand', [20.5, 63.4, 16, 12], [18.1, 56.5], 'fire'],
  ['Portail des donjons', 'dungeons', '', [38.6, 66, 13, 15], [39.2, 57.7], 'violet'],
  ['Porte du royaume', 'campaign', '', [61.2, 65.8, 14, 14], [64.5, 59], 'gold'],
  ['Alchimie', 'alchemy', '', [78.6, 64.5, 13, 16], [81.4, 56.4], 'blue']
];

function navigation(page, section = '') {
  return `data-action="nav" data-destination="${page}"${section ? ` data-section="${section}"` : ''}`;
}

export function citadelScene(startButton) {
  return `<section class="citadel-scene" aria-labelledby="citadel-title">
    <div class="citadel-plane">
      <div class="citadel-map">${places.map(([name, page, section, [x, y, w, h], [portraitX, portraitY], tone]) =>
        `<button type="button" class="citadel-place" ${navigation(page, section)} data-tone="${tone}"
          style="--x:${x}%;--y:${y}%;--w:${w}%;--h:${h}%;--portrait-x:${portraitX}%;--portrait-y:${portraitY}%">
          <span class="citadel-sign">${name}</span>
        </button>`).join('')}</div>
    </div>
    <div class="citadel-caption">
      <h1 class="citadel-sign" id="citadel-title">Citadelle d’Astravelle</h1>
      ${startButton}
    </div>
  </section>`;
}

export function astravelleResources(profile, progress, num) {
  return `<div class="sovereign-progress"><span class="sovereign-medallion" aria-hidden="true"></span>
    <div><b>Niv. ${progress.level}</b><meter min="0" max="100" value="${progress.percent}" aria-label="Expérience"></meter></div></div>
    ${[['or', 'Or', profile.gold], ['eclats', 'Éclats', profile.shards], ['renommee', 'Renommée', profile.stars]].map(([icon, label, value]) =>
      `<div class="res-pill astravelle-counter"><span class="astravelle-icon" data-icon="${icon}" aria-hidden="true"></span><b>${num(value)}</b><span>${label}</span></div>`).join('')}`;
}

export function astravelleShortcuts(battle, animationsEnabled) {
  const links = [
    ['combat', 'Reprendre', navigation('battle')+(battle?.status==='active'?'':' disabled'), 'Reprendre le combat'],
    ['guide', 'Guide', navigation('guide')],
    ['sauvegarde', 'Sauvegardes', navigation('guide', 'guide-sauvegarde')],
    ['reglages', 'Animations', `data-action="toggle-animations" aria-pressed="${animationsEnabled}"`],
    ['laboratoire', 'Labo', navigation('developer'), 'Laboratoire développeur']
  ];
  return links.map(([icon, label, attrs, name]) =>
    `<button type="button" class="astravelle-shortcut" ${attrs} aria-label="${name||label}" title="${name||label}">
      <span class="shortcut-frame"><span class="astravelle-icon" data-icon="${icon}" aria-hidden="true"></span></span><span>${label}</span>
    </button>`).join('')+fullscreenButton();
}

export function fullscreenButton(compact = false) {
  return `<button type="button" class="astravelle-shortcut${compact?' astravelle-combat-fullscreen':''}" data-astravelle-fullscreen aria-label="Plein écran" title="Plein écran">
    <span class="shortcut-frame"><span class="fullscreen-mark" aria-hidden="true">⛶</span></span><span>Plein écran</span>
  </button>`;
}

export function bindAstravelleLayout({ toast }) {
  const root = document.documentElement;
  const header = document.querySelector('.topbar');
  const nav = document.getElementById('nav');
  const app = document.getElementById('app');
  const label = () => document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran';
  const refresh = () => {
    root.style.setProperty('--astravelle-top', header.offsetHeight + 'px');
    root.style.setProperty('--astravelle-nav', nav.offsetHeight + 'px');
    const scene = app.querySelector('.citadel-scene');
    if (!scene) return;
    const frame = scene.getBoundingClientRect();
    const menuEdge = nav.getBoundingClientRect().bottom + 4;
    const caption = scene.querySelector('.citadel-caption').getBoundingClientRect();
    for (const pin of scene.querySelectorAll('.citadel-place')) {
      const sign = pin.firstElementChild.getBoundingClientRect();
      const clipped = sign.left < frame.left + 4 || sign.right > frame.right - 4
        || sign.top < menuEdge || sign.bottom > frame.bottom - 4;
      const overlapsCaption = sign.left < caption.right && sign.right > caption.left
        && sign.top < caption.bottom && sign.bottom > caption.top;
      pin.inert = clipped || overlapsCaption;
    }
  };
  const observer = new ResizeObserver(refresh);
  observer.observe(header);
  observer.observe(nav);
  window.addEventListener('resize', refresh);
  document.addEventListener('fullscreenchange', () => {
    refresh();
    for (const button of document.querySelectorAll('[data-astravelle-fullscreen]')) {
      button.setAttribute('aria-label', label());
      button.title = label();
    }
  });
  document.addEventListener('click', async event => {
    if (!event.target.closest('[data-astravelle-fullscreen]')) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.requestFullscreen();
    } catch {
      toast('Plein écran indisponible ici. Sur ordinateur, essayez F11.');
    }
  });
  return () => {
    refresh();
    for (const button of document.querySelectorAll('[data-astravelle-fullscreen]')) {
      button.setAttribute('aria-label', label());
      button.title = label();
    }
  };
}
