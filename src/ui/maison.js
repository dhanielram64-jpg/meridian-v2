import { STUDIO } from '../config/models.js';
import { specEntry } from '../config/specs.js';
import { THEMES } from '../core/theme.js';
import { colophonStats } from '../config/colophon.js';

// §31 /maison — the editorial house page. The five cards come from specs.js, so the sheet is
// never typed twice. §33 adds the living colophon: stills captions, swatches, specimens,
// the monogram grid and the truthful "By the numbers" block from config/colophon.js.
const SWATCHES = [
  ['origin', 'Origin'],
  ['depth', 'Depth'],
  ['orbit', 'Orbit'],
  ['split', 'Split'],
  ['veil', 'Veil'],
  ['atelier', 'Atelier'],
];

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch { /* clipboard blocked — fall through */ }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

export function initMaison() {
  const host = document.querySelector('[data-maison-calibres]');
  if (host) {
    host.innerHTML = STUDIO.map((m) => {
      const e = specEntry(m.id);
      const s = e.spec;
      return `<article class="maison-card">
      <p class="mono maison-card-num">${e.num} · ${s.calibre}</p>
      <h3 class="display maison-card-name"><a href="/?model=${m.id}" data-nav="showcase">${e.name}</a></h3>
      <p class="maison-card-cal">${s.jewels} jewels — ${s.vph.toLocaleString('en-US')} vph — ${s.reserve} h reserve</p>
      <dl class="maison-card-spec">
        <div><dt>Case</dt><dd>${e.dims.caseDia} × ${e.dims.caseHeight} mm</dd></div>
        <div><dt>Water</dt><dd>${s.water}</dd></div>
        <div><dt>From</dt><dd>$${e.price.toLocaleString('en-US')}</dd></div>
      </dl>
      <a class="mono maison-card-link" href="/?model=${m.id}" data-nav="showcase">See it in the light <span aria-hidden="true">→</span></a>
    </article>`;
    }).join('');
  }

  /* §33 M3: "By the numbers" — every figure comes from config/colophon.js, checked by smoke. */
  const stats = document.querySelector('[data-maison-stats]');
  if (stats) {
    stats.innerHTML = colophonStats()
      .map(
        (s) => `<div class="maison-stat">
        <dt class="mono maison-stat-label">${s.label}</dt>
        <dd><span class="display maison-stat-n">${s.n}</span><span class="maison-stat-note">${s.note}</span></dd>
      </div>`
      )
      .join('');
  }

  /* §33 M2a: six palette swatches — click or Enter copies the field hex, status says so. */
  const swatches = document.querySelector('[data-maison-swatches]');
  const status = document.querySelector('[data-maison-status]');
  let statusTimer = 0;
  if (swatches) {
    swatches.innerHTML = SWATCHES.map(([id, name]) => {
      const t = THEMES[id];
      if (!t) return '';
      return `<li><button type="button" class="maison-swatch" data-swatch="${id}" data-hex="${t.css.field}" aria-label="Copy ${name} field ${t.css.field}">
        <span class="swatch-chip" style="background:${t.css.field}" aria-hidden="true"></span>
        <span class="mono swatch-name">${name}</span>
        <span class="mono swatch-hex">${t.css.field}</span>
      </button></li>`;
    }).join('');
    swatches.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-swatch]');
      if (!b) return;
      const hex = b.dataset.hex;
      const ok = await copyText(hex);
      if (!status) return;
      status.textContent = ok ? `Copied · ${hex}` : `Copy blocked · ${hex}`;
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => { status.textContent = ''; }, 1600);
    });
  }

  /* §33 M2c: monogram construction grid on/off. */
  const mark = document.querySelector('[data-mark]');
  const gridBtn = document.querySelector('[data-mark-grid]');
  gridBtn?.addEventListener('click', () => {
    const on = gridBtn.getAttribute('aria-pressed') !== 'true';
    gridBtn.setAttribute('aria-pressed', String(on));
    mark?.classList.toggle('is-grid', on);
  });
}
