import { byId, optionOf, money } from '../config/models.js';
import { trayItems, trayCount, setQty, removeItem, clearTray, subscribe } from './store.js';
import { setOverlay } from './callouts.js';
import { originFrom, cssMs } from '../core/motion.js';

// V2.18 Order Drawer: slide-over above the canvas, tray only, no network.
const DISCLAIMER =
  'MERIDIAN is a fictional house. No payment is taken and this site sends nothing; Request reservation only opens your own email app with a draft. Your tray stays in this browser.';

const chip = (it) => {
  const m = byId(it.modelId);
  return m.groups.map((g) => (optionOf(m, g.id, it.variant?.[g.id])?.label || '').toUpperCase()).join(' · ');
};

const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
};

export function initDrawer({ onOpen, onClose, onStudioLink, onCloseToStudio, onPrintDossier } = {}) {
  const root = el('div', 'tray-root');
  root.innerHTML = `
    <div class="tray-scrim" data-tray-close></div>
    <aside class="tray-panel" role="dialog" aria-modal="true" aria-labelledby="tray-title" hidden>
      <div class="tray-handle" aria-hidden="true"></div>
      <div class="tray-head">
        <div>
          <p class="kicker">ORDER DRAWER — RESERVATION</p>
          <h2 class="tray-title" id="tray-title">Your tray.</h2>
        </div>
        <button class="tray-close" type="button" data-tray-close aria-label="Close">Close
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>
        </button>
      </div>
      <div class="tray-body" data-tray-body></div>
      <div class="tray-foot" data-tray-foot></div>
    </aside>`;
  document.body.appendChild(root);
  const panel = root.querySelector('.tray-panel');
  const bodyEl = root.querySelector('[data-tray-body]');
  const footEl = root.querySelector('[data-tray-foot]');
  let open = false;
  let lastFocus = null;

  function summary() {
    const items = trayItems();
    const lines = items.map((it) => `${it.qty} × ${byId(it.modelId).name} — ${chip(it)} — ${money(it.price)}`);
    const total = items.reduce((s, it) => s + it.price * it.qty, 0);
    return { text: lines.join('\n') + `\nSubtotal: ${money(total)}`, total };
  }

  function render() {
    const items = trayItems();
    const total = items.reduce((s, it) => s + it.price * it.qty, 0);
    if (!items.length) {
      bodyEl.innerHTML = `<p class="tray-empty">Nothing on the tray yet.</p>
        <a class="arrow-link tray-studio-link" href="/studio" data-link>Open the studio →</a>`;
      footEl.innerHTML = '';
      return;
    }
    bodyEl.innerHTML = items
      .map((it, i) => {
        const m = byId(it.modelId);
        const thumb = it.thumb
          ? `<img class="tray-thumb-img" src="${it.thumb}" alt="" width="56" height="56" />`
          : `<span class="tray-thumb-fb" aria-hidden="true">${m.num}</span>`;
        return `<article class="tray-item">
          <span class="tray-thumb">${thumb}</span>
          <div class="tray-meta">
            <p class="tray-name">${m.name}</p>
            <p class="mono tray-chip">${chip(it)}</p>
            <p class="mono tray-price">${money(it.price)}</p>
            <div class="tray-row">
              <span class="tray-qty">
                <button type="button" class="tray-step" data-dec="${i}" aria-label="Decrease quantity">−</button>
                <span class="mono" aria-live="polite">${it.qty}</span>
                <button type="button" class="tray-step" data-inc="${i}" aria-label="Increase quantity">+</button>
              </span>
              <button type="button" class="mono tray-remove" data-rm="${i}">Remove</button>
            </div>
          </div>
        </article>`;
      })
      .join('');
    footEl.innerHTML = `
      <p class="tray-sub"><span>Subtotal</span><span class="mono">${money(total)}</span></p>
      <p class="mono tray-note">SHIPPING AND TAX ARE CONFIRMED BY THE ATELIER.</p>
      <button type="button" class="btn-primary" data-reserve>Request reservation →</button>
      <div class="tray-actions">
        <button type="button" class="mono tray-link" data-print>Print dossier</button>
        <button type="button" class="mono tray-link" data-copy>Copy summary</button>
        <span class="mono tray-copied" data-copied aria-live="polite"></span>
        <button type="button" class="mono tray-link" data-continue>Continue looking</button>
        <button type="button" class="mono tray-link" data-clear>Clear tray</button>
      </div>
      <p class="mono tray-disc">${DISCLAIMER}</p>`;
  }

  bodyEl.addEventListener('click', (e) => {
    if (e.target.closest('.tray-studio-link')) {
      close();
      onCloseToStudio?.();
    }
  });

  footEl.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.hasAttribute('data-clear')) clearTray();
    if (t.hasAttribute('data-continue')) close();
    if (t.hasAttribute('data-print')) onPrintDossier?.();
    if (t.hasAttribute('data-reserve')) {
      const s = summary();
      const subject = `MERIDIAN reservation — ${trayCount()} piece${trayCount() > 1 ? 's' : ''}`;
      location.href = `mailto:reserve@meridian.example?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(s.text)}`;
    }
    if (t.hasAttribute('data-copy')) {
      const text = summary().text;
      const status = (msg) => {
        const c = footEl.querySelector('[data-copied]');
        if (c) { c.textContent = msg; setTimeout(() => { if (c.isConnected) c.textContent = ''; }, 2000); }
      };
      const done = () => status('Copied.');
      const fallback = () => { fallbackCopy(text); status('Select above, then copy.'); };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
    }
  });

  bodyEl.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.hasAttribute('data-inc')) setQty(+t.dataset.inc, trayItems()[+t.dataset.inc].qty + 1);
    if (t.hasAttribute('data-dec')) setQty(+t.dataset.dec, trayItems()[+t.dataset.dec].qty - 1);
    if (t.hasAttribute('data-rm')) removeItem(+t.dataset.rm);
  });

  function fallbackCopy(text) {
    // ponytail: read-only <pre> + Select covers browsers that refuse clipboard writes
    if (footEl.querySelector('.tray-copyfallback')) return;
    const pre = el('pre', 'mono tray-copyfallback');
    pre.textContent = text;
    const btn = el('button', 'mono tray-link', 'Select');
    btn.type = 'button';
    btn.onclick = () => {
      const r = document.createRange();
      r.selectNodeContents(pre);
      getSelection().removeAllRanges();
      getSelection().addRange(r);
    };
    footEl.querySelector('[data-copy]')?.after(btn);
    btn.after(pre);
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-tray-close]')) close();
  });

  const focusables = () =>
    [...panel.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(
      (n) => n.offsetParent !== null
    );

  function onKey(e) {
    if (!open || document.documentElement.classList.contains('has-modal')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables();
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function openDrawer(trigger) {
    if (open) return;
    open = true;
    lastFocus = trigger || document.activeElement;
    render();
    panel.hidden = false;
    originFrom(panel, trigger || document.activeElement);
    root.classList.add('is-entering');
    setTimeout(() => root.classList.remove('is-entering'), cssMs('--dur-base', 280) + 120);
    setOverlay('tray', true);
    requestAnimationFrame(() => root.classList.add('is-open'));
    document.addEventListener('keydown', onKey);
    onOpen?.();
    setTimeout(() => panel.querySelector('[data-tray-close]')?.focus({ preventScroll: true }), 40);
  }

  function close() {
    if (!open) return;
    open = false;
    root.classList.remove('is-open');
    setOverlay('tray', false);
    document.removeEventListener('keydown', onKey);
    setTimeout(() => { if (!open) panel.hidden = true; }, 420);
    onClose?.();
    lastFocus?.focus?.({ preventScroll: true });
  }

  // swipe-down to close on the mobile handle
  let sy = 0;
  const handle = root.querySelector('.tray-handle');
  handle.addEventListener('pointerdown', (e) => { sy = e.clientY; handle.setPointerCapture(e.pointerId); });
  handle.addEventListener('pointerup', (e) => { if (e.clientY - sy > 60) close(); });

  subscribe((w) => { if (w === 'tray' && open) render(); });

  // FLIP snapshot (V2.16C): fly a canvas thumbnail into the first item row
  function flyThumb(fromRect, dataUrl) {
    const row = bodyEl.querySelector('.tray-item .tray-thumb');
    if (!row || !dataUrl || !fromRect) return;
    const to = row.getBoundingClientRect();
    const img = el('img', 'tray-fly');
    img.src = dataUrl;
    img.alt = '';
    Object.assign(img.style, {
      left: fromRect.left + 'px', top: fromRect.top + 'px',
      width: fromRect.width + 'px', height: fromRect.height + 'px',
    });
    document.body.appendChild(img);
    requestAnimationFrame(() => {
      img.style.transform = `translate(${to.left - fromRect.left}px, ${to.top - fromRect.top}px) scale(${to.width / fromRect.width})`;
    });
    setTimeout(() => img.remove(), 360);
  }

  return {
    open: openDrawer,
    close,
    isOpen: () => open,
    render,
    flyThumb,
    count: trayCount,
  };
}
