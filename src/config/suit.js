// §36b The Suit — Coda beat 4 image sequence (offline capture → runtime scrub, one direction).
// Frame contract: desktop 48 @ 1280×720 (16:9), mobile 24 @ 540×1170 (portrait — beat 4 is a
// full-viewport cover on a phone, so a 16:9 set there throws away 3/4 of every frame).
export const SUIT = {
  desktop: {
    count: 48, width: 1280, height: 720, prefix: 'd-', quality: 71, cam: 1,
    poster: 'poster.webp', posterFirst: 'poster-first.webp',
    posterMaxBytes: 110 * 1024, maxBytes: 2.4 * 1048576,
  },
  mobile: {
    count: 24, width: 540, height: 1170, prefix: 'm-', quality: 66, cam: 1.45, tx: 0,
    poster: 'poster-m.webp', posterFirst: 'poster-first-m.webp',
    posterMaxBytes: 55 * 1024, maxBytes: 0.8 * 1048576,
  },
  ext: 'webp',
  // bump when the frame contract changes (dims, count, quality, camera): the CI canary treats a
  // manifest diff as "frames must be re-committed", so a mobile-only change is not swallowed
  version: 3,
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

// Same camera maths as worlds/wrist.js applyCamera() with a fixed fov and no aspect fit: the
// live camera is pinned to exactly this pose at the end of the timeline (the match-cut frame).
// `cam` dollies the set out — a portrait frame is 2.3x taller than it is wide, so the same
// distance crops the case off the right edge; a proportional dolly keeps the composition.
// `tx` is the subject's off-axis push (see SWAP_POSE.tx).
export function suitSwapCam(fov = 30, set = 'desktop') {
  const { dir, look } = SWAP_POSE;
  // desktop pushes the subject right of centre (the strap runs off to the edge); a portrait frame
  // has no room for that offset, so the mobile set composes on the axis instead
  const tx = SUIT[set]?.tx ?? SWAP_POSE.tx;
  const l = Math.hypot(dir[0], dir[1], dir[2]);
  const d = l * (SUIT[set]?.cam ?? 1);
  const n = [dir[0] / l, dir[1] / l, dir[2] / l];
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

// one breakpoint for the set, the frames and the camera pin — they must never disagree
export const suitSetFor = (w) => (w < 768 ? 'mobile' : 'desktop');

export const suitFrameName = (set, i) => SUIT[set].prefix + String(i).padStart(3, '0');
export const suitFrameUrl = (set, i) => `/film/suit/${suitFrameName(set, i)}.${SUIT.ext}`;
export const suitPosterUrl = (set) => `/film/suit/${SUIT[set].poster}`;
export const suitPosterFirstUrl = (set) => `/film/suit/${SUIT[set].posterFirst}`;
