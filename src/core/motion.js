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
export const motionPath = (reduced, ms = 0) => (reduced ? { duration: 0, immediate: true } : { duration: ms, immediate: false });
// §35.1: total length of a scene made of its steps (ms) — one number for the conductor
export const sceneTimeline = (...durs) => durs.reduce((a, b) => a + b, 0);

// §35 2b.2: chapter handoff — outgoing fades in the first 160ms-equivalent of the window,
// the incoming chapter reveals over the next 420ms; at q=1 they never overlap.
export function chapterHandoff(q) {
  const t = clamp(q);
  const outOpacity = +(1 - smoothstep(0, 0.28, t)).toFixed(4);
  const inOpacity = +smoothstep(0.28, 1, t).toFixed(4);
  return { outOpacity, inOpacity, inClip: +(1 - inOpacity).toFixed(4) };
}

const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
export const prefersReducedMotion = () => !!(mq && mq.matches);
export const isMobile = () => typeof innerWidth === 'number' && innerWidth < 768;
export const hasFinePointer = () =>
  typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches;

// §35 2b.6: dialogs/overlays grow from the control that opened them, never from 0,0
export function originFrom(el, trigger) {
  const r = trigger?.getBoundingClientRect?.();
  if (!r || !el) return;
  const b = el.getBoundingClientRect();
  if (!b.width || !b.height) return;
  const x = Math.min(Math.max(r.left + r.width / 2 - b.left, 0), b.width);
  const y = Math.min(Math.max(r.top + r.height / 2 - b.top, 0), b.height);
  el.style.transformOrigin = `${Math.round(x)}px ${Math.round(y)}px`;
}
