import { clamp } from '../core/motion.js';

// Camera poses per scroll progress (landscape numbers tuned against 1440x900).
// `r` = subject radius in watch units, `f` = max fraction of the screen width the
// subject may fill. Both are only used to reframe for portrait viewports, where
// the copy owns the bottom 42% of the screen.
export const POSES = [
  { p: 0.0, pos: [2.3, 1.4, 5.6], look: [0, 0, 0], r: 1.35, f: 0.62, sxL: 0.449 },
  { p: 0.08, pos: [3.1, 1.0, 4.6], look: [0.1, 0, 0], r: 1.35, f: 0.66, sxL: 0.473 },
  { p: 0.13, pos: [3.7, 0.9, 3.3], look: [0.35, 0, 0.05], r: 1.35, f: 0.7, sxL: 0.505 },
  { p: 0.21, pos: [0.5, 0.85, 3.3], look: [0, 0.12, 0.2], r: 1.0, f: 0.84, fL: 0.48, sxL: 0.444 },
  { p: 0.3, pos: [0.55, 0.55, 2.65], look: [0.03, 0.12, 0.24], r: 1.01, f: 0.86, fL: 0.48, sxL: 0.449 },
  { p: 0.42, pos: [2.05, 0.45, 2.05], look: [0.95, 0, -0.02], r: 0.88, f: 0.74, l: 0.134, sxL: 0.769 },
  { p: 0.45, pos: [-1.7, 0.3, 2.9], look: [0.3, 0, 0], r: 1.05, f: 0.8, l: 0.152, sxL: 0.57 },
  { p: 0.475, pos: [-3.4, -0.1, 0.5], look: [0, 0, -0.1], r: 1.05, f: 0.8, l: 0.152, sxL: 0.464 },
  { p: 0.5, pos: [-2.9, 0.9, -4.6], look: [0, 0, -0.45], r: 0.95, f: 0.7, l: 0.150, sxL: 0.391 },
  { p: 0.58, pos: [-1.5, 0.75, -3.56], look: [0, 0, -0.45], r: 0.72, f: 0.8, l: 0.150, lx: -0.39, sxL: 0.41 },
  { p: 0.64, pos: [0.61, -0.32, -3.41], look: [0, 0, -0.45], r: 0.76, f: 0.8, l: 0.163, lx: -0.063, sxL: 0.417 },
  { p: 0.68, pos: [1.75, -0.9, -3.33], look: [0, 0, -0.45], r: 0.80, f: 0.8, lx: -0.199, sxL: 0.44 },
  { p: 0.705, pos: [2.6, -0.1, -1.6], look: [0, 0, -0.2], r: 0.75, f: 0.8, sxL: 0.4 },
  { p: 0.73, pos: [3.0, 0.4, 2.2], look: [0, -0.1, 0], r: 1.25, f: 0.82, sxL: 0.433 },
  { p: 0.76, pos: [3.2, 1.8, 4.2], look: [0, -0.35, -0.45], r: 1.30, f: 0.88, l: 0.125, sxL: 0.521 },
  { p: 0.83, pos: [2.8, 1.6, 4.4], look: [0, -0.35, -0.45], r: 1.30, f: 0.88, l: 0.125, sxL: 0.515 },
  { p: 0.9, pos: [1.6, 1.1, 5.3], look: [0, -0.05, 0], r: 1.35, f: 0.7, l: 0.128, fL: 0.26, yL: 0.26, sxL: -0.012 },
  { p: 1.0, pos: [2.1, 1.3, 5.5], look: [0, 0, 0], r: 1.35, f: 0.62, fL: 0.26, yL: 0.26, sxL: -0.012 },
];

const TAN = Math.tan((15 * Math.PI) / 180); // camera fov is 30°
const smooth = (t) => t * t * (3 - 2 * t);

