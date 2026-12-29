import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { applyTheme, lerpTheme } from '../core/theme.js';
import { clamp, smoothstep } from '../core/motion.js';
import { createCallouts } from '../ui/callouts.js';

// V2.7/V2.8: Atelier chapters + the Fifty Years On epilogue share one scroll
// timeline, expressed in page progress p (0..1), so the GL world reads the same number.
export const EPI_START = 0.885;
export const EPI_END = 0.995;

const CHAPTERS = [
  ['hero', 0, 0.05],
  ['01', 0.055, 0.185],
  ['02', 0.20, 0.33],
  ['03', 0.345, 0.475],
  ['04', 0.49, 0.62],
  ['05', 0.635, 0.765],
  ['06', 0.775, 0.875],
];

const STAGES = {
  '01': ['01', 'THE SKETCH'],
  '02': ['02', 'THE CASE'],
  '03': ['03', 'THE DIAL'],
  '04': ['04', 'THE CALIBRE'],
  '05': ['05', 'REGULATION'],
  '06': ['06', 'THE STRAP'],
};

// epilogue blocks in local e (0..1 inside EPI_START..EPI_END)
const EPI = [
  [0, 0, 0.13, ''],
  [1, 0.14, 0.28, '2026'],
  [2, 0.29, 0.42, '2031'],
  [3, 0.43, 0.56, '2040'],
  [4, 0.57, 0.70, '2055'],
  [5, 0.71, 0.82, '2076'],
  [6, 0.83, 0.99, ''],
];

// every block on the same axis: last block whose start <= p wins (covers the gaps)
const AXIS = [
  ...CHAPTERS.map(([id, a]) => ({ id, a })),
  ...EPI.map(([i, a]) => ({ id: `e${i}`, a: EPI_START + (EPI_END - EPI_START) * a })),
].sort((x, y) => x.a - y.a);

export function atelierState(p) {
  const q = clamp(p);
  const e = clamp((q - EPI_START) / (EPI_END - EPI_START));
  let id = 'hero';
  for (const blk of AXIS) if (q >= blk.a) id = blk.id;
  const epiBlock = id[0] === 'e' ? Number(id.slice(1)) : -1;
  return { p: q, e, id, epiBlock, years: epiBlock >= 0 ? EPI[epiBlock][3] : '' };
}

// §33 A1: /atelier?ch=4 → '04'; 7/e → the epilogue; anything else → chapter 01 (never an error).
export function parseAtelierCh(search = '') {
  const v = new URLSearchParams(search).get('ch');
  if (v == null) return null;
  if (/^[1-6]$/.test(v)) return `0${v}`;
  if (v === '7' || v === 'e') return 'e';
  return '01';
}

// §33 A2: firing stage inside bab 03 (1..3), 0 outside it.
export function atelierFiring(p) {
  const q = clamp((p - 0.345) / (0.475 - 0.345));
  if (p < 0.345 || p > 0.475) return 0;
  return Math.min(3, 1 + Math.floor(q * 3));
}

// §33 A2: timegrapher trace — deterministic from scroll progress, no randomness, no animation loop.
export function tracePath(q, series = 'amp') {
  const k = clamp(q);
  const n = 48;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const wob = Math.sin(t * 41 + k * 7) * 0.55 + Math.sin(t * 97 - k * 4) * 0.3 + Math.sin(t * 173 + k * 13) * 0.15;
    const jitter = series === 'amp' ? 4.2 * (1 - 0.7 * k) : 2.4 * (1 - 0.85 * k);
    const base = series === 'amp' ? 30 - 14 * k : 10 + 8 * (1 - k);
    const y = clamp(base + wob * jitter, 1, 39);
    pts.push(`${(t * 120).toFixed(1)} ${y.toFixed(2)}`);
  }
  return `M${pts.join('L')}`;
}

// §33 A1: where each rail jump lands on the page timeline.
const JUMP = { hero: 0.02, e: EPI_START + 0.045 };
for (const [id, a, b] of CHAPTERS) JUMP[id] = (a + b) / 2;

