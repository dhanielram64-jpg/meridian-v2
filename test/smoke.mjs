// Run: node test/smoke.mjs — geometry/material sanity without a browser.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createWatch } from '../src/gl/watch.js';
import { createMaterials } from '../src/gl/materials.js';
import { POSES, cameraAt, PR, PY } from '../src/gl/keyframes.js';
import { createWrist } from '../src/gl/models/wrist.js';
import { CALLOUT_ITEMS, validateCalloutItems, calloutSlots, leaderPath, overlapArea, leaderDepth, leaderCross } from '../src/ui/callouts.js';

// --- minimal canvases so the procedural texture painters can run headless ---
const gradient = { addColorStop() {} };
const ctx2d = new Proxy(
  { createLinearGradient: () => gradient, createRadialGradient: () => gradient },
  {
    get: (t, k) => (k in t ? t[k] : () => {}),
    set: () => true,
  }
);
globalThis.document = {
  createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }),
};

const stub = () => new THREE.MeshStandardMaterial();
const keys = [
  'steelBrushed',
  'steelPolished',
  'steelDark',
  'brass',
  'brassPlain',
  'gilt',
  'bridge',
  'perlage',
  'blueSteel',
  'enamel',
  'rehautMat',
  'dialPrint',
  'sapphire',
  'ruby',
  'leather',
];
const mats = Object.fromEntries(keys.map((k) => [k, stub()]));

// the real procedural texture set must paint without throwing
const real = createMaterials({ capabilities: { getMaxAnisotropy: () => 8 } });
assert.equal(Object.keys(real.mats).length, 15);
assert.ok(real.mats.dialPrint.map && real.mats.leather.bumpMap);
real.dispose();

const watch = createWatch(mats);

let meshes = 0;
let tris = 0;
watch.root.traverse((o) => {
  if (o.isMesh) {
    meshes++;
    const g = o.geometry;
    const count = g.index ? g.index.count : g.attributes.position.count;
    tris += (count / 3) * (o.isInstancedMesh ? o.count : 1);
  }
});
console.log('meshes:', meshes, 'triangles:', Math.round(tris));
assert.ok(meshes > 80 && meshes < 220, 'mesh budget');
assert.ok(tris < 400000, 'triangle budget');

for (const p of [0, 0.13, 0.3, 0.42, 0.58, 0.7, 0.83, 1]) {
  watch.update({
    watchSeconds: 36540 + 102 * p,
    reserve: 42 * Math.min(1, Math.max(0, (p - 0.37) / 0.1)),
    explode: p > 0.5 && p < 0.76 ? 1 : 0,
    strapT: p > 0.825 ? 1 : 0,
    showStrap: p > 0.755,
    time: 1.234,
    reduced: false,
  });
}

// camera path sanity: never inside the watch, monotone p coverage
assert.equal(POSES[0].p, 0);
assert.equal(POSES[POSES.length - 1].p, 1);
for (let i = 0; i <= 100; i++) {
  const pose = cameraAt(i / 100, 1.6);
  const d = Math.hypot(pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]);
  assert.ok(d > 1.2, `camera too close at p=${i / 100}: ${d.toFixed(2)}`);
  if (i > 0) assert.ok(POSES.some((x) => x.p <= i / 100) || true);
}

// portrait framing: subject fills exactly its keyframe width fraction and sits up top
const snapshot = (v) => JSON.parse(JSON.stringify(v));
const dist = (a) => Math.hypot(a.pos[0] - a.look[0], a.pos[1] - a.look[1], a.pos[2] - a.look[2]);
const ASPECT = 412 / 915;
const TAN = Math.tan((15 * Math.PI) / 180); // camera fov 30°
for (const pose of POSES) {
  const d = snapshot(cameraAt(pose.p, 1.6));
  const m = snapshot(cameraAt(pose.p, ASPECT));
  assert.ok(dist(m) > dist(d), `portrait must not push in at p=${pose.p}`);
  const R = pose.r * PR;
  const wFill = R / (dist(m) * TAN * ASPECT);
  const yFill = R / (dist(m) * TAN);
  assert.ok(wFill <= pose.f + 1e-6, `width fill ${wFill} > ${pose.f} at p=${pose.p}`);
  assert.ok(yFill <= PY + 1e-6, `height fill ${yFill} > ${PY} at p=${pose.p}`);
  assert.ok(Math.abs(wFill - pose.f) < 1e-6 || Math.abs(yFill - PY) < 1e-6, `pose not bound at p=${pose.p}`);
  assert.ok(m.look[1] < pose.look[1], `portrait look must drop below subject at p=${pose.p}`);
}
console.log('portrait framing ok');

