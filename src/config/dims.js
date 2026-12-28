// §30a — single source of truth for the watch dimensions (millimetres).
// 1 scene unit = 21 mm (a 42 mm case is Ø2.0 units, r = 1.0 in watch.js).
// Copy numbers already sold (Origin 42 mm, Depth 44 mm / 300 m, Veil 5.8 mm) are law;
// the rest are plausible design values so geometry, Fit guide (§31) and blueprint agree.
export const MM = 1 / 21;

// handStack = height of each hand's top surface above the dial face, mm.
// §31: the same numbers feed the fit guide, Compare and the spec sheet download.

export const DIMS = {
  origin: {
    caseDia: 42, caseHeight: 10.4, lugToLug: 48, lugWidth: 22, dialDia: 36.8, rehaut: 1.2,
    handStack: { hour: 1.2, minute: 1.9, second: 2.4, chrono: 0 },
    crystalDome: 0.9, crystalThickness: 1.2, crystalInnerClearance: 2.9,
    crownDia: 6.0, crownLen: 5.4, crownZ: 0, stemZ: 0, bezelHeight: 1.6,
    strapWidth: 22, strapThickness: 4.2, weightEst: 78,
  },
  depth: {
    caseDia: 44, caseHeight: 13.1, lugToLug: 50, lugWidth: 22, dialDia: 37.5, rehaut: 1.5,
    handStack: { hour: 1.3, minute: 2.0, second: 2.6, chrono: 0 },
    crystalDome: 0.6, crystalThickness: 2.2, crystalInnerClearance: 3.4,
    crownDia: 7.0, crownLen: 5.2, crownZ: 0, stemZ: 0, bezelHeight: 2.4,
    strapWidth: 22, strapThickness: 4.6, weightEst: 128,
  },
  orbit: {
    caseDia: 40, caseHeight: 10.9, lugToLug: 46, lugWidth: 20, dialDia: 34.4, rehaut: 1.1,
    handStack: { hour: 1.2, minute: 1.9, second: 2.4, chrono: 0 },
    crystalDome: 0.9, crystalThickness: 1.2, crystalInnerClearance: 2.9,
    crownDia: 5.6, crownLen: 5.0, crownZ: 0, stemZ: 0, bezelHeight: 1.5,
    strapWidth: 20, strapThickness: 3.8, weightEst: 68,
  },
  split: {
    caseDia: 42, caseHeight: 12.2, lugToLug: 48, lugWidth: 22, dialDia: 36.0, rehaut: 1.2,
    handStack: { hour: 1.2, minute: 2.0, second: 2.4, chrono: 2.5 },
    crystalDome: 0.9, crystalThickness: 1.4, crystalInnerClearance: 3.2,
    crownDia: 6.4, crownLen: 5.4, crownZ: 0, stemZ: 0, bezelHeight: 1.8,
    strapWidth: 22, strapThickness: 4.2, weightEst: 92,
  },
  veil: {
    caseDia: 41, caseHeight: 5.8, lugToLug: 47, lugWidth: 21, dialDia: 35.2, rehaut: 0.9,
    handStack: { hour: 0.8, minute: 1.3, second: 1.7, chrono: 0 },
    crystalDome: 0.5, crystalThickness: 0.9, crystalInnerClearance: 2.0,
    crownDia: 5.4, crownLen: 4.6, crownZ: 0, stemZ: 0, bezelHeight: 0.9,
    strapWidth: 21, strapThickness: 3.2, weightEst: 54,
  },
};

// Pure, no Three/DOM: is this dimension sheet physically consistent?
export function checkDimensions(modelId) {
  const d = DIMS[modelId];
  if (!d) return { ok: false, errors: [`unknown model ${modelId}`] };
  const errs = [];
  const offsets = new Set(['crownZ', 'stemZ']); // centreline offsets: 0 = on the axis
  for (const [k, v] of Object.entries(d)) {
    if (typeof v === 'number' && !offsets.has(k) && !(Number.isFinite(v) && v > 0)) errs.push(`${k} must be > 0`);
  }
  for (const k of Object.keys(d.handStack)) {
    if (!Number.isFinite(d.handStack[k]) || d.handStack[k] < 0) errs.push(`handStack.${k} invalid`);
  }
  const top = Math.max(d.handStack.hour, d.handStack.minute, d.handStack.second, d.handStack.chrono);
  if (!(top < d.crystalInnerClearance)) errs.push('hand stack taller than crystal clearance');
  if (!(d.dialDia < d.caseDia - 2 * d.rehaut)) errs.push('dial does not fit inside the rehaut');
  if (Math.abs(d.crownZ - d.stemZ) > 0.01) errs.push('crown not on the stem centreline');
  if (d.lugWidth !== d.strapWidth) errs.push('lug width differs from strap width');
  const ratio = d.lugToLug / d.caseDia;
  if (!(ratio >= 1.05 && ratio <= 1.25)) errs.push(`lug-to-lug ratio ${ratio.toFixed(2)} out of range`);
  if (!(d.caseHeight > d.handStack.minute)) errs.push('case too thin for its hands');
  return { ok: errs.length === 0, errors: errs };
}

// Scene-height of a DIMS value (e.g. hand heights, crystal dome).
export const units = (mm) => mm * MM;