// Reframe one keyframe.
// Portrait aims at the watch axis (crown/lugs stick out past the nominal radius,
// so inflate it), backs the camera off until the subject fits both the width and
// the band between the HUD (top ~16%) and the copy (bottom ~58%), and centres it
// at 33% height. Landscape centres the subject in the free zone right of the copy
// column (P1-B): `sxL` slides the projection so the watch lands at ~0.75W.
export const PR = 1.30; // real extent / nominal radius (crown, lugs)
export const PY = 0.29; // portrait: max fraction of viewport height the subject may fill
const PL = 1.45; // landscape: same inflation plus a margin, so nothing clips the edge
const PYL = 0.86; // landscape: max fraction of viewport height

// Free width right of the copy column, as a fraction of the viewport. Mirrors the
// landscape CSS in story.css: `.chapter` padding-left clamp(132px, 11.5vw, 168px)
// and `.chapter > *` max-width min(34rem, 42vw).
function freeZone(w) {
  const pad = Math.min(168, Math.max(132, 0.115 * w));
  const tr = pad + Math.min(544, 0.42 * w);
  return { f: Math.min(0.48, (w - tr - 48) / w), c: (tr + w) / (2 * w) };
}
const C_REF = freeZone(1440).c; // sxL was calibrated to centre the subject at 1440

function place(pose, aspect, pos, look) {
  const port = aspect < 1.05;
  const dx = pose.pos[0] - pose.look[0];
  const dy = pose.pos[1] - pose.look[1];
  const dz = pose.pos[2] - pose.look[2];
  const d0 = Math.hypot(dx, dy, dz) || 1;
  const R = pose.r * (port ? PR : PL);
  const f = port ? pose.f : pose.fL;
  const d = Math.max(R / (f * TAN * aspect), R / ((port ? PY : PYL) * TAN));
  const k = d / d0;
  for (let i = 0; i < 3; i++) look[i] = pose.look[i] * (port ? 0.3 : 1);
  if (port) {
    look[0] += pose.lx ?? 0; // portrait-only lateral recentring (watch units)
    look[1] -= (pose.l ?? 0.170) * 2 * d * TAN;
  } else {
    look[1] -= (1 - 2 * pose.yL) * d * TAN;
  }
  pos[0] = look[0] + dx * k;
  pos[1] = look[1] + dy * k;
  pos[2] = look[2] + dz * k;
}

// Interpolate the nominal pose first, then place once: interpolating already
// placed poses lets the camera cut a corner between keyframes and crop the watch.
const M = { pos: [0, 0, 0], look: [0, 0, 0], r: 1, f: 0.7, l: 0.170, lx: 0, fL: 0.7, yL: 0.5, sxL: 0 };
const OUT = { pos: [0, 0, 0], look: [0, 0, 0] };

export function cameraAt(pRaw, aspect = 1.6, w = 1024) {
  const p = clamp(pRaw);
  let i = 0;
  while (i < POSES.length - 2 && p > POSES[i + 1].p) i++;
  const a = POSES[i];
  const b = POSES[i + 1];
  const t = smooth(clamp((p - a.p) / (b.p - a.p)));
  for (let k = 0; k < 3; k++) {
    M.pos[k] = a.pos[k] + (b.pos[k] - a.pos[k]) * t;
    M.look[k] = a.look[k] + (b.look[k] - a.look[k]) * t;
  }
  M.r = a.r + (b.r - a.r) * t;
  M.f = a.f + (b.f - a.f) * t;
  const la = a.l ?? 0.170, lb = b.l ?? 0.170;
  M.l = la + (lb - la) * t;
  const xa = a.lx ?? 0, xb = b.lx ?? 0;
  M.lx = xa + (xb - xa) * t;
  // fL is a radius-ish fit parameter: the measured subject width lands at ~0.6*fL
  const fz = freeZone(w);
  const Z = aspect < 1.05 ? null : fz.f * 1.12;
  const D = { fL: Z, yL: 0.5, sxL: 0 }; // landscape defaults
  for (const k in D) {
    const va = a[k] ?? D[k];
    const vb = b[k] ?? D[k];
    M[k] = va + (vb - va) * t;
  }
  place(M, aspect, OUT.pos, OUT.look);
  // recentre the subject in the free zone when the copy column ratio changes with width
  OUT.sxL = aspect < 1.05 ? 0 : M.sxL + 2 * (fz.c - C_REF);
  return OUT;
}
