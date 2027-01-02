import { createScroll } from './core/scroll.js';
import { installBoot } from './core/boot.js';
import { createRouter } from './router.js';
import { initHeader } from './ui/header.js';
import { mountBlueprints } from './ui/blueprint.js';
import { initIndexOverlay } from './ui/indexOverlay.js';
import { createShowcaseStory } from './story/showcase.js';
import { createCodaStory } from './story/coda.js';
import { SUIT } from './config/suit.js';
import { createFilm } from './ui/film.js';
import { createAtelierStory } from './story/atelier.js';
import { initDrawer } from './ui/drawer.js';
import { initStudio } from './ui/studio.js';
import { initCompare } from './ui/compare.js';
import { initDossier } from './ui/dossier.js';
import { initMaison } from './ui/maison.js';
import { initLost } from './ui/lost.js';
import { initA11y } from './ui/a11y.js';
import { detectTier } from './core/quality.js';
import { subscribe, trayCount } from './ui/store.js';
import { parseShowcaseQuery } from './core/horology.js';
import { setSelected } from './core/session.js';
import { setSmudge } from './gl/materials.js';
import { setGround } from './gl/finish.js';
import { STUDIO, defaultVariant, money, priceOf } from './config/models.js';

// §7b read-only audit hook: the smudge gate compares a capture with the crystal haze on and off
window.__meridianDebug = { smudge: (on = true) => setSmudge(!!on), ground: (on = true) => setGround(!!on) };

const html = document.documentElement;
// §31: one quality tier for the session, chosen once before the stage boots.
html.dataset.quality = detectTier();
const boot = installBoot();
document.fonts?.ready.then(() => boot.mark('fonts'));
const scroll = createScroll();
initHeader();
mountBlueprints();
let glRef = null;
const story = createShowcaseStory({
  scroll,
  getWorld: () => (glRef?.activeKey === 'showcase' ? glRef.activeWorld : null),
  onProgress: (p) => {
    if (glRef?.activeKey !== 'wrist') glRef?.activeWorld?.setProgress?.(p);
    if (p > 0.95) glRef?.prefetch?.('wrist'); // lazy coda world, one model-view ahead (V2.19)
  },
});
const overlay = initIndexOverlay({
  onJumpModel: (i) => story.scrollToModel(i),
  onJumpChapter: (id, ch) => story.scrollToChapter(id, ch),
  onOpenStudio: (id) => { setSelected(id); router.navigate('/studio'); },
  onCompare: (id) => {
    setSelected(id);
    overlay.close({ restore: false });
    compare?.open(document.querySelector('[data-open-index]'), id);
  },
});
const router = createRouter({ scroll });

// V2.17/V2.18: studio controller + order drawer (tray in localStorage, no network).
const dossier = initDossier();
const drawer = initDrawer({
  onOpen: () => {
    // V2.20 one modal at a time: index overlay yields to the tray
    if (html.classList.contains('index-open')) overlay.close({ restore: false });
    studio?.closeLoupe?.(); // §29: overlays above the callout layer close the loupe

    html.classList.add('tray-open');
    glRef?.activeWorld?.setDrawer?.(true);
  },
  onClose: () => {
    html.classList.remove('tray-open');
    if (glRef?.activeKey === 'studio') glRef.activeWorld?.setDrawer?.(false);
  },
  onCloseToStudio: () => router.navigate('/studio'),
  onPrintDossier: () => {
    const trigger = document.querySelector('[data-open-tray]');
    drawer.close();
    dossier.open(trigger);
  },
});
const compare = initCompare();
const studio = initStudio({
  getWorld: () => (glRef?.activeKey === 'studio' ? glRef.activeWorld : null),
  drawer,
  compare,
  scroll,
});
const syncTray = () => {
  const n = trayCount();
  for (const el of document.querySelectorAll('[data-tray-count]')) el.textContent = String(n);
};
syncTray();
// §32.5 finale labels: names and "from" prices straight from config, never re-typed.
const lineup = document.querySelector('[data-finale-lineup]');
if (lineup) {
  lineup.innerHTML = STUDIO.map((m) =>
    `<li class="finale-label">${m.num} ${m.name} — from ${money(priceOf(m, defaultVariant(m)))}</li>`).join('');
}
subscribe((what) => { if (what === 'tray') syncTray(); });
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-open-tray]');
  if (b) {
    e.preventDefault();
    const fromOverlay = !!b.closest('.index-overlay');
    drawer.open(fromOverlay ? document.querySelector('[data-open-index]') : b);
    return;
  }
  const fc = e.target.closest?.('[data-finale-compare]');
  if (fc) compare?.open(fc);
});

