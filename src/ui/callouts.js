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

const clampN = (v, a, b) => (a > b ? a : Math.min(b, Math.max(a, v)));

// Sliding search along one axis: start at the preferred coordinate, then walk outwards.
function spread(c0, size, step, lo, hi) {
  const max = hi - size;
  if (max < lo) return [];
  const out = [clampN(c0, lo, max)];
  const span = Math.max(hi - lo, 1);
  for (let d = step; d <= span; d += step) {
    for (const v of [c0 + d, c0 - d]) {
      const c = clampN(v, lo, max);
      if (!out.includes(c)) out.push(c);
    }
  }
  return out;
}

export function expandRect(r, by) {
  return { l: r.l - by, t: r.t - by, r: r.r + by, b: r.b + by };
}

export function overlapArea(a, b) {
  const w = Math.min(a.r, b.r) - Math.max(a.l, b.l);
  const h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
  return w > 0 && h > 0 ? w * h : 0;
}

// Pure: candidate label slots. Labels park OUTSIDE the projected watch silhouette (S),
// never on top of it: preferred side → opposite side → below → above.
export function calloutSlots({ ax, ay, w, h, side, S, W, H, pad = 12, top = 60, margin = 18, minLead = 48, step = 18, pushOut = false, lockSide = false }) {
  const pref = side === 'left' || side === 'right' ? side : (ax > W * 0.5 ? 'left' : 'right');
  const out = [];
  for (const dir of lockSide ? [pref] : [pref, pref === 'left' ? 'right' : 'left']) {
    let raw = S ? (dir === 'left' ? S.l - margin - w : S.r + margin)
      : (dir === 'left' ? ax - minLead - w : ax + minLead);
    // §28b: with the dot on the part's own edge the margin band can be shorter than minLead —
    // push the label further out instead of dropping it
    if (pushOut && S) {
      raw = dir === 'left' ? Math.min(raw, ax - minLead - w) : Math.max(raw, ax + minLead);
    }
    const x = clampN(raw, pad, W - pad - w);
    if (x + w > W - pad + 0.5) continue;
    // must stay clear of the silhouette, even after clamping into the viewport
    if (S && (dir === 'left' ? x + w > S.l : x < S.r)) continue;
    for (const y of spread(ay - h / 2, h, step, top, Math.max(top, H - pad - h))) out.push({ x, y, side: dir });
  }
  for (const dir of lockSide ? [] : ['bottom', 'top']) {
    const ys = [];
    const maxY = Math.max(top, H - pad - h);
    for (const m of [margin, margin * 0.5]) {
      const y = S ? (dir === 'bottom' ? S.b + m : S.t - m - h)
        : (dir === 'bottom' ? ay + m : ay - m - h);
      if (y < top - 0.5 || y > maxY + 0.5) continue;
      const yy = clampN(y, top, maxY);
      // vertical candidates must not cut through the silhouette either
      if (S && (dir === 'bottom' ? yy < S.b : yy + h > S.t)) continue;
      if (!ys.includes(yy)) ys.push(yy);
    }
    for (const y of ys) {
      for (const x of spread(ax - w / 2, w, 24, pad, W - pad)) out.push({ x, y, side: dir });
    }
  }
  return out;
}

// §28b: how many px of an elbow leader run over OTHER watch parts' screen boxes (0 = clean)
export function leaderDepth(d, rects) {
  const n = (d.match(/-?[\d.]+/g) || []).map(Number);
  if (n.length < 6 || !rects?.length) return 0;
  const pts = [[n[0], n[1]], [n[2], n[3]], [n[4], n[5]]];
  let deep = 0;
  for (let s = 0; s < 2; s++) {
    const [x1, y1] = pts[s], [x2, y2] = pts[s + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 3));
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      if (rects.some((q) => x > q.l + 2 && x < q.r - 2 && y > q.t + 2 && y < q.b - 2)) deep += 3;
    }
  }
  return deep;
}

