// Mobile full-screen index: focus trap, Esc, scrim close, aria-expanded (V2.1/V2.11).
import { setOverlay } from './callouts.js';
export function initIndexOverlay({ onJumpModel } = {}) {
  const html = document.documentElement;
  const btn = document.querySelector('[data-open-index]');
  const ov = document.querySelector('#index-overlay');
  if (!btn || !ov) return { sync() {} };
  const closeBtn = ov.querySelector('[data-close-index]');
  const modelsBox = ov.querySelector('[data-overlay-models]');
  let lastFocus = null;
  let hideTimer = 0;

  const focusables = () =>
    [...ov.querySelectorAll('a[href], button:not([disabled])')].filter((el) => !el.closest('[hidden]'));

  function open() {
    lastFocus = document.activeElement;
    clearTimeout(hideTimer);
    ov.hidden = false;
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
  ov.querySelectorAll('[data-model-jump]').forEach((b) => {
    b.addEventListener('click', () => {
      const i = Number(b.dataset.modelJump);
      close({ restore: false });
      onJumpModel?.(i);
    });
  });

  return {
    open,
    close,
    isOpen: () => !ov.hidden,
    sync(routeKey) {
      if (modelsBox) modelsBox.hidden = routeKey !== 'showcase';
      if (routeKey !== 'showcase') close({ restore: false });
    },
  };
}
