import * as THREE from 'three';
import { createEnv } from '../env.js';
import { createMaterials } from '../materials.js';
import { groundShadowOpacity } from '../finish.js';
import { createOrigin } from '../models/origin.js';
import { clamp, smoothstep, prefersReducedMotion } from '../../core/motion.js';
import { clockNow } from '../../core/horology.js';

// V2.7/V2.8: The Bench. One Origin, assembled across six chapters, then aged
// fifty years in the epilogue. The world reads its own scroll progress from the
// story element, so it never inherits the Showcase story's number on a route swap.
const EPI_START = 0.885;
const EPI_END = 0.995;

// camera poses keyed on page progress p: [p, posX, posY, posZ, lookX, lookY, lookZ]
const K = [
  [0.0, 0.3, 1.7, 6.2, 0, 0.1, 0],
  [0.055, 1.3, 1.2, 5.3, 0, 0, 0],
  [0.185, 1.8, 1.0, 4.8, 0, 0, 0],
  [0.2, 2.6, 1.05, 3.0, 0, -0.62, 0],
  [0.33, 3.0, 1.15, 2.8, 0.15, -0.62, 0],
  [0.345, 0.5, 1.0, 3.1, 0, 0.05, 0.2],
  [0.475, 0.3, 0.8, 2.5, 0, 0.05, 0.25],
  [0.4825, -4.23, 0.85, 1.8, 0, 0.02, -0.1],
  [0.49, -2.7, 0.8, -3.3, 0, 0, -0.45],
  [0.62, -1.5, 0.6, -3.1, 0, 0, -0.45],
  [0.635, -1.2, 0.5, -2.9, 0, 0, -0.45],
  [0.765, -1.0, 0.4, -2.6, 0, 0, -0.45],
  [0.77, 4.2, 1.0, -1.83, 0, -0.3, -0.22],
  [0.775, 2.3, 1.6, 4.7, 0, -0.2, 0],
  [0.875, 2.7, 1.8, 5.5, 0, -0.1, 0],
  [0.885, 2.3, 1.4, 5.6, 0, 0, 0],
  [0.9, 1.6, 1.1, 4.6, 0, 0, 0],
  [0.915, -2.4, 0.9, 4.8, 0, -0.25, 0],
  [0.932, 3.4, 0.9, 3.4, 0.3, 0, 0],
  [0.947, -2.6, 0.7, 4.6, 0, -0.3, -0.1],
  [0.955, -5.18, 0.8, -0.42, 0, -0.15, -0.05],
  [0.963, -1.8, 0.7, -4.9, 0, 0, -0.3],
  [0.9695, -4.65, 0.9, 1.55, 0, 0, -0.15],
  [0.976, 1.6, 1.1, 5.4, 0, 0, 0],
  [1.0, 2.3, 1.4, 5.6, 0, 0, 0],
];

const C = (hex) => new THREE.Color(hex);
const AGE = {
  leatherNew: C(0x7a4e2e), leatherOld: C(0x321d0f),
  brushNew: C(0xc6cacd), brushOld: C(0xad9d80),
  polishNew: C(0xd8dcde), polishOld: C(0xb9aa8c),
  bone: C(0xede6d6), wet: C(0x8a6a3a), aged: C(0xd6bf8f),
  giltNew: C(0xdcbb80), giltOld: C(0xb09662),
};
const tmpC = new THREE.Color();

