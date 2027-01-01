// §36 The Film — manifest & frame math
// ponytail: desktop 96 frames, mobile 48; upgrade if director wants more beats

export const FILM = {
  desktop: { count: 96, width: 1280, height: 720, prefix: 'd', quality: 70 },
  mobile:  { count: 48, width: 720,  height: 405, prefix: 'm', quality: 68 },
  posterMaxBytes: 120 * 1024,
  posterMobileMaxBytes: 60 * 1024,
  desktopMaxBytes: 4.5 * 1024 * 1024,
  mobileMaxBytes: 1.2 * 1024 * 1024,
  version: 1,
};

/** Map scroll progress [0,1] to frame index [0, n-1]. Monotonic, clamped, NaN-safe. */
export function filmFrameAt(p, n) {
  if (!n || n < 1) return 0;
  const c = Math.max(0, Math.min(1, +p || 0));
  return Math.round(c * (n - 1));
}

