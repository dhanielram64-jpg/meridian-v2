import * as THREE from 'three';
import { prefersReducedMotion } from '../core/motion.js';

// §28b canonical callout inventory (smoke-validated; copy mirrors index.html)
export const CALLOUT_ITEMS = {
  atelier: [
    { id: '01', text: 'Ø 42.0 MM · 12.5 THIN', anchor: 'case' },
    { id: '02', text: 'CHAMFER · 0.4 MM', anchor: 'billet' },
    { id: '03', text: 'ENAMEL · 800 °C ×3', anchor: 'enamel' },
    { id: '04', text: 'CAL. 214 · 3 HZ', anchor: 'movement' },
    { id: '05', text: 'AMPLITUDE 284°', anchor: 'balance' },
    { id: '06', text: 'SADDLE STITCH · 0.6 MM', anchor: 'strap' },
  ],
  coda: [
    { id: 'coda-case', text: 'CASE · 316L STEEL', anchor: 'case' },
    { id: 'coda-dial', text: 'DIAL · GRAND FEU ENAMEL', anchor: 'dial' },
    { id: 'coda-cal', text: 'CAL. M-01 · 21 JEWELS', anchor: 'movement' },
    { id: 'coda-crystal', text: 'SAPPHIRE CRYSTAL', anchor: 'crystal' },
  ],
  showcase: [
    { id: 'origin-3', text: 'CAL. M-01 · 21 JEWELS · 21,600 VPH', anchor: 'plate' },
    { id: 'depth-2', text: 'CERAMIC BEZEL · 60 CLICKS', anchor: 'bezel' },
    { id: 'orbit-3', text: '59-TOOTH CAM · TWO MOONS', anchor: 'moonCam' },
    { id: 'split-3', text: 'COLUMN WHEEL · EIGHT COLUMNS', anchor: 'columnWheel' },
    { id: 'veil-3', text: 'BALANCE · 3 HZ · 6 BEATS / S', anchor: 'balance' },
  ],
};

export function validateCalloutItems(items) {
  if (!Array.isArray(items) || !items.length) return false;
  const ids = new Set();
  for (const it of items) {
    if (!it || !it.id || ids.has(it.id)) return false;
    if (typeof it.text !== 'string' || !it.text.trim()) return false;
    if (!it.anchor) return false;
    ids.add(it.id);
  }
  return true;
}


