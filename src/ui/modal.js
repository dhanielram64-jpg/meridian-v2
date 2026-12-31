import { setOverlay } from './callouts.js';
import { originFrom, cssMs } from '../core/motion.js';

// §31 shared dialog: aria-modal pattern, focus trap, Esc + scrim close, focus back to trigger,
// and the callout layer yields while it is open.
export function createModal(el, name) {
  if (!el) return { open() {}, close() {}, isOpen: () => false };
  let open = false;
  let last = null;
  const focusables = () =>
    [...el.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')]
      .filter((n) => n.offsetParent !== null);

  function close() {
    if (!open) return;
    open = false;
    el.hidden = true;
    document.documentElement.classList.remove('has-modal');
    document.removeEventListener('keydown', onKey, true);
    setOverlay(name, false);
    el.__onClose?.();
    last?.focus?.({ preventScroll: true });
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const f = focusables();
    if (!f.length) { e.preventDefault(); return; }
    const first = f[0];
    const end = f[f.length - 1];
    const inside = el.contains(document.activeElement);
    if (e.shiftKey && (!inside || document.activeElement === first)) { e.preventDefault(); end.focus(); }
    else if (!e.shiftKey && (!inside || document.activeElement === end)) { e.preventDefault(); first.focus(); }
  }

  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-modal-close]')) close();
  });

  return {
    open(trigger) {
      if (open) return;
      open = true;
      last = trigger || document.activeElement;
      el.hidden = false;
      const box = el.querySelector('.modal-box') || el;
      originFrom(box, trigger || document.activeElement);
      el.classList.add('is-entering');
      setTimeout(() => el.classList.remove('is-entering'), cssMs('--dur-base', 280) + 120);
      document.documentElement.classList.add('has-modal');
      document.addEventListener('keydown', onKey, true);
      setOverlay(name, true);
      el.__onOpen?.();
      const target = el.querySelector('[data-autofocus]') || focusables()[0] || el.querySelector('.modal-box') || el;
      setTimeout(() => { if (open) target.focus({ preventScroll: true }); }, 30);
    },
    close,
    isOpen: () => open,
  };
}
