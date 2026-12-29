import { SITE } from './config/site.js';
import { ROUTE_THEME, THEMES, applyTheme } from './core/theme.js';
import { indexOfSelected } from './core/session.js';
import { MODELS } from './config/showcase.js';
import { byId, money } from './config/models.js';
import { SPECS } from './config/specs.js';

// §32.6 — per-model share metadata when the Showcase URL names one of the five.
function modelMeta(key) {
  if (key !== 'showcase') return null;
  const id = new URLSearchParams(location.search).get('model');
  if (!MODELS.some((m) => m.id === id)) return null;
  const m = byId(id);
  const s = SPECS[id];
  return {
    title: `${m.name} — MERIDIAN`,
    desc: `${m.name}: calibre ${s.calibre}, ${s.jewels} jewels, ${s.vph.toLocaleString('en-US')} vph, ${s.reserve} h reserve, ${s.water} water resistance. From ${money(m.price)}. One of five mechanical watches by MERIDIAN.`,
    image: `https://meridian.example/og-${id}.jpg`,
  };
}

// §33 M5 — one share card per route; the home card stays og.jpg.
const ROUTE_OG = { studio: 'og-studio.jpg', atelier: 'og-atelier.jpg', maison: 'og-maison.jpg' };

// History API router for the single shell (V2.16): '/' , '/studio', '/atelier', else 'lost'.
const EXACT = [
  { key: 'showcase', re: /^\/$/ },
  { key: 'studio', re: /^\/studio\/?$/ },
  { key: 'maison', re: /^\/maison\/?$/ },
  { key: 'atelier', re: /^\/atelier\/?$/ },
];

