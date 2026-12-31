export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOutSine = (t) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2;

// §35.1 motion tokens: the CSS custom properties (--dur-*) own every number, JS reads them.
export function cssMs(name, fallback = 0) {
  if (typeof getComputedStyle !== 'function' || typeof document === 'undefined') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(v);
  if (!Number.isFinite(n)) return fallback;
  return v.endsWith('ms') ? n : n * 1000;
}
export const stagger = (i, step = 0.08, base = 0) => base + i * step;
// §35.1: reduced motion collapses a motion path to zero length (no travel, no duration)
export const motionPath = (reduced, ms) => (reduced ? 0 : ms);

const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
export const prefersReducedMotion = () => !!(mq && mq.matches);
export const isMobile = () => typeof innerWidth === 'number' && innerWidth < 768;
export const hasFinePointer = () =>
  typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches;
