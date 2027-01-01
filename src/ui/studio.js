import { STUDIO, byId, optionOf, priceOf, money } from '../config/models.js';
import { variantOf, setVariantOption, resetVariant, addToTray, subscribe } from './store.js';
import { getSelected, setSelected } from '../core/session.js';
import { applyStudioAccent, fadeStudioAccent } from '../core/theme.js';
import { parseStudioQuery, buildStudioQuery, liveTimeState, liveTimeLabel, setLiveTimeMode } from '../core/horology.js';
import { prefersReducedMotion } from '../core/motion.js';
import { createLoupe } from './loupe.js';
import { initFit } from './fit.js';
import { specEntry, specText, STRAP_LENGTHS } from '../config/specs.js';

// V2.17 Studio page controller: tabs, swatches, hotspots, reserve. 3D lives in gl/worlds/studio.js.
export function initStudio({ getWorld, drawer, scroll, compare }) {
  const view = document.querySelector('.view--studio');
  if (!view) return { enter() {}, leave() {} };
  const tabsEl = view.querySelector('[data-studio-models]');
  const panelEl = view.querySelector('[data-studio-panel]');
  const spotsEl = view.querySelector('[data-studio-hotspots]');
  const dragEl = view.querySelector('[data-studio-drag]');
  const cardEl = view.querySelector('[data-studio-card]');
  let current = getSelected();
  const fit = initFit(view.querySelector('[data-studio-fit]'), () => current, (cm) => getWorld()?.setFit?.(cm));
  const timeEl = view.querySelector('[data-live-time]');
  const liveToggle = () => panelEl.querySelector('[data-live-toggle]'); // §35 2f: wall clock vs the campaign pose 10:09:36
  function livePaint() {
    const st = liveTimeState();
    const label = liveTimeLabel(st);
    if (timeEl && label !== lastTimeSec) { lastTimeSec = label; timeEl.textContent = label; }
    const t = liveToggle();
    if (t) {
      t.setAttribute('aria-pressed', String(st.mode === 'local'));
      t.disabled = st.mode === 'frozen'; // ?time= owns the clock
    }
  }
  const chronoEl = view.querySelector('[data-chrono-controls]');
  const readoutEl = view.querySelector('[data-chrono-readout]');
  let openSpot = null;
  let raf = 0;
  let active = false;
  // §33 S1/S3: view + strap length live in the module and in the share query
  let uiView = 'front';
  let uiSize = 'm';
  // §34 wear mode + light scene
  let uiMode = 'object';
  let uiLight = 'day';

  /* ---------- §29 live time + Studio chronograph (Split only) ---------- */
  const fmtChrono = (ms) => {
    const t = Math.max(0, ms) / 1000;
    return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}.${Math.floor((t * 10) % 10)}`;
  };
  let lastTimeSec = -1;
  let lastReadout = 0;
  const chrono = { running: false, ms: 0, last: 0, t0: 0, timer: 0 };
  const pulses = { top: 0, bottom: 0 }; // press timestamps; reduced motion never pulses
  function renderChrono() { if (readoutEl) readoutEl.textContent = fmtChrono(chrono.ms); }
  function resetChrono() {
    clearInterval(chrono.timer);
    chrono.timer = 0;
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
    chrono.t0 = chrono.last - chrono.ms;
    // ponytail: the readout runs on its own wall-clock timer, not the GL loop, so a stalled
    // SwiftShader frame cannot freeze the elapsed time on screen
    clearInterval(chrono.timer);
    chrono.timer = setInterval(() => {
      if (!chrono.running) return;
      chrono.ms = performance.now() - chrono.t0;
      renderChrono();
    }, 100);
    if (!prefersReducedMotion()) pulses.top = chrono.last;
    getWorld()?.setChrono?.({ s: chrono.ms / 1000, top: 1, bottom: 0 });
  }
  function chronoStop() {
    if (!chrono.running) return;
    chrono.running = false;
    clearInterval(chrono.timer);
    chrono.timer = 0;
    chrono.ms = performance.now() - chrono.t0;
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
      chrono.ms = now - chrono.t0; // wall clock: a dropped frame must not lose elapsed time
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
      const c = getWorld()?.projectCenter?.();
      if (c && isFinite(c.x) && isFinite(c.y)) return c;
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
  const query = () => buildStudioQuery(current, variantOf(current), { view: uiMode === 'wrist' ? 'wrist' : uiView, size: uiSize });
  function syncUrl() {
    if (!active) return;
    history.replaceState({ key: 'studio' }, '', '/studio?' + query());
  }
  function applyQuery() {
    const q = parseStudioQuery(location.search);
    if (!q) return false;
    if (q.model) {
      current = q.model;
      setSelected(q.model);
      for (const g in q.variant) setVariantOption(q.model, g, q.variant[g]);
    }
    uiMode = q.view === 'wrist' ? 'wrist' : 'object';
    uiView = q.view === 'back' ? 'back' : 'front';
    uiSize = q.size || 'm';
    applyStudioAccent(q.model || current);
    if (active) {
      renderPanel();
      syncWorld(false);
      setViewButtons();
      getWorld()?.setMode?.(uiMode);
      getWorld()?.setView?.(uiView, { instant: true });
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
      <fieldset class="studio-group studio-size">
        <legend class="mono">Strap length</legend>
        <div class="studio-opts studio-opts--size">
          ${Object.entries(STRAP_LENGTHS)
            .map(
              ([id, label]) => `<button type="button" class="studio-opt studio-size-opt" data-size="${id}" aria-pressed="${uiSize === id}">
                <span class="studio-opt-label">${id.toUpperCase()} · ${label}</span>
              </button>`
            )
            .join('')}
        </div>
      </fieldset>
      <div class="studio-cta">
        <button type="button" class="btn-primary" data-reserve>Reserve this piece — <span data-reserve-price>${money(price())}</span></button>
        <div class="studio-cta-row">
          <button type="button" class="mono studio-reset" data-reset>Reset to standard</button>
          <button type="button" class="mono studio-copy" data-copy-link>Copy link</button>
          <button type="button" class="mono studio-copy" data-save-card>Save card</button>
          <button type="button" class="mono studio-copy" data-compare-open aria-haspopup="dialog">Compare</button>
          <button type="button" class="mono studio-copy" data-live-toggle aria-pressed="${liveTimeState().mode === 'local'}"
            title="Show local time on the dial">Show local time</button>
        </div>
        <p class="mono studio-copy-status" data-copy-status aria-live="polite"><svg class="studio-check" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8.5 6.5 12 13 4.5"/></svg><span data-copy-text></span></p>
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
    livePaint();
    if (current !== 'split') resetChrono();
  }

  // §35 2f: inline micro-moment — the tick draws itself (200ms) and the status reverts to its label.
  // ponytail: only the icon animates; no toast/ripple/confetti, add a shared helper if another page needs it.
  function setStatus(st, text, state) {
    if (!st) return;
    (st.querySelector('[data-copy-text]') ?? st).textContent = text;
    if (state) st.dataset.state = state;
    else delete st.dataset.state;
  }

  function renderSpots() {
    const m = byId(current);
    spotsEl.innerHTML = m.hotspots
      .map(
        (h) => `<button type="button" class="studio-spot" data-spot="${h.id}" aria-label="${h.label}" aria-expanded="false" aria-controls="studio-card">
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
    spotsEl.querySelector(`[data-spot="${id}"]`)?.setAttribute('aria-expanded', 'true');
  }

  function hideCard() {
    if (openSpot) spotsEl.querySelector(`[data-spot="${openSpot}"]`)?.setAttribute('aria-expanded', 'false');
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
    fadeStudioAccent(current);
    closeLoupe();
    renderPanel();
    syncWorld(false);
    syncUrl();
  });

  panelEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-live-toggle]')) {
      setLiveTimeMode(liveTimeState().mode === 'local' ? 'campaign' : 'local');
      lastTimeSec = -1;
      livePaint();
      return;
    }
    const o = e.target.closest('.studio-opt[data-group]');
    if (o) {
      setVariantOption(current, o.dataset.group, o.dataset.opt);
      return;
    }
    const sz = e.target.closest('[data-size]');
    if (sz) {
      uiSize = STRAP_LENGTHS[sz.dataset.size] ? sz.dataset.size : 'm';
      for (const b of panelEl.querySelectorAll('[data-size]')) b.setAttribute('aria-pressed', String(b.dataset.size === uiSize));
      syncUrl();
      return;
    }
    if (e.target.closest('[data-reset]')) {
      resetVariant(current);
      uiSize = 'm';
      uiMode = 'object';
      uiLight = 'day';
      for (const b of panelEl.querySelectorAll('[data-size]')) b.setAttribute('aria-pressed', String(b.dataset.size === uiSize));
      getWorld()?.setMode?.('object');
      getWorld()?.setLight?.('day');
      setView('front');
      return;
    }
    if (e.target.closest('[data-save-card]')) {
      saveCard();
      return;
    }
    if (e.target.closest('[data-copy-link]')) {
      copyLink();
      return;
    }
    if (e.target.closest('[data-dossier]')) {
      const entry = specEntry(current, variantOf(current));
      const blob = new Blob([specText(entry, uiSize)], { type: 'text/plain' });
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
    const url = location.origin + '/studio?' + query();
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
      setStatus(st, ok ? 'Link copied' : 'Copy failed', ok ? 'ok' : 'fail');
    }
    clearTimeout(copyTok);
    copyTok = setTimeout(() => {
      const s2 = panelEl.querySelector('[data-copy-status]');
      setStatus(s2, '', null);
    }, 1600);
  }

  chronoEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-chrono]');
    if (!b) return;
    if (b.dataset.chrono === 'start') chronoStart();
    else if (b.dataset.chrono === 'stop') chronoStop();
    else if (b.dataset.chrono === 'reset') resetChrono();
  });

  /* ---------- §33 S1: front / caseback ---------- */
  function setViewButtons() {
    view.dataset.studioView = uiView;
    view.dataset.studioMode = uiMode;
    for (const b of view.querySelectorAll('[data-view-btn]')) {
      b.setAttribute('aria-pressed', String(b.dataset.viewBtn === uiView));
      // on the wrist the caseback control still works: it returns to the object view
      if (b.dataset.viewBtn === 'back') b.setAttribute('aria-description', uiMode === 'wrist' ? 'Leaves the wrist view' : '');
    }
    for (const b of view.querySelectorAll('[data-wear-btn]')) {
      b.setAttribute('aria-pressed', String(b.dataset.wearBtn === uiMode));
    }
    for (const b of view.querySelectorAll('[data-light-btn]')) {
      b.setAttribute('aria-pressed', String(b.dataset.lightBtn === uiLight));
    }
  }
  function setView(v, { instant = false } = {}) {
    uiView = v === 'back' ? 'back' : 'front';
    hideCard();
    setViewButtons();
    getWorld()?.setView?.(uiView, { instant });
    syncUrl();
  }
  view.addEventListener('click', (e) => {
    const wear = e.target.closest('[data-wear-btn]');
    if (wear) { setMode(wear.dataset.wearBtn); return; }
    const lamp = e.target.closest('[data-light-btn]');
    if (lamp) { setLight(lamp.dataset.lightBtn); return; }
    const b = e.target.closest('[data-view-btn]');
    if (!b) return;
    if (uiMode === 'wrist') { setMode('object'); if (b.dataset.viewBtn === 'front') return; }
    if (b.dataset.viewBtn === uiView) return;
    setView(b.dataset.viewBtn);
  });

  /* ---------- §34 wear mode + light scene ---------- */
  function setMode(m) {
    const next = m === 'wrist' ? 'wrist' : 'object';
    if (next === uiMode) return;
    uiMode = next;
    uiView = 'front';
    hideCard();
    setViewButtons();
    getWorld()?.setMode?.(uiMode);
    getWorld()?.setView?.('front', { instant: true });
    getWorld()?.setFit?.(fit.cm());
    syncUrl();
  }
  function setLight(l) {
    uiLight = l === 'night' || l === 'evening' ? l : 'day';
    setViewButtons();
    getWorld()?.setLight?.(uiLight);
  }

  /* ---------- §33 S2: a shareable card, drawn on canvas (no library, no network) ---------- */
  let statusTok = 0;
  function cardStatus(text) {
    const st = panelEl.querySelector('[data-copy-status]');
    if (!st) return;
    setStatus(st, text, 'ok');
    clearTimeout(statusTok);
    statusTok = setTimeout(() => {
      const s2 = panelEl.querySelector('[data-copy-status]');
      setStatus(s2, '', null);
    }, 2500);
  }
  function saveCard() {
    const m = byId(current);
    const v = variantOf(current);
    const cv = document.createElement('canvas');
    cv.width = 1200; cv.height = 1500;
    const g = cv.getContext('2d');
    const serif = '"Bodoni Moda", Georgia, serif';
    const mono = '"IBM Plex Mono", ui-monospace, monospace';
    g.fillStyle = '#efeae0';
    g.fillRect(0, 0, 1200, 1500);
    g.strokeStyle = '#c9c2b4';
    g.lineWidth = 2;
    g.strokeRect(48, 48, 1104, 1404);
    g.textAlign = 'left';
    g.fillStyle = '#12110e';
    g.font = `600 76px ${serif}`;
    g.fillText('MERIDIAN', 96, 168);
    g.fillStyle = '#6c665a';
    g.font = `400 24px ${mono}`;
    g.fillText('HORLOGERIE — MADE TO BE KEPT', 96, 212);
    g.fillStyle = '#12110e';
    g.font = `500 64px ${serif}`;
    g.fillText(`${m.num} — ${m.name}`, 96, 318);
    // the URL line stays inside the 96..1104 margin whatever the query grows to
    const fitText = (t, maxW) => {
      if (g.measureText(t).width <= maxW) return t;
      let s = t;
      while (s.length > 8 && g.measureText(`${s}…`).width > maxW) s = s.slice(0, -1);
      return `${s}…`;
    };
    const finish = () => {
      const opts = m.groups.map((gr) => optionOf(m, gr.id, v[gr.id])?.label).filter(Boolean).slice(0, 3);
      // §33 ronde 2 (P1-B): one cursor, one baseline per line. The old fixed y values put
      // STRAP LENGTH (≈1402) through the disclaimer (1418) and ran the URL off the right edge.
      let y = 1222;
      g.textAlign = 'left';
      g.fillStyle = '#12110e';
      g.font = `500 42px ${serif}`;
      g.fillText(money(price()), 96, y);
      g.textAlign = 'right';
      g.fillStyle = '#4a463d';
      g.font = `400 24px ${mono}`;
      g.fillText(`STRAP LENGTH ${STRAP_LENGTHS[uiSize]}`, 1104, y);
      g.textAlign = 'left';
      opts.forEach((t) => { y += 34; g.fillText(t.toUpperCase(), 96, y); });
      const yRule = y + 26;
      g.strokeStyle = '#c9c2b4';
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(96, yRule); g.lineTo(1104, yRule); g.stroke();
      g.fillStyle = '#6c665a';
      g.font = `400 22px ${mono}`;
      g.fillText('MERIDIAN — A FICTIONAL OBJECT', 96, yRule + 42);
      g.fillStyle = '#8a8478';
      // §33 ronde 2 (P1-B): shrink before ellipsis — the full query (model+3 options+view+size)
      // stays readable, and anything longer still ends inside the 96..1104 margin
      const urlText = `meridian.example/studio?${query()}`;
      let uf = 22;
      for (g.font = `400 ${uf}px ${mono}`; uf > 15 && g.measureText(urlText).width > 1008; ) {
        uf -= 1; g.font = `400 ${uf}px ${mono}`;
      }
      g.fillText(fitText(urlText, 1008), 96, yRule + 76);
      cv.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const slug = [v.case || 'case', v.dial || 'dial'].join('-');
        a.download = `meridian-${m.id}-${slug}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        cardStatus('Card saved');
      }, 'image/png');
    };
    // §33 ronde 2 (P1-B): cardShot paints the paper field and frames a front 3/4 square; the
    // old lane cropped the live viewport (transparent → black, piece in a corner)
    const shot = getWorld()?.cardShot?.(1200);
    if (shot) {
      const img = new Image();
      img.onload = () => {
        g.drawImage(img, 220, 348, 760, 760);
        g.strokeStyle = '#d8d2c4';
        g.lineWidth = 2;
        g.strokeRect(220, 348, 760, 760);
        finish();
      };
      img.onerror = finish;
      img.src = shot;
    } else finish();
  }

  spotsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-spot]');
    if (!b) return;
    if (openSpot === b.dataset.spot) hideCard();
    else showCard(b.dataset.spot);
  });
  // §33 S4: arrow keys walk the visible hotspots; Enter/Space opens the card (native button)
  spotsEl.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const btns = [...spotsEl.querySelectorAll('[data-spot]')].filter((b) => b.style.visibility !== 'hidden');
    const i = btns.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const back = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : (i + (back ? -1 : 1) + btns.length) % btns.length;
    btns[n].focus();
  });
  document.addEventListener('keydown', (e) => {
    if (active && e.key === 'Escape' && openSpot) hideCard();
  });

  /* ---------- 360 rotation: pointer drag + keyboard (V2.17) ---------- */
  let down = false, lx = 0, ly = 0, lastT = 0;
  // §33 S5: two fingers pinch-zoom (1×–2.5×); a double tap returns to the standard pose at 1×
  const pts = new Map();
  let pinch0 = 0, zoom0 = 1, tapT = 0, tapX = 0, tapY = 0;
  function resetAll() {
    uiMode = 'object';
    uiLight = 'day';
    getWorld()?.setMode?.('object');
    getWorld()?.setLight?.('day');
    getWorld()?.resetView?.();
    uiView = 'front';
    setViewButtons();
    syncUrl();
  }
  dragEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return; // loupe + chrono controls are not a rotate gesture
    if (loupe.isOpen()) return; // §29: the loupe owns the pointer while it is open
    if (openSpot) hideCard();
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { dragEl.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch0 = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      zoom0 = getWorld()?.zoom?.() ?? 1;
      down = false;
      dragEl.classList.remove('is-dragging');
      return;
    }
    if (pts.size > 2) return;
    const now = performance.now();
    if (e.pointerType === 'touch' && now - tapT < 300 && Math.hypot(e.clientX - tapX, e.clientY - tapY) < 24) {
      tapT = 0;
      pts.delete(e.pointerId);
      resetAll();
      return;
    }
    tapT = now; tapX = e.clientX; tapY = e.clientY;
    down = true;
    lx = e.clientX; ly = e.clientY; lastT = now;
    dragEl.classList.add('is-dragging');
  });
  dragEl.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId);
    if (p) { p.x = e.clientX; p.y = e.clientY; }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d > 4 && pinch0) getWorld()?.setZoom?.((zoom0 * d) / pinch0);
      return;
    }
    if (!down) return;
    const w = getWorld();
    w?.spin?.((e.clientX - lx) * 0.008, (e.clientY - ly) * 0.006);
    lx = e.clientX; ly = e.clientY;
  });
  const up = (e) => {
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch0 = 0;
    try { dragEl.releasePointerCapture(e.pointerId); } catch { /* already released */ }
    if (!down) return;
    down = false;
    dragEl.classList.remove('is-dragging');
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
  window.addEventListener('studio-reset', () => {
    uiMode = 'object';
    uiLight = 'day';
    getWorld()?.setMode?.('object');
    getWorld()?.setLight?.('day');
    getWorld()?.resetView?.();
    uiView = 'front';
    setViewButtons();
  });

  /* ---------- hotspot projection loop (only while the studio is on screen) ---------- */
  let boundWorld = null;
  function tick() {
    if (!active) return;
    raf = requestAnimationFrame(tick);
    const now = performance.now();
    // §29 live clock readout: one write per second, deterministic under ?clock=
    livePaint();
    tickChrono(now);
    const w = getWorld();
    if (!w?.projectHotspots) return;
    if (w !== boundWorld) { syncWorld(false); w.setMode?.(uiMode); w.setLight?.(uiLight); w.setFit?.(fit.cm()); w.setView?.(uiView, { instant: true }); } // world arrived after the route event (lazy load) — reapply deep-linked view
    // §33 S1/S5: the world owns view + zoom, the UI mirrors them (drag / double-tap can change both)
    const st = w.studioStats?.();
    if (st) {
      if (st.view !== uiView) { uiView = st.view; setViewButtons(); }
      const z = st.zoom.toFixed(2);
      if (view.dataset.zoom !== z) view.dataset.zoom = z;
    }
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
      // §33 ronde 2 (P1-A): on the caseback the hotspots are dots only — Esc returns focus to the
      // button, and the focus label printed a pill across the middle of the disc
      if (lab) lab.hidden = !(openSpot === p.id || (document.activeElement === b && uiView !== 'back'));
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
      for (const b of panelEl.querySelectorAll('.studio-opt[data-group]')) {
        b.setAttribute('aria-pressed', String(variantOf(current)[b.dataset.group] === b.dataset.opt));
      }
      getWorld()?.applyVariant?.(current, variantOf(current));
      syncUrl();
    }
  });

  /* §29 live clock: the rAF loop stops in a background tab, so a 1s timer keeps the readout honest */
  setInterval(() => {
    if (!active) return;
    livePaint();
  }, 250);

  return {
    enter() {
      if (!applyQuery()) { uiView = 'front'; uiSize = 'm'; } // a query on entry (deep link, popstate from another route) wins
      active = true;
      current = getSelected();
      applyStudioAccent(current);
      boundWorld = null;
      renderPanel();
      setViewButtons();
      syncWorld(false);
      getWorld()?.setMode?.(uiMode);
      getWorld()?.setLight?.(uiLight);
      getWorld()?.setFit?.(fit.cm());
      getWorld()?.setView?.(uiView, { instant: true });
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
      fadeStudioAccent(id);
      if (active) { renderPanel(); syncWorld(false); syncUrl(); }
    },
    optionOf,
  };
}