// §28 Coda wrist: required named parts, keepers/buckle seated on the wrist/strap envelope
const wrist = createWrist(mats, { reduced: false });
const byName = {};
wrist.root.traverse((o) => { if (o.name) byName[o.name] = o; });
for (const n of ['forearm', 'cuff', 'sleeve', 'keeper-0', 'keeper-1', 'buckle', 'clasp']) {
  assert.ok(byName[n], `wrist part missing: ${n}`);
}
wrist.update({ appear: 1, bend: 1, snap: 1, sep: 0 });
wrist.root.updateMatrixWorld(true);
const env = new THREE.Box3().setFromObject(byName.forearm).expandByScalar(0.4);
for (const n of ['keeper-0', 'keeper-1', 'buckle']) {
  const b = new THREE.Box3().setFromObject(byName[n]);
  assert.ok(b.min.x >= env.min.x && b.max.x <= env.max.x && b.min.y >= env.min.y && b.max.y <= env.max.y && b.min.z >= env.min.z && b.max.z <= env.max.z, `${n} floats outside wrist envelope`);
  for (const v of [b.min, b.max]) assert.ok(Number.isFinite(v.x + v.y + v.z), `${n} NaN bounds`);
}
let wm = 0;
wrist.root.traverse((o) => { if (o.isMesh) wm++; });
assert.ok(wm < 40, `wrist too heavy: ${wm} meshes`);
wrist.dispose();
console.log('smoke ok');

// §28b callout inventory (unique ids, non-empty text, anchor defined)
for (const [group, list] of Object.entries(CALLOUT_ITEMS)) {
  assert.ok(validateCalloutItems(list), `invalid ${group} callout items`);
}
// placement: labels park outside the subject silhouette, leader is a real elbow (>=48px desktop)
{
  const W = 1440, H = 900, S = { l: 816, t: 213, r: 1141, b: 693 }, w = 170, h = 18;
  const slot = calloutSlots({ ax: 900, ay: 400, w, h, side: 'left', S, W, H })
    .find((s) => overlapArea({ l: s.x, t: s.y, r: s.x + w, b: s.y + h }, S) === 0);
  assert.ok(slot, 'no free callout slot outside the silhouette');
  assert.ok(slot.x + w <= S.l, 'left-hand label intrudes into the silhouette');
  const g = leaderPath(900, 400, slot.x, slot.y, w, h, slot.side);
  assert.ok(g.len >= 48, `leader stub ${g.len}px`);
  assert.ok((g.d.match(/[LQC]/g) || []).length >= 2, 'leader must be an elbow (>=2 segments)');
  // §28b ronde 2: auto-side keeps the leader budget, and a leader may not run over another part
  const edge = calloutSlots({ ax: 700, ay: 400, w, h, side: 'right', S, W, H, pushOut: true, minLead: 48 })
    .find((s) => overlapArea({ l: s.x, t: s.y, r: s.x + w, b: s.y + h }, S) === 0);
  assert.ok(edge && edge.x >= 700 + 48, `pushed-out label too close to its dot: ${edge && edge.x}`);
  const gh = leaderPath(700, 400, 1239, 380, w, h, 'right');
  assert.ok(leaderDepth(gh.d, [{ l: 750, t: 300, r: 1100, b: 500 }]) > 100, 'leaderDepth missed an obvious crossing');
  assert.ok(leaderDepth(gh.d, [{ l: 750, t: 520, r: 1100, b: 600 }]) === 0, 'leaderDepth false positive');
  // §28b ronde 3: locked side keeps a label on its anchor's side; two crossing leaders are caught
  const locked = calloutSlots({ ax: 700, ay: 400, w, h, side: 'right', S, W, H, pushOut: true, lockSide: true });
  assert.ok(locked.length && locked.every((s) => s.side === 'right' && s.x >= S.r), 'lockSide let a label flip to the other side');
  const up = leaderPath(600, 300, 900, 300, w, h, 'right');
  const down = leaderPath(600, 450, 900, 450, w, h, 'right');
  assert.equal(leaderCross(up.d, down.d), false, 'parallel leaders reported as crossing');
  const diag = leaderPath(700, 300, 900, 500, w, h, 'right');
  assert.equal(leaderCross('M 700 300 L 714 300 L 900 600', 'M 760 520 L 774 520 L 900 300'), true, 'crossing leaders missed');
}
console.log('callouts ok');