// Pure: do two elbow leaders cross each other? (§28b ronde 3)
export function leaderCross(a, b) {
  const pts = (d) => { const n = (d.match(/-?[\d.]+/g) || []).map(Number); const o = []; for (let i = 0; i + 1 < n.length; i += 2) o.push([n[i], n[i + 1]]); return o; };
  const A = pts(a), B = pts(b);
  const side = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  for (let i = 0; i + 1 < A.length; i++) {
    for (let j = 0; j + 1 < B.length; j++) {
      const [p1, p2, p3, p4] = [A[i], A[i + 1], B[j], B[j + 1]];
      const d1 = side(p3, p4, p1), d2 = side(p3, p4, p2), d3 = side(p1, p2, p3), d4 = side(p1, p2, p4);
      if (d1 * d2 < 0 && d3 * d4 < 0) return true;
    }
  }
  return false;
}

// Pure: elbow leader from the part anchor to the nearest edge of the label.
export function leaderPath(ax, ay, x, y, w, h, side, stub = 14) {
  if (side === 'left' || side === 'right') {
    const ex = ax + (side === 'left' ? -stub : stub);
    const edgeX = side === 'left' ? x + w : x;
    const edgeY = clampN(ay, y + 3, y + h - 3);
    return {
      d: `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${ex.toFixed(1)} ${ay.toFixed(1)} L ${edgeX.toFixed(1)} ${edgeY.toFixed(1)}`,
      len: stub + Math.hypot(edgeX - ex, edgeY - ay),
    };
  }
  const ey = ay + (side === 'bottom' ? stub : -stub);
  const edgeY = side === 'bottom' ? y : y + h;
  const edgeX = clampN(ax, x + 3, x + w - 3);
  return {
    d: `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${ax.toFixed(1)} ${ey.toFixed(1)} L ${edgeX.toFixed(1)} ${edgeY.toFixed(1)}`,
    len: stub + Math.hypot(edgeX - ax, edgeY - ey),
  };
}

// Pure: anchors ride the sway so two labels can swap vertical order between frames and their
// leaders cross. Re-seat the pair's y slots (each keeps its own column) when the result stays
// clean: swap, or stack one directly below/above the other. Mutates entries, returns fixed pairs.
export function untangleCross(laid, { top, pad, H, S, safe, gap, minLead, maxLead }) {
  const fixed = [];
  for (let i = 0; i < laid.length; i++) {
    for (let j = i + 1; j < laid.length; j++) {
      const a = laid[i], b = laid[j];
      if (!leaderCross(a.geo.d, b.geo.d)) continue;
      const fix = (p, y, q) => {
        const rect = { l: p.x, t: y, r: p.x + p.w, b: y + p.h };
        if (y < top || rect.b > H - pad) return null;
        if (S && overlapArea(rect, S) > 0) return null;
        if (safe.some((r) => overlapArea(rect, r) > 0)) return null;
        if (laid.some((o) => o !== p && o !== q && overlapArea(expandRect(rect, gap * 0.5), o.rect) > 0)) return null;
        const geo = leaderPath(p.ax, p.ay, p.x, y, p.w, p.h, p.side);
        if (geo.len < minLead || geo.len > maxLead) return null;
        if (laid.some((o) => o !== p && o !== q && leaderCross(geo.d, o.geo.d))) return null;
        return { y, rect, geo };
      };
      // swap · a below b · b below a · b above a · a above b
      const seats = [
        [b.y, a.y],
        [b.y + b.h + gap, b.y],
        [a.y, a.y + a.h + gap],
        [a.y, a.y - gap - b.h],
        [b.y - gap - a.h, b.y],
      ];
      for (const [ya, yb] of seats) {
        const fa = fix(a, ya, b), fb = fix(b, yb, a);
        if (!fa || !fb || overlapArea(expandRect(fa.rect, gap * 0.5), fb.rect) > 0 || leaderCross(fa.geo.d, fb.geo.d)) continue;
        Object.assign(a, fa);
        Object.assign(b, fb);
        fixed.push([a, b]);
        break;
      }
    }
  }
  return fixed;
}