export function resolveRoute(pathname) {
  const hit = EXACT.find((r) => r.re.test(pathname));
  return hit ? hit.key : 'lost';
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

export function createRouter({ scroll }) {
  const html = document.documentElement;
  const layer = document.getElementById('page-layer');
  const views = [...layer.querySelectorAll('.view')];
  const viewOf = (key) => views.find((v) => v.dataset.view === key);
  const overlay = { sync() {} };
  let gl = null;
  let current = null;
  let busy = false;

  function setMeta(key) {
    const m = SITE.routes[key];
    const mm = modelMeta(key);
    const title = mm ? mm.title : m.title;
    const desc = mm ? mm.desc : m.desc;
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', desc);
    const c = key === 'lost' ? null : THEMES[ROUTE_THEME[key]]?.field;
    if (c) {
      document.querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''));
    }
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', desc);
    const img = mm ? mm.image : `https://meridian.example/${ROUTE_OG[key] || 'og.jpg'}`;
    const url = key === 'lost' ? 'https://meridian.example/' : `https://meridian.example${location.pathname}${location.search}`;
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url.split('?')[0]);
    document.querySelector('meta[property="og:image"]')?.setAttribute('content', img);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', desc);
    document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', img);
  }

  function syncChrome(key) {
    for (const a of document.querySelectorAll('[data-nav]')) {
      if (a.dataset.nav === key) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    overlay.sync(key);
  }

  function show(key) {
    for (const v of views) {
      v.classList.toggle('is-current', v === viewOf(key));
      v.classList.remove('is-leaving', 'is-entering');
    }
    document.body.dataset.view = key;
    html.dataset.route = key;
  }

  function swapTo(key, { push, path }) {
    const prev = current;
    show(key);
    viewOf(key).classList.add('is-entering');
    if (push) history.pushState({ key }, '', path);
    current = key;
    setMeta(key);
    syncChrome(key);
    applyTheme(ROUTE_THEME[key]);
    // V2.20 returning from Studio lands on the shared selected model's first chapter
    let top = 0;
    if (key === 'showcase' && prev === 'studio') {
      const st = viewOf('showcase').querySelector('.story');
      const m = MODELS[indexOfSelected()];
      if (st && m) top = st.offsetTop + (m.start + 0.02) * Math.max(0, st.offsetHeight - innerHeight);
    }
    scroll.scrollTo(top, { immediate: true });
    window.scrollTo(0, top);
    window.dispatchEvent(new CustomEvent('meridian:route', { detail: { key } }));
  }

  // §29 query-safe: route identity is the pathname, the query rides along untouched.
  async function navigate(to, { push = true } = {}) {
    if (busy) return;
    const url = new URL(to, location.origin);
    const path = url.pathname + url.search;
    const key = resolveRoute(url.pathname);
    if (push && key === current && path === location.pathname + location.search) {
      scroll.scrollTo(0);
      return;
    }
    const from = current;
    busy = true;
    html.classList.add('is-transitioning');
    const fromEl = viewOf(from);
    const reduced = scroll.reduced;
    if (fromEl) fromEl.classList.add('is-leaving');
    scroll.stop();
    const mode = !reduced && gl && from ? gl.modeFor(from, key) : null;
    // V2.20 fly-through starts on the click (the camera is already moving at 120ms);
    // other transitions keep the 200ms DOM fade-out lead-in.
    if (!reduced && mode !== 'fly') {
      html.classList.remove('is-route-wipe');
      void html.offsetWidth;
      html.classList.add('is-route-wipe');
      setTimeout(() => html.classList.remove('is-route-wipe'), 420);
    }
    if (fromEl && !reduced && mode !== 'fly') await wait(200);

    let swapped = false;
    const doSwap = () => {
      if (swapped) return;
      swapped = true;
      swapTo(key, { push, path });
      gl?.setWorld(key);
    };

    if (mode) await gl.play(mode, { from, to: key, swap: doSwap });
    else doSwap();

    // Reduced motion has no transition to wait for: focus the destination immediately.
    if (reduced) {
      const h1 = viewOf(key).querySelector('h1');
      h1?.focus?.({ preventScroll: true });
      viewOf(key).classList.remove('is-entering');
      scroll.start();
      html.classList.remove('is-transitioning');
      busy = false;
      return;
    }
    await nextFrame();
    viewOf(key).classList.remove('is-entering');
    await nextFrame();
    const h1 = viewOf(key).querySelector('h1');
    h1?.focus?.({ preventScroll: true });
    scroll.start();
    html.classList.remove('is-transitioning');
    busy = false;
  }

  function onLinkClick(e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) {
      if (url.hash === '#top' || a.classList.contains('back-top')) {
        e.preventDefault();
        scroll.scrollTo(0);
      }
      return; // in-page anchors keep native behaviour
    }
    if (/\.[a-z0-9]{2,5}$/i.test(url.pathname) && !EXACT.some((r) => r.re.test(url.pathname))) return;
    e.preventDefault();
    navigate(url.pathname + url.search);
  }

  // §29: a popstate that only changes the query (Studio model/variant) keeps the view and
  // lets the visible route resync itself from location.search.
  const onPop = () => {
    if (resolveRoute(location.pathname) === current) {
      window.dispatchEvent(new CustomEvent('meridian:url'));
      return;
    }
    navigate(location.pathname + location.search, { push: false });
  };
  document.addEventListener('click', onLinkClick);
  window.addEventListener('popstate', onPop);

  return {
    current: () => current,
    navigate,
    attachGL(glRouter) {
      gl = glRouter;
      gl.setWorld(current);
    },
    setOverlay(ov) {
      Object.assign(overlay, ov || { sync() {} });
    },
    start() {
      const key = resolveRoute(location.pathname);
      show(key);
      current = key;
      setMeta(key);
      syncChrome(key);
      applyTheme(ROUTE_THEME[key]);
      if (location.pathname !== '/' && key !== 'lost') history.replaceState({ key }, '', location.pathname + location.search);
      window.dispatchEvent(new CustomEvent('meridian:route', { detail: { key } }));
    },
    destroy() {
      document.removeEventListener('click', onLinkClick);
      window.removeEventListener('popstate', onPop);
    },
  };
}
