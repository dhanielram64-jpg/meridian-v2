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

  function update(p) {
    const st = atelierState(p);
    setChapter(st.id);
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
      return [act?.querySelector('.ch-text'), root?.querySelector('.hud--atelier'), root?.querySelector('.at-readout'), document.querySelector('.site-head')];
    },
  });
  function setCalloutChapter(id) {
    activeIds = STAGES[id] ? new Set([id]) : new Set();
    callouts.setActive(activeIds);
  }

  function enable() {
    if (enabled || !story) return;
    enabled = true;
    lastId = null; lastHud = null; lastReadout = ''; lastGhost = null; lastTheme = '';
    trigger = ScrollTrigger.create({
      trigger: story,
      start: 'top top',
      end: 'bottom bottom',
      scrub: scroll.reduced ? true : 0.5,
      onUpdate: (self) => update(clamp(self.progress)),
      onRefresh: (self) => update(clamp(self.progress)),
    });
    update(clamp(trigger.progress));
    requestAnimationFrame(() => ScrollTrigger.refresh());
    callouts.start();
  }

  function disable() {
    if (!enabled) return;
    enabled = false;
    trigger?.kill();
    trigger = null;
    callouts.stop();
    activeIds = new Set();
    html.classList.remove('is-fifty');
  }

  return {
    enable,
    disable,
    update,
    get progress() { return trigger ? clamp(trigger.progress) : 0; },
  };
}
