// Software-projected SVG stills of the real scene: node test/preview.mjs [p ...]
// Writes test/out/p-<p>.svg (served by `npm run dev`) so a browser without
// WebGL can still be used to eyeball composition.
import * as THREE from 'three';
import { writeFileSync, mkdirSync } from 'node:fs';
import { createWatch } from '../src/gl/watch.js';
import { createMaterials } from '../src/gl/materials.js';
import { cameraAt } from '../src/gl/keyframes.js';
import { TL } from '../src/config.js';
import { clamp, smoothstep } from '../src/core/motion.js';

const gradient = { addColorStop() {} };
const ctx2d = new Proxy(
  { createLinearGradient: () => gradient, createRadialGradient: () => gradient },
  { get: (t, k) => (k in t ? t[k] : () => {}), set: () => true }
);
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };

const PORTRAIT = process.env.VIEW === 'm';
const W = PORTRAIT ? 420 : 720;
const H = Math.round(W / Number(process.env.AR || (PORTRAIT ? 420 / 915 : 16 / 9)));
const LIGHT = new THREE.Vector3(-0.45, 0.6, 0.66).normalize();

const matSet = createMaterials({ capabilities: { getMaxAnisotropy: () => 8 } });
const watch = createWatch(matSet.mats);
watch.root.updateMatrixWorld(true);

const cam = new THREE.PerspectiveCamera(30, W / H, 0.5, 24);
const v = new THREE.Vector3();
const n = new THREE.Vector3();
const a = new THREE.Vector3();
const b = new THREE.Vector3();
const c = new THREE.Vector3();
const e1 = new THREE.Vector3();
const e2 = new THREE.Vector3();

const ONLY = process.env.ONLY || '';
const SKIP = process.env.SKIP || '';
const HIDE = (o) => {
  for (let n = o; n; n = n.parent) if (!n.visible) return true;
  const nm = name(o);
  return (ONLY && !nm.startsWith(ONLY)) || (SKIP && nm.startsWith(SKIP));
};
const name = (o) => {
  for (let n = o; n; n = n.parent) if (n.name) return n.name;
  return '';
};
const counts = {};

function collect() {
  const out = [];
  watch.root.traverse((o) => {
    if (!o.isMesh || HIDE(o)) return;
    const m = o.material;
    if (m.transparent && m.opacity < 0.5) return;
    if (m.depthWrite === false) return;
    const g = o.geometry;
    const pos = g.attributes.position;
    if (!pos) return;
    const idx = g.index ? g.index.array : null;
    const count = idx ? idx.length : pos.count;
    const hex = '#' + m.color.getHexString();
    counts[name(o)] = (counts[name(o)] || 0) + count / 3;
    const inst = o.isInstancedMesh ? o.count : 1;
    for (let k = 0; k < inst; k++) {
      for (let i = 0; i < count; i += 3) {
        const i0 = idx ? idx[i] : i;
        const i1 = idx ? idx[i + 1] : i + 1;
        const i2 = idx ? idx[i + 2] : i + 2;
        a.fromBufferAttribute(pos, i0);
        b.fromBufferAttribute(pos, i1);
        c.fromBufferAttribute(pos, i2);
        if (o.isInstancedMesh) {
          o.getMatrixAt(k, new THREE.Matrix4());
        }
        a.applyMatrix4(o.matrixWorld);
        b.applyMatrix4(o.matrixWorld);
        c.applyMatrix4(o.matrixWorld);
        e1.subVectors(b, a);
        e2.subVectors(c, a);
        n.crossVectors(e1, e2).normalize();
        const view = new THREE.Vector3().subVectors(cam.position, a);
        if (m.side === THREE.FrontSide && n.dot(view) < 0) continue;
        const shade = 0.32 + 0.68 * Math.max(0, n.dot(LIGHT));
        a.project(cam);
        b.project(cam);
        c.project(cam);
        const x0 = ((a.x + 1) / 2) * W;
        const y0 = ((1 - a.y) / 2) * H;
        const x1 = ((b.x + 1) / 2) * W;
        const y1 = ((1 - b.y) / 2) * H;
        const x2 = ((c.x + 1) / 2) * W;
        const y2 = ((1 - c.y) / 2) * H;
        const mid = new THREE.Vector3((x0 + x1 + x2) / 3, (y0 + y1 + y2) / 3, (a.z + b.z + c.z) / 3);
        if (mid.x < -40 || mid.x > W + 40 || mid.y < -40 || mid.y > H + 40) continue;
        out.push({ z: mid.z, x0, y0, x1, y1, x2, y2, hex, shade });
      }
    }
  });
  out.sort((p, q) => q.z - p.z);
  return out;
}

const POSE_OVERRIDE = process.env.POSE ? JSON.parse(process.env.POSE) : null;

function frame(p) {
  const pose = POSE_OVERRIDE || cameraAt(p, W / H);
  cam.position.set(...pose.pos);
  cam.lookAt(...pose.look);
  cam.updateMatrixWorld(true);

  watch.update({
    watchSeconds: TL.secondsStart + TL.secondsSpan * p,
    reserve: TL.reserveMax * clamp((p - TL.reserveStart) / (TL.reserveEnd - TL.reserveStart)),
    explode:
      smoothstep(TL.explodeIn[0], TL.explodeIn[1], p) *
      (1 - smoothstep(TL.explodeOut[0], TL.explodeOut[1], p)),
    strapT: smoothstep(TL.strapIn[0], TL.strapIn[1], p),
    showStrap: p > TL.strapShow,
    time: 0.3,
    reduced: true,
  });
  watch.root.updateMatrixWorld(true);

  const tris = collect();
  const body = tris
    .map((t) => {
      const k = t.shade;
      const r = Math.round(parseInt(t.hex.slice(1, 3), 16) * k);
      const g = Math.round(parseInt(t.hex.slice(3, 5), 16) * k);
      const bl = Math.round(parseInt(t.hex.slice(5, 7), 16) * k);
      return `<polygon points="${t.x0.toFixed(1)},${t.y0.toFixed(1)} ${t.x1.toFixed(1)},${t.y1.toFixed(1)} ${t.x2.toFixed(1)},${t.y2.toFixed(1)}" fill="rgb(${r},${g},${bl})"/>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#0d1411"/><text x="14" y="22" fill="#c8a061" font-family="monospace" font-size="13">p=${p.toFixed(2)}</text>${body}</svg>`;
}

if (process.env.COUNTS) {
  frame(0.13);
  console.log(counts);
  process.exit(0);
}
const points = process.argv.slice(2).map(Number);
const list = points.length ? points : [0, 0.13, 0.22, 0.32, 0.42, 0.58, 0.72, 0.81, 0.95];
mkdirSync(new URL('../test/out/', import.meta.url), { recursive: true });
for (const p of list) {
  const svg = frame(p);
  const file = new URL(`../test/out/${PORTRAIT ? 'm' : 'd'}-${p.toFixed(2)}.svg`, import.meta.url);
  writeFileSync(file, svg);
  console.log(p.toFixed(2), (svg.length / 1024).toFixed(0) + 'kB');
}