// §28b generic 3D→2D callout controller: DOM labels + elbow SVG leaders,
// occlusion-aware raycast with hysteresis, auto-flip/clamp/declutter.
// The caller supplies world-space anchors each frame; the controller never reads
// layout inside the projection math (label sizes are cached and invalidated on resize/fonts).
export function createCallouts({
  layer,
  items,
  getCamera,
  getAnchors,
  getOccluders,
  active,
  maxVisible = 2,
  safeRects,
  pad = 12,
  gap = 16,
  reduced = prefersReducedMotion(),
}) {
  if (!layer) return { start() {}, stop() {}, setActive() {}, hideAll() {}, refresh() {} };
  const svg = layer.querySelector('.callout-lines');
  const labelEls = new Map();
  const lineEls = new Map();
  const dims = new Map();
  const occl = new Map(); // id -> { blocked, since }
  const ray = new THREE.Raycaster();
  const camPos = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const anchorsOut = new Map();
  const placed = [];
  let currentActive = new Set();
  let raf = 0;
  let running = false;
  let frame = 0;

  const NS = 'http://www.w3.org/2000/svg';
  for (const it of items) {
    const el = layer.querySelector(`[data-callout="${it.id}"]`);
    if (!el) continue;
    labelEls.set(it.id, el);
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('data-callout-line', it.id);
    g.setAttribute('class', 'callout-line');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('class', 'callout-path');
    p.setAttribute('pathLength', '1');
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('class', 'callout-dot');
    c.setAttribute('r', '2.5');
    g.append(p, c);
    svg?.appendChild(g);
    lineEls.set(it.id, { g, p, c });
  }
  layer.classList.toggle('is-reduced', !!reduced);

  const clearDims = () => dims.clear();
  addEventListener('resize', clearDims, { passive: true });
  addEventListener('orientationchange', clearDims, { passive: true });
  document.fonts?.ready?.then(clearDims).catch(() => {});

  function sizeOf(id) {
    let d = dims.get(id);
    if (!d) {
      const el = labelEls.get(id);
      d = { w: Math.max(24, el?.offsetWidth || 120), h: Math.max(12, el?.offsetHeight || 18) };
      dims.set(id, d);
    }
    return d;
  }

  function hideItem(id) {
    const el = labelEls.get(id);
    if (el) {
      el.classList.remove('is-active');
      el.classList.add('is-hidden');
    }
    const ln = lineEls.get(id);
    if (ln) ln.g.classList.remove('is-active');
  }

  function hideAll() {
    for (const id of labelEls.keys()) hideItem(id);
  }

  function setActive(ids) {
    currentActive = new Set(ids || []);
    if (!currentActive.size) hideAll();
  }

  function isVisibleRect(r) {
    return r && r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  }

  function safeList() {
    const out = [];
    for (const el of safeRects?.() || []) {
      if (!el) continue;
      const r = el.getBoundingClientRect?.();
      if (!isVisibleRect(r)) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.05) continue;
      out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
    }
    return out;
  }

  function overlapArea(a, b) {
    const w = Math.min(a.r, b.r) - Math.max(a.l, b.l);
    const h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
    return w > 0 && h > 0 ? w * h : 0;
  }

  function blockedByOccluder(id, anchor) {
    const st = occl.get(id) || { blocked: false, since: 0 };
    const cam = getCamera?.();
    const occluders = getOccluders?.(id) || [];
    if (!cam || !occluders.length) {
      st.blocked = false;
      occl.set(id, st);
      return false;
    }
    camPos.setFromMatrixPosition(cam.matrixWorld);
    dir.copy(anchor).sub(camPos);
    const dist = dir.length();
    if (dist < 0.02) return false;
    dir.multiplyScalar(1 / dist);
    ray.set(camPos, dir);
    ray.near = 0.01;
    ray.far = Math.max(0.02, dist - 0.12);
    const exclude = anchor.userData?.exclude || [];
    const hits = ray.intersectObjects(occluders, true);
    const blocked = hits.some((h) => {
      const o = h.object;
      if (!o.visible) return false;
      for (const ex of exclude) {
        if (!ex) continue;
        for (let n = o; n; n = n.parent) if (n === ex) return false;
      }
      return true;
    });
    st.blocked = blocked;
    occl.set(id, st);
    return blocked;
  }

  function bestPlacement(it, ax, ay, w, h, W, H, safe) {
    const top = Math.max(pad, 62);
    const maxX = Math.max(pad, W - pad - w);
    const maxY = Math.max(top, H - pad - h);
    const preferred = it.side === 'left' || it.side === 'right' ? it.side : (ax > W * 0.5 ? 'left' : 'right');
    const sides = [preferred, preferred === 'left' ? 'right' : 'left'];
    const dys = [0, -22, 22, -44, 44, -66, 66, -88, 88, -110, 110];
    let best = null;
    for (const side of sides) {
      const rawX = side === 'left' ? ax - gap - w : ax + gap;
      const x = Math.min(maxX, Math.max(pad, rawX));
      for (const dy of dys) {
        const y = Math.min(maxY, Math.max(top, ay - h / 2 + dy));
        const rect = { l: x, t: y, r: x + w, b: y + h };
        let score = 0, safeOv = 0;
        for (const q of safe) { const a = overlapArea(rect, q); safeOv += a; score += a * 6; }
        for (const q of placed) score += overlapArea(rect, q) * 1.4;
        score += (side === preferred ? 0 : 8) + Math.abs(dy) * 0.08;
        // prefer labels not covering their own anchor marker
        if (ax > rect.l - 3 && ax < rect.r + 3 && ay > rect.t - 3 && ay < rect.b + 3) score += 120;
        if (!best || score < best.score) best = { x, y, side, rect, score, safeOv };
      }
    }
    return best;
  }

  function tick(now) {
    if (!running) return;
    raf = requestAnimationFrame(tick);
    frame++;
    const cam = getCamera?.();
    const anchors = getAnchors?.() || {};
    const act = new Set(typeof active === 'function' ? active() || [] : currentActive);
    if (!cam || !act.size) {
      hideAll();
      return;
    }
    const W = innerWidth || 1;
    const H = innerHeight || 1;
    const safe = safeList();
    const cap = typeof maxVisible === 'function' ? maxVisible(act) : maxVisible;
    placed.length = 0;
    const candidates = [];
    for (const it of items) {
      if (!act.has(it.id)) { hideItem(it.id); continue; }
      const a = anchors[it.id];
      const pos = a?.pos;
      if (!pos) { hideItem(it.id); continue; }
      const p = pos.clone().project(cam);
      if (p.z < -1 || p.z > 1) { hideItem(it.id); continue; }
      const ax = (p.x * 0.5 + 0.5) * W;
      const ay = (-p.y * 0.5 + 0.5) * H;
      if (ax < -20 || ax > W + 20 || ay < -20 || ay > H + 20) { hideItem(it.id); continue; }
      // occlusion hysteresis ~140ms: only hide once the part stays covered
      const anchorV = pos.clone();
      anchorV.userData = { exclude: a.exclude || [] };
      const prevBlocked = occl.get(it.id)?.blocked ?? false;
      const blocked = frame % 2 === 0 ? blockedByOccluder(it.id, anchorV) : prevBlocked;
      const st = occl.get(it.id) || { blocked: false, since: 0 };
      if (blocked) {
        if (!st.since) st.since = now;
        st.blocked = true;
        occl.set(it.id, st);
        if (now - st.since < 140) { /* keep showing during hysteresis */ }
        else { hideItem(it.id); continue; }
      } else {
        st.blocked = false;
        st.since = 0;
        occl.set(it.id, st);
      }
      candidates.push({ it, ax, ay });
    }
    candidates.sort((a, b) => (b.it.priority || 0) - (a.it.priority || 0));
    const chosen = new Set();
    for (const c of candidates) {
      if (chosen.size >= cap) break;
      const { w, h } = sizeOf(c.it.id);
      const pl = bestPlacement(c.it, c.ax, c.ay, w, h, W, H, safe);
      if (!pl) continue;
      if (pl.score > w * h * 0.92 || pl.safeOv > 0) { hideItem(c.it.id); continue; }
      placed.push(pl.rect);
      chosen.add(c.it.id);
      const el = labelEls.get(c.it.id);
      el.classList.remove('is-hidden');
      el.classList.add('is-active');
      el.dataset.side = pl.side;
      el.style.transform = `translate3d(${pl.x.toFixed(1)}px, ${pl.y.toFixed(1)}px, 0)`;
      const ln = lineEls.get(c.it.id);
      if (ln) {
        const edgeX = pl.side === 'left' ? pl.x + w : pl.x;
        const edgeY = pl.y + h / 2;
        const elbow = c.ax + (pl.side === 'left' ? -12 : 12);
        ln.p.setAttribute('d', `M ${c.ax.toFixed(1)} ${c.ay.toFixed(1)} L ${elbow.toFixed(1)} ${c.ay.toFixed(1)} L ${edgeX.toFixed(1)} ${edgeY.toFixed(1)}`);
        ln.c.setAttribute('cx', c.ax.toFixed(1));
        ln.c.setAttribute('cy', c.ay.toFixed(1));
        ln.g.classList.add('is-active');
      }
    }
    for (const it of items) {
      if (!chosen.has(it.id)) hideItem(it.id);
    }
  }

  return {
    start() {
      if (running) return;
      running = true;
      clearDims();
      raf = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
      hideAll();
    },
    setActive,
    hideAll,
    refresh: clearDims,
    // exposed for smoke/self-checks: validate configured items
    get items() { return items; },
  };
}
