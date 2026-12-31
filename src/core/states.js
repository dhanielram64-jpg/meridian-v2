// §35 2d — universal state transitions. One selector list, one allowed-prop list,
// one coverage scan; the smoke test and the gate read the same module.
export const INTERACTIVE_SELECTORS = [
  'a[href]',
  'button',
  '[role="button"]',
  'input',
  'select',
  'textarea',
  'summary',
  '[tabindex="0"]',
];

// Layout props are banned: animating them reflows the page mid-hover.
const BANNED = new Set(['width', 'height', 'top', 'left', 'right', 'bottom', 'margin', 'padding', 'font-size', 'flex-basis']);
const ALLOWED = new Set([
  'color', 'background-color', 'border-color', 'box-shadow', 'opacity', 'transform',
  'clip-path', 'filter', 'outline-color', 'text-decoration-color', 'fill', 'stroke', 'background-position',
]);

export const isAllowedTransitionProp = (prop) => {
  const p = String(prop).trim().toLowerCase();
  return ALLOWED.has(p) && !BANNED.has(p);
};

// durations in ms, straight from the §1 tokens (--dur-fast 180, underline 220, input 160, card 200)
export const STATE_TRANSITIONS = {
  button: { duration: 180, props: ['color', 'background-color', 'border-color', 'box-shadow', 'transform'] },
  link: { duration: 220, props: ['color', 'opacity'] },
  input: { duration: 160, props: ['border-color', 'box-shadow', 'outline-color'] },
  card: { duration: 200, props: ['border-color', 'background-color', 'box-shadow', 'transform'] },
  tab: { duration: 160, props: ['color', 'border-color', 'background-color'] },
};

export const stateTransitionFor = (kind) => {
  const t = STATE_TRANSITIONS[kind] || STATE_TRANSITIONS.button;
  return { duration: t.duration, props: t.props.slice() };
};

export const hasStateTransition = (style) => {
  if (!style) return false;
  const props = String(style.transitionProperty ?? '');
  const durs = String(style.transitionDuration ?? '');
  if (!props || props === 'none') return false;
  return durs.split(',').some((d) => parseFloat(d) > 0);
};

const seen = {}; // last scan per route — coverage is read-only state, not a probe hook

export function motionCoverage(doc = document, route = 'unknown') {
  const els = new Set();
  for (const sel of INTERACTIVE_SELECTORS) for (const el of doc.querySelectorAll(sel)) els.add(el);
  const missing = [];
  let total = 0;
  for (const el of els) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || !el.getClientRects().length) continue;
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
    total++;
    if (!hasStateTransition(cs)) {
      const id = el.id ? `#${el.id}` : '';
      const cls = el.classList.length ? `.${[...el.classList].join('.')}` : '';
      missing.push(`${el.tagName.toLowerCase()}${id}${cls}`);
    }
  }
  seen[route] = { total, missing };
  return { total, missing, routes: { ...seen } };
}
