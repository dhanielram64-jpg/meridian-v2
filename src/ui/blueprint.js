// §30a blueprint line-art: SVG drawn from DIMS (no images), mounted into [data-blueprint].
import { DIMS } from '../config/dims.js';

const f1 = (n) => n.toFixed(1);

export function blueprintSVG(id = 'origin') {
  const d = DIMS[id];
  if (!d) return '';
  const s = 2 * 1.52; // scene px per mm inside the 320x220 viewBox
  const r = (d.caseDia * s) / 2;
  const cx = 160, cy = 104;
  const l2l = d.lugToLug * s;
  const lugY = l2l / 2;
  const lugW = d.lugWidth * s * 0.62;
  const hH = d.caseHeight * 2.2;
  const ink = 'currentColor';
  return `<svg viewBox="0 0 320 220" role="img" aria-label="Technical drawing, ${d.caseDia} millimetres" fill="none" stroke="${ink}" stroke-width="0.8" font-family="ui-monospace, monospace" font-size="7" fill-opacity="0.9">
    <g opacity="0.9">
      <circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}"/>
      <circle cx="${cx}" cy="${cy}" r="${(r - 7).toFixed(1)}" stroke-dasharray="2 2" opacity="0.55"/>
      <rect x="${(cx - lugW / 2).toFixed(1)}" y="${(cy - lugY - 8).toFixed(1)}" width="${lugW.toFixed(1)}" height="16" rx="2"/>
      <rect x="${(cx - lugW / 2).toFixed(1)}" y="${(cy + lugY - 8).toFixed(1)}" width="${lugW.toFixed(1)}" height="16" rx="2"/>
      <rect x="${(cx + r - 1).toFixed(1)}" y="${(cy - 4.5).toFixed(1)}" width="16" height="9" rx="1.5"/>
      <path d="M ${cx - r} ${cy} H ${cx + r} M ${cx} ${cy - r} V ${cy + r}" stroke-dasharray="1 3" opacity="0.5"/>
    </g>
    <g opacity="0.85">
      <path d="M ${cx - r} 18 H ${cx + r} M ${cx - r} 14 V 22 M ${cx + r} 14 V 22"/>
      <text x="${cx}" y="12" text-anchor="middle" stroke="none" fill="${ink}">Ø${f1(d.caseDia)}</text>
      <path d="M 268 ${cy - hH / 2} V ${cy + hH / 2} M 264 ${cy - hH / 2} H 272 M 264 ${cy + hH / 2} H 272"/>
      <text x="276" y="${cy}" stroke="none" fill="${ink}">${f1(d.caseHeight)}</text>
      <path d="M 36 ${cy - lugY} V ${cy + lugY} M 32 ${cy - lugY} H 40 M 32 ${cy + lugY} H 40"/>
      <text x="51" y="${cy}" text-anchor="middle" stroke="none" fill="${ink}">L2L ${f1(d.lugToLug)}</text>
      <text x="${cx}" y="212" text-anchor="middle" stroke="none" fill="${ink}">${f1(d.lugWidth)} mm lug · ${f1(d.crystalDome)} dome · ${f1(d.weightEst)} g est.</text>
    </g>
  </svg>`;
}

export function mountBlueprints() {
  for (const el of document.querySelectorAll('[data-blueprint]')) {
    const id = el.dataset.blueprint || 'origin';
    const svg = blueprintSVG(id);
    if (svg) el.innerHTML = svg;
  }
}
