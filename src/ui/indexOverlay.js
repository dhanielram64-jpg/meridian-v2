// Mobile full-screen index: focus trap, Esc, scrim close, aria-expanded (V2.1/V2.11).
// §32.4 — the Showcase index is the editorial Collection Index: five models, each with
// four chapter ticks (scroll-spy), Open in Studio and Compare. Markup is rendered from
// config so the numbers and prices can never drift from Studio/SPECS.
import { setOverlay } from './callouts.js';
import { MODELS } from '../config/showcase.js';
import { byId, defaultVariant, money, priceOf } from '../config/models.js';
import { SPECS } from '../config/specs.js';
import { originFrom, cssMs } from '../core/motion.js';

function renderList(list) {
  list.innerHTML = MODELS.map((mm, i) => {
    const st = byId(mm.id);
    const sp = SPECS[mm.id];
    const tag = document.querySelector(`[data-chapter="${mm.id}-1"] .ch-h`)?.textContent?.trim() || '';
    const price = money(priceOf(st, defaultVariant(st)));
    const ticks = [1, 2, 3, 4].map((c) =>
      `<button type="button" class="index-tick" data-index-tick data-model="${mm.id}" data-ch="${c}" aria-label="${mm.name}, chapter ${c}" aria-pressed="false">0${c}</button>`).join('');
    return `<li class="index-item" data-index-item="${mm.id}">
      <div class="index-item-head">
        <span class="mono index-num">${mm.num}</span>
        <button type="button" class="index-name display" data-model-jump="${i}">${mm.name}</button>
        <span class="mono index-price">from ${price}</span>
      </div>
      <p class="index-tag">${tag}</p>
      <p class="mono index-specs">Cal. ${sp.calibre} · ${sp.jewels} jewels · ${sp.vph.toLocaleString('en-US')} vph · ${sp.reserve} h reserve · ${sp.water}</p>
      <div class="index-item-foot">
        <span class="index-ticks" role="group" aria-label="${mm.name} chapters">${ticks}</span>
        <span class="index-cta">
          <button type="button" class="index-act" data-index-studio="${mm.id}">Open in Studio</button>
          <button type="button" class="index-act index-act--ghost" data-index-compare="${mm.id}">Compare</button>
        </span>
      </div>
    </li>`;
  }).join('');
}

export function initIndexOverlay({ onJumpModel, onJumpChapter, onOpenStudio, onCompare } = {}) {
  const html = document.documentElement;
  const btn = document.querySelector('[data-open-index]');
  const ov = document.querySelector('#index-overlay');
  if (!btn || !ov) return { sync() {}, setChapter() {} };
  const closeBtn = ov.querySelector('[data-close-index]');
  const modelsBox = ov.querySelector('[data-overlay-models]');
  const list = modelsBox?.querySelector('[data-index-list]');
  if (list) renderList(list);
  let lastFocus = null;
  let hideTimer = 0;

  const focusables = () =>
    [...ov.querySelectorAll('a[href], button:not([disabled])')].filter((el) => !el.closest('[hidden]'));

  function open() {
    lastFocus = document.activeElement;
    clearTimeout(hideTimer);
    ov.hidden = false;
    originFrom(ov, btn);
    ov.classList.add('is-entering');
    setTimeout(() => ov.classList.remove('is-entering'), cssMs('--dur-base', 280) + 120);
    btn.setAttribute('aria-expanded', 'true');
    html.classList.add('index-open');
    setOverlay('index', true);
    requestAnimationFrame(() => ov.classList.add('is-open'));
    (focusables()[0] || closeBtn)?.focus();
  }

  function close({ restore = true } = {}) {
    if (ov.hidden) return;
    btn.setAttribute('aria-expanded', 'false');
    html.classList.remove('index-open');
    setOverlay('index', false);
    ov.classList.remove('is-open');
    hideTimer = setTimeout(() => { ov.hidden = true; }, 280);
    if (restore) lastFocus?.focus?.();
  }

  // §32.4 scroll-spy: the story dispatches `meridian:chapter` on every chapter change.
  function setChapter(id) {
    if (!modelsBox) return;
    const m = /^([a-z]+)-([1-4])$/.exec(id || '');
    const model = m ? m[1] : '';
    const ch = m ? Number(m[2]) : 0;
    for (const el of modelsBox.querySelectorAll('[data-index-item]')) {
      const cur = el.dataset.indexItem === model;
      el.classList.toggle('is-current', cur);
      const nm = el.querySelector('[data-model-jump]');
      if (nm) { if (cur) nm.setAttribute('aria-current', 'true'); else nm.removeAttribute('aria-current'); }
    }
    for (const b of modelsBox.querySelectorAll('[data-index-tick]')) {
      const on = b.dataset.model === model && Number(b.dataset.ch) === ch;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('is-active', on);
    }
  }

  btn.addEventListener('click', open);
  closeBtn?.addEventListener('click', () => close());
  ov.addEventListener('click', (e) => {
    if (e.target === ov) close();
    if (e.target.closest('a[data-nav]')) close({ restore: false });
  });
  ov.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables();
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  modelsBox?.addEventListener('click', (e) => {
    const j = e.target.closest('[data-model-jump]');
    if (j) {
      const i = Number(j.dataset.modelJump);
      close({ restore: false });
      onJumpModel?.(i);
      return;
    }
    const t = e.target.closest('[data-index-tick]');
    if (t) {
      close({ restore: false });
      onJumpChapter?.(t.dataset.model, Number(t.dataset.ch));
      return;
    }
    const c = e.target.closest('[data-index-compare]');
    if (c) {
      onCompare?.(c.dataset.indexCompare, c);
      return;
    }
    const s = e.target.closest('[data-index-studio]');
    if (s) {
      close({ restore: false });
      onOpenStudio?.(s.dataset.indexStudio);
    }
  });
  window.addEventListener('meridian:chapter', (e) => setChapter(e.detail));

  return {
    open,
    close,
    isOpen: () => !ov.hidden,
    setChapter,
    sync(routeKey) {
      if (modelsBox) modelsBox.hidden = routeKey !== 'showcase';
      if (routeKey !== 'showcase') close({ restore: false });
    },
  };
}
