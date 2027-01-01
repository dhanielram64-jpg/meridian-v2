// Showcase timeline + structural data for the 5 models (V2.4). Copy lives in index.html.
import { smoothstep } from '../core/motion.js';
export const INTRO_END = 0.04;
export const FINALE_START = 0.948;

export const MODELS = [
  { id: 'origin', num: '01', name: 'Origin', theme: 'origin', start: 0.04, end: 0.204 },
  { id: 'depth', num: '02', name: 'Depth', theme: 'depth', start: 0.226, end: 0.390 },
  { id: 'orbit', num: '03', name: 'Orbit', theme: 'orbit', start: 0.412, end: 0.576 },
  { id: 'split', num: '04', name: 'Split', theme: 'split', start: 0.598, end: 0.762 },
  { id: 'veil', num: '05', name: 'Veil', theme: 'veil', start: 0.784, end: 0.948 },
];

// The Turn: between model i and i+1 (intertitle copy)
export const TURNS = [
  { from: 0, to: 1, start: 0.204, end: 0.226, line: 'For the part of the world that will not stay dry.' },
  { from: 1, to: 2, start: 0.390, end: 0.412, line: 'A month, told in fifty-nine teeth.' },
  { from: 2, to: 3, start: 0.576, end: 0.598, line: 'For the moments you want to keep.' },
  { from: 3, to: 4, start: 0.762, end: 0.784, line: 'Time with nothing left to hide.' },
];

// §35 2b.3: one dissolve character per model pair — five distinct configs (shared by world + debug)
export const DISSOLVE_FX = {
  'origin>depth': { swirl: 0.18, additive: true, mode: 0, a: 0xa67c3b, b: 0x58a6ff }, // warm gilt ember flakes
  'depth>orbit': { swirl: 0.45, additive: true, mode: 1, a: 0x58a6ff, b: 0xd2ae6b }, // rising water bubbles
  'orbit>split': { swirl: 0.95, additive: false, mode: 2, a: 0xd2ae6b, b: 0xb23a22 }, // star dust
  'split>veil': { swirl: 0.5, additive: false, mode: 3, a: 0xb23a22, b: 0x2f6b66 }, // brass sparks + sweep
  'veil>origin': { swirl: 0.32, additive: false, mode: 4, a: 0x2f6b66, b: 0xa67c3b }, // glass bridge shards
};
export const dissolveFor = (from, to) => DISSOLVE_FX[`${from}>${to}`] || DISSOLVE_FX['origin>depth'];

// Chapter ranges inside a model segment: S + offset (S = model start, L = 0.164)
export const CHAPTER_OFFSETS = [
  [0.004, 0.040],
  [0.044, 0.080],
  [0.084, 0.120],
  [0.124, 0.160],
];
export const TEASER_OFFSET = [0.150, 0.164];

// Layout per chapter (V2.4 table)
export const LAYOUTS = {
  origin: ['left', 'center', 'right', 'bottom'],
  depth: ['left', 'right', 'bottom', 'corner'],
  orbit: ['center', 'right', 'left', 'bottom'],
  split: ['left', 'corner', 'right', 'bottom'],
  veil: ['center', 'left', 'right', 'bottom'],
};

export function chapterRange(modelIndex, chapterIndex) {
  const S = MODELS[modelIndex].start;
  const [a, b] = CHAPTER_OFFSETS[chapterIndex];
  return [S + a, S + b];
}

/* ---------- §35 2g: shareable progress, free-look limits, x-ray debug ---------- */

// progress → { model, ch } | null (intro, turn gaps and finale are not shareable)
export function chapterFromProgress(p) {
  if (!(p >= INTRO_END) || p >= FINALE_START) return null;
  for (let i = 0; i < MODELS.length; i++) {
    for (let c = 0; c < 4; c++) {
      const [a, b] = chapterRange(i, c);
      if (p >= a && p < b) return { model: MODELS[i].id, ch: c + 1 };
    }
    if (p >= MODELS[i].start && p < MODELS[i].end) return { model: MODELS[i].id, ch: 4 };
  }
  return null;
}

// ?model=<id>&ch=1..4 — round-trips with parseShowcaseQuery; anything else is ''
export function buildShowcaseQuery(link) {
  const r = link || {};
  const m = MODELS.find((x) => x.id === r.model);
  const ch = Number(r.ch);
  if (!m || !Number.isInteger(ch) || ch < 1 || ch > 4) return '';
  return `?model=${m.id}&ch=${ch}`;
}

// free-look: ±24° yaw, ±10° pitch
export const FREE_LOOK_YAW = (24 * Math.PI) / 180;
export const FREE_LOOK_PITCH = (10 * Math.PI) / 180;
export const clampFreeLook = (yaw, pitch) => ({
  yaw: Math.max(-FREE_LOOK_YAW, Math.min(FREE_LOOK_YAW, Number(yaw) || 0)),
  pitch: Math.max(-FREE_LOOK_PITCH, Math.min(FREE_LOOK_PITCH, Number(pitch) || 0)),
});

// x-ray debug shape: ghosted is only meaningful while it is on
export const xrayState = (on, ghosted = 0) => ({ on: !!on, ghosted: on ? Math.max(0, ghosted | 0) : 0 });

/* ---------- §35 2h: scroll-linked macro zoom (pure, deterministic) ---------- */
export const DETAIL = new Set(['origin-3', 'depth-2', 'depth-3', 'orbit-3', 'split-3', 'split-4', 'veil-3']);
export const ZOOM_MIN = 1.15; // camera never closer than 1.15 × the subject radius
// 0 at both chapter ends so nothing pops at a boundary; peaks mid-chapter
export const zoomEnvelope = (q) => {
  const x = Math.min(1, Math.max(0, Number(q) || 0));
  return smoothstep(0.12, 0.48, x) * (1 - smoothstep(0.62, 0.92, x));
};
export function zoomAmp(model, ch) {
  const n = Number(ch);
  if (n === 3 || DETAIL.has(`${model}-${n}`)) return 0.24;
  if (n === 2) return 0.14;
  if (n === 1 || n === 4) return 0.08;
  return 0;
}
// §35 2h fix: a 4:3 desktop sits the copy column right beside the case (1024 wide → 12px of
// clearance), so the zoom eases off there; portrait keeps the full push (copy is above/below)
export function zoomRoom(aspect) {
  const a = Number(aspect) || 1;
  if (a < 1.05) return 1;
  return Math.min(1, Math.max(0.35, (a - 1.32) / 0.18));
}
// distance factor for the camera along its forward vector; `minScale` keeps it off the case
export function zoomDistanceScale(model, ch, q, minScale = 0, room = 1) {
  const s = 1 - zoomEnvelope(q) * zoomAmp(model, ch) * room;
  return Math.max(s, Math.min(1, Number(minScale) || 0));
}