// §28b generic 3D→2D callout controller: DOM labels + elbow SVG leaders parked in free
// margins, occlusion-aware raycast with hysteresis, auto-flip/clamp/declutter.
// The caller supplies world-space anchors and (optionally) the subject's Box3 silhouette.
// §31 cross-batch rule: an open overlay or a hidden tab silences every callout instantly.
const controllers = new Set();
const openOverlays = new Set();
export function setOverlay(name, open) {
  if (open) openOverlays.add(name); else openOverlays.delete(name);
  if (openOverlays.size) for (const c of controllers) c.hideAll();
}
export const overlayOpen = () => openOverlays.size > 0;

export function createCallouts({
  layer,
  items,
  getCamera,
  getAnchors,
  getOccluders,
  getSilhouette,
  active,
  maxVisible = 2,
  safeRects,
  pad = 12,
  gap = 16,
  minLeader,
  maxLeader = null,
  autoSide = false,
  wrapSafe = false,
  depthWeight = 400,
  reduced = prefersReducedMotion(),
}) {
  if (!layer) return { start() {}, stop() {}, setActive() {}, hideAll() {}, refresh() {} };
  const svg = layer.querySelector('.callout-lines');
  const labelEls = new Map();
  const lineEls = new Map();
  const dims = new Map();
  const wrapDims = new Map();
  const occl = new Map(); // id -> { blocked, since }
  const ray = new THREE.Raycaster();
  const camPos = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const placed = [], leaders = [];
  let currentActive = new Set();
  let raf = 0;
  let running = false;
  let frame = 0;
  const mobileMq = matchMedia('(max-width: 1023px), (orientation: portrait)');
  const silSvg = new Map(); // id -> rect (debug/audit handle)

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

  const clearDims = () => { dims.clear(); wrapDims.clear(); };
  addEventListener('resize', clearDims, { passive: true });
  addEventListener('orientationchange', clearDims, { passive: true });
  document.fonts?.ready?.then(clearDims).catch(() => {});

  function sizeOf(id) {
    let d = dims.get(id);
    if (!d) {
      const el = labelEls.get(id);
      if (el) { el.style.maxWidth = ''; el.classList.remove('is-wrap'); }
      // ceil of the fractional box: offsetWidth rounds down and the rendered label is then
      // up to 1px wider than the slot it was placed in (a sliver of overlap with the copy)
      const bb = el?.getBoundingClientRect?.();
      d = { w: Math.max(24, Math.ceil(bb?.width || 0) || 120), h: Math.max(12, Math.ceil(bb?.height || 0) || 18) };
      dims.set(id, d);
    }
    return d;
  }
  function wrappedSize(id, maxW) {
    const key = `${id}@${maxW}`;
    let d = wrapDims.get(key);
    if (!d) {
      const el = labelEls.get(id);
      if (!el) return null;
      el.style.maxWidth = `${maxW}px`;
      el.classList.add('is-wrap');
      const bb = el.getBoundingClientRect();
      d = { w: Math.max(24, Math.ceil(bb.width) || 120), h: Math.max(12, Math.ceil(bb.height) || 18) };
      el.style.maxWidth = '';
      el.classList.remove('is-wrap');
      wrapDims.set(key, d);
    }
    return d;
  }

  function hideItem(id) {
    const el = labelEls.get(id);
    if (el) {
      el.classList.remove('is-active');
      el.classList.add('is-hidden');
      el.style.maxWidth = '';
      el.classList.remove('is-wrap');
    }
    const ln = lineEls.get(id);
    if (ln) ln.g.classList.remove('is-active');
    silSvg.delete(id);
    if (layer.__sil) delete layer.__sil[id];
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

  // Screen bbox of the subject (watch / movement / billet) — labels must stay outside it.
  const _v = new THREE.Vector3();
  let silAt = -1e9;
  let silCache = null;
  // getSilhouette() may return a Box3 (8 corners) or { pts: Vector3[] } (tighter hull)
  function silhouette(cam, W, H, now) {
    const sil = getSilhouette?.();
    const pts = sil?.pts;
    // only the point hull is cached: a Box3 is 8 projections and must track the sway every
    // frame, or a label placed against a stale (wider) silhouette clips its edge.
    if (pts?.length && now - silAt < 200) return silCache;
    silAt = now;
    const isBox = sil && !pts && Number.isFinite(sil.min?.x) && !sil.isEmpty?.();
    if (!pts?.length && !isBox) { silCache = null; return null; }
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    const add = (vx, vy, vz) => {
      _v.set(vx, vy, vz).project(cam);
      const x = (_v.x * 0.5 + 0.5) * W, y = (-_v.y * 0.5 + 0.5) * H;
      if (x < l) l = x;
      if (x > r) r = x;
      if (y < t) t = y;
      if (y > b) b = y;
    };
    if (pts?.length) for (const p of pts) add(p.x, p.y, p.z);
    else for (let i = 0; i < 8; i++) add(i & 1 ? sil.max.x : sil.min.x, i & 2 ? sil.max.y : sil.min.y, i & 4 ? sil.max.z : sil.min.z);
    silCache = { l, t, r, b };
    return silCache;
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

  function tick(now) {
    if (!running) return;
    raf = requestAnimationFrame(tick);
    frame++;
    if (openOverlays.size || document.hidden) {
      hideAll();
      return;
    }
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
    const S = silhouette(cam, W, H, now);
    layer.__silAll = S || null;
    const isMobile = mobileMq.matches;
    const minLead = minLeader ?? (isMobile ? 32 : 48);
    const maxLead = typeof maxLeader === 'function' ? maxLeader(isMobile) : (maxLeader ?? Infinity);
    // §30: the domed silhouette is a few px wider, and the sway moves the anchors — a 10px band
    // margin keeps the left-column leaders under the 340px cap in every sway phase.
    const margin = isMobile ? 12 : 10;
    const depthW = depthWeight;
    const top = Math.max(pad, 60);
    const cap = typeof maxVisible === 'function' ? maxVisible(act) : maxVisible;
    placed.length = 0;
    leaders.length = 0;
    const candidates = [];
    const dbg = layer.__dbg || (layer.__dbg = {});
    const why = (id, r, extra) => { dbg[id] = { r, ...extra }; };
    for (const it of items) {
      if (!act.has(it.id)) { hideItem(it.id); why(it.id, 'inactive'); continue; }
      const a = anchors[it.id];
      const pos = a?.pos;
      if (!pos) { hideItem(it.id); why(it.id, 'no-anchor'); continue; }
      const p = pos.clone().project(cam);
      if (p.z < -1 || p.z > 1) { hideItem(it.id); why(it.id, 'behind'); continue; }
      const ax = (p.x * 0.5 + 0.5) * W;
      const ay = (-p.y * 0.5 + 0.5) * H;
      if (ax < -20 || ax > W + 20 || ay < -20 || ay > H + 20) { hideItem(it.id); why(it.id, 'offscreen'); continue; }
      // occlusion hysteresis ~140ms in both directions: hide only after the anchor stays
      // covered, re-show only after it stays clear (prevents frame-to-frame flapping)
      const anchorV = pos.clone();
      anchorV.userData = { exclude: a.exclude || [] };
      const blockedNow = frame % 2 === 0 ? blockedByOccluder(it.id, anchorV) : !!occl.get(it.id)?.raw;
      const st = occl.get(it.id) || { blocked: false, bs: 0, us: 0, raw: false };
      st.raw = blockedNow;
      if (blockedNow) {
        if (!st.bs) st.bs = now;
        st.us = 0;
        if (!st.blocked && now - st.bs >= 140) st.blocked = true;
      } else {
        if (!st.us) st.us = now;
        st.bs = 0;
        if (st.blocked && now - st.us >= 140) st.blocked = false;
      }
      occl.set(it.id, st);
      if (st.blocked) { hideItem(it.id); why(it.id, 'occluded', { ax, ay }); continue; }
      candidates.push({ it, ax, ay, cx: ax, box: a.box || null });
    }
    candidates.sort((a, b) => (b.it.priority || 0) - (a.it.priority || 0));
    // §28b ronde 3: the dot is the projected anchor itself (never moved to a bbox edge);
    // the label side follows where that anchor sits in the cloud of anchors.
    if (autoSide && !isMobile && S && candidates.length > 1) {
      for (const c of candidates) {
        const b = c.box;
        if (b) {
          let l = Infinity, t = Infinity, r = -Infinity, bt = -Infinity;
          for (let i = 0; i < 8; i++) {
            _v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(cam);
            const x = (_v.x * 0.5 + 0.5) * W, y = (-_v.y * 0.5 + 0.5) * H;
            if (x < l) l = x;
            if (x > r) r = x;
            if (y < t) t = y;
            if (y > bt) bt = y;
          }
          c.part = { l, t, r, b: bt };
          c.cx = (l + r) / 2;
        } else c.cx = c.ax;
      }
      for (const c of candidates) {
        c.side = c.it.side === 'left' ? 'left' : 'right';
        c.blockers = candidates.filter((o) => o !== c && o.part).map((o) => o.part);
      }
    }
    const chosen = new Set();
    const laid = [];
    for (const c of candidates) {
      if (chosen.size >= cap) { why(c.it.id, 'cap'); break; }
      let dim = sizeOf(c.it.id);
      let wrapW = 0;
      if (S) {
        // horizontal slot widths beside the silhouette — wrap to 2 lines only if it buys room.
        // §30 ronde 2: desktop sides are locked, so the wrap width is the label's OWN band. Using
        // the wider of the two bands wrapped nothing while the own side had no room for the label,
        // and the callout was dropped (Coda 0.16 pose: S.r grew past the cal label's width).
        let widest = c.side === 'left' ? S.l - margin - pad : W - pad - (S.r + margin);
        // §28b ronde 3: a safe block on the label's own side (the copy column) narrows that band,
        // so a wide label wraps there rather than being pushed to a far band past the leader cap
        if (wrapSafe && c.side === 'left') {
          const lim = safe.filter((q) => q.r <= S.l && q.b > S.t && q.t < S.b).reduce((m, q) => Math.max(m, q.r), pad);
          widest = Math.min(widest, S.l - margin - Math.max(pad, lim + 12));
        }
        // §30 ronde 2: a safe block (the Coda beat copy) can squeeze the band to ~80px; wrapping
        // at 72 keeps a two-line label on its own side instead of dropping the callout entirely.
        if (dim.w > widest && widest >= 72) {
          // quantised so the wrapped-size cache (keyed by width) hits while the sway moves S —
          // a per-frame new width forced a layout flush on every frame and halved the frame rate
          const lw = Math.max(72, Math.floor(widest / 8) * 8);
          const wd = wrappedSize(c.it.id, lw);
          if (wd) { dim = wd; wrapW = lw; } else wrapW = 0;
        }
      }
      // §28b ronde 3: one dot (the anchor), label locked to its own side; prefer a slot whose
      // leader crosses no other leader / no neighbour part, then the shortest leader
      let pl = null, geo = null, deep = 0, over = null, best = Infinity;
      {
        const slots = calloutSlots({ ax: c.ax, ay: c.ay, w: dim.w, h: dim.h, side: c.side ?? c.it.side, S, W, H, pad, top, margin, minLead, pushOut: autoSide, lockSide: autoSide && !isMobile });
        for (const clear of [24, 0]) {
          for (const s of slots) {
            const rect = { l: s.x, t: s.y, r: s.x + dim.w, b: s.y + dim.h };
            if (S && overlapArea(rect, S) > 0) continue;
            if (safe.some((q) => overlapArea(expandRect(rect, clear), q) > 0)) continue;
            if (placed.some((q) => overlapArea(expandRect(rect, gap * 0.5), q) > 0)) continue;
            const g = leaderPath(c.ax, c.ay, s.x, s.y, dim.w, dim.h, s.side);
            if (g.len < minLead) continue;
            if (g.len > maxLead) { if (!over || g.len < over.geo.len) over = { pl: { x: s.x, y: s.y, side: s.side, rect, ax: c.ax, ay: c.ay }, geo: g }; continue; }
            const p = c.blockers?.length ? leaderDepth(g.d, c.blockers) : 0;
            const x = leaders.some((d) => leaderCross(g.d, d)) ? 1 : 0;
            const sc = x * 1e6 + p * depthW + g.len;
            if (sc < best) { best = sc; deep = p; pl = { x: s.x, y: s.y, side: s.side, rect, ax: c.ax, ay: c.ay }; geo = g; }
          }
          if (best < Infinity) break;
        }
      }
      if (!pl && over) { pl = over.pl; geo = over.geo; }
      if (!pl) { hideItem(c.it.id); why(c.it.id, 'no-slot', { ax: c.ax, ay: c.ay, cx: c.cx, part: c.part, w: dim.w, h: dim.h, S, safe: safe.map((q) => [Math.round(q.l), Math.round(q.t), Math.round(q.r), Math.round(q.b)]) }); continue; }
      placed.push(pl.rect);
      leaders.push(geo.d);
      chosen.add(c.it.id);
      why(c.it.id, 'ok', { ax: pl.ax ?? c.ax, ay: pl.ay ?? c.ay, cx: c.cx, part: c.part, w: dim.w, h: dim.h, x: pl.x, y: pl.y, side: pl.side, cross: deep, len: geo.len, over: geo.len > maxLead ? geo.len : 0, S });
      const el = labelEls.get(c.it.id);
      el.classList.remove('is-hidden');
      el.classList.add('is-active');
      if (wrapW) { el.style.maxWidth = `${wrapW}px`; el.classList.add('is-wrap'); }
      else { el.style.maxWidth = ''; el.classList.remove('is-wrap'); }
      el.dataset.side = pl.side;
      el.style.transform = `translate3d(${pl.x.toFixed(1)}px, ${pl.y.toFixed(1)}px, 0)`;
      if (S) { if (!layer.__sil) layer.__sil = {}; layer.__sil[c.it.id] = { l: S.l, t: S.t, r: S.r, b: S.b }; }
      else if (layer.__sil) delete layer.__sil[c.it.id];
      const ln = lineEls.get(c.it.id);
      if (ln) {
        ln.p.setAttribute('d', geo.d);
        ln.c.setAttribute('cx', (pl.ax ?? c.ax).toFixed(1));
        ln.c.setAttribute('cy', (pl.ay ?? c.ay).toFixed(1));
        ln.g.classList.add('is-active');
      }
      laid.push({ c, el, ln, x: pl.x, y: pl.y, w: dim.w, h: dim.h, side: pl.side, rect: pl.rect, geo, ax: pl.ax ?? c.ax, ay: pl.ay ?? c.ay });
    }
    for (const [a, b] of untangleCross(laid, { top, pad, H, S, safe, gap, minLead, maxLead })) {
      for (const p of [a, b]) {
        p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
        if (p.ln) {
          p.ln.p.setAttribute('d', p.geo.d);
          p.ln.c.setAttribute('cx', p.ax.toFixed(1));
          p.ln.c.setAttribute('cy', p.ay.toFixed(1));
        }
      }
    }
    for (const it of items) {
      if (!chosen.has(it.id)) hideItem(it.id);
    }
  }

  const ctl = { hideAll, refresh: clearDims };

  return {
    start() {
      if (running) return;
      running = true;
      controllers.add(ctl);
      clearDims();
      raf = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      controllers.delete(ctl);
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