function paperTex() {
  const s = 1024;
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const g = cv.getContext('2d');
  g.fillStyle = '#e9e1d0';
  g.fillRect(0, 0, s, s);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(${120 + Math.random() * 60 | 0},${105 + Math.random() * 50 | 0},${80 + Math.random() * 40 | 0},${0.03 + Math.random() * 0.05})`;
    g.fillRect(Math.random() * s, Math.random() * s, 1.6, 1.6);
  }
  g.strokeStyle = 'rgba(20,19,15,0.10)';
  g.lineWidth = 1;
  for (let i = 0; i <= 16; i++) {
    const x = (i / 16) * s;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke();
  }
  g.strokeStyle = 'rgba(20,19,15,0.16)';
  for (let i = 0; i <= 10; i++) {
    const y = (i / 10) * s;
    g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke();
  }
  // drafting arcs, like a sketch left on the bench
  g.strokeStyle = 'rgba(20,19,15,0.22)';
  g.lineWidth = 1.4;
  g.beginPath(); g.arc(s * 0.5, s * 0.5, s * 0.2, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(s * 0.5, s * 0.5, s * 0.11, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(s * 0.5, s * 0.24); g.lineTo(s * 0.5, s * 0.3); g.stroke();
  g.beginPath(); g.moveTo(s * 0.24, s * 0.5); g.lineTo(s * 0.3, s * 0.5); g.stroke();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function blobTex(alpha) {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
  gr.addColorStop(0, `rgba(20,19,15,${alpha})`);
  gr.addColorStop(0.55, `rgba(20,19,15,${alpha * 0.4})`);
  gr.addColorStop(1, 'rgba(20,19,15,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  return new THREE.CanvasTexture(cv);
}

function scratchTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const g = cv.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, s, s);
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * s, y = Math.random() * s, a = Math.random() * Math.PI, l = 12 + Math.random() * 70;
    g.strokeStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.6})`;
    g.lineWidth = 0.6 + Math.random() * 0.8;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  return new THREE.CanvasTexture(cv);
}

