// §31 — one quality tier for the whole session. Pure decision, applied once at boot.
// 'high' is the default the page already paints with; we only ever step down.
export function chooseTier({ mobile, coarse, dpr, saveData, reduced, cores }) {
  let tier = 'high';
  const heavy = mobile || coarse || dpr >= 2.5 || saveData || (cores > 0 && cores <= 4);
  if (heavy) tier = 'medium';
  if ((mobile && (dpr >= 3 || saveData)) || (saveData && reduced)) tier = 'low';
  return tier;
}

// §31 — caps the render resolution per tier; CSS size never changes.
export const TIER_DPR = { high: 2, medium: 1.5, low: 1 };
export const pixelRatioFor = (tier, dpr = 1) => Math.min(dpr || 1, TIER_DPR[tier] || 2);

// §31 — rolling FPS → tier. Hysteresis: drop under 38 fps for ~2 s, climb over 55 fps for ~6 s,
// at most two changes per session; hidden tabs and reduced motion hold the current tier.
export const FPS_DROP = 38;
export const FPS_RAISE = 55;
export const DROP_MS = 2000;
export const RAISE_MS = 6000;
export const MAX_CHANGES = 2;
export function stepTier(state, { fps = 60, ms = 0, hidden = false, reduced = false } = {}) {
  const s = { tier: state.tier, lowMs: state.lowMs || 0, highMs: state.highMs || 0, changes: state.changes || 0 };
  if (hidden || reduced || s.changes >= MAX_CHANGES) return { ...s, lowMs: 0, highMs: 0 };
  if (fps < FPS_DROP) {
    s.lowMs += ms;
    s.highMs = 0;
    if (s.lowMs >= DROP_MS && s.tier !== 'low') {
      return { tier: s.tier === 'high' ? 'medium' : 'low', lowMs: 0, highMs: 0, changes: s.changes + 1 };
    }
  } else if (fps > FPS_RAISE && s.tier !== 'high') {
    s.highMs += ms;
    s.lowMs = 0;
    if (s.highMs >= RAISE_MS) {
      return { tier: s.tier === 'low' ? 'medium' : 'high', lowMs: 0, highMs: 0, changes: s.changes + 1 };
    }
  } else {
    s.lowMs = 0;
    s.highMs = 0;
  }
  return s;
}

export function detectTier(win = (typeof window !== 'undefined' ? window : null)) {
  if (!win) return 'high';
  const mq = (q) => { try { return !!win.matchMedia?.(q).matches; } catch { return false; } };
  return chooseTier({
    mobile: (win.innerWidth || 1024) < 768,
    coarse: mq('(pointer: coarse)'),
    dpr: win.devicePixelRatio || 1,
    saveData: !!win.navigator?.connection?.saveData,
    reduced: mq('(prefers-reduced-motion: reduce)'),
    cores: win.navigator?.hardwareConcurrency || 0,
  });
}
