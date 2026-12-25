// MERIDIAN 01 — single source of timeline constants

export const CHAPTERS = [
  { id: 'intro', start: 0, end: 0.075 },
  { id: 'case', start: 0.08, end: 0.17 },
  { id: 'dial', start: 0.17, end: 0.26 },
  { id: 'hands', start: 0.26, end: 0.37 },
  { id: 'crown', start: 0.37, end: 0.48 },
  { id: 'movement', start: 0.48, end: 0.70 },
  { id: 'strap', start: 0.76, end: 0.86 },
  { id: 'final', start: 0.90, end: 1.0 },
];

export const RAIL = ['case', 'dial', 'hands', 'crown', 'movement', 'strap'];

export const TL = {
  secondsStart: 10 * 3600 + 9 * 60, // 10:09:00
  secondsSpan: 102, // → 10:10:42
  reserveMax: 42,
  reserveStart: 0.37,
  reserveEnd: 0.47,
  reserveShow: 0.355,
  explodeIn: [0.5, 0.64],
  explodeOut: [0.68, 0.76],
  strapIn: [0.76, 0.8],
  strapShow: 0.755,
};
