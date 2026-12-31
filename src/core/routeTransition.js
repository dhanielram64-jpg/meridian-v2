// §35 2b.4 — one source of truth for route wipe variants and direction.
// 4 shader variants only (§2a.6): 0 ripple, 1 chromatic, 2 dissolve, 3 brass sweep.
// Every destination names its variant; nothing falls through to a generic wipe by accident.
export const ROUTE_ORDER = ['showcase', 'studio', 'atelier', 'maison', 'journal'];

export const WIPE_VARIANTS = {
  showcase: { name: 'dissolve', shader: 2 },
  studio: { name: 'brass-sweep', shader: 3 },
  atelier: { name: 'ripple', shader: 0 },
  maison: { name: 'curtain', shader: 2 },
  journal: { name: 'paper-slide', shader: 2 },
  reserve: { name: 'brass-sweep', shader: 3 },
  brands: { name: 'brass-band', shader: 3 },
  lost: { name: 'chromatic', shader: 1 },
  coda: { name: 'dissolve', shader: 2 },
};
export const DEFAULT_VARIANT = { name: 'dissolve', shader: 2 };

// Path-keyed variants for destinations that share the `lost` view until their page exists.
export const PATH_VARIANTS = { '/reserve': 'reserve', '/for-brands': 'brands', '/journal': 'journal' };

export function variantFor(path, to) {
  const k = PATH_VARIANTS[(path || '').replace(/\/+$/, '') || '/'];
  return WIPE_VARIANTS[k] || WIPE_VARIANTS[to] || DEFAULT_VARIANT;
}

// direction: +1 for a deeper history entry, -1 for back/popstate. Forward wipes left→right.
export function routeTransition(from, to, direction = 1, path = '') {
  const v = variantFor(path, to);
  const i = ROUTE_ORDER.indexOf(from);
  const j = ROUTE_ORDER.indexOf(to);
  // no depth signal (deep link) → fall back to the route order so the wipe still reads as travel
  const depth = direction === 0 ? Math.sign(j - i) || 1 : direction;
  return { variant: v.name, shader: v.shader, dir: depth < 0 ? -1 : 1 };
}
