import { SUIT, suitFrameUrl, suitPosterUrl, suitPosterFirstUrl, suitFrameAt } from '../config/suit.js';

// §36b beat 4 — the offline suit sequence. 2D canvas, cover, rAF only when the index changes.
// ponytail: window ±2..+8 decoded <img>, no createImageBitmap/OffscreenCanvas (same call as ui/film.js);
// upgrade when a 48-frame desktop window shows up in a memory profile.
export function createSuitFilm({ scroll, root } = {}) {
  if (!root) return null;
  const html = document.documentElement;
  const canvas = root.querySelector('[data-suit-canvas]');
  const still = root.querySelector('[data-suit-still]');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const saveData = (() => { try { return navigator.connection?.saveData === true || matchMedia('(prefers-reduced-data: reduce)').matches; } catch { return false; } })();
  const staticMode = !!(scroll?.reduced || saveData || html.dataset.quality === 'low');

  let set = '', n = 0, gen = 0, imgs = [], ok = new Uint8Array(0), loaded = 0, held = 0, inflight = 0;
  let want = -1, drawn = -1, near = false, active = false, raf = 0, phase = '3d', paused = false, io = null, shown = -1;
  let pauseCb = null;

  const pickSet = () => {
    const s = innerWidth < 768 ? 'mobile' : 'desktop';
    if (s === set) return false;
    gen += 1; set = s; n = SUIT[s].count; imgs = new Array(n).fill(null); ok = new Uint8Array(n);
    loaded = 0; held = 0; inflight = 0; drawn = -1; shown = -1; want = -1;
    return true;
  };

  const stillSrc = () => (staticMode ? suitPosterUrl(set) : suitPosterFirstUrl(set));

  const load = (i) => {
    if (i < 0 || i >= n || ok[i] || imgs[i] || inflight >= 6) return;
    const g = gen, img = new Image();
    img.decoding = 'async';
    inflight += 1;
    const done = (good) => {
      if (g !== gen) return;
      inflight -= 1;
      if (!good) { imgs[i] = null; return; }
      imgs[i] = img; ok[i] = 1; loaded += 1; held += 1;
      if (i === want) schedule();
    };
    img.onload = () => { (img.decode ? img.decode() : Promise.resolve()).then(() => done(true), () => done(true)); };
    img.onerror = () => done(false);
    img.src = suitFrameUrl(set, i);
  };

  const window_ = (i) => {
    if (staticMode || !near) return;
    const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 8);
    for (let k = a; k <= b; k++) if (!ok[k] && !imgs[k]) load(k);
    for (let k = 0; k < n; k++) if (ok[k] && (k < i - 14 || k > i + 14)) { ok[k] = 0; imgs[k] = null; held -= 1; }
  };

  const nearest = (i) => {
    if (i < 0) return -1;
    if (ok[i]) return i;
    for (let d = 1; d < n; d++) { if (ok[i - d]) return i - d; if (ok[i + d]) return i + d; }
    return -1;
  };

  const draw = () => {
    raf = 0;
    if (!ctx || staticMode || want < 0) return;
    const i = nearest(want);
    if (i < 0 || i === drawn) return;
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    const img = imgs[i];
    const dpr = Math.min(devicePixelRatio || 1, set === 'mobile' ? 1.5 : 2);
    const w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    drawn = i; shown = i;
  };
  function schedule() { if (!raf) raf = requestAnimationFrame(draw); }

  const setNear = (v) => {
    near = v;
    if (!near) return;
    if (still && !still.getAttribute('src')) still.src = stillSrc();
    if (staticMode) return;
    load(0);
    if (want >= 0) window_(want);
  };

  const setPaused = (v) => {
    if (paused === v) return;
    paused = v;
    root.dataset.suitPaused = v ? '1' : '0';
    pauseCb?.(paused);
  };

  // phase: '3d' | 'swap' | 'film' | 'film-hold'; q4: beat-4 progress 0..1
  const apply = (q4, ph, onPause3d) => {
    phase = ph;
    if (onPause3d) pauseCb = onPause3d;
    setPaused(ph === 'film' || ph === 'film-hold');
    if (staticMode || !active) return;
    if (ph === '3d') { want = -1; return; }
    const i = ph === 'swap' ? 0 : suitFrameAt(q4, n);
    if (i === want) return;
    want = i;
    if (near) { window_(i); schedule(); }
  };

  const enable = () => {
    if (active) return;
    active = true;
    pickSet();
    // reduced / saveData / low tier: the poster is the whole beat, and nothing is scrolling it
    // into view for the IntersectionObserver, so set it here instead of waiting for setNear().
    if (staticMode && still && !still.getAttribute('src')) still.src = stillSrc();
    addEventListener('resize', onResize, { passive: true });
    if (io) io.disconnect();
    io = new IntersectionObserver((es) => { for (const e of es) setNear(e.isIntersecting); }, { rootMargin: '150% 0px' });
    io.observe(root);
    if (document.visibilityState === 'visible' && raf === 0 && drawn !== want) schedule();
  };
  const disable = () => {
    if (!active) return;
    active = false;
    removeEventListener('resize', onResize);
    if (io) { io.disconnect(); io = null; }
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    setPaused(false);
  };
  const onResize = () => {
    if (pickSet()) {
      if (still && near) still.src = stillSrc();
      if (near && !staticMode) { load(0); if (want >= 0) window_(want); }
    }
    drawn = -1;
    schedule();
  };

  if (still) still.loading = staticMode ? 'eager' : 'lazy';

  const api = {
    enable, disable, set: apply,
    state: () => ({
      set, n, phase, paused3d: paused, static: staticMode, near, active, want, shown, drawn,
      loaded, held, inflight,
    }),
  };
  window.__suit = {
    get state() { return api.state(); },
    get phase() { return phase; },
    get index() { return shown; },
    get paused3d() { return paused; },
    get set() { return set; },
    get total() { return n; },
    get ready() { return held; },
    get loaded() { return loaded; },
    get active() { return active; },
    get near() { return near; },
    get static() { return staticMode; },
  };
  return api;
}
