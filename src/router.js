import gsap from 'gsap';
import { SITE } from './config/site.js';
import { ROUTE_THEME, THEMES, applyTheme, lerpTheme, stepTheme } from './core/theme.js';
import { cssMs, smoothstep } from './core/motion.js';
import { motionCoverage } from './core/states.js';
import { routeTransition, WIPE_VARIANTS, PATH_VARIANTS } from './core/routeTransition.js';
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
  let depth = 0;

  // §35 2b.7: reduced-motion still announces the new route (focus moves to its h1).
  function announce(key) {
    let el = document.getElementById('route-announce');
    if (!el) {
      el = document.createElement('div');
      el.id = 'route-announce';
      el.className = 'sr-only';
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = SITE.routes[key]?.title || key;
  }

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

  function swapTo(key, { push, path, theme = true }) {
    const prev = current;
    show(key);
    viewOf(key).classList.add('is-entering');
    if (push) { depth += 1; history.pushState({ key, depth }, '', path); }
    current = key;
    setMeta(key);
    syncChrome(key);
    if (theme) applyTheme(ROUTE_THEME[key]);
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

  // §35 2a: one conductor per route transition. A single gsap.timeline drives the wipe,
  // the DOM classes, the theme lerp and the hairline; nothing else owns a timer.
  const motion = (window.__meridianMotion ||= { active: 0, peak: 0, lastRoute: null });
  // 0 when the view is not rendered at all, else the first content block's opacity
  const opacityOf = (el) => {
    if (!el) return 0;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
    const a = el.querySelector('.view-inner > .view-anim');
    return a ? +(+getComputedStyle(a).opacity).toFixed(3) : 1;
  };
  let pending = null;
  // §35 g25: the gate may step the conductor itself — the runner's frame rate must not
  // decide whether a mid-transition sample exists.
  let tlRef = null, stepRef = null;
  if (!motion.themeStep) motion.themeStep = stepTheme;
  // §35 2d: coverage is computed on read so it always reflects the live DOM of the current route.
  if (!Object.getOwnPropertyDescriptor(motion, 'coverage')) {
    Object.defineProperty(motion, 'coverage', { get: () => motionCoverage(document, current), enumerable: true });
  }
  if (!motion.seek) {
    motion.seek = (p) => {
      // both refs are set in the same tick, but a probe that seeks between them would report
      // success without producing a sample — say "not ready" instead
      if (!tlRef || !stepRef) return 0;
      const q = Math.min(1, Math.max(0, +p || 0));
      tlRef.pause();
      tlRef.progress(q);
      // gsap does not always render a child tween on the seek that follows its creation, so
      // the conductor steps its own progress too: one sample per seek, no frame-rate luck
      stepRef?.(q);
      return 1;
    };
  }

  // §35 2b.4: the variant table is auditable from the gate (one entry per destination)
  motion.variants = { ...WIPE_VARIANTS, paths: PATH_VARIANTS };

  async function navigate(to, { push = true, back = false } = {}) {
    // 2a.7 anti-overlap: a second navigation while one is running is queued (latest wins)
    if (busy) {
      pending = { to, push };
      return;
    }
    const url = new URL(to, location.origin);
    const path = url.pathname + url.search;
    const key = resolveRoute(url.pathname);
    if (push && key === current && path === location.pathname + location.search) {
      scroll.scrollTo(0);
      return;
    }
    const from = current;
    busy = true;
    motion.active++;
    motion.peak = Math.max(motion.peak, motion.active);
    // §35 2b.4: direction comes from history depth (back/popstate = reverse wipe)
    if (back) depth = history.state?.depth ?? 0;
    const tr = routeTransition(from, key, back ? -1 : 1, url.pathname);
    const rec = { from, to: key, mode: 'cut', variant: tr.variant, dir: tr.dir, dur: 0, swapAt: null, wipeEndAt: null, wipeReleaseAt: null, samples: [] };
    motion.lastRoute = rec;
    html.classList.add('is-transitioning');
    const fromEl = viewOf(from);
    const reduced = scroll.reduced;
    if (fromEl) fromEl.classList.add('is-leaving');
    scroll.stop();
    const mode = !reduced && gl && from ? gl.modeFor(from, key) : null;
    rec.mode = reduced ? 'reduced' : mode || 'cut';
    const scene = cssMs('--dur-scene', 560);
    // no GL (or reduced): a short token-timed cross-fade is the whole transition
    // reduced: a 120ms cross-dissolve; mobile (≤899px): ×0.8 (§35 2b.7)
    const base = reduced ? cssMs('--dur-instant', 120) : (mode === 'fly' ? scene * 1.25 : mode ? scene : cssMs('--dur-fast', 180));
    const T = Math.round(base * (typeof innerWidth === 'number' && innerWidth <= 899 ? 0.8 : 1));
    rec.dur = T;
    html.classList.toggle('is-route-cut', !mode);
    // the conductor hands the CSS its share of the same total duration (no magic numbers)
    html.style.setProperty('--route-out', Math.round(T * 0.3) + 'ms');
    html.style.setProperty('--route-in', Math.round(T * 0.25) + 'ms');

    const wipeEl = mode === 'wipe' ? document.querySelector('.route-wipe') : null;
    if (wipeEl) {
      wipeEl.style.setProperty('--wipe-x', '0');
      wipeEl.style.setProperty('--wipe-o', '0');
      html.classList.add('is-route-wipe');
    } else html.classList.remove('is-route-wipe');

    const themeFrom = ROUTE_THEME[from] || 'origin';
    const themeTo = ROUTE_THEME[key];
    const tl = gsap.timeline();
    tlRef = tl;
    html.style.setProperty('--enter-k', '0');
    let swapped = false;
    const doSwap = () => {
      if (swapped) return;
      swapped = true;
      rec.swapAt = Math.round(performance.now());
      swapTo(key, { push, path, theme: !mode });
      gl?.setWorld(key);
    };
    const at = mode ? gl.swapAt(mode) : 1; // the swap point the GL timeline uses
    const onProgress = (p) => {
      if (wipeEl) {
        wipeEl.style.setProperty('--wipe-x', Math.min(1, p / at).toFixed(3));
        wipeEl.style.setProperty('--wipe-o', (p < 0.62 ? 1 : Math.max(0, 1 - (p - 0.62) / 0.38)).toFixed(3));
      }
      if (mode) lerpTheme(themeFrom, themeTo, Math.min(1, p / at));
      // §35 2a.2: the entering blocks' opacity is a function of progress, so the state at
      // p=1 is exact no matter how late the next frame arrives
      if (mode && p > at) html.style.setProperty('--enter-k', smoothstep(at, 1, p).toFixed(3));
      if (p >= 1 && rec.wipeEndAt == null) rec.wipeEndAt = Math.round(performance.now());
      if (rec.samples.length < 90) {
        rec.samples.push({ p: +p.toFixed(3), cur: document.body.dataset.view, old: opacityOf(fromEl), neu: opacityOf(viewOf(key)) });
      }
    };

    stepRef = onProgress;
    if (mode) await gl.play(mode, { from, to: key, dir: tr.dir, swap: doSwap, tl, dur: T / 1000, onProgress });
    else doSwap();

    if (mode) {
      html.classList.remove('is-route-wipe');
      rec.wipeReleaseAt = Math.round(performance.now());
      applyTheme(themeTo);
    }
    if (!mode && !reduced) await nextFrame();
    tlRef = null;
    stepRef = null;
    viewOf(key).classList.remove('is-entering');
    const h1 = viewOf(key).querySelector('h1');
    h1?.focus?.({ preventScroll: true });
    announce(key);
    scroll.start();
    html.classList.remove('is-transitioning', 'is-route-cut');
    busy = false;
    motion.active--;
    if (pending) {
      const next = pending;
      pending = null;
      navigate(next.to, { push: next.push });
    }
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
    navigate(location.pathname + location.search, { push: false, back: true });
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
      history.replaceState({ key, depth: 0 }, '', location.pathname + location.search);
      window.dispatchEvent(new CustomEvent('meridian:route', { detail: { key } }));
    },
    destroy() {
      document.removeEventListener('click', onLinkClick);
      window.removeEventListener('popstate', onPop);
    },
  };
}
