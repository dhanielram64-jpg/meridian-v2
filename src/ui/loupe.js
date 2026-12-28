// §29 Watchmaker's Loupe — a 2.5× magnifier drawn on a 2D canvas from the live WebGL frame.
// No second GL context: the studio world calls draw(renderer) from afterRender(), i.e. in the
// same tick as renderer.render(), while the drawing buffer is still readable.
import { clamp } from '../core/motion.js';
import { setOverlay } from './callouts.js';

export const LOUPE_ZOOM = 2.5;
const STEP = 16; // keyboard pan, px
const MARGIN = 8;

export function createLoupe({ view, viewer, box, canvas, partEl, toggle, hint, getWorld, getFocus, onOpen, onClose }) {
  const ctx = canvas.getContext('2d');
  const hintText = hint ? hint.textContent : '';
  let open = false;
  let cx = 0, cy = 0; // lens centre, viewport px
  let bg = '#EFEAE0'; // page field under the lens: the GL canvas is transparent outside the watch
  let drag = null; // { px, py, cx, cy } while a touch/pen drag is in flight
  let part = '';

  const radius = () => (box.offsetWidth || 200) / 2;

  function clampPos() {
    const r = viewer.getBoundingClientRect();
    const rad = radius() + MARGIN;
    cx = clamp(cx, r.left + rad, Math.max(r.left + rad, r.right - rad));
    cy = clamp(cy, r.top + rad, Math.max(r.top + rad, r.bottom - rad));
  }

  // Nearest visible hotspot under the lens, e.g. DIAL — empty when none is close.
  function pickPart() {
    let best = '', bd = radius() * 1.7;
    for (const b of document.querySelectorAll('.studio-spot')) {
      if (b.style.visibility === 'hidden') continue;
      const r = b.getBoundingClientRect();
      const d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy);
      if (d < bd) { bd = d; best = b.getAttribute('aria-label') || ''; }
    }
    setPart(best.toUpperCase());
  }

  function place() {
    clampPos();
    const rad = radius();
    box.style.transform = `translate(${(cx - rad).toFixed(1)}px, ${(cy - rad).toFixed(1)}px)`;
    pickPart();
  }

  function setPart(text) {
    const t = text || '';
    if (t === part) return;
    part = t;
    if (partEl) partEl.textContent = t;
  }

  function clear() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // Called by the studio world every rendered frame; a no-op while closed.
  function draw(renderer) {
    if (!open) return;
    const src = renderer.domElement;
    if (!src || !src.width || !src.height) return;
    const rect = src.getBoundingClientRect();
    const dpr = rect.width ? src.width / rect.width : 1;
    const size = canvas.width;
    const span = (canvas.clientWidth * dpr) / LOUPE_ZOOM; // source px sampled into the whole lens
    const sx = (cx - rect.left) * dpr - span / 2;
    const sy = (cy - rect.top) * dpr - span / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, sx, sy, span, span, 0, 0, size, size);
    ctx.restore();
  }

  function show() {
    if (open) return;
    open = true;
    const r = viewer.getBoundingClientRect();
    cx = r.left + r.width / 2;
    cy = r.top + r.height / 2;
    // §30 ronde 2: open over the watch, not over the middle of the empty viewer box
    const f = getFocus?.();
    if (f && isFinite(f.x) && isFinite(f.y)) { cx = f.x; cy = f.y; }
    bg = getComputedStyle(document.body).backgroundColor || bg;
    if (!bg || bg === 'rgba(0, 0, 0, 0)') bg = getComputedStyle(document.documentElement).getPropertyValue('--field').trim() || bg;
    box.hidden = false;
    view.dataset.loupe = 'on';
    toggle?.setAttribute('aria-pressed', 'true');
    if (hint) {
      hint.textContent = 'MOVE LOUPE · ESC TO CLOSE';
      hint.setAttribute('aria-hidden', 'false');
    }
    setPart('');
    place();
    getWorld()?.setLoupe?.(draw);
    setOverlay('loupe', true);
    onOpen?.();
  }

  function hide() {
    if (!open) return;
    open = false;
    drag = null;
    box.hidden = true;
    view.dataset.loupe = 'off';
    setOverlay('loupe', false);
    toggle?.setAttribute('aria-pressed', 'false');
    if (hint) {
      hint.textContent = hintText;
      hint.setAttribute('aria-hidden', 'true');
    }
    setPart('');
    clear();
    getWorld()?.setLoupe?.(null);
    onClose?.();
  }

  toggle?.addEventListener('click', () => (open ? hide() : show()));

  // Mouse: the lens follows the pointer. Touch/pen: drag moves the lens relative to the finger,
  // and the viewer never sees the gesture so the watch does not rotate.
  viewer.addEventListener(
    'pointerdown',
    (e) => {
      if (!open || e.target.closest('button')) return;
      e.stopPropagation();
      e.preventDefault();
      drag = { px: e.clientX, py: e.clientY, cx, cy };
      try { viewer.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
    },
    true
  );
  viewer.addEventListener(
    'pointermove',
    (e) => {
      if (!open) return;
      if (e.target.closest?.('button')) return;
      e.stopPropagation();
      if (e.pointerType === 'mouse' && !drag) {
        cx = e.clientX;
        cy = e.clientY;
        place();
        return;
      }
      if (drag) {
        cx = drag.cx + (e.clientX - drag.px);
        cy = drag.cy + (e.clientY - drag.py);
        place();
      }
    },
    true
  );
  const up = (e) => {
    if (!drag) return;
    drag = null;
    try { viewer.releasePointerCapture(e.pointerId); } catch { /* already released */ }
  };
  viewer.addEventListener('pointerup', up, true);
  viewer.addEventListener('pointercancel', up, true);

  // Keyboard: arrows pan the lens, Esc closes. Capture phase so the viewer's own arrow-key
  // rotation and its Esc hotspot handler never see these keys while the loupe is open.
  window.addEventListener(
    'keydown',
    (e) => {
      if (!open) return;
      const k = e.key;
      if (k === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        hide();
        toggle?.focus?.({ preventScroll: true });
        return;
      }
      const dx = k === 'ArrowLeft' ? -STEP : k === 'ArrowRight' ? STEP : 0;
      const dy = k === 'ArrowUp' ? -STEP : k === 'ArrowDown' ? STEP : 0;
      if (dx || dy) {
        e.preventDefault();
        e.stopPropagation();
        cx += dx;
        cy += dy;
        place();
      }
    },
    true
  );

  window.addEventListener('resize', () => { if (open) place(); });

  return { open: show, close: hide, isOpen: () => open, setPart, draw, center: () => ({ x: cx, y: cy, r: radius() }) };
}
