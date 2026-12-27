import { STUDIO, byId, optionOf, priceOf, money } from '../config/models.js';
import { variantOf, setVariantOption, resetVariant, addToTray, subscribe } from './store.js';
import { getSelected, setSelected } from '../core/session.js';
import { applyStudioAccent } from '../core/theme.js';

// V2.17 Studio page controller: tabs, swatches, hotspots, reserve. 3D lives in gl/worlds/studio.js.
export function initStudio({ getWorld, drawer, scroll }) {
  const view = document.querySelector('.view--studio');
  if (!view) return { enter() {}, leave() {} };
  const tabsEl = view.querySelector('[data-studio-models]');
  const panelEl = view.querySelector('[data-studio-panel]');
  const spotsEl = view.querySelector('[data-studio-hotspots]');
  const dragEl = view.querySelector('[data-studio-drag]');
  const cardEl = view.querySelector('[data-studio-card]');
  let current = getSelected();
  let openSpot = null;
  let raf = 0;
  let active = false;

  tabsEl.innerHTML = STUDIO.map(
    (m) => `<button type="button" class="studio-tab" data-model="${m.id}" aria-pressed="false">${m.num} ${m.name}</button>`
  ).join('');

  function price() {
    return priceOf(byId(current), variantOf(current));
  }

  function renderPanel() {
    const m = byId(current);
    const v = variantOf(current);
    panelEl.innerHTML = `
      <div class="studio-panel-head">
        <p class="kicker studio-name">${m.num} — ${m.name.toUpperCase()}</p>
        <p class="studio-price" aria-live="polite" data-studio-price>${money(price())}</p>
      </div>
      ${m.groups
        .map(
          (g) => `<fieldset class="studio-group">
            <legend class="mono">${g.label}</legend>
            <div class="studio-opts">
              ${g.options
                .map(
                  (o) => `<button type="button" class="studio-opt" data-group="${g.id}" data-opt="${o.id}"
                    aria-pressed="${v[g.id] === o.id}">
                    <span class="studio-swatch" style="--sw:${o.swatch}"></span>
                    <span class="studio-opt-label">${o.label}${o.delta ? ` +${money(o.delta)}` : ''}</span>
                  </button>`
                )
                .join('')}
            </div>
          </fieldset>`
        )
        .join('')}
      <div class="studio-cta">
        <button type="button" class="btn-primary" data-reserve>Reserve this piece — <span data-reserve-price>${money(price())}</span></button>
        <button type="button" class="mono studio-reset" data-reset>Reset to standard</button>
      </div>`;
    for (const t of tabsEl.querySelectorAll('.studio-tab')) {
      const on = t.dataset.model === current;
      t.setAttribute('aria-pressed', String(on));
      if (on) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    }
    renderSpots();
  }

  function renderSpots() {
    const m = byId(current);
    spotsEl.innerHTML = m.hotspots
      .map(
        (h) => `<button type="button" class="studio-spot" data-spot="${h.id}" aria-label="${h.label}">
          <span class="studio-dot" aria-hidden="true"></span>
          <span class="mono studio-spot-label">${h.label}</span>
        </button>`
      )
      .join('');
    openSpot = null;
    cardEl.hidden = true;
    delete view.dataset.focus;
    view.classList.remove('is-focus');
    dragEl.classList.remove('is-focus');
    getWorld()?.blurSpot?.();
  }

  function showCard(id) {
    const h = byId(current).hotspots.find((x) => x.id === id);
    if (!h) return;
    openSpot = id;
    cardEl.innerHTML = `<p class="studio-card-title">${h.label}</p><p class="studio-card-text">${h.text}</p>`;
    cardEl.hidden = false;
    view.dataset.focus = id;
    view.classList.add('is-focus');
    dragEl.classList.add('is-focus');
    getWorld()?.focusSpot?.(id);
  }

  function hideCard() {
    openSpot = null;
    cardEl.hidden = true;
    delete view.dataset.focus;
    view.classList.remove('is-focus');
    dragEl.classList.remove('is-focus');
    getWorld()?.blurSpot?.();
  }

  function syncWorld(instant = false) {
    const w = getWorld();
    if (!w) return;
    boundWorld = w;
    w.select?.(current, { instant });
    w.applyVariant?.(current, variantOf(current));
  }

  tabsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-model]');
    if (!b || b.dataset.model === current) return;
    current = b.dataset.model;
    setSelected(current);
    applyStudioAccent(current);
    renderPanel();
    syncWorld(false);
  });

  panelEl.addEventListener('click', (e) => {
    const o = e.target.closest('.studio-opt');
    if (o) {
      setVariantOption(current, o.dataset.group, o.dataset.opt);
      return;
    }
    if (e.target.closest('[data-reset]')) {
      resetVariant(current);
      return;
    }
    const res = e.target.closest('[data-reserve]');
    if (res) {
      const m = byId(current);
      const v = variantOf(current);
      const snap = getWorld()?.snapshot?.();
      addToTray({ modelId: current, variant: v, price: priceOf(m, v), qty: 1, thumb: snap });
      const r = dragEl.getBoundingClientRect();
      drawer.open(res);
      if (snap && !scroll.reduced) drawer.flyThumb({ left: r.left + r.width * 0.25, top: r.top + r.height * 0.25, width: r.width * 0.5, height: r.height * 0.5 }, snap);
    }
  });

  spotsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-spot]');
    if (!b) return;
    if (openSpot === b.dataset.spot) hideCard();
    else showCard(b.dataset.spot);
  });
  document.addEventListener('keydown', (e) => {
    if (active && e.key === 'Escape' && openSpot) hideCard();
  });

  /* ---------- 360 rotation: pointer drag + keyboard (V2.17) ---------- */
  let down = false, lx = 0, ly = 0, lastT = 0;
  dragEl.addEventListener('pointerdown', (e) => {
    if (openSpot) hideCard();
    down = true;
    lx = e.clientX; ly = e.clientY; lastT = performance.now();
    dragEl.setPointerCapture(e.pointerId);
    dragEl.classList.add('is-dragging');
  });
  dragEl.addEventListener('pointermove', (e) => {
    if (!down) return;
    const w = getWorld();
    w?.spin?.((e.clientX - lx) * 0.008, (e.clientY - ly) * 0.006);
    lx = e.clientX; ly = e.clientY;
  });
  const up = (e) => {
    if (!down) return;
    down = false;
    dragEl.classList.remove('is-dragging');
    try { dragEl.releasePointerCapture(e.pointerId); } catch { /* already released */ }
  };
  dragEl.addEventListener('pointerup', up);
  dragEl.addEventListener('pointercancel', up);

  dragEl.addEventListener('keydown', (e) => {
    const w = getWorld();
    if (!w) return;
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
      e.preventDefault();
      const dx = k === 'ArrowLeft' ? -15 : k === 'ArrowRight' ? 15 : 0;
      const dy = k === 'ArrowUp' ? -10 : k === 'ArrowDown' ? 10 : 0;
      w.nudge?.((dx * Math.PI) / 180, (dy * Math.PI) / 180);
    }
  });

  // audit hook: reset the idle turntable to the default pose before full-UI shots
  window.addEventListener('studio-reset', () => getWorld()?.resetView?.());

  /* ---------- hotspot projection loop (only while the studio is on screen) ---------- */
  let boundWorld = null;
  function tick() {
    if (!active) return;
    raf = requestAnimationFrame(tick);
    const w = getWorld();
    if (!w?.projectHotspots) return;
    if (w !== boundWorld) syncWorld(false); // world arrived after the route event (lazy load)
    const list = w.projectHotspots();
    window.__st = list; // TMPDBG
    for (const p of list) {
      const b = spotsEl.querySelector(`[data-spot="${p.id}"]`);
      if (!b) continue;
      if (!p.visible) { b.style.visibility = 'hidden'; continue; }
      b.style.visibility = 'visible';
      b.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      b.classList.toggle('is-open', openSpot === p.id);
      const lab = b.querySelector('.studio-spot-label');
      if (lab) lab.hidden = !(openSpot === p.id || document.activeElement === b);
    }
    if (openSpot) {
      const p = list.find((x) => x.id === openSpot);
      if (p && p.visible) {
        cardEl.hidden = false;
        // V2.20 keep the card inside the viewport (8px margin; CSS margin 26px offsets the box)
        const pad = 26, gap = 8;
        const cw = cardEl.offsetWidth || 200, chh = cardEl.offsetHeight || 60;
        const minX = gap - pad, minY = gap - pad;
        const maxX = Math.max(minX, innerWidth - gap - pad - cw);
        const maxY = Math.max(minY, innerHeight - gap - pad - chh);
        const x = Math.min(Math.max(p.x, minX), maxX);
        const y = Math.min(Math.max(p.y, minY), maxY);
        cardEl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      } else cardEl.hidden = true;
    }
  }

  subscribe((what) => {
    if (what === 'variant' && active) {
      const pr = price();
      const pe = panelEl.querySelector('[data-studio-price]');
      if (pe) pe.textContent = money(pr);
      const rp = panelEl.querySelector('[data-reserve-price]');
      if (rp) rp.textContent = money(pr);
      for (const b of panelEl.querySelectorAll('.studio-opt')) {
        b.setAttribute('aria-pressed', String(variantOf(current)[b.dataset.group] === b.dataset.opt));
      }
      getWorld()?.applyVariant?.(current, variantOf(current));
    }
  });

  return {
    enter() {
      active = true;
      current = getSelected();
      applyStudioAccent(current);
      boundWorld = null;
      renderPanel();
      syncWorld(false);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    },
    leave() {
      active = false;
      cancelAnimationFrame(raf);
      hideCard();
    },
    current: () => current,
    select(id) {
      if (!byId(id)) return;
      current = id;
      setSelected(id);
      applyStudioAccent(id);
      if (active) { renderPanel(); syncWorld(false); }
    },
    optionOf,
  };
}
