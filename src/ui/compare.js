import { STUDIO, byId, money } from '../config/models.js';
import { COMPARE_ROWS, specEntry } from '../config/specs.js';
import { getSelected } from '../core/session.js';
import { variantOf, subscribe } from './store.js';
import { createModal } from './modal.js';

// §31 Compare: a dialog, not a route. Pick up to three pieces and read their spec rows side by
// side. Pure DOM from specs.js — the canvas is never re-rendered or touched.
const MAX = 3;

export function initCompare() {
  const el = document.getElementById('compare');
  if (!el) return { open() {}, close() {} };
  const picksEl = el.querySelector('[data-compare-picks]');
  const cardsEl = el.querySelector('[data-compare-cards]');
  const hintEl = el.querySelector('[data-compare-hint]');
  const clearEl = el.querySelector('[data-compare-clear]');
  const modal = createModal(el, 'compare');
  let picks = [];

  const entry = (id) => specEntry(id, variantOf(id));

  function render() {
    picksEl.innerHTML = STUDIO.map((m) => {
      const on = picks.includes(m.id);
      return `<button type="button" class="compare-pick${on ? ' is-on' : ''}" data-compare-pick="${m.id}"
        aria-pressed="${on}" ${!on && picks.length >= MAX ? 'disabled' : ''}>
        <span class="mono compare-pick-num">${m.num}</span><span class="compare-pick-name">${m.name}</span>
      </button>`;
    }).join('');
    if (clearEl) clearEl.disabled = !picks.length;
    if (hintEl) {
      hintEl.textContent = picks.length
        ? `${picks.length} of ${MAX} chosen`
        : `Choose up to ${MAX} pieces to compare.`;
    }
    if (!picks.length) {
      cardsEl.innerHTML = '<p class="compare-empty mono">Nothing chosen yet. The five pieces are above.</p>';
      return;
    }
    cardsEl.innerHTML = picks.map((id) => {
      const e = entry(id);
      const rows = COMPARE_ROWS.filter((r) => r.key !== 'price')
        .map((r) => `<tr><th scope="row">${r.label}</th><td>${r.row(e)}</td></tr>`)
        .join('');
      return `<article class="compare-card">
        <header class="compare-card-head">
          <p class="mono compare-card-num">${e.num}</p>
          <h3 class="display compare-card-name">${e.name}</h3>
          <p class="compare-card-price">${money(e.price)}</p>
        </header>
        <table class="compare-table"><tbody>${rows}</tbody></table>
        <a class="mono compare-card-link" href="/studio?model=${e.id}" data-compare-studio="${e.id}" data-link>Open in Studio <span aria-hidden="true">→</span></a>
      </article>`;
    }).join('');
  }

  el.addEventListener('click', (event) => {
    const pick = event.target.closest('[data-compare-pick]');
    if (pick && !pick.disabled) {
      const id = pick.dataset.comparePick;
      if (picks.includes(id)) picks = picks.filter((p) => p !== id);
      else if (picks.length < MAX) picks = [...picks, id];
      render();
      return;
    }
    if (event.target.closest('[data-compare-clear]')) {
      picks = [];
      render();
      return;
    }
    if (event.target.closest('[data-compare-studio]')) modal.close(); // the router handles the link
  });

  el.__onOpen = () => {
    if (!picks.length) picks = [getSelected()].filter((id) => byId(id)?.id === id);
    render();
  };
  subscribe((what) => { if (what === 'variant' && modal.isOpen()) render(); });
  render();
  return {
    open: (t, pick) => { if (pick && byId(pick)?.id === pick) picks = [pick]; modal.open(t); },
    close: modal.close,
  };
}
