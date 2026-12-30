import { DIMS } from '../config/dims.js';
import { byId } from '../config/models.js';
import { fitCategory, fitReadout, fitVerdict, WRIST_MAX_CM, WRIST_MIN_CM } from '../core/fit.js';

// §31 Fit guide: a slider, a readout and a bar. Nothing is stored, nothing touches the camera or the price.
export function initFit(panelEl, getModelId, onWrist) {
  if (!panelEl) return { sync() {}, cm: () => 17 };
  let cm = 17;

  panelEl.innerHTML = `
    <button type="button" class="mono fit-toggle" data-fit-toggle aria-expanded="false" aria-controls="fit-body">Fit guide</button>
    <div class="fit-body" id="fit-body" hidden>
      <label class="mono fit-label" for="fit-wrist">Wrist circumference</label>
      <input class="fit-range" id="fit-wrist" data-fit-range type="range"
        min="${WRIST_MIN_CM}" max="${WRIST_MAX_CM}" step="1" value="${cm}" autocomplete="off" />
      <p class="mono fit-scale" aria-hidden="true"><span>${WRIST_MIN_CM} cm</span><span>${WRIST_MAX_CM} cm</span></p>
      <p class="mono fit-readout" data-fit-readout aria-live="polite"></p>
      <div class="fit-bar" aria-hidden="true"><span class="fit-bar-fill" data-fit-bar></span></div>
      <p class="mono fit-note" data-fit-note></p>
    </div>`;

  const toggle = panelEl.querySelector('[data-fit-toggle]');
  const body = panelEl.querySelector('#fit-body');
  const range = panelEl.querySelector('[data-fit-range]');
  const readout = panelEl.querySelector('[data-fit-readout]');
  const bar = panelEl.querySelector('[data-fit-bar]');
  const note = panelEl.querySelector('[data-fit-note]');

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    body.hidden = open;
  });

  function sync() {
    const id = getModelId();
    const d = DIMS[id];
    if (!d) return;
    const { ratio, category } = fitCategory(d.caseDia, cm);
    readout.textContent = fitReadout(d.caseDia, cm);
    panelEl.dataset.fitCategory = category;
    bar.style.width = Math.min(100, Math.round(ratio * 100)) + '%';
    range.setAttribute('aria-valuetext', `${cm} centimetres`);
    note.textContent = `${byId(id).name}: ${fitVerdict(d.lugToLug, cm * 10).note}`;
  }

  range.addEventListener('input', () => {
    cm = Math.min(WRIST_MAX_CM, Math.max(WRIST_MIN_CM, Math.round(Number(range.value) || 17)));
    sync();
    onWrist?.(cm); // §34: the try-on wrist follows the fit guide
  });

  sync();
  return { sync, cm: () => cm };
}
