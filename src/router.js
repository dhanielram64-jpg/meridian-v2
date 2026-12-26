import { SITE } from './config/site.js';
import { ROUTE_THEME, applyTheme } from './core/theme.js';
import { indexOfSelected } from './core/session.js';
import { MODELS } from './config/showcase.js';

// History API router for the single shell (V2.16): '/' , '/studio', '/atelier', else 'lost'.
const EXACT = [
  { key: 'showcase', re: /^\/$/ },
  { key: 'studio', re: /^\/studio\/?$/ },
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
    document.title = m.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', m.desc);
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

  async function navigate(pathname, { push = true } = {}) {
    if (busy) return;
    const to = resolveRoute(pathname);
    if (push && to === current && pathname === location.pathname) {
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
    const mode = !reduced && gl && from ? gl.modeFor(from, to) : null;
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
      swapTo(to, { push, path: pathname });
      gl?.setWorld(to);
    };

    if (mode) await gl.play(mode, { from, to, swap: doSwap });
    else doSwap();

    // Reduced motion has no transition to wait for: focus the destination immediately.
    if (reduced) {
      const h1 = viewOf(to).querySelector('h1');
      h1?.focus?.({ preventScroll: true });
      viewOf(to).classList.remove('is-entering');
      scroll.start();
      html.classList.remove('is-transitioning');
      busy = false;
      return;
    }
    await nextFrame();
    viewOf(to).classList.remove('is-entering');
    await nextFrame();
    const h1 = viewOf(to).querySelector('h1');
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

  const onPop = () => navigate(location.pathname, { push: false });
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
      if (location.pathname !== '/' && key !== 'lost') history.replaceState({ key }, '', location.pathname);
      window.dispatchEvent(new CustomEvent('meridian:route', { detail: { key } }));
    },
    destroy() {
      document.removeEventListener('click', onLinkClick);
      window.removeEventListener('popstate', onPop);
    },
  };
}
