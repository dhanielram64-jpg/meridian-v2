// V2.2 Modernist Gallery themes: RGB values written to CSS custom properties.
// Theme tables are driven per model/route; lerpTheme interpolates for transitions.
const RAW = {
  origin: ['#EFEAE0', '#12110E', 0.62, '#A67C3B'],
  depth: ['#061A33', '#EAF0F8', 0.66, '#58A6FF'],
  orbit: ['#0A0D1C', '#ECEAE2', 0.64, '#D2AE6B'],
  split: ['#ECE7DC', '#12110E', 0.64, '#B23A22'],
  veil: ['#F1F0EB', '#10110F', 0.66, '#2F6B66'],
  studio: ['#EFEAE0', '#12110E', 0.62, '#A67C3B'],
  atelier: ['#E9E2D2', '#15130F', 0.64, '#7E5A22'],
  fifty: ['#E9E2D2', '#15130F', 0.64, '#7E5A22'],
  finale: ['#EFEAE0', '#12110E', 0.62, '#A67C3B'],
  lost: ['#EFEAE0', '#12110E', 0.62, '#A67C3B'],
};
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const THEMES = Object.fromEntries(
  Object.entries(RAW).map(([k, [f, g, a, ac]]) => [k, { field: rgb(f), fg: rgb(g), dim: a, accent: rgb(ac), css: { field: f, accent: ac } }])
);
export const ROUTE_THEME = { showcase: 'origin', studio: 'studio', atelier: 'atelier', maison: 'origin', lost: 'lost' };

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const css = (c, a = 1) => `rgb(${c[0]} ${c[1]} ${c[2]}${a < 1 ? ' / ' + a : ''})`;

export function themeColors(name) {
  const t = THEMES[name] || THEMES.origin;
  return { field: t.css.field, accent: t.css.accent };
}

const rel = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
export const accentOn = (accent) => {
  const L = 0.2126 * rel(accent[0]) + 0.7152 * rel(accent[1]) + 0.0722 * rel(accent[2]);
  return L < 0.175 ? '#EFEAE0' : '#12110E'; // paper text when ink would fail 4.5:1 (veil)
};

export function applyThemeVars(t, root = document.documentElement) {
  root.style.setProperty('--field', css(t.field));
  root.style.setProperty('--fg', css(t.fg));
  root.style.setProperty('--fg-dim', css(t.fg, t.dim));
  root.style.setProperty('--line', css(t.fg, 0.18));
  root.style.setProperty('--accent', css(t.accent));
  root.style.setProperty('--accent-on', accentOn(t.accent));
}

// V2.20 Studio accent follows the chosen model.
// §30 ronde 2: Orbit's night dome covers the whole viewport in Studio, so the page takes the
// Orbit field + ink while Orbit is selected (other models keep the studio paper theme).
const studioTheme = (id) => {
  const t = THEMES[id] || THEMES.studio;
  return { ...(id === 'orbit' ? THEMES.orbit : THEMES.studio), accent: t.accent };
};
export function applyStudioAccent(id) {
  liveStudio = studioTheme(id);
  applyThemeVars(liveStudio);
}
// §35 2a.3: model switch cross-fades the field/ink/accent vars instead of snapping (400ms token)
let liveStudio = null;
let fadeTok = 0;
export function fadeStudioAccent(id, ms = 400) {
  const to = studioTheme(id);
  const from = liveStudio || studioTheme(id);
  const tok = ++fadeTok;
  if (!ms || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    liveStudio = to;
    applyThemeVars(to);
    return;
  }
  const t0 = performance.now();
  const step = () => {
    if (tok !== fadeTok) return;
    const k = Math.min(1, (performance.now() - t0) / ms);
    const e = k * k * (3 - 2 * k);
    applyThemeVars({
      field: mix(from.field, to.field, e),
      fg: mix(from.fg, to.fg, e),
      dim: from.dim + (to.dim - from.dim) * e,
      accent: mix(from.accent, to.accent, e),
    });
    if (k < 1) requestAnimationFrame(step);
    else liveStudio = to;
  };
  requestAnimationFrame(step);
}

export function applyTheme(name) {
  const k = name in THEMES ? name : 'origin';
  applyThemeVars(THEMES[k]);
  document.documentElement.dataset.theme = k;
}

const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

export function lerpTheme(a, b, t, root = document.documentElement) {
  const A = THEMES[a] || THEMES.origin;
  const B = THEMES[b] || THEMES.origin;
  // field luminance switches: lerping would drag fg through the field colour (contrast 1:1 mid-turn)
  if (Math.abs(lum(A.field) - lum(B.field)) > 80) { applyThemeVars(t < 0.5 ? A : B, root); return; }
  applyThemeVars(
    { field: mix(A.field, B.field, t), fg: mix(A.fg, B.fg, t), accent: mix(A.accent, B.accent, t), dim: A.dim + (B.dim - A.dim) * t },
    root
  );
}

// §35 2b.1: theme crossfade across a Turn — timed (--dur-scene) instead of snapped, with the
// mix reported so the audit can time it. Reduced motion applies the target at once.
let themeTok = 0;
let liveStep = null;
// §35 g25: the gate reads the fade at wall-clock time — under a starved frame loop two
// frames can be seconds apart, so a sample would only ever see the start or the end
export function stepTheme() {
  liveStep?.();
}
export function fadeTheme(a, b, ms = 560, onMix) {
  const tok = ++themeTok;
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !(ms > 0)) {
    lerpTheme(a, b, 1);
    onMix?.(1);
    return;
  }
  const t0 = performance.now();
  let raf = 0;
  const step = () => {
    if (tok !== themeTok) return;
    const k = Math.min(1, (performance.now() - t0) / ms);
    lerpTheme(a, b, k);
    onMix?.(+k.toFixed(3));
    if (k < 1) {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(step);
    } else if (liveStep === step) liveStep = null;
  };
  liveStep = step;
  raf = requestAnimationFrame(step);
}