export function createWorld(stage) {
  const { scene, camera, renderer } = stage;
  const reduced = prefersReducedMotion();
  const matBag = createMaterials(renderer);
  const mats = matBag.mats;
  const env = createEnv(renderer, scene, 'bright');

  /* ---------- lights (start dark; the shared scene may still belong to another world) ---------- */
  const key = new THREE.DirectionalLight(0xffe7c4, 0);
  key.position.set(3.4, 4.6, 3.2);
  const fill = new THREE.DirectionalLight(0xbfd4ff, 0);
  fill.position.set(-4, 1.6, 2.4);
  const hemi = new THREE.HemisphereLight(0xf6f0e4, 0x2a2318, 0);
  const fire = new THREE.PointLight(0xffb066, 0, 4.5, 2);
  fire.position.set(0, 0.1, 1.1);
  scene.add(key, fill, hemi, fire);

  /* ---------- bench ---------- */
  const root = new THREE.Group();
  scene.add(root);
  const benchTex = paperTex();
  const bench = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 22),
    new THREE.MeshStandardMaterial({ map: benchTex, roughness: 0.94, metalness: 0 })
  );
  bench.rotation.x = -Math.PI / 2;
  bench.position.set(0, -1.95, -1.2);
  root.add(bench);

  const blobTexA = blobTex(0.5);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.2), new THREE.MeshBasicMaterial({ map: blobTexA, transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2;
  blob.position.set(0, -1.93, 0);
  root.add(blob);

  /* ---------- the watch ---------- */
  const watch = createOrigin(mats);
  root.add(watch.root);
  watch.update({ watchSeconds: clockNow(), explode: 0, reserve: 42, strapT: 1, showStrap: true, time: 0, reduced: true });

  // sketch: edges of the case, crystal, dial and rehaut, captured at zero explode
  const wire = (() => {
    const pts = [];
    watch.root.updateMatrixWorld(true);
    const v = new THREE.Vector3();
    watch.root.traverse((o) => {
      if (!o.isMesh || !o.name || !['case', 'crystal', 'dial', 'dialPrint', 'rehaut'].includes(o.name)) return;
      const e = new THREE.EdgesGeometry(o.geometry, 26);
      const p = e.attributes.position;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
        pts.push(v.x, v.y, v.z);
      }
      e.dispose();
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x14130f, transparent: true, opacity: 0.9 }));
    lines.visible = false;
    lines.frustumCulled = false;
    root.add(lines);
    return lines;
  })();

  // chamfered lathe helper (axis Z after rotation)
  const chamfer = (r, h, bev, seg = 64) => {
    const pts = [
      [0, -h / 2], [r - bev, -h / 2], [r, -h / 2 + bev], [r, h / 2 - bev],
      [r - bev, h / 2], [0, h / 2],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.LatheGeometry(pts, seg);
    g.rotateX(Math.PI / 2);
    return g;
  };
  // upright chamfered cylinder (axis Y) and a hollow case-ring blank
  const chamferY = (r, h, bev, seg = 64) => {
    const pts = [
      [0, -h / 2], [r - bev, -h / 2], [r, -h / 2 + bev], [r, h / 2 - bev],
      [r - bev, h / 2], [0, h / 2],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, seg);
  };
  const ring = (rO, rI, h, seg = 64) => {
    const pts = [
      [rI, -h / 2], [rO - 0.03, -h / 2], [rO, -h / 2 + 0.03], [rO, h / 2 - 0.03],
      [rO - 0.03, h / 2], [rI + 0.03, h / 2], [rI, h / 2 - 0.03], [rI, -h / 2 + 0.03], [rI, -h / 2],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, seg);
  };

  /* --- 02: press ram + 316L billet + die block + case ring blank --- */
  const ch02G = new THREE.Group();
  ch02G.visible = false;
  root.add(ch02G);
  const dieSideMat = mats.steelDark.clone();
  dieSideMat.color.setHex(0x3b4142);
  dieSideMat.metalness = 0.5;
  dieSideMat.roughness = 0.58;
  const dieTopMat = mats.steelDark.clone();
  dieTopMat.color.setHex(0x686e6f);
  dieTopMat.metalness = 0.6;
  dieTopMat.roughness = 0.5;
  const die = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.6, 2.4),
    [dieSideMat, dieSideMat, dieTopMat, dieSideMat, dieSideMat, dieSideMat]);
  die.position.set(0, -1.64, 0);
  ch02G.add(die);
  const blankMat = mats.steelBrushed.clone();
  blankMat.color.setHex(0xdde1e2);
  blankMat.metalness = 0.72;
  blankMat.roughness = 0.24;
  blankMat.envMapIntensity = 1.25;
  blankMat.side = THREE.DoubleSide;
  const blank = new THREE.Mesh(ring(0.68, 0.46, 0.30), blankMat);
  blank.position.set(0.62, -1.19, 0.48);
  blank.name = 'case-blank';
  ch02G.add(blank);
  const billetMat = mats.steelBrushed.clone();
  billetMat.color.setHex(0xc9cccd);
  billetMat.metalness = 0.45;
  billetMat.roughness = 0.5;
  billetMat.envMapIntensity = 0.75;
  billetMat.transparent = true;
  billetMat.side = THREE.DoubleSide;
  const billet = new THREE.Mesh(chamferY(0.58, 0.92, 0.07), billetMat);
  billet.name = 'billet-316l';
  ch02G.add(billet);
  const stampCv = document.createElement('canvas');
  stampCv.width = 384; stampCv.height = 192;
  const stampCtx = stampCv.getContext('2d');
  if (stampCtx) {
    stampCtx.clearRect(0, 0, 384, 192);
    stampCtx.font = '700 118px "IBM Plex Mono", monospace';
    stampCtx.textAlign = 'center'; stampCtx.textBaseline = 'middle';
    stampCtx.fillStyle = '#161614';
    stampCtx.fillText('316L', 192, 96);
  }
  const stampTex = new THREE.CanvasTexture(stampCv);
  stampTex.colorSpace = THREE.SRGBColorSpace;
  const stampMat = new THREE.MeshBasicMaterial({ map: stampTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const stamp = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.29), stampMat);
  stamp.name = 'billet-stamp';
  stamp.rotation.y = 0.621;
  ch02G.add(stamp);
  const ramMat = mats.steelBrushed.clone();
  ramMat.color.setHex(0x6d7375);
  ramMat.metalness = 0.5;
  ramMat.roughness = 0.42;
  ramMat.envMapIntensity = 0.8;
  const ram = new THREE.Mesh(chamferY(1.02, 0.82, 0.07), ramMat);
  ram.name = 'press-ram';
  ch02G.add(ram);
  // §30 press detail: locating pins on the die + a bolted hydraulic cap on the ram
  const pinGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12);
  for (const [px, pz] of [[-1.32, -0.98], [1.32, -0.98], [-1.32, 0.98], [1.32, 0.98]]) {
    const pin = new THREE.Mesh(pinGeo, mats.steelPolished);
    pin.position.set(px, -1.28, pz);
    ch02G.add(pin);
  }
  const capPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.08, 32), mats.steelPolished);
  capPlate.position.y = 0.4;
  ram.add(capPlate);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 6), mats.steelPolished);
    bolt.position.set(Math.cos(a) * 0.34, 0.45, Math.sin(a) * 0.34);
    ram.add(bolt);
  }
  const shadow02 = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.4),
    new THREE.MeshBasicMaterial({ map: blobTex(0.55), transparent: true, depthWrite: false }));
  shadow02.rotation.x = -Math.PI / 2;
  shadow02.position.set(0, -1.945, 0.05);
  shadow02.visible = false;
  root.add(shadow02);
  const aoMap = shadow02.material.map;
  const ringAO = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.95),
    new THREE.MeshBasicMaterial({ map: aoMap, transparent: true, depthWrite: false, opacity: 0.55 }));
  ringAO.rotation.x = -Math.PI / 2;
  ringAO.position.set(0.62, -1.336, 0.48);
  ringAO.visible = false;
  ch02G.add(ringAO);
  const billetAOMat = new THREE.MeshBasicMaterial({ map: aoMap, transparent: true, depthWrite: false, opacity: 0.4 });
  const billetAO = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), billetAOMat);
  billetAO.rotation.x = -Math.PI / 2;
  billetAO.position.set(-0.25, -1.333, -0.35);
  billetAO.visible = false;
  ch02G.add(billetAO);

  /* --- 03: copper dial blank + wet enamel pool + kiln ring + applied indices --- */
  const ch03G = new THREE.Group();
  ch03G.visible = false;
  root.add(ch03G);
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.4, metalness: 1, transparent: true });
  const copper = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.035, 64), copperMat);
  copper.rotation.x = Math.PI / 2;
  copper.position.set(0, 0.02, -0.07);
  ch03G.add(copper);
  const enamelMat = new THREE.MeshPhysicalMaterial({
    color: 0x8a6a3a, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, transparent: true, opacity: 0.94,
  });
  const enamel = new THREE.Mesh(new THREE.CylinderGeometry(0.83, 0.83, 0.028, 64), enamelMat);
  enamel.rotation.x = Math.PI / 2;
  enamel.position.set(0, 0.02, -0.035);
  ch03G.add(enamel);
  const kilnMat = new THREE.MeshBasicMaterial({ color: 0xffb066, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const kiln = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.018, 8, 96), kilnMat);
  kiln.position.set(0, 0.02, 0.0);
  ch03G.add(kiln);
  const idxMat = new THREE.MeshStandardMaterial({ color: 0x2b2620, metalness: 0.7, roughness: 0.32, transparent: true, opacity: 0 });
  const indices = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const w = i % 3 === 0 ? 0.07 : 0.04;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, i % 3 === 0 ? 0.2 : 0.15, 0.02), idxMat);
    m.position.set(Math.sin(a) * 0.62, Math.cos(a) * 0.62, 0.0);
    m.rotation.z = -a;
    indices.add(m);
  }
  ch03G.add(indices);

  // timing rings around the movement (chapter 05)
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x9a6b2f, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const rings = [0.98, 1.16, 1.34].map((r, i) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.008, 96), ringMat);
    m.position.z = -0.72;
    m.visible = false;
    m.userData.dir = i % 2 ? -1 : 1;
    root.add(m);
    return m;
  });

  // crystal micro-scratches: a roughness map whose strength is driven by age
  const scratch = scratchTex();
  mats.sapphire.roughnessMap = scratch;
  mats.sapphire.needsUpdate = true;

  /* ---------- progress: measured from the story element, never from the router ---------- */
  let span = { top: 0, range: 1 };
  function measure() {
    const el = document.querySelector('[data-atelier-story]');
    if (!el) return;
    span = { top: el.offsetTop, range: Math.max(1, el.offsetHeight - window.innerHeight) };
  }
  function readP() {
    return clamp((window.scrollY - span.top) / span.range);
  }
  addEventListener('resize', measure, { passive: true });

  let active = false;

  function poseAt(pg) {
    let i = 0;
    while (i < K.length - 2 && pg >= K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1];
    const k = smoothstep(0, 1, clamp((pg - a[0]) / Math.max(1e-4, b[0] - a[0])));
    const mix = (j) => a[j] + (b[j] - a[j]) * k;
    return { px: mix(1), py: mix(2), pz: mix(3), lx: mix(4), ly: mix(5), lz: mix(6) };
  }

  /* keep the subject out of the active chapter's copy: park it in the largest free band
     beside the text block and pull back until it fits (desktop + portrait alike) */
  const TAN = Math.tan((15 * Math.PI) / 180);
  const WATCH_R = 1.4; // nominal radius of the bench subject (origin case + lugs)
  let bandKey = '', curBand = { x: 0, y: 0, r: 240, box: [0, 0, 1, 1] };
  function bandFor(W, H) {
    const act = document.querySelector('.view--atelier .chapter.is-active');
    const hr = document.querySelector('.hud--atelier')?.getBoundingClientRect();
    const hud = hr && hr.width > 1 ? { l: hr.left, t: hr.top, r: hr.right, b: hr.bottom } : null;
    const key = `${act?.dataset.chapter ?? '-'}|${W}x${H}|${hud ? `${Math.round(hud.r)}x${Math.round(hud.b)}` : '-'}`;
    if (key !== bandKey) {
      bandKey = key;
      const r = act?.querySelector('.ch-text')?.getBoundingClientRect();
      const pad = 14; // clear the copy, the HUD box and the frame edge
      const free = r && r.width > 1
        ? [[0, 0, W, r.top], [0, r.bottom, W, H], [0, 0, r.left, H], [r.right, 0, W, H]]
        : [[0, 0, W, H]];
      const cut = hud ? [hud.l - pad, hud.t - pad, hud.r + pad, hud.b + pad] : null;
      let best = null;
      for (const a of free) {
        // slice each free band around the HUD box: above, below, left, right
        const parts = cut ? [
          [a[0], a[1], a[2], Math.min(a[3], cut[1])],
          [a[0], Math.max(a[1], cut[3]), a[2], a[3]],
          [a[0], a[1], Math.min(a[2], cut[0]), a[3]],
          [Math.max(a[0], cut[2]), a[1], a[2], a[3]],
        ] : [a];
        for (const p of parts) {
          const w = p[2] - p[0] - 2 * pad, h = p[3] - p[1] - 2 * pad;
          if (w < 40 || h < 40) continue;
          const rad = Math.min(w, h) / 2;
          if (!best || rad > best.r) best = { r: rad, x: (p[0] + p[2]) / 2, y: (p[1] + p[3]) / 2, box: [p[0] + pad, p[1] + pad, p[2] - pad, p[3] - pad] };
        }
      }
      curBand = best
        ? { x: 2 * best.x / W - 1, y: 1 - 2 * best.y / H, r: Math.min(best.r, 420), box: best.box }
        : { x: 0, y: 0, r: Math.min(0.3 * H, 420), box: [0, 0, W, H] };
    }
    return curBand;
  }

  const look = new THREE.Vector3();
  const dirV = new THREE.Vector3(), rightV = new THREE.Vector3(), upV = new THREE.Vector3();
  const corner = new THREE.Vector3();
  const sBox = new THREE.Box3(), tBox = new THREE.Box3();
  function grow(obj, box) {
    obj.traverse((o) => {
      if (!(o.isMesh || o.isLine) || !o.geometry || o === bench || o === blob) return; // the bench and its shadow are scenery, not subject
      for (let n = o; n; n = n.parent) if (!n.visible) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      box.union(tBox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));
    });
  }
  function subjectBox() {
    sBox.makeEmpty();
    root.updateWorldMatrix(true, true);
    if (watch.root.visible) grow(watch.root, sBox);
    if (wire.visible) grow(wire, sBox);
    if (ch02G.visible) grow(ch02G, sBox);
    if (ch03G.visible) grow(ch03G, sBox);
    for (const r of rings) if (r.visible) grow(r, sBox);
    return sBox;
  }
  function screenBox(W, H) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? sBox.max.x : sBox.min.x, i & 2 ? sBox.max.y : sBox.min.y, i & 4 ? sBox.max.z : sBox.min.z).project(camera);
      if (corner.z > 1 || corner.z < -1) return null;
      const sx = (corner.x * 0.5 + 0.5) * W, sy = (-corner.y * 0.5 + 0.5) * H;
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx;
      if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    return { x0, y0, x1, y1 };
  }
  function applyCamera(pg, aspect) {
    const s = poseAt(pg);
    const W = window.innerWidth || 1, H = window.innerHeight || 1;
    const d0 = Math.hypot(s.px - s.lx, s.py - s.ly, s.pz - s.lz) || 1;
    const b = bandFor(W, H);
    window.__at = { p: +pg.toFixed(3), x: +b.x.toFixed(2), y: +b.y.toFixed(2), r: Math.round(b.r), key: bandKey };
    dirV.set((s.px - s.lx) / d0, (s.py - s.ly) / d0, (s.pz - s.lz) / d0);
    look.set(s.lx, s.ly, s.lz);
    let dist = d0 * clamp((WATCH_R / (d0 * TAN)) * (H / 2) / b.r, 0.8, 4);
    const [bl, bt, br, bb] = b.box;
    const rw = Math.max(40, br - bl), rh = Math.max(40, bb - bt);
    const rcx = (bl + br) / 2, rcy = (bt + bb) / 2;
    const box = subjectBox();
    // fit the measured subject into the free band, then centre it there
    for (let i = 0; i < 3 && !box.isEmpty(); i++) {
      camera.position.copy(look).addScaledVector(dirV, dist);
      camera.lookAt(look);
      camera.updateMatrixWorld();
      const q = screenBox(W, H);
      if (!q) break;
      // fit into 85% of the band: the subject's own soft shadow sits just outside its bbox
      dist *= clamp(Math.max((q.x1 - q.x0) / (0.85 * rw), (q.y1 - q.y0) / (0.85 * rh)), 0.55, 4);
      camera.position.copy(look).addScaledVector(dirV, dist);
      camera.lookAt(look);
      camera.updateMatrixWorld();
      const q2 = screenBox(W, H);
      if (!q2) break;
      const halfW = dist * TAN * aspect, halfH = dist * TAN;
      rightV.set(1, 0, 0).applyQuaternion(camera.quaternion);
      upV.set(0, 1, 0).applyQuaternion(camera.quaternion);
      const mv = corner.set(0, 0, 0)
        .addScaledVector(rightV, -((rcx - (q2.x0 + q2.x1) / 2) / W) * 2 * halfW)
        .addScaledVector(upV, ((rcy - (q2.y0 + q2.y1) / 2) / H) * 2 * halfH);
      camera.position.add(mv);
      look.add(mv);
    }
    camera.lookAt(look);
  }

  // §28b callout anchors in final part space; nudge toward the camera so an exposed
  // surface reads as visible while geometry in front still occludes it.
  const plateMesh = watch.root.getObjectByName('plate');
  const balanceMesh = watch.root.getObjectByName('balance');
  const strapMesh = watch.root.getObjectByName('strapRibbon');
  const anchorV = new THREE.Vector3();
  const camDirV = new THREE.Vector3();
  function anchorAt(x, y, z, frame, exclude, lift = 0.14) {
    const v = new THREE.Vector3(x, y, z);
    if (frame) v.applyMatrix4(frame.matrixWorld);
    camDirV.copy(camera.position).sub(v);
    if (camDirV.lengthSq() > 1e-6) v.addScaledVector(camDirV.normalize(), lift);
    return { pos: v, exclude: exclude ? (Array.isArray(exclude) ? exclude : [exclude]) : [] };
  }
  let occCache = [];
  let occAt = -1e9;
  function calloutAnchors() {
    if (!active) return {};
    root.updateMatrixWorld(true);
    watch.root.updateMatrixWorld(true);
    ch02G.updateMatrixWorld(true);
    ch03G.updateMatrixWorld(true);
    const out = {
      '01': anchorAt(0.55, 0.62, 0.10, root),
      '03': anchorAt(-0.34, 0.42, 0.18, root, enamel),
      '04': anchorAt(0, 0, 0, balanceMesh, plateMesh),
      '05': anchorAt(-0.42, 0.46, -0.30, watch.root),
      '06': anchorAt(-0.14, -0.92, 0.12, watch.root, strapMesh),
    };
    const bp = billet.getWorldPosition(new THREE.Vector3());
    bp.x += 0.34; bp.y += 0.22; bp.z += 0.24;
    out['02'] = anchorAt(bp.x, bp.y, bp.z, null, billet, 0.05);
    return out;
  }
  function calloutOccluders() {
    const now = performance.now();
    if (now - occAt < 140) return occCache;
    occAt = now;
    const list = [];
    const add = (obj) => {
      if (!obj?.visible) return;
      obj.traverse((o) => {
        if (!o.isMesh) return;
        for (let n = o; n; n = n.parent) if (!n.visible) return;
        list.push(o);
      });
    };
    add(ch02G);
    add(ch03G);
    if (watch.root.visible) add(watch.root);
    occCache = list;
    return list;
  }

  const epilogueAge = (e) => {
    if (e < 0.14) return 0;
    if (e < 0.29) return 0.05 * clamp((e - 0.14) / 0.14);
    if (e < 0.43) return 0.05 + 0.2 * clamp((e - 0.29) / 0.13);
    if (e < 0.57) return 0.25 + 0.25 * clamp((e - 0.43) / 0.13);
    if (e < 0.71) return 0.5 + 0.3 * clamp((e - 0.57) / 0.13);
    return 1;
  };

  // §28b: measured subject box — callout labels park outside it
  function calloutSilhouette() {
    if (!active) return null;
    const b = subjectBox();
    return b.isEmpty() ? null : b.clone();
  }

  return {
    activate() {
      active = true;
      measure();
      scene.environment = env.texture;
      renderer.toneMappingExposure = 1.02;
      key.intensity = 2.2; fill.intensity = 0.55; hemi.intensity = 0.55;
      root.visible = true;
    },
    deactivate() {
      active = false;
      key.intensity = fill.intensity = hemi.intensity = fire.intensity = 0;
      root.visible = false;
    },
    // the router hands us the Showcase story's number on a route swap — ignore it
    setProgress() {},
    getCamera() { return camera; },
    calloutAnchors,
    calloutOccluders,
    calloutSilhouette,
    update(time) {
      if (!active) return;
      const p = readP();
      const e = clamp((p - EPI_START) / (EPI_END - EPI_START));
      const age = epilogueAge(e);
      const inEpi = p >= EPI_START;

      /* --- assembly schedule --- */
      let explode = 0;
      if (p >= 0.2 && p < 0.345) explode = 1 - 0.38 * smoothstep(0, 1, (p - 0.2) / 0.145);
      // §31b: a solid caseback only opens with explode, so the calibre chapters (04 calibre,
      // 05 regulation) hold the back open and close it at the end of 05 ("before the case is closed")
      else if (p >= 0.345 && p < 0.765) explode = 0.62 * (1 - smoothstep(0, 1, (p - 0.735) / 0.03));
      const strapT = p < 0.775 ? 0 : smoothstep(0, 1, (p - 0.775) / 0.1);
      const watchOn = p >= 0.49;

      /* --- sketch wireframe: draws on in 01, hides at 02, returns faint at the very end --- */
      const q1 = clamp((p - 0.055) / (0.185 - 0.055));
      const finalWire = smoothstep(0.83, 0.9, e);
      wire.visible = p < 0.2 || finalWire > 0.001;
      if (p < 0.2) {
        const total = wire.geometry.attributes.position.count;
        wire.geometry.setDrawRange(0, Math.floor((total * smoothstep(0.05, 0.95, q1)) / 2) * 2);
        wire.material.opacity = 0.9 * (1 - smoothstep(0.185, 0.2, p));
        wire.position.set(0, 0, 0);
        wire.scale.setScalar(1);
      } else {
        wire.geometry.setDrawRange(0, Infinity);
        wire.material.opacity = 0.25 * finalWire;
        wire.position.set(0.06, -0.05, -0.9);
        wire.scale.setScalar(1.04);
      }

      /* --- 02: 316L billet pressed into a 42mm case ring on the die --- */
      const q2 = clamp((p - 0.2) / 0.145);
      ch02G.visible = p >= 0.2 && p < 0.345;
      shadow02.visible = ch02G.visible;
      if (ch02G.visible) {
        const k = smoothstep(0.02, 0.52, q2);
        const press = smoothstep(0.62, 0.95, q2);
        const by = 0.62 + (-0.88 - 0.62) * k;
        const bh = 1 - 0.40 * press;
        billet.position.set(-0.25, by, -0.35);
        billet.scale.set(1, bh, 1);
        billetMat.opacity = 1 - smoothstep(0.90, 1, q2);
        stamp.position.set(0.09, by - 0.05, 0.13);
        stamp.visible = billetMat.opacity > 0.15;
        stampMat.opacity = billetMat.opacity;
        ram.position.set(-0.25, by + 0.46 * bh + 0.41 + 0.13, -0.35);
        blank.scale.set(1 + 0.02 * press, 1 - 0.08 * press, 1 + 0.02 * press);
        blankMat.color.setHex(press > 0.5 ? 0xe6e9ea : 0xdde1e2);
        const gap = (by - 0.46 * bh) + 1.34;
        billetAO.visible = ch02G.visible;
        billetAOMat.opacity = 0.5 * (1 - smoothstep(0.0, 0.5, gap)) * billetMat.opacity;
        ringAO.visible = ch02G.visible;
      }

      /* --- 03: enamel wet → bone across three firing pulses --- */
      const q3 = clamp((p - 0.345) / 0.13);
      const firing = p >= 0.345 && p < 0.49;
      ch03G.visible = firing;
      if (firing) {
        const pulse = reduced ? 0.4 : Math.abs(Math.sin(q3 * Math.PI * 3));
        copperMat.opacity = 1 - smoothstep(0.04, 0.5, q3);
        copper.scale.setScalar(0.98 + 0.02 * q3);
        const boneT = smoothstep(0.12, 0.94, q3);
        tmpC.lerpColors(AGE.wet, AGE.bone, boneT);
        enamelMat.color.copy(tmpC);
        enamelMat.roughness = 0.1 + 0.28 * (1 - smoothstep(0.55, 1, q3));
        enamelMat.clearcoatRoughness = 0.04 + 0.1 * pulse * (1 - smoothstep(0.8, 1, q3));
        kilnMat.opacity = 0.55 * pulse * (1 - smoothstep(0.82, 1, q3));
        kiln.scale.setScalar(0.94 + 0.12 * q3);
        idxMat.opacity = 0.95 * smoothstep(0.52, 0.95, q3);
      }
      fire.position.set(0, 0.02, 1.3);
      fire.intensity = firing && !reduced ? 7 * Math.abs(Math.sin(q3 * Math.PI * 3)) * (1 - smoothstep(0.82, 1, q3)) : 0;
      mats.dialPrint.opacity = p < 0.49 ? 0 : 0.85;

      /* --- 05 timing rings --- */
      const q5 = clamp((p - 0.635) / 0.13);
      const timing = p >= 0.635 && p < 0.775;
      ringMat.opacity = timing ? 0.5 * Math.sin(Math.PI * q5) : 0;
      for (const r of rings) {
        r.visible = timing;
        r.rotation.z = reduced ? 0 : time * 0.25 * r.userData.dir;
        r.scale.setScalar(0.92 + 0.1 * q5);
      }

      /* --- ageing: leather, steel, enamel, crystal, gilt --- */
      watch.update({
        watchSeconds: clockNow(),
        explode,
        reserve: 42,
        strapT,
        showStrap: strapT > 0.001,
        time,
        reduced,
        strapHex: '#' + tmpC.lerpColors(AGE.leatherNew, AGE.leatherOld, age).getHexString(),
        lume: 0.18,
      });
      watch.root.visible = watchOn;
      blob.material.opacity = groundShadowOpacity(explode) / 0.5; // §7b: blob texture peaks at 0.5 alpha

      mats.leather.roughness = 0.62 + 0.24 * age;
      mats.steelBrushed.color.lerpColors(AGE.brushNew, AGE.brushOld, age);
      mats.steelBrushed.roughness = 0.32 + 0.18 * age;
      mats.steelPolished.color.lerpColors(AGE.polishNew, AGE.polishOld, age);
      mats.steelPolished.roughness = 0.07 + 0.2 * age;
      mats.gilt.color.lerpColors(AGE.giltNew, AGE.giltOld, age);
      // enamel: wet → bone while firing, then bone → aged in the epilogue
      const boneT = firing ? smoothstep(0, 0.9, q3) : p < 0.345 ? 0 : 1;
      tmpC.lerpColors(AGE.wet, AGE.bone, boneT).lerp(AGE.aged, age);
      mats.enamel.color.copy(tmpC);
      mats.dialMat.color.copy(tmpC); // §34: the dial disc reads dialMat, so it fires/ages with the enamel
      mats.sapphire.roughness = 0.02 + 0.62 * age;
      mats.sapphire.envMapIntensity = 1.8 - 0.4 * age;

      // the room warms with the years
      key.color.setHex(inEpi ? 0xffd9ae : 0xffe7c4);
      hemi.color.setHex(inEpi ? 0xf3e6cf : 0xf6f0e4);
      renderer.toneMappingExposure = 1.02 - 0.04 * age;

      applyCamera(p, camera.aspect || 1);
    },
    fly() {},
    dispose() {
      removeEventListener('resize', measure);
      scene.remove(key, fill, hemi, fire, root);
      root.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
      benchTex.dispose();
      blobTexA.dispose();
      scratch.dispose();
      watch.dispose();
      env.dispose?.();
      matBag.dispose();
    },
  };
}
