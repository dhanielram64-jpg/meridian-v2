import { FILM, filmFrameAt, filmFrameUrl, filmPosterUrl } from '../config/film.js';
import { clamp } from '../core/motion.js';

// §36 The Film — scroll-scrubbed image sequence on a CSS sticky stage (no GSAP pin).
// ponytail: raw scroll progress, no lerp — a lerp adds a second source of truth for the
// frame index; add one only if fast scrubbing looks stepped on a real device.

const reducedData = () => {
  try {
    return navigator.connection?.saveData === true || matchMedia('(prefers-reduced-data: reduce)').matches;
  } catch {
    return false;
  }
};

export function createFilm({ scroll, root = document.getElementById('film') } = {}) {
  if (!root) return null;
  const canvas = root.querySelector('[data-film-canvas]');
  const poster = root.querySelector('[data-film-poster]');
  const beatEls = [...root.querySelectorAll('[data-film-beat]')];
  // alpha kept on: an untouched canvas must stay transparent so the poster shows through
  const ctx = canvas?.getContext('2d') || null;

  const saveData = reducedData();
  // reduced motion, reduced data and tier low all share the static block: poster + captions
  const staticMode = !!(scroll?.reduced || saveData || document.documentElement.dataset.quality === 'low');

  let set = '';
  let n = 0;
  let gen = 0;
  let imgs = [];
  let ok = new Uint8Array(0);
  let ready = 0;
  let want = 0;
  let drawn = -1;
  let p = 0;
  let beatOn = -1;
  let raf = 0;
  let active = false;
  let preloading = false;
  let near = false;
  let trig = null;
  let io = null;

  function pickSet() {
    const s = innerWidth < 768 ? 'mobile' : 'desktop';
    if (s === set) return false;
    gen += 1;
    preloading = false;
    set = s;
    n = FILM[s].count;
    imgs = new Array(n);
    ok = new Uint8Array(n);
    ready = 0;
    drawn = -1;
    if (poster) poster.src = filmPosterUrl(set); // poster only — no frame d-*/m-* under saveData
    return true;
  }

  function nearest(i) {
    if (ok[i]) return i;
    for (let d = 1; d < n; d++) {
      if (ok[i - d]) return i - d;
      if (ok[i + d]) return i + d;
    }
    return -1;
  }

  function draw() {
    if (!ctx || drawn === want) return;
    const i = nearest(want);
    if (i < 0 || i === drawn) return; // nothing decoded yet: the poster stays
    const r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    const dpr = Math.min(devicePixelRatio || 1, set === 'mobile' ? 1.5 : 2);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const img = imgs[i];
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight); // cover
    const dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    drawn = i;
  }

  function paint() {
    const b = Math.min(beatEls.length - 1, Math.floor(clamp(p) * beatEls.length));
    if (b !== beatOn) {
      beatOn = b;
      for (let i = 0; i < beatEls.length; i++) beatEls[i].classList.toggle('is-on', i === b);
    }
    draw();
  }

  // one rAF per change — nothing runs while idle, off-screen or hidden
  function tick() {
    raf = 0;
    if (!active || document.hidden || !near) return;
    want = filmFrameAt(p, n);
    paint();
  }
  const schedule = () => { if (active && !raf) raf = requestAnimationFrame(tick); };

  function preload() {
    if (staticMode || preloading || !n) return;
    preloading = true;
    const g = gen;
    const order = [0, n >> 1, n - 1];
    for (let i = 0; i < n; i++) if (!order.includes(i)) order.push(i);
    const todo = order.filter((i) => !ok[i]);
    let k = 0;
    const step = () => {
      if (g !== gen) return;
      if (k >= todo.length) { preloading = false; return; }
      const i = todo[k++];
      const img = new Image();
      img.decoding = 'async';
      const fin = (good) => {
        if (g !== gen) return;
        if (good && !ok[i]) { ok[i] = 1; ready += 1; if (i === want) schedule(); }
        step();
      };
      img.onload = () => img.decode().then(() => fin(true), () => fin(true));
      img.onerror = () => fin(false); // poster stays, no console error
      img.src = filmFrameUrl(set, i);
      imgs[i] = img;
    };
    for (let c = 0; c < 6; c++) step();
  }

  function onResize() {
    if (!active || staticMode) return;
    if (pickSet()) preload();
    drawn = -1;
    schedule();
  }
  const onVis = () => { if (!document.hidden) schedule(); };

  function enable() {
    if (active) return;
    active = true;
    if (staticMode) {
      root.dataset.filmState = 'static';
      pickSet(); // poster only — the static block never asks for a frame
      return;
    }
    root.dataset.filmState = 'scrub';
    pickSet();
    if (!trig) {
      trig = scroll.ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => { p = clamp(self.progress); schedule(); },
      });
    } else trig.enable();
    p = clamp(trig.progress || 0);
    if (!io) {
      io = new IntersectionObserver(([e]) => {
        near = e.isIntersecting;
        if (near) { preload(); schedule(); }
      }, { rootMargin: '50% 0px' });
    }
    io.observe(root);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    drawn = -1;
    schedule();
  }

  function disable() {
    if (!active) return;
    active = false;
    trig?.disable();
    io?.disconnect();
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVis);
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    gen += 1; // stop any in-flight preload chain: other routes never fetch frames
    preloading = false;
    near = false;
  }

  window.__film = {
    get state() { return root.dataset.filmState || 'idle'; },
    get active() { return active; },
    get static() { return staticMode; },
    get p() { return +p.toFixed(4); },
    get frame() { return want; },
    get shown() { return drawn; },
    get ready() { return ready; },
    get total() { return n; },
    get set() { return set; },
  };

  return { enable, disable };
}