// Coda (V2.19): swaps the stage between Showcase and the wrist world behind a paper fade.
const veil = document.getElementById('coda-veil');
let codaTok = 0;
function swapCodaWorld(on) {
  const gl = glRef;
  if (!gl) return; // re-applied once GL boots
  if (document.body.dataset.view !== 'showcase') return;
  const tok = ++codaTok;
  const go = async () => {
    await gl.setWorld(on ? 'wrist' : 'showcase');
    if (tok !== codaTok || gl.activeKey !== (on ? 'wrist' : 'showcase')) return;
    gl.activeWorld?.setProgress?.(on ? wristProgress(coda.progress()) : story.progress);
  };
  if (scroll.reduced) { go(); return; }
  veil?.classList.add('is-on');
  setTimeout(() => {
    if (tok !== codaTok) return;
    go().then(() => requestAnimationFrame(() => { if (tok === codaTok) veil?.classList.remove('is-on'); }));
  }, 140);
}
// §36b: the wrist world's timeline was authored for beats 0-3 (0..B4 of the taller coda)
const wristProgress = (c) => Math.min(1, c / SUIT.beat4);
const coda = createCodaStory({
  scroll,
  getWorld: () => (glRef?.activeKey === 'wrist' ? glRef.activeWorld : null),
  onActive: swapCodaWorld,
  onPause3d: (v) => glRef?.setPaused3d?.(v),
  onProgress: (c) => {
    if (glRef?.activeKey === 'wrist') glRef.activeWorld?.setProgress?.(wristProgress(c));
  },
});

// §36 film: image-sequence scrub on the home route only (enable/disable with the router).
const film = createFilm({ scroll });

// Story lifecycle: Showcase owns a ScrollTrigger only while its route is current (V2.3).
const atelier = createAtelierStory({
  scroll,
  onProgress: () => {},
  getWorld: () => (glRef?.activeKey === 'atelier' ? glRef.activeWorld : null),
});
let storyTimer = 0;
let atelierTimer = 0;
// §29: popstate inside the same route (query-only change) — deep links re-apply in place.
window.addEventListener('meridian:url', () => {
  if (document.body.dataset.view === 'atelier') {
    atelier.applyQuery();
    return;
  }
  if (document.body.dataset.view !== 'showcase') return;
  const q = parseShowcaseQuery(location.search);
  if (q) story.scrollToChapter(q.model, q.ch);
});

window.addEventListener('meridian:route', (e) => {
  const key = e.detail.key;
  const on = key === 'showcase';
  clearTimeout(storyTimer);
  clearTimeout(atelierTimer);
  if (on) {
    storyTimer = setTimeout(() => {
      story.enable();
      const deep = parseShowcaseQuery(location.search); // §29 /?model=orbit&ch=3
      if (deep) story.scrollToChapter(deep.model, deep.ch);
      story.setProgress?.(story.progress);
      if (glRef?.activeKey !== 'wrist') glRef?.activeWorld?.setProgress?.(story.progress);
      coda.enable();
    }, 60);
  } else {
    story.disable();
    coda.disable();
  }
  if (key === 'atelier') atelierTimer = setTimeout(() => atelier.enable(), 60); // enable() applies ?ch=
  else atelier.disable();
  if (key === 'studio') studio.enter();
  else {
    studio.leave();
    if (drawer.isOpen()) drawer.close();
  }
  if (on) film.enable();
  else film.disable();
  if (key !== 'showcase') html.classList.remove('is-ended');
  if (glRef) glRef.prefetch?.(key === 'showcase' ? 'studio' : key === 'studio' ? 'showcase' : key);
  scroll.ScrollTrigger.refresh();
});
scroll.ScrollTrigger.create({
  trigger: '.site-foot',
  start: 'top bottom',
  onToggle: (self) => document.documentElement.classList.toggle('is-ended', !!self.isActive),
});
initMaison();
initLost();
initA11y({ router, studio });
router.setOverlay(overlay);
router.start();
requestAnimationFrame(() => boot.mark('route'));

// Lazy GL on idle: shell text first, WebGL stage + active world after (V2.3).
async function bootGL() {
  try {
    const { createGLRouter } = await import('./gl/router.js');
    const gl = createGLRouter(document.getElementById('gl'), { progress: () => story.progress });
    glRef = gl;
    html.classList.add('has-gl');
    router.attachGL(gl);
    requestAnimationFrame(() => boot.mark('stage'));
    glRef?.activeWorld?.setProgress?.(story.progress);
    if (coda.isActive?.()) swapCodaWorld(true); // arrived deep-linked into the coda before GL booted
  } catch (err) {
    boot.mark('stage'); // poster fallback is a real stage decision, never blocks the loader
    html.classList.add('no-gl');
    console.warn('WebGL unavailable — poster fallback active.', err);
  }
}
if ('requestIdleCallback' in window) requestIdleCallback(() => bootGL(), { timeout: 1200 });
else setTimeout(bootGL, 300);
