import { STUDIO } from '../config/models.js';
import { createModal } from './modal.js';

// §31 C2 — keyboard shortcuts (1–5, ← →, ?) and one polite live region. Nothing here changes
// the camera, the price, or the stored variant: it only moves the selection people already have.
export function initA11y({ router, studio }) {
  const html = document.documentElement;
  const live = document.getElementById('sr-live');
  // synchronous: the clear-then-timeout pattern lost the announcement while the main thread was busy
  // (asserted by gate 19 right after the keypress)
  const say = (msg) => { if (live) live.textContent = msg; };

  function pick(id) {
    const m = STUDIO.find((x) => x.id === id);
    if (!m) return;
    if (router.current() === 'studio') {
      studio.select(id);
      say(`${m.num} ${m.name} selected`);
      return;
    }
    router.navigate(`/?model=${id}`);
    say(`${m.num} ${m.name}`);
  }

  function step(dir) {
    const cur = router.current() === 'studio' ? studio.current() : new URLSearchParams(location.search).get('model');
    const i = Math.max(0, STUDIO.findIndex((m) => m.id === cur));
    const next = STUDIO[(i + dir + STUDIO.length) % STUDIO.length];
    pick(next.id);
  }

  // The ? sheet is built here so the page keeps a single dialog owner.
  const keysEl = document.createElement('div');
  keysEl.className = 'modal';
  keysEl.id = 'keys';
  keysEl.hidden = true;
  keysEl.setAttribute('role', 'dialog');
  keysEl.setAttribute('aria-modal', 'true');
  keysEl.setAttribute('aria-labelledby', 'keys-title');
  keysEl.innerHTML = `<div class="modal-scrim" data-modal-close></div>
    <div class="modal-box">
      <button type="button" class="modal-close" data-modal-close aria-label="Close shortcuts">×</button>
      <header class="modal-head">
        <p class="mono modal-kicker">KEYBOARD</p>
        <h2 id="keys-title" class="display modal-title">Shortcuts.</h2>
      </header>
      <dl class="keys-list">
        <div><dt class="mono">1 – 5</dt><dd>Choose a piece</dd></div>
        <div><dt class="mono">← →</dt><dd>Step to the previous or next piece</dd></div>
        <div><dt class="mono">?</dt><dd>This sheet</dd></div>
        <div><dt class="mono">Esc</dt><dd>Close a dialog, the tray or the index</dd></div>
      </dl>
    </div>`;
  document.body.appendChild(keysEl);
  const keysModal = createModal(keysEl, 'keys');

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (html.classList.contains('has-modal')) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key === '?') {
      e.preventDefault();
      keysModal.open(document.activeElement);
      return;
    }
    if (html.classList.contains('tray-open') || html.classList.contains('index-open')) return;
    if (router.current() === 'atelier') return; // §33 A1: 1–7 drive the bench rail there
    if (e.key >= '1' && e.key <= '5') {
      e.preventDefault();
      pick(STUDIO[Number(e.key) - 1].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    }
  });

  return { say };
}
