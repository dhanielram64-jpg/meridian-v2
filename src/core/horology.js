// §29 Experience Pack — pure clock math shared by the 3D worlds, the Studio UI and the tests.
// No DOM, no three.js: every world reads its base time (and the moon) from here.
import { STUDIO } from '../config/models.js';
import { MODELS } from '../config/showcase.js';

const SYNODIC = 29.530588853; // mean synodic month in days
const REF_NEW = Date.UTC(2000, 0, 6, 18, 14, 0); // reference new moon

// Seconds since local midnight (with milliseconds) for the user's wall clock.
export function localSeconds(date = new Date()) {
  return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds() + date.getMilliseconds() / 1000;
}

// Base seconds-of-day for every world: ?clock=HH:MM:SS (or window.__MERIDIAN_CLOCK__) wins when
// valid, otherwise the real local clock. Other query params are untouched by design.
export function clockOverride(search = typeof location !== 'undefined' ? location.search : '', win = typeof window !== 'undefined' ? window : null) {
  const hms = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;
  const m = /(?:^|[?&])clock=([^&]+)/.exec(search || '');
  if (m) {
    let v = m[1];
    try { v = decodeURIComponent(v); } catch { /* keep raw */ }
    const mm = hms.exec(v);
    if (mm) return Number(mm[1]) * 3600 + Number(mm[2]) * 60 + Number(mm[3]);
  }
  const g = win && win.__MERIDIAN_CLOCK__;
  const gm = typeof g === 'string' ? hms.exec(g) : null;
  if (gm) return Number(gm[1]) * 3600 + Number(gm[2]) * 60 + Number(gm[3]);
  if (typeof g === 'number' && g >= 0 && g < 86400) return g;
  return localSeconds();
}

// Running clock: the same base as clockOverride(), advanced in real time since the page loaded.
// Worlds and the Studio readout call this every frame; the base is cached per location.search.
let live = null;
export function clockNow() {
  const key = typeof location !== 'undefined' ? location.search : '';
  if (!live || live.key !== key) live = { key, base: clockOverride(), t0: performance.now() };
  return (live.base + (performance.now() - live.t0) / 1000) % 86400;
}

// 21,600 vph = 6 beats per second: quantise any seconds value to a beat boundary.
export function beat6(sec) {
  return Math.floor(sec * 6) / 6;
}

// Chronograph sweep hand position in seconds inside the current minute, on 1/6 s beats.
export function sweep6(sec) {
  const s = ((sec % 60) + 60) % 60;
  return beat6(s);
}

// Lunar phase 0..1 (0 = new, 0.5 = full) for a real date.
export function moonPhase(date = new Date()) {
  const days = (date.getTime() - REF_NEW) / 86400000;
  return (((days / SYNODIC) % 1) + 1) % 1;
}

// §33 S1/S3: Studio view + strap length are shareable state too.
export const STUDIO_SIZES = ['s', 'm', 'l'];

// Studio share state: only known models and known option ids survive. `clock` is never emitted.
export function parseStudioQuery(search = '') {
  const q = new URLSearchParams(search || '');
  const m = STUDIO.find((x) => x.id === q.get('model'));
  const variant = {};
  if (m) {
    for (const g of m.groups) {
      const o = q.get(g.id);
      if (o && g.options.some((x) => x.id === o)) variant[g.id] = o;
    }
  }
  const out = { model: m ? m.id : null, variant };
  const v = q.get('view');
  if (v === 'front' || v === 'back' || v === 'wrist') out.view = v;
  const sz = q.get('size');
  if (STUDIO_SIZES.includes(sz)) out.size = sz;
  // §34: ?view=wrist alone is a valid deep link — the piece stays whatever is remembered
  if (!m && !out.view && !out.size) return null;
  return out;
}

export function buildStudioQuery(model, variant = {}, extra = {}) {
  const m = STUDIO.find((x) => x.id === model);
  if (!m) return '';
  const q = new URLSearchParams({ model: m.id });
  for (const g of m.groups) {
    const o = variant && variant[g.id];
    if (o && g.options.some((x) => x.id === o)) q.set(g.id, o);
  }
  if (extra.view === 'back' || extra.view === 'wrist') q.set('view', extra.view);
  if (STUDIO_SIZES.includes(extra.size) && extra.size !== 'm') q.set('size', extra.size);
  return q.toString();
}

// Showcase deep link: ?model=<id>&ch=1..4 (ch optional, defaults to 1).
export function parseShowcaseQuery(search = '') {
  const q = new URLSearchParams(search || '');
  const m = MODELS.find((x) => x.id === q.get('model'));
  if (!m) return null;
  const raw = q.get('ch');
  return { model: m.id, ch: /^[1-4]$/.test(raw || '') ? Number(raw) : 1 };
}
