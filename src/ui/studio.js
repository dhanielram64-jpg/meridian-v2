import { STUDIO, byId, optionOf, priceOf, money } from '../config/models.js';
import { variantOf, setVariantOption, resetVariant, addToTray, subscribe } from './store.js';
import { getSelected, setSelected } from '../core/session.js';
import { applyStudioAccent } from '../core/theme.js';
import { clockNow, parseStudioQuery, buildStudioQuery } from '../core/horology.js';
import { prefersReducedMotion } from '../core/motion.js';
import { createLoupe } from './loupe.js';
import { initFit } from './fit.js';
import { specEntry, specText } from '../config/specs.js';

// V2.17 Studio page controller: tabs, swatches, hotspots, reserve. 3D lives in gl/worlds/studio.js.
export function initStudio({ getWorld, drawer, scroll, compare }) {
  const view = document.querySelector('.view--studio');
  if (!view) return { enter() {}, leave() {} };
  const tabsEl = view.querySelector('[data-studio-models]');
  const panelEl = view.querySelector('[data-studio-panel]');
  const spotsEl = view.querySelector('[data-studio-hotspots]');
  const dragEl = view.querySelector('[data-studio-drag]');
  const cardEl = view.querySelector('[data-studio-card]');
  const fit = initFit(view.querySelector('[data-studio-fit]'), () => current);
  const timeEl = view.querySelector('[data-live-time]');
  const chronoEl = view.querySelector('[data-chrono-controls]');
  const readoutEl = view.querySelector('[data-chrono-readout]');
  let current = getSelected();
  let openSpot = null;
  let raf = 0;
  let active = false;

  /* ---------- §29 live time + Studio chronograph (Split only) ---------- */
  const hms = (sec) => [Math.floor(sec / 3600) % 24, Math.floor(sec / 60) % 60, Math.floor(sec % 60)].map((n) => String(n).padStart(2, '0')).join(':');
  const fmtChrono = (ms) => {
    const t = Math.max(0, ms) / 1000;
    return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}.${Math.floor((t * 10) % 10)}`;
  };
  let lastTimeSec = -1;
  let lastReadout = 0;
  const chrono = { running: false, ms: 0, last: 0 };
  const pulses = { top: 0, bottom: 0 }; // press timestamps; reduced motion never pulses
  function renderChrono() { if (readoutEl) readoutEl.textContent = fmtChrono(chrono.ms); }
  function resetChrono() {
    chrono.running = false;
    chrono.ms = 0;
    chrono.last = 0;
    pulses.top = 0;
    pulses.bottom = 0;
    renderChrono();
    getWorld()?.setChrono?.({ s: 0, top: 0, bottom: 0 });
  }
  function chronoStart() {
    if (chrono.running) return;
    chrono.running = true;
    chrono.last = performance.now();
    if (!prefersReducedMotion()) pulses.top = chrono.last;
    getWorld()?.setChrono?.({ s: chrono.ms / 1000, top: 1, bottom: 0 });
  }
  function chronoStop() {
    if (!chrono.running) return;
    chrono.running = false;
    if (!prefersReducedMotion()) pulses.bottom = performance.now();
    renderChrono();
  }
  function pulse(ts, now) {
    const dt = now - ts;
    if (!ts || dt > 160) return 0;
    return dt < 40 ? dt / 40 : Math.max(0, 1 - (dt - 40) / 120);
  }
  function tickChrono(now) {
    if (current !== 'split') return;
    if (chrono.running) {
      chrono.ms += Math.max(0, now - chrono.last);
      chrono.last = now;
    }
    if (now - lastReadout > 100 || !chrono.running) {
      lastReadout = now;
      renderChrono();
    }
    getWorld()?.setChrono?.({ s: chrono.ms / 1000, top: pulse(pulses.top, now), bottom: pulse(pulses.bottom, now) });
  }

  /* ---------- §29 Watchmaker's Loupe ---------- */
  // ponytail: Studio has no callout layer (callouts live in Showcase/Atelier), so the loupe has
  // nothing to suspend; add a setActive(false) hook here when Studio gains callouts.
  const loupe = createLoupe({
    view,
    viewer: dragEl,
    box: view.querySelector('.loupe'),
    canvas: view.querySelector('.loupe-lens'),
    partEl: view.querySelector('[data-loupe-part]'),
    toggle: view.querySelector('[data-loupe-toggle]'),
    hint: dragEl.querySelector('.studio-viewer-hint'),
    getWorld,
    // §30 ronde 2: mean of the projected part hotspots = the watch on screen (the lens opened at
    // the middle of the viewer box, which is empty page next to the watch)
    getFocus: () => {
      const sp = (getWorld()?.projectHotspots?.() || []).filter((s) => isFinite(s.x) && isFinite(s.y));
      if (!sp.length) return null;
      const vis = sp.filter((s) => s.visible);
      const use = vis.length ? vis : sp;
      return { x: use.reduce((a, s) => a + s.x, 0) / use.length, y: use.reduce((a, s) => a + s.y, 0) / use.length };
    },
    onOpen: () => { hideCard(); },
  });
  const closeLoupe = () => loupe.close();

  /* ---------- §29 deep-linkable Studio state ---------- */
  function syncUrl() {
    if (!active) return;
    history.replaceState({ key: 'studio' }, '', '/studio?' + buildStudioQuery(current, variantOf(current)));
  }
  function applyQuery() {
    const q = parseStudioQuery(location.search);
    if (!q) return false;
    current = q.model;
    setSelected(q.model);
    for (const g in q.variant) setVariantOption(q.model, g, q.variant[g]);
    applyStudioAccent(q.model);
    if (active) {
      renderPanel();
      syncWorld(false);
    }
    return true;
  }
  window.addEventListener('meridian:url', () => { if (document.body.dataset.view === 'studio') applyQuery(); });
  applyQuery(); // deep link beats the remembered session on first load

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
        <div class="studio-cta-row">
          <button type="button" class="mono studio-reset" data-reset>Reset to standard</button>
          <button type="button" class="mono studio-copy" data-copy-link>Copy link</button>
          <button type="button" class="mono studio-copy" data-compare-open aria-haspopup="dialog">Compare</button>
        </div>
        <p class="mono studio-copy-status" data-copy-status aria-live="polite"></p>
      </div>
      <button type="button" class="mono studio-reset" data-dossier>Download spec sheet</button>`;
    for (const t of tabsEl.querySelectorAll('.studio-tab')) {
      const on = t.dataset.model === current;
      t.setAttribute('aria-pressed', String(on));
      if (on) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    }
    renderSpots();
    chronoEl.hidden = current !== 'split';
    fit.sync();
    if (current !== 'split') resetChrono();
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
    closeLoupe();
    renderPanel();
    syncWorld(false);
    syncUrl();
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
    if (e.target.closest('[data-copy-link]')) {
      copyLink();
      return;
    }
    if (e.target.closest('[data-dossier]')) {
      const entry = specEntry(current, variantOf(current));
      const blob = new Blob([specText(entry)], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meridian-${current}-spec.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
    if (e.target.closest('[data-compare-open]')) {
      compare?.open(e.target.closest('[data-compare-open]'));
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

  let copyTok = 0;
  async function copyLink() {
    const url = location.origin + '/studio?' + buildStudioQuery(current, variantOf(current));
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        ok = true;
      }
    } catch { /* permission denied — fall through to the legacy path */ }
    if (!ok) {
      // ponytail: execCommand fallback for insecure contexts; drop when clipboard is guaranteed
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
    }
    const st = panelEl.querySelector('[data-copy-status]');
    if (st) {
      st.textContent = ok ? 'Link copied' : 'Copy failed';
      st.dataset.state = ok ? 'ok' : 'fail';
    }
    clearTimeout(copyTok);
    copyTok = setTimeout(() => {
      const s2 = panelEl.querySelector('[data-copy-status]');
      if (s2) { s2.textContent = ''; delete s2.dataset.state; }
    }, 1600);
  }

  chronoEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-chrono]');
    if (!b) return;
    if (b.dataset.chrono === 'start') chronoStart();
    else if (b.dataset.chrono === 'stop') chronoStop();
    else if (b.dataset.chrono === 'reset') { chrono.running = false; chrono.ms = 0; renderChrono(); }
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
    if (e.target.closest('button')) return; // loupe + chrono controls are not a rotate gesture
    if (loupe.isOpen()) return; // §29: the loupe owns the pointer while it is open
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
    const now = performance.now();
    // §29 live clock readout: one write per second, deterministic under ?clock=
    const sec = Math.floor(clockNow());
    if (sec !== lastTimeSec) {
      lastTimeSec = sec;
      if (timeEl) timeEl.textContent = hms(sec);
    }
    tickChrono(now);
    const w = getWorld();
    if (!w?.projectHotspots) return;
    if (w !== boundWorld) syncWorld(false); // world arrived after the route event (lazy load)
    const list = w.projectHotspots();
    if (loupe.isOpen()) {
      const c = loupe.center();
      let best = null;
      let bd = Infinity;
      for (const p of list) {
        if (!p.visible) continue;
        const d = Math.hypot(p.x - c.x, p.y - c.y);
        if (d < c.r && d < bd) { bd = d; best = p; }
      }
      const h = best && byId(current).hotspots.find((x) => x.id === best.id);
      loupe.setPart(h ? h.label.toUpperCase() : '');
    }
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
      syncUrl();
    }
  });

  return {
    enter() {
      applyQuery(); // a query on entry (deep link, popstate from another route) wins
      active = true;
      current = getSelected();
      applyStudioAccent(current);
      boundWorld = null;
      renderPanel();
      syncWorld(false);
      lastTimeSec = -1;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    },
    leave() {
      active = false;
      cancelAnimationFrame(raf);
      hideCard();
      closeLoupe();
      resetChrono();
    },
    closeLoupe,
    current: () => current,
    select(id) {
      if (!byId(id)) return;
      current = id;
      setSelected(id);
      applyStudioAccent(id);
      if (active) { renderPanel(); syncWorld(false); syncUrl(); }
    },
    optionOf,
  };
}
