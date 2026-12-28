import { byId, optionOf, money } from '../config/models.js';
import { trayItems } from './store.js';
import { createModal } from './modal.js';

// §31 Dossier: the tray, set on paper. Everything is local — no network, no order, no storage.
const WORDMARK = `<svg class="dossier-mark" viewBox="0 0 32 32" width="40" height="40" aria-hidden="true" focusable="false">
  <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" stroke-width="1"/>
  <circle cx="16" cy="16" r="11.5" fill="none" stroke="currentColor" stroke-width=".75" opacity=".5"/>
  <line x1="16" y1="2" x2="16" y2="30" stroke="currentColor" stroke-width=".9" opacity=".55"/>
  <path d="M10 21.5V11l6 7.5 6-7.5v10.5" fill="none" stroke="currentColor" stroke-width="1.5"/>
</svg>`;

const DISCLAIMER =
  'MERIDIAN is a fictional house. Every piece, calibre and price on this sheet is invented for a design and engineering study. No order is placed, no payment is taken and nothing is stored.';

function refCode() {
  const alphabet = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const bytes = new Uint8Array(4);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else for (let i = 0; i < 4; i++) bytes[i] = Math.floor(Math.random() * 256);
  return 'MER-' + [...bytes].map((n) => alphabet[n % alphabet.length]).join('');
}

export function initDossier() {
  const el = document.getElementById('dossier');
  if (!el) return { open() {}, close() {} };
  const sheet = el.querySelector('[data-dossier-sheet]');
  const printBtn = el.querySelector('[data-dossier-print]');
  const modal = createModal(el, 'dossier');

  const row = (it) => {
    const m = byId(it.modelId);
    const opts = m.groups.map((g) => optionOf(m, g.id, it.variant?.[g.id])?.label).filter(Boolean).join(' · ');
    return `<tr>
      <td><span class="mono dossier-num">${m.num}</span> ${m.name}</td>
      <td>${opts}</td>
      <td class="num">${it.qty}</td>
      <td class="num">${money(it.price)}</td>
      <td class="num">${money(it.price * it.qty)}</td>
    </tr>`;
  };

  el.__onOpen = () => {
    const items = trayItems();
    const total = items.reduce((sum, it) => sum + it.price * it.qty, 0);
    const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    sheet.innerHTML = `
      <header class="dossier-head">
        ${WORDMARK}
        <div>
          <p class="dossier-word">MERIDIAN</p>
          <p class="mono dossier-sub">HORLOGERIE — DOSSIER OF RESERVATION</p>
        </div>
      </header>
      <p class="mono dossier-meta"><span>${today}</span><span>REF ${refCode()}</span></p>
      <table class="dossier-table">
        <thead>
          <tr><th scope="col">Piece</th><th scope="col">Options</th><th scope="col">Qty</th><th scope="col">Unit</th><th scope="col">Line</th></tr>
        </thead>
        <tbody>${items.map(row).join('')}</tbody>
        <tfoot>
          <tr><th scope="row" colspan="4">Subtotal</th><td class="num">${money(total)}</td></tr>
        </tfoot>
      </table>
      <p class="dossier-note">A reservation draft. Shipping and tax are confirmed by the atelier.</p>
      <p class="mono dossier-disc">${DISCLAIMER}</p>`;
    printBtn.disabled = !items.length;
  };

  printBtn.addEventListener('click', () => { if (!printBtn.disabled) window.print(); });
  return { open: (t) => modal.open(t), close: modal.close };
}
