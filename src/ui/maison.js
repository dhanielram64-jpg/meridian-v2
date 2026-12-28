import { STUDIO } from '../config/models.js';
import { specEntry } from '../config/specs.js';

// §31 /maison — the editorial house page. The five cards come from specs.js, so the sheet is
// never typed twice.
export function initMaison() {
  const host = document.querySelector('[data-maison-calibres]');
  if (!host) return;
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
