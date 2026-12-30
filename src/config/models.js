// Studio schema (V2.17): per-model variants + prices + 3D hotspot anchors.
// Colors are material inputs read by worlds/studio.js — no three.js here.
export const STUDIO = [
  {
    id: 'origin', name: 'Origin', num: '01', price: 2850, env: 'bright',
    groups: [
      { id: 'case', label: 'Case', options: [
        { id: 'steel', label: 'Steel', swatch: '#C6CACD', delta: 0 },
        { id: 'gold', label: 'Warm Gold', swatch: '#C8A061', delta: 450, hex: '#c8a061' },
      ] },
      { id: 'dial', label: 'Dial', options: [
        { id: 'bone', label: 'Bone', swatch: '#EDE6D6', delta: 0, hex: '#ede6d6' },
        { id: 'midnight', label: 'Midnight', swatch: '#141C1C', delta: 0, hex: '#141c1c' },
      ] },
      { id: 'strap', label: 'Strap', options: [
        { id: 'honey', label: 'Honey', swatch: '#7A4E2E', delta: 0, hex: '#7a4e2e' },
        { id: 'espresso', label: 'Espresso', swatch: '#4A2E1E', delta: 0, hex: '#4a2e1e' },
        { id: 'ink', label: 'Ink', swatch: '#1B1C1A', delta: 0, hex: '#1b1c1a' },
      ] },
    ],
    hotspots: [
      { id: 'case', label: 'Case', pos: [1.0, 0.55, 0.1], nrm: [0.7, 0.55, 0.45], text: '316L steel, 42 mm, brushed in one direction.' },
      { id: 'dial', label: 'Dial', pos: [-0.45, 0.5, 0.23], nrm: [0, 0, 1], text: 'Grand feu enamel, fired three times.' },
      { id: 'calibre', label: 'Calibre M-01', pos: [0.62, 0.62, -0.35], nrm: [0, 0, -1], text: '21 jewels, 21,600 vph, 42-hour reserve.' },
      { id: 'strap', label: 'Strap', pos: [0, 1.45, -0.4], nrm: [0, 1, 0.2], text: 'Vegetable-tanned leather, saddle-stitched.' },
    ],
  },
  {
    id: 'depth', name: 'Depth', num: '02', price: 3400, env: 'deep',
    groups: [
      { id: 'bezel', label: 'Bezel', options: [
        { id: 'cobalt', label: 'Cobalt', swatch: '#16457A', delta: 0, hex: '#1a4f8f' },
        { id: 'emerald', label: 'Emerald', swatch: '#0E4A3C', delta: 0, hex: '#10574a' },
        { id: 'graphite', label: 'Graphite', swatch: '#2A2E33', delta: 0, hex: '#33383e' },
      ] },
      { id: 'dial', label: 'Dial', options: [
        { id: 'abyss', label: 'Abyss', swatch: '#061A33', delta: 0, hex: '#061a33' },
        { id: 'graphite', label: 'Graphite', swatch: '#1C2229', delta: 0, hex: '#1c2229' },
      ] },
      { id: 'strap', label: 'Strap', options: [
        { id: 'rubber', label: 'Rubber Black', swatch: '#15181B', delta: 0, hex: '#15181b' },
        { id: 'bracelet', label: 'Steel Bracelet', swatch: '#C6CACD', delta: 250, bracelet: true },
      ] },
    ],
    hotspots: [
      { id: 'bezel', label: 'Bezel', pos: [0.62, 0.68, 0.3], nrm: [0.45, 0.55, 0.7], text: 'Unidirectional ceramic insert, sixty clicks.' },
      { id: 'lume', label: 'Lume', pos: [0, 0.72, 0.25], nrm: [0, 0, 1], text: 'Super-luminous compound on indices and hands.' },
      { id: 'gauge', label: 'Depth gauge', pos: [-0.44, 0, 0.24], nrm: [0, 0, 1], text: 'Rated to 300 metres at nine o\x27clock.' },
      { id: 'crown', label: 'Crown', pos: [1.15, 0, 0], nrm: [1, 0, 0], text: 'Screw-down, guarded, 44 mm case.' },
    ],
  },
  {
    id: 'orbit', name: 'Orbit', num: '03', price: 3600, env: 'night',
    groups: [
      { id: 'case', label: 'Case', options: [
        { id: 'steel', label: 'Steel', swatch: '#C6CACD', delta: 0 },
        { id: 'rose', label: 'Rose Gold', swatch: '#B9765C', delta: 450, hex: '#b9765c' },
      ] },
      { id: 'dial', label: 'Dial', options: [
        { id: 'midnight', label: 'Midnight', swatch: '#10162E', delta: 0, hex: '#10162e' },
        { id: 'green', label: 'Deep Green', swatch: '#10251F', delta: 0, hex: '#10251f' },
      ] },
      { id: 'strap', label: 'Strap', options: [
        { id: 'ink', label: 'Ink', swatch: '#1B1C1A', delta: 0, hex: '#1b1c1a' },
        { id: 'cognac', label: 'Cognac', swatch: '#6B4024', delta: 0, hex: '#6b4024' },
      ] },
    ],
    hotspots: [
      { id: 'aperture', label: 'Aperture', pos: [0, -0.44, 0.235], nrm: [0, 0, 1], text: 'Double opening at six o\x27clock.' },
      { id: 'moon', label: 'Moon disc', pos: [0.17, -0.6, 0.225], nrm: [0, 0, 1], text: 'Two moons on a midnight lacquer disc.' },
      { id: 'cam', label: '59-tooth cam', pos: [0.1, -0.1, -0.36], nrm: [0, 0, -1], text: 'Advances once a day; carries the short-month error.' },
      { id: 'dome', label: 'Star dome', pos: [0.2, 0.8, 0.15], nrm: [0.2, 0.9, 0.3], text: 'The sky above the dial, slowly turning.' },
    ],
  },
  {
    id: 'split', name: 'Split', num: '04', price: 4950, env: 'bright',
    groups: [
      { id: 'case', label: 'Case', options: [
        { id: 'steel', label: 'Steel', swatch: '#C6CACD', delta: 0 },
        { id: 'gold', label: 'Warm Gold', swatch: '#C8A061', delta: 450, hex: '#c8a061' },
      ] },
      { id: 'dial', label: 'Dial', options: [
        { id: 'paper', label: 'Paper', swatch: '#EFEBE2', delta: 0, hex: '#efebe2' },
        { id: 'reverse', label: 'Reverse Panda', swatch: '#141414', delta: 0, hex: '#141414', dark: true },
      ] },
      { id: 'strap', label: 'Strap', options: [
        { id: 'honey', label: 'Honey', swatch: '#7A4E2E', delta: 0, hex: '#7a4e2e' },
        { id: 'ink', label: 'Ink', swatch: '#1B1C1A', delta: 0, hex: '#1b1c1a' },
      ] },
    ],
    hotspots: [
      { id: 'pushers', label: 'Pushers', pos: [0.9, 0.58, 0.02], nrm: [0.6, 0.6, 0.2], text: 'Start, stop and return to zero at two and four.' },
      { id: 'column', label: 'Column wheel', pos: [0, 0.3, -0.3], nrm: [0, 0, -1], text: 'Eight columns of polished steel.' },
      { id: 'sweep', label: 'Sweep hand', pos: [0.33, 0.46, 0.28], nrm: [0, 0, 1], text: 'One sixth of a second per beat.' },
      { id: 'registers', label: 'Registers', pos: [0.42, 0.04, 0.24], nrm: [0.3, 0.1, 1], text: 'Thirty minutes at three, running seconds at nine.' },
    ],
  },
  {
    id: 'veil', name: 'Veil', num: '05', price: 5800, env: 'bright',
    groups: [
      { id: 'case', label: 'Case', options: [
        { id: 'steel', label: 'Steel', swatch: '#C6CACD', delta: 0 },
        { id: 'dlc', label: 'Black DLC', swatch: '#17191C', delta: 450, hex: '#17191c', dark: true },
      ] },
      { id: 'bridges', label: 'Bridges', options: [
        { id: 'rhodium', label: 'Rhodium', swatch: '#C9CDD0', delta: 0, hex: '#d3d7da' },
        { id: 'brass', label: 'Warm Brass', swatch: '#B08A4A', delta: 0, hex: '#b08a4a' },
      ] },
      { id: 'strap', label: 'Strap', options: [
        { id: 'graphite', label: 'Graphite', swatch: '#2A2C2E', delta: 0, hex: '#2a2c2e' },
        { id: 'espresso', label: 'Espresso', swatch: '#4A2E1E', delta: 0, hex: '#4a2e1e' },
      ] },
    ],
    hotspots: [
      { id: 'bridges', label: 'Bridges', pos: [0.25, 0.3, -0.31], nrm: [0, 0, -1], text: 'Seven hand-filed arches, Geneva striped.' },
      { id: 'balance', label: 'Balance', pos: [-0.46, -0.33, -0.14], nrm: [0, 0, -1], text: 'Three hertz, six beats a second, visible from the front.' },
      { id: 'plate', label: 'Main plate', pos: [0.45, -0.42, -0.09], nrm: [0, 0, -1], text: 'Skeletonised, 5.8 mm thin.' },
      { id: 'crystal', label: 'Crystal', pos: [0, 0.45, 0.32], nrm: [0, 0, 1], text: 'Sapphire, front and back, light passes through.' },
    ],
  },
];

export const byId = (id) => STUDIO.find((m) => m.id === id) || STUDIO[0];

export function defaultVariant(model) {
  const v = {};
  for (const g of model.groups) v[g.id] = g.options[0].id;
  return v;
}

export function optionOf(model, groupId, optId) {
  const g = model.groups.find((x) => x.id === groupId);
  return (g && g.options.find((o) => o.id === optId)) || g?.options[0] || null;
}

export function priceOf(model, variant) {
  let p = model.price;
  for (const g of model.groups) p += optionOf(model, g.id, variant?.[g.id])?.delta || 0;
  return p;
}

export const money = (n) => '$' + n.toLocaleString('en-US');
