// §31b — the five calibres: one source for caseback type, rotor, signature, engraving copy.
// No three.js / DOM: imported by watch.js, mech.js, showcase.js and test/smoke.mjs.
export const CALIBRES = {
  origin: { model: 'origin', caseback: 'solid', rotor: false, signature: 'hand-wound-gilt', label: 'M-01', name: 'ORIGIN', water: '50 m', serial: 'N° 0281 / 0500' },
  depth: { model: 'depth', caseback: 'solid', rotor: true, signature: 'auto-rotor-300m', label: 'M-02', name: 'DEPTH', water: '300 m', serial: 'N° 0317 / 0300' },
  orbit: { model: 'orbit', caseback: 'exhibition', rotor: true, signature: 'moonphase', label: 'M-03', name: 'ORBIT', water: '30 m', serial: 'N° 0194 / 0400' },
  split: { model: 'split', caseback: 'exhibition', rotor: true, signature: 'column-wheel', label: 'M-04', name: 'SPLIT', water: '50 m', serial: 'N° 0072 / 0250' },
  veil: { model: 'veil', caseback: 'exhibition', rotor: true, signature: 'openworked', label: 'M-05', name: 'VEIL', water: '30 m', serial: 'N° 0046 / 0150' },
};

// §8b — which way the chapter-3 exploded signature opens.
export const EXPLODE_KIND = { origin: 'back', depth: 'back', orbit: 'front', split: 'front', veil: 'front' };

export const CAL = (id) => CALIBRES[id] || CALIBRES.origin;
