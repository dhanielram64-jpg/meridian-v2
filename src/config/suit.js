// §36b The Suit — Coda beat 4 image sequence (offline capture → runtime scrub, one direction).
// Frame contract mirrors §36 (config/film.js): desktop 48 @ 1280×720, mobile 24 @ 720×405.
export const SUIT = {
  desktop: {
    count: 48, width: 1280, height: 720, prefix: 'd-', quality: 72,
    poster: 'poster.webp', posterFirst: 'poster-first.webp',
    posterMaxBytes: 110 * 1024, maxBytes: 2.4 * 1048576,
  },
  mobile: {
    count: 24, width: 720, height: 405, prefix: 'm-', quality: 70,
    poster: 'poster-m.webp', posterFirst: 'poster-first-m.webp',
    posterMaxBytes: 55 * 1024, maxBytes: 0.8 * 1048576,
  },
  ext: 'webp',
  version: 1,
  // beat-4 local progress windows (q4 0..1): 3D → swap → film scrub → hold
  swap: [0.10, 0.16],
  scrub: [0.16, 0.86],
  // share of the coda scroll that keeps beats 0-3 (380vh of 550vh): beat 4 owns the rest
  beat4: 0.6909,
};

// The pose the live Coda wrist reaches at the end of Phase A = sequence frame 0 (match-cut).
// Shared by src/gl/worlds/wrist.js (live) and src/gl/scene/suit.js (capture).
export const SWAP_POSE = {
  dir: [2.4, 1.0, 5.6], look: [0, 0, -0.55], tx: 0.34,
  g: { rx: -0.224, ry: 0, rz: -0.22, y: 0.16 },
};

// Same camera maths as worlds/wrist.js applyCamera() with a fixed fov (no aspect fit: the
// sequence is 16:9 on both sets, so the desktop branch is the only one that runs).
export function suitSwapCam(fov = 30) {
  const { dir, look, tx } = SWAP_POSE;
  const d = Math.hypot(dir[0], dir[1], dir[2]);
  const n = [dir[0] / d, dir[1] / d, dir[2] / d];
  const rl = Math.hypot(n[2], n[0]) || 1;
  const rx = n[2] / rl, rz = -n[0] / rl;
  const hh = d * Math.tan((fov * Math.PI) / 360);
  const ox = look[0] - rx * tx * hh, oz = look[2] - rz * tx * hh;
  return { pos: [ox + n[0] * d, look[1] + n[1] * d, oz + n[2] * d], look: [ox, look[1], oz], fov };
}

// q4 0..1 → frame index 0..n-1 over the scrub window; flat before (frame 0) and after (hold).
export function suitFrameAt(p, n) {
  if (!Number.isFinite(n) || n < 1) return 0;
  if (!Number.isFinite(p)) return 0;
  const [a, b] = SUIT.scrub;
  const t = (p - a) / (b - a);
  return Math.min(n - 1, Math.max(0, Math.round(t * (n - 1))));
}

export const suitFrameName = (set, i) => SUIT[set].prefix + String(i).padStart(3, '0');
export const suitFrameUrl = (set, i) => `/film/suit/${suitFrameName(set, i)}.${SUIT.ext}`;
export const suitPosterUrl = (set) => `/film/suit/${SUIT[set].poster}`;
export const suitPosterFirstUrl = (set) => `/film/suit/${SUIT[set].posterFirst}`;