export function createAtelierStory({ scroll, onProgress, getWorld }) {
  const root = document.querySelector('.view--atelier');
  const story = root?.querySelector('[data-atelier-story]');
  const hud = root?.querySelector('.hud--atelier');
  const numEl = hud?.querySelector('[data-at-num]');
  const nameEl = hud?.querySelector('[data-at-name]');
  const readEl = root?.querySelector('[data-at-readout]');
  const ghost = root?.querySelector('[data-ghost-year]');
  const chapters = new Map();
  root?.querySelectorAll('.chapter').forEach((el) => chapters.set(el.dataset.chapter, el));
  const html = document.documentElement;

  let trigger = null;
  let enabled = false;
  let lastId = null;
  let lastHud = null;
  let lastReadout = '';
  let lastGhost = null;
  let lastTheme = '';
  let lastRail = null;
  let lastFiring = '';
  let lastTrace = '';
  const rail = root?.querySelector('.bench-rail');
  const railBtns = [...(rail?.querySelectorAll('[data-bench]') || [])];
  const firingEl = root?.querySelector('[data-firing]');
  const kilnEl = root?.querySelector('[data-kiln-ring]');
  const traceAmp = root?.querySelector('[data-trace-amp]');
  const traceBe = root?.querySelector('[data-trace-be]');

  function setChapter(id) {
    if (id === lastId) return;
    lastId = id;
    for (const [key, el] of chapters) {
      const on = key === id;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-hidden', on ? 'false' : 'true');
    }
  }

  function setHud(id, p, q) {
    const stage = STAGES[id];
    const sig = stage ? `${stage[0]}:${stage[1]}` : '';
    if (!hud) return;
    hud.classList.toggle('is-hidden', !stage);
    if (stage && sig !== lastHud) {
      lastHud = sig;
      if (numEl) numEl.textContent = stage[0];
      if (nameEl) nameEl.textContent = stage[1];
    }
    let text = '';
    if (id === '05') {
      // the timing machine settles while the chapter scrolls
      const rate = String(Math.round(9 * (1 - q))).padStart(2, '0');
      const amp = Math.round(240 + 44 * q);
      const be = (0.6 * (1 - q)).toFixed(1);
      text = `RATE +${rate} s/d → +00 s/d · AMPLITUDE ${amp}° → 284° · BEAT ERROR ${be} → 0.0 ms`;
    }
    if (readEl && text !== lastReadout) {
      lastReadout = text;
      readEl.textContent = text;
      readEl.classList.toggle('is-on', !!text);
    }
  }

  function setGhost(year) {
    if (!ghost || year === lastGhost) return;
    lastGhost = year;
    ghost.textContent = year;
    ghost.classList.toggle('is-on', !!year);
  }

  function setTheme(st) {
    const sig = st.p < EPI_START ? 'atelier' : `fifty:${smoothstep(0, 0.4, st.e).toFixed(3)}`;
    if (sig === lastTheme) return;
    lastTheme = sig;
    if (st.p < EPI_START) applyTheme('atelier');
    else lerpTheme('atelier', 'fifty', smoothstep(0, 0.4, st.e));
  }

  function setRail(id) {
    const key = STAGES[id] ? id : id[0] === 'e' ? 'e' : '';
    if (key === lastRail) return;
    lastRail = key;
    for (const b of railBtns) {
      const on = b.dataset.bench === key;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    }
  }

  function setFiring(p, q3) {
    const n = atelierFiring(p);
    const text = n ? `FIRING ${n}/3 · 800°C` : '';
    if (text !== lastFiring) {
      lastFiring = text;
      if (firingEl) firingEl.textContent = text || 'FIRING 1/3 · 800°C';
      if (kilnEl) kilnEl.style.setProperty('--kiln', n ? ((n - 1) / 2).toFixed(3) : '0');
    }
    if (kilnEl && n) kilnEl.style.setProperty('--kiln', q3.toFixed(3));
  }

  function setTrace(q5) {
    const sig = q5.toFixed(3);
    if (sig === lastTrace) return;
    lastTrace = sig;
    traceAmp?.setAttribute('d', tracePath(q5, 'amp'));
    traceBe?.setAttribute('d', tracePath(q5, 'be'));
  }

  function scrollToP(p, immediate = false) {
    if (!story) return;
    const top = story.offsetTop + clamp(p) * Math.max(0, story.offsetHeight - window.innerHeight);
    scroll.scrollTo(top, { immediate });
  }

  function jump(ch) {
    const p = JUMP[ch];
    if (p === undefined) return false;
    scrollToP(p);
    return true;
  }

  function applyQuery() {
    const ch = parseAtelierCh(location.search);
    if (!ch || JUMP[ch] === undefined) return false;
    scroll.resize?.(); // the story only just became visible; Lenis must measure the new limit first
    scrollToP(JUMP[ch], true);
    return true;
  }

  function onKey(e) {
    if (!enabled || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
    const map = { 1: '01', 2: '02', 3: '03', 4: '04', 5: '05', 6: '06', 7: 'e' };
    const ch = map[e.key];
    if (!ch) return;
    e.preventDefault();
    jump(ch);
  }

  function update(p) {
    const st = atelierState(p);
    setChapter(st.id);
    setRail(st.id);
    setFiring(st.p, clamp((st.p - 0.345) / (0.475 - 0.345)));
    setTrace(scroll.reduced ? 0.52 : clamp((st.p - 0.635) / (0.765 - 0.635)));
    setCalloutChapter(st.id);
    setHud(st.id, st.p, clamp((st.p - 0.635) / (0.765 - 0.635)));
    setGhost(st.years);
    setTheme(st);
    html.classList.toggle('is-fifty', st.p >= EPI_START);
    onProgress?.(st.p, st);
  }

  /* ---------- §28b callout layer: leader-line labels pinned to the active chapter's part ---------- */
  const calloutItems = ['01', '02', '03', '04', '05', '06'].map((id) => ({ id, priority: 1 }));
  let activeIds = new Set();
  const callouts = createCallouts({
    layer: root?.querySelector('#atelier-callouts'),
    items: calloutItems,
    getCamera: () => getWorld?.()?.getCamera?.() || null,
    getAnchors: () => getWorld?.()?.calloutAnchors?.() || {},
    getOccluders: () => getWorld?.()?.calloutOccluders?.() || [],
    getSilhouette: () => getWorld?.()?.calloutSilhouette?.() || null,
    active: () => activeIds,
    maxVisible: () => (lastId === '04' ? 2 : 1),
    reduced: scroll.reduced,
    safeRects: () => {
      const act = root?.querySelector('.chapter.is-active');
      return [
        act?.querySelector('.ch-text'),
        root?.querySelector('.hud--atelier'),
        root?.querySelector('.at-readout'),
        root?.querySelector('.bench-rail'),
        document.querySelector('.site-head'),
      ];
    },
  });
  function setCalloutChapter(id) {
    activeIds = STAGES[id] ? new Set([id]) : new Set();
    callouts.setActive(activeIds);
  }

  function onRailClick(e) {
    const b = e.target.closest('[data-bench]');
    if (b) jump(b.dataset.bench);
  }

  function enable() {
    if (enabled || !story) return;
    enabled = true;
    lastId = null; lastHud = null; lastReadout = ''; lastGhost = null; lastTheme = '';
    lastRail = null; lastFiring = ''; lastTrace = '';
    trigger = ScrollTrigger.create({
      trigger: story,
      start: 'top top',
      end: 'bottom bottom',
      scrub: scroll.reduced ? true : 0.5,
      onUpdate: (self) => update(clamp(self.progress)),
      onRefresh: (self) => update(clamp(self.progress)),
    });
    update(clamp(trigger.progress));
    callouts.start();
    rail?.addEventListener('click', onRailClick);
    window.addEventListener('keydown', onKey);
    // §33 A1: land ?ch= now and again after any late ScrollTrigger refresh; timeouts cover paused rAF
    const reapply = () => { if (parseAtelierCh(location.search)) applyQuery(); };
    ScrollTrigger.addEventListener('refresh', reapply);
    requestAnimationFrame(() => { ScrollTrigger.refresh(); requestAnimationFrame(reapply); });
    setTimeout(reapply, 160);
    setTimeout(() => ScrollTrigger.removeEventListener('refresh', reapply), 1600);
  }

  function disable() {
    if (!enabled) return;
    enabled = false;
    trigger?.kill();
    trigger = null;
    callouts.stop();
    rail?.removeEventListener('click', onRailClick);
    window.removeEventListener('keydown', onKey);
    activeIds = new Set();
    html.classList.remove('is-fifty');
  }

  return {
    enable,
    disable,
    update,
    jump,
    applyQuery,
    get progress() { return trigger ? clamp(trigger.progress) : 0; },
  };
}
