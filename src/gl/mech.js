// §32.1 — mechanical scrub: one pure, deterministic map from chapter progress q ∈ [0,1]
// to 3D mechanism parameters. No three.js, no DOM: imported by the showcase world and by
// test/smoke.mjs, so the numbers a gate reads are the numbers the scene renders.
import { clamp, smoothstep } from '../core/motion.js';
import { CAL, EXPLODE_KIND } from './calibres.js';

const TAU = Math.PI * 2;

// §32.3 — caseback exploded window: intact below 0.22, open 0.22–0.92 (peak 0.62),
// intact again from 0.92. Peak is 1 so parts clear each other along the z axis.
export function explodeAt(q) {
  const t = clamp(q);
  if (t <= 0.22) return 0;
  if (t < 0.62) return smoothstep(0.22, 0.62, t);
  if (t < 0.92) return 1 - smoothstep(0.62, 0.92, t);
  return 0;
}

export function mechAt(modelId, ch, q) {
  const t = clamp(Number.isFinite(q) ? q : 0);
  const m = {
    model: modelId, ch, q: t,
    explode: 0,
    train: 0, rotor: 0, balanceAmp: 0.85, balancePhase: 0,
    bezelClicks: 0, bezelDeg: 0, lume: 1.2, dark: 0,
    moonT: 0, camTurns: 0, stars: 0,
    chrono: 0, pushTop: 0, pushBottom: 0,
    skeleton: 0,
    // §31b: every chapter-3 calibre carries its own exploded signature (§8b).
    kind: EXPLODE_KIND[modelId] || 'back',
    signature: CAL(modelId).signature,
  };
  if (modelId === 'origin') {
    // origin-3: living caseback — rotor, gear train and balance follow q; origin-4 calms down.
    if (ch === 3) {
      m.explode = explodeAt(t);
      m.train = 1.5 * t;
      m.rotor = 0.75 * t * TAU;
      m.balanceAmp = 0.3 + 0.55 * t;
      m.balancePhase = 2 * t * TAU;
    } else if (ch === 4) m.balanceAmp = 0.25;
  } else if (modelId === 'depth') {
    if (ch === 2) {
      // 60 real clicks across the 120° scale; the readout reads the same quantised value.
      m.bezelClicks = Math.min(60, Math.floor(t * 60));
      m.bezelDeg = m.bezelClicks * 2;
      m.lume = 0.3;
    } else if (ch === 3) {
      m.dark = smoothstep(0, 0.6, t);
      m.lume = 0.3 + 1.3 * t;
      m.explode = explodeAt(t); // §8b depth-3: 300 m cover + rotor lift (dial stays)
    } else m.lume = ch === 1 ? 0.2 : 1.2;
  } else if (modelId === 'orbit') {
    if (ch === 3) {
      // 59-tooth cam steps one tooth at a time; the moon disc and star dome follow q smoothly.
      m.explode = explodeAt(t); // §8b orbit-3: moonphase module lays out toward the front
      m.camTurns = Math.floor(t * 59) / 59;
      m.moonT = 0.2 + 0.8 * t;
      m.stars = 0.15;
    } else if (ch === 2) {
      m.moonT = 0.2 * t;
      m.camTurns = m.moonT;
      m.stars = 0.2;
    } else if (ch === 1) m.stars = 0.55;
    else { m.moonT = 1; m.camTurns = 1; m.stars = 0.85; }
  } else if (modelId === 'split') {
    // chronograph sweep + 30-minute register; the pushers never click in the showcase.
    if (ch === 3) { m.chrono = 30 * t; m.explode = explodeAt(t); } // §8b split-3: column wheel from the front
    else if (ch === 4) m.chrono = 30 * (1 - smoothstep(0.55, 0.62, t));
    if (ch === 2) m.pushTop = smoothstep(0, 0.25, t) * (1 - smoothstep(0.45, 0.8, t));
    if (ch === 4) m.pushBottom = smoothstep(0.5, 0.58, t) * (1 - smoothstep(0.75, 0.95, t));
  } else if (modelId === 'veil') {
    if (ch === 3) {
      m.explode = explodeAt(t); // §8b veil-3: skeleton + escapement lift forward
      m.balanceAmp = 0.25 + 0.6 * t;
      m.balancePhase = 1.5 * t * TAU;
      m.skeleton = smoothstep(0, 0.6, t); // plate eases back so the escapement shows
    } else if (ch === 4) {
      m.explode = 0.24 * smoothstep(0, 0.3, t) * (1 - smoothstep(0.7, 1, t));
    }
  }
  return m;
}
