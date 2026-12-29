// §31 — spec sheet, the single source for Compare and the Dossier.
// Every number that DIMS already owns is read from there; nothing is re-typed.
import { DIMS } from './dims.js';
import { byId, priceOf, optionOf } from './models.js';

// Movement facts per model. Reserve hours match the copy already sold in index.html
// (Origin 42, Depth 60, Orbit 38, Split 48, Veil 42); the rest are design values.
export const SPECS = {
  origin: { calibre: 'M-01', jewels: 21, vph: 21600, reserve: 42, water: '50 m', crystal: 'Sapphire, front' },
  depth: { calibre: 'M-02', jewels: 25, vph: 28800, reserve: 60, water: '300 m', crystal: 'Sapphire, front' },
  orbit: { calibre: 'M-03', jewels: 23, vph: 21600, reserve: 38, water: '30 m', crystal: 'Sapphire, front' },
  split: { calibre: 'M-04', jewels: 27, vph: 28800, reserve: 48, water: '50 m', crystal: 'Sapphire, front' },
  veil: { calibre: 'M-05', jewels: 21, vph: 21600, reserve: 42, water: '30 m', crystal: 'Sapphire, front and back' },
};

// §33 S3: strap length is a choice, not a price change — it lives on the sheet, the card and the dossier.
export const STRAP_LENGTHS = { s: '150 mm', m: '160 mm', l: '170 mm' };

// Rows shown in the compare table, in order. `row` reads one model entry.
export const COMPARE_ROWS = [
  { key: 'price', label: 'Price', row: (e) => '$' + e.price.toLocaleString('en-US') },
  { key: 'case', label: 'Case', row: (e) => `${e.dims.caseDia} × ${e.dims.caseHeight} mm` },
  { key: 'l2l', label: 'Lug to lug', row: (e) => `${e.dims.lugToLug} mm` },
  { key: 'lug', label: 'Lug width', row: (e) => `${e.dims.lugWidth} mm` },
  { key: 'weight', label: 'Weight', row: (e) => `~${e.dims.weightEst} g` },
  { key: 'water', label: 'Water', row: (e) => e.spec.water },
  { key: 'calibre', label: 'Calibre', row: (e) => e.spec.calibre },
  { key: 'jewels', label: 'Jewels', row: (e) => String(e.spec.jewels) },
  { key: 'vph', label: 'Beat', row: (e) => `${e.spec.vph.toLocaleString('en-US')} vph` },
  { key: 'reserve', label: 'Reserve', row: (e) => `${e.spec.reserve} h` },
  { key: 'crystal', label: 'Crystal', row: (e) => e.spec.crystal },
  { key: 'variant', label: 'Chosen as', row: (e) => e.variantLabel },
];

// One resolved model: DIMS geometry + SPECS movement + the price of a variant.
export function specEntry(id, variant) {
  const m = byId(id);
  const variantLabel = m.groups
    .map((g) => optionOf(m, g.id, variant?.[g.id])?.label)
    .filter(Boolean)
    .join(' · ');
  return { id: m.id, name: m.name, num: m.num, price: priceOf(m, variant), dims: DIMS[m.id], spec: SPECS[m.id], variantLabel };
}

// Plain-text spec sheet, also the body of the Dossier download.
export function specText(entry, size) {
  const lines = COMPARE_ROWS.map((r) => `${r.label}: ${r.row(entry)}`);
  if (STRAP_LENGTHS[size]) lines.push(`Strap length: ${STRAP_LENGTHS[size]}`);
  return [`MERIDIAN ${entry.num} — ${entry.name}`, ...lines, '', 'A fictional watch. No order is placed by downloading this sheet.'].join('\n');
}
