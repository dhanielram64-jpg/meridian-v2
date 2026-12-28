// §31 — Fit guide. Pure: wrist cm + case mm in, category out. No DOM, no Three.
// Wrist width across the top ≈ circumference / π; a case wider than that sits oversized.
export const WRIST_MIN_CM = 13;
export const WRIST_MAX_CM = 21;

export function fitCategory(caseDia, wristCm) {
  const ratio = caseDia / ((wristCm * 10) / Math.PI);
  const category = ratio > 0.95 ? 'oversized' : ratio < 0.62 ? 'petite' : 'balanced';
  return { ratio, category, label: category.toUpperCase() };
}

export const fitReadout = (caseDia, wristCm) =>
  `WRIST ${wristCm} CM · ${caseDia} MM CASE · ${fitCategory(caseDia, wristCm).label}`;

// A watch fits when its lug-to-lug stays inside the wrist plus a small overhang.
const OVERHANG = 6;

export function fitVerdict(lugToLug, wristMm) {
  const lug = Number(lugToLug);
  const wrist = Number(wristMm);
  if (!Number.isFinite(lug) || !Number.isFinite(wrist) || wrist <= 0) return { ok: false, verdict: 'unknown', note: 'Set your wrist to check the lugs.' };
  const slack = wrist + OVERHANG - lug;
  if (slack >= 8) return { ok: true, verdict: 'easy', note: 'Lugs sit inside the wrist.' };
  if (slack >= 0) return { ok: true, verdict: 'close', note: 'Lugs reach the edge of the wrist.' };
  return { ok: true, verdict: 'large', note: 'Lugs overhang this wrist.' };
}
