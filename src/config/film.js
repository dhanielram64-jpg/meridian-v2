// §36 The Film — manifest & frame math
// ponytail: desktop 96 frames, mobile 48; upgrade if director wants more beats

const KB = 1024;

export const FILM = {
  desktop: {
    count: 96, width: 1280, height: 720, prefix: 'd-', quality: 70,
    poster: 'poster.webp', posterMaxBytes: 120 * KB, maxBytes: 4.5 * 1024 * KB,
  },
  mobile: {
    count: 48, width: 720, height: 405, prefix: 'm-', quality: 68,
    poster: 'poster-m.webp', posterMaxBytes: 60 * KB, maxBytes: 1.2 * 1024 * KB,
  },
  ext: 'webp',
  version: 1,
};

/** d-000.webp … d-095.webp / m-000.webp … m-047.webp */
export function filmFrameName(set, i) {
  return `${FILM[set].prefix}${String(i).padStart(3, '0')}.${FILM.ext}`;
}

export function filmFrameUrl(set, i) {
  return `/film/${filmFrameName(set, i)}`;
}

export function filmPosterUrl(set) {
  return `/film/${FILM[set].poster}`;
}

/** Map scroll progress [0,1] to frame index [0, n-1]. Monotonic, clamped, NaN-safe. */
export function filmFrameAt(p, n) {
  if (!n || n < 1) return 0;
  const c = Math.max(0, Math.min(1, +p || 0));
  return Math.round(c * (n - 1));
}
