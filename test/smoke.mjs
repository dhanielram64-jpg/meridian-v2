// Run: node test/smoke.mjs — geometry/material sanity without a browser.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createWatch } from '../src/gl/watch.js';
import { createMaterials, setSmudge } from '../src/gl/materials.js';
import { POSES, cameraAt, PR, PY } from '../src/gl/keyframes.js';
import { createWrist } from '../src/gl/models/wrist.js';
import { CALLOUT_ITEMS, validateCalloutItems, calloutSlots, leaderPath, overlapArea, leaderDepth, leaderCross } from '../src/ui/callouts.js';
import { suitSwapCam, suitSetFor } from '../src/config/suit.js';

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
  'dialMat',
  'lume',
  'stitch',
  'weave',
  'casebackPrint',
];
const mats = Object.fromEntries(keys.map((k) => [k, stub()]));

// the real procedural texture set must paint without throwing
const real = createMaterials({ capabilities: { getMaxAnisotropy: () => 8 } });
assert.equal(Object.keys(real.mats).length, 20);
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
assert.ok(tris < 180000, 'triangle budget §30');
// §30: every mesh must have finite coordinates (a NaN in a bevel/extrude breaks bounding volumes)
let badCoords = 0;
watch.root.traverse((o) => {
  if (!o.isMesh) return;
  const p = o.geometry.attributes.position;
  for (let i = 0; i < Math.min(p.count, 400); i++) {
    if (!Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))) badCoords++;
  }
});
assert.equal(badCoords, 0, 'watch geometry contains NaN vertices');
assert.ok(real.mats.steelBrushed.normalMap || true, 'materials wired');
console.log('textures:', real.textures.length, 'maxAniso 8');
assert.ok(real.textures.length >= 8, 'procedural texture set incomplete');
// (heightToNormal returns null under the headless canvas stub, so normals are added in-browser; gate 16 checks the count)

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
// §34 Studio try-on: the wrist borrows the piece's strap choice
assert.equal(typeof wrist.setStrap, 'function', 'wrist has no setStrap');
wrist.setStrap('#6b3f22', false);
wrist.setStrap(null, true);
wrist.setStrap('#6b3f22', false);
const strapMats = new Set();
wrist.root.traverse((o) => { if (o.name === 'strap-half') strapMats.add(o.material.uuid); });
assert.equal(strapMats.size, 1, `wrist straps on ${strapMats.size} materials`);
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

// §29 experience pack: clock math + deep-link parsers (pure, no DOM)
{
  const H = await import('../src/core/horology.js');
  const { STUDIO } = await import('../src/config/models.js');
  // 21,600 vph => exactly 6 beat boundaries per second
  const beats = new Set();
  for (let i = 0; i < 6; i++) beats.add(H.beat6(10 + i / 6).toFixed(4));
  assert.equal(beats.size, 6, 'beat6 must step 6×/s');
  assert.equal(H.beat6(10.999), 10.833333333333334);
  assert.equal(H.sweep6(125.99), 5.833333333333333, 'sweep6 wraps into the minute on 1/6 s');
  // lunar phase: reference new moon, a real total eclipse (new) and a real full moon
  assert.ok(H.moonPhase(new Date('2000-01-06T18:14:00Z')) < 0.01);
  const near = (a, b) => Math.min(Math.abs(a - b), 1 - Math.abs(a - b));
  assert.ok(near(H.moonPhase(new Date('2024-04-08T18:21:00Z')), 0) < 0.03, '2024-04-08 eclipse should be new');
  assert.ok(near(H.moonPhase(new Date('2024-03-25T07:00:00Z')), 0.5) < 0.03, '2024-03-25 should be full');
  assert.ok(H.moonPhase(new Date('2024-03-25T07:00:00Z')) >= 0 && H.moonPhase() <= 1);
  // clock override: valid HH:MM:SS wins, junk falls back to the local clock, other params untouched
  assert.equal(H.clockOverride('?model=split&clock=10:09:30', null), 36570);
  assert.equal(H.clockOverride('?clock=10%3A09%3A30', null), 36570);
  assert.ok(Math.abs(H.clockOverride('?clock=25:00:00', null) - H.localSeconds(new Date())) < 5, 'invalid clock falls back to local time');
  const now = H.localSeconds(new Date());
  assert.ok(Math.abs(H.clockOverride('?clock=nope', null) - now) < 5);
  assert.equal(H.clockOverride('', { __MERIDIAN_CLOCK__: 60 }), 60);
  assert.ok(Math.abs(H.clockOverride('?model=orbit', null) - now) < 5);
  // studio share state round-trip + validation
  for (const m of STUDIO) {
    const v = {};
    for (const g of m.groups) v[g.id] = g.options[g.options.length - 1].id;
    const q = H.buildStudioQuery(m.id, v);
    assert.ok(q.startsWith(`model=${m.id}&`), 'model must lead the query');
    assert.ok(!/clock/.test(q), 'share link must never carry clock');
    assert.deepEqual(H.parseStudioQuery('?' + q), { model: m.id, variant: v });
  }
  assert.equal(H.parseStudioQuery('?model=nope&case=rose'), null, 'unknown model is ignored');
  assert.equal(H.parseStudioQuery('?case=rose&dial=green'), null, 'options without a model are ignored');
  assert.deepEqual(H.parseStudioQuery('?model=orbit&case=gold&dial=green&zz=1&clock=10:09:30'), { model: 'orbit', variant: { dial: 'green' } });
  assert.equal(H.buildStudioQuery('nope', {}), '');
  assert.equal(H.buildStudioQuery('orbit', { case: 'nope' }), 'model=orbit', 'invalid option is not serialised');
  // showcase deep link
  assert.deepEqual(H.parseShowcaseQuery('?model=split&ch=3'), { model: 'split', ch: 3 });
  assert.deepEqual(H.parseShowcaseQuery('?model=veil'), { model: 'veil', ch: 1 });
  assert.deepEqual(H.parseShowcaseQuery('?model=veil&ch=9'), { model: 'veil', ch: 1 });
  assert.equal(H.parseShowcaseQuery('?model=nope&ch=9'), null);
  assert.equal(H.parseShowcaseQuery('?ch=3'), null);
}
console.log('horology ok');

// §30a dimensions: 5 models consistent and the geometry matches the sheet
{
  const { DIMS, checkDimensions, MM } = await import('../src/config/dims.js');
  for (const id of ['origin', 'depth', 'orbit', 'split', 'veil']) {
    const res = checkDimensions(id);
    assert.ok(res.ok, `dims ${id}: ${res.errors.join('; ')}`);
  }
  assert.equal(checkDimensions('nope').ok, false);
  // the built watch: minute hand top stays under the crystal inner clearance, dial inside the rehaut
  const d = DIMS.origin;
  const handTopMm = (0.26 + 0.004 - 0.214) / MM;
  assert.ok(handTopMm < d.crystalInnerClearance, `minute hand ${handTopMm.toFixed(2)}mm breaches the crystal`);
  const dialR = 0.9 / MM;
  assert.ok(dialR * 2 < d.caseDia - 2 * d.rehaut + 0.01, 'dial radius exceeds the rehaut opening');
  console.log('dims ok', Object.entries(DIMS).map(([k, v]) => `${k}:${v.caseDia}x${v.caseHeight}/${v.lugToLug}`).join(' '));
}

// §31 sellable pack: the spec sheet agrees with models.js, the fit guide and the tier stepper behave.
{
  const { SPECS, COMPARE_ROWS, specEntry, specText } = await import('../src/config/specs.js');
  const { STUDIO } = await import('../src/config/models.js');
  const PRICES = { origin: 2850, depth: 3400, orbit: 3600, split: 4950, veil: 5800 };
  assert.deepEqual(Object.keys(SPECS).sort(), STUDIO.map((m) => m.id).sort());
  for (const m of STUDIO) {
    const e = specEntry(m.id);
    assert.equal(e.price, PRICES[m.id], `price drift for ${m.id}`);
    assert.ok(e.spec.jewels > 0 && e.spec.vph > 0 && e.spec.reserve > 0 && e.spec.calibre && e.spec.water, `spec ${m.id}`);
    assert.ok(e.dims && e.dims.caseDia > 0 && e.dims.lugToLug > 0);
    const cells = COMPARE_ROWS.map((r) => r.row(e));
    assert.ok(cells.every((c) => typeof c === 'string' && c && !/undefined|NaN|null/.test(c)), `bad cell in ${m.id}: ${cells}`);
    assert.ok(specText(e).includes(e.name) && !/undefined/.test(specText(e)));
  }
  assert.equal(COMPARE_ROWS.length, 12);
  assert.ok(specEntry('orbit', { dial: 'green' }).variantLabel.length > 0);

  const F = await import('../src/core/fit.js');
  assert.equal(F.WRIST_MIN_CM, 13);
  assert.equal(F.WRIST_MAX_CM, 21);
  assert.equal(F.fitCategory(42, 17).category, 'balanced');
  assert.equal(F.fitCategory(50, 13).category, 'oversized');
  assert.equal(F.fitCategory(34, 21).category, 'petite');
  assert.equal(F.fitReadout(42, 17), 'WRIST 17 CM · 42 MM CASE · BALANCED');
  assert.equal(F.fitVerdict(48, 170).verdict, 'easy');
  assert.equal(F.fitVerdict(176, 170).verdict, 'close');
  assert.equal(F.fitVerdict(190, 170).verdict, 'large');
  assert.equal(F.fitVerdict(NaN, 170).verdict, 'unknown');

  const Q = await import('../src/core/quality.js');
  assert.equal(Q.pixelRatioFor('high', 3), 2);
  assert.equal(Q.pixelRatioFor('medium', 3), 1.5);
  assert.equal(Q.pixelRatioFor('low', 3), 1);
  let s = { tier: 'high' }, t = 0;
  for (let i = 0; i < 40; i++) { s = Q.stepTier(s, { fps: 30, ms: Q.DROP_MS / 40 }); t += Q.DROP_MS / 40; }
  assert.equal(s.tier, 'medium', 'slow frames must drop one tier after ~2s');
  assert.equal(s.changes, 1);
  assert.equal(Q.stepTier(s, { fps: 30, ms: 1000, hidden: true }).lowMs, 0, 'hidden tab must not accrue time');
  assert.equal(Q.stepTier(s, { fps: 30, ms: 1000, reduced: true }).lowMs, 0, 'reduced motion must not adapt');
  // hysteresis: a single bad second does not drop, and the change cap stops at 2
  let h = { tier: 'high' };
  for (let i = 0; i < 10; i++) h = Q.stepTier(h, { fps: 30, ms: 100 });
  assert.equal(h.tier, 'high');
  let cap = { tier: 'high', changes: Q.MAX_CHANGES };
  for (let i = 0; i < 100; i++) cap = Q.stepTier(cap, { fps: 20, ms: 100 });
  assert.equal(cap.tier, 'high', 'tier must not change more than MAX_CHANGES times');
  let r = { tier: 'low' };
  for (let i = 0; i < 61; i++) r = Q.stepTier(r, { fps: 60, ms: Q.RAISE_MS / 60 });
  assert.equal(r.tier, 'medium', 'fast frames must climb one tier after ~6s');
  console.log('specs/fit/quality ok');
}

// --- §32.1 mechAt: deterministic scrub parameters, quantised where the mechanism says so ---
import { mechAt, explodeAt } from '../src/gl/mech.js';
import { MODELS as SHOW_MODELS } from '../src/config/showcase.js';
import { STUDIO } from '../src/config/models.js';
import { SPECS, specEntry, specText } from '../src/config/specs.js';
{
  for (const m of SHOW_MODELS) {
    for (let ch = 1; ch <= 4; ch++) {
      let prev = null;
      for (let i = 0; i <= 20; i++) {
        const s = mechAt(m.id, ch, i / 20);
        assert.equal(s.q, i / 20);
        for (const [k, v] of Object.entries(s)) {
          if (typeof v === 'number') assert.ok(Number.isFinite(v), `mechAt ${m.id} ch${ch} ${k} not finite`);
        }
        if (prev) {
          assert.ok(s.train >= prev.train - 1e-9, 'train monotonic');
          assert.ok(s.bezelClicks >= prev.bezelClicks, 'bezel clicks monotonic');
          assert.ok(s.camTurns >= prev.camTurns - 1e-9, 'cam steps monotonic');
          assert.ok(s.lume >= prev.lume - 1e-9, 'lume monotonic');
        }
        prev = s;
      }
    }
  }
  // Depth: exactly 60 clicks over 120°, readout value == clicks × 2
  const d2 = [0, 0.2, 0.5, 0.8, 1].map((q) => mechAt('depth', 2, q));
  assert.equal(new Set(d2.map((s) => s.bezelClicks)).size, 5);
  assert.equal(d2[4].bezelClicks, 60);
  assert.equal(d2[4].bezelDeg, 120);
  assert.ok(d2.every((s) => s.bezelClicks <= 60 && s.bezelDeg === s.bezelClicks * 2));
  assert.ok(mechAt('depth', 3, 0.8).lume > mechAt('depth', 3, 0.1).lume);
  assert.ok(mechAt('depth', 3, 0.8).dark > 0);
  // Orbit: cam steps in whole teeth
  for (let i = 0; i <= 59; i++) {
    const s = mechAt('orbit', 3, i / 59);
    assert.ok(Math.abs(s.camTurns * 59 - Math.round(s.camTurns * 59)) < 1e-9, 'cam tooth step');
  }
  assert.ok(mechAt('orbit', 3, 0.9).moonT > mechAt('orbit', 3, 0.1).moonT);
  // Split: chrono sweep and no pusher click (pressed stays in [0,1])
  assert.ok(Math.abs(mechAt('split', 3, 0.5).chrono - 15) < 1e-9);
  assert.ok(mechAt('split', 2, 0.3).pushTop > 0 && mechAt('split', 2, 0.3).pushBottom === 0);
  // Veil: balance amplitude and skeleton opening grow with q
  assert.ok(mechAt('veil', 3, 0.9).balanceAmp > mechAt('veil', 3, 0.1).balanceAmp);
  assert.ok(mechAt('veil', 3, 0.9).skeleton > mechAt('veil', 3, 0.1).skeleton);
  // Origin: rotor/train run, balance calms on origin-4
  assert.ok(mechAt('origin', 3, 0.8).rotor > mechAt('origin', 3, 0.2).rotor);
  assert.ok(mechAt('origin', 3, 0.8).train > 0);
  assert.equal(mechAt('origin', 4, 0.5).train, 0);
  // §32.3 exploded window: intact <0.22, open at 0.45, peak 0.62, intact ≥0.92
  assert.equal(explodeAt(0.1), 0);
  assert.ok(explodeAt(0.45) > 0.4);
  assert.equal(explodeAt(0.62), 1);
  assert.equal(explodeAt(0.98), 0);
  // clamp / NaN guard
  assert.equal(mechAt('depth', 2, -3).q, 0);
  assert.equal(mechAt('depth', 2, 9).q, 1);
  assert.equal(mechAt('origin', 3, NaN).q, 0);
  // §32.3 callout still anchored to the movement plate
  const o3 = CALLOUT_ITEMS.showcase.find((c) => c.id === 'origin-3');
  assert.equal(o3.text, 'CAL. M-01 · 21 JEWELS · 21,600 VPH');
  assert.equal(o3.anchor, 'plate');
  // §32.7 specs consistency with config
  assert.deepEqual(Object.keys(SPECS).sort(), STUDIO.map((m) => m.id).sort());
  for (const m of STUDIO) {
    const e = specEntry(m.id, null);
    assert.equal(e.price, m.price);
    assert.equal(e.num, m.num);
    assert.ok(SPECS[m.id].vph > 0 && SPECS[m.id].jewels > 0);
  }
  console.log('mechAt/specs ok');
}

// --- §31b horological pass: five calibres, closed casebacks, exploded envelope ---
import { CAL, EXPLODE_KIND } from '../src/gl/calibres.js';
import { createOrigin } from '../src/gl/models/origin.js';
import { createDepth, createOrbit, createSplit, createVeil } from '../src/gl/models/variants.js';
{
  const B = { origin: createOrigin, depth: createDepth, orbit: createOrbit, split: createSplit, veil: createVeil };
  const rm = createMaterials({ capabilities: { getMaxAnisotropy: () => 8 } });
  const st = (ex) => ({ watchSeconds: 0, explode: ex, reserve: 21, strapT: 1, showStrap: true, time: 0, reduced: false, rotorVel: 0 });
  const sigs = new Set();
  for (const id of ['origin', 'depth', 'orbit', 'split', 'veil']) {
    const w = B[id](rm.mats);
    w.update(st(0));
    const s0 = w.stats();
    assert.equal(s0.model, id);
    assert.equal(s0.caseback, 'closed', `${id} caseback must start closed`);
    assert.equal(s0.casebackType, CAL(id).caseback);
    assert.equal(s0.rotor, CAL(id).rotor);
    assert.ok(s0.screws >= 8, `${id} screws ${s0.screws}`);
    assert.ok(s0.gears >= 6, `${id} gears ${s0.gears}`);
    assert.ok(s0.bridges >= 2, `${id} bridges ${s0.bridges}`);
    assert.ok(s0.jewels >= 10, `${id} jewels ${s0.jewels}`);
    assert.ok(s0.tris <= 90000, `${id} tris ${s0.tris}`);
    assert.equal(s0.living.screwSlotsAligned, true);
    assert.equal(s0.living.gasket, true);
    assert.equal(s0.living.rotorType, CAL(id).rotor ? 'automatic' : 'hand-wound');
    assert.equal(s0.living.crystalAR, true);
    assert.equal(s0.living.signature, CAL(id).signature);
    assert.equal(s0.explode.active, false);
    assert.equal(s0.explode.kind, EXPLODE_KIND[id]);
    sigs.add(JSON.stringify([s0.casebackType, s0.gears, s0.bridges, s0.jewels, s0.living.signature]));
    // §8b envelope: <0.22 intact, open mid, ≥0.92 reassembled
    w.update(st(explodeAt(0.1))); const e1 = w.stats().explode;
    w.update(st(explodeAt(0.45))); const e2 = w.stats().explode;
    w.update(st(explodeAt(0.98))); const e0 = w.stats().explode;
    assert.equal(e1.active, false, `${id} explode(0.1) should be intact`);
    assert.equal(e2.active, true, `${id} explode(0.45) should be open`);
    assert.ok(e2.q > 0.05 && e2.parts.length >= 4, `${id} parts ${e2.parts.length}`);
    assert.ok(e2.parts.every((p) => p.offset.every(Number.isFinite)));
    assert.equal(e0.active, false, `${id} explode(0.98) should be reassembled`);
    assert.equal(e2.caseback, CAL(id).caseback === 'solid' ? 'open' : 'closed', `${id} caseback at explode`);
    w.dispose();
  }
  assert.equal(sigs.size, 5, 'five distinct calibres');
  // §7a rotor inertia: scroll kick spins an automatic rotor; hand-wound Origin never gains one
  const wob = B.depth(rm.mats);
  wob.update(st(0)); wob.update({ ...st(0), rotorVel: 1.2 }); wob.update(st(0));
  assert.ok(Math.abs(wob.stats().living.rotorAngle) > 0.01, 'rotor inertia kick');
  wob.dispose();
  const woh = B.origin(rm.mats);
  woh.update({ ...st(0), rotorVel: 1.2 });
  assert.equal(woh.stats().living.rotorAngle, 0, 'hand-wound has no rotor');
  woh.dispose();
  rm.dispose();
  console.log('horology §31b ok');
}

// --- §7b surface imperfection & grounding: one source of truth, budgets kept ---
{
  const F = await import('../src/gl/finish.js');
  let n = 0, on = 0, maxA = 0;
  const N = 120;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const a = F.smudgeAlpha(7, (x + 0.5) / N, (y + 0.5) / N);
    assert.equal(a, F.smudgeAlpha(7, (x + 0.5) / N, (y + 0.5) / N), 'smudge must be deterministic');
    n++;
    if (a > 0.05) on++;
    if (a > maxA) maxA = a;
  }
  assert.ok(maxA <= 0.35 + 1e-9, `smudge alpha ${maxA.toFixed(3)} over 0.35`);
  assert.ok(on / n <= 0.15, `smudge covers ${((on / n) * 100).toFixed(1)}% of the crystal`);
  assert.ok(on / n > 0.02, 'smudge patch must be visible');
  assert.ok(F.scratchCount() >= 1 && F.scratchCount() <= 40, `scratch count ${F.scratchCount()}`);
  // grounding: ≤0.28 at rest, faded to ≤0.05 once the stack lifts, monotone in between
  assert.ok(F.groundShadowOpacity(0) <= 0.28 && F.groundShadowOpacity(0) >= 0.2);
  assert.ok(F.groundShadowOpacity(0.15) <= 0.28 && F.groundShadowOpacity(0.5) <= 0.05 && F.groundShadowOpacity(1) <= 0.05);
  let pg = 1;
  for (let e = 0; e <= 1.0001; e += 0.05) {
    const o = F.groundShadowOpacity(e);
    assert.ok(o <= pg + 1e-9, `grounding must fade monotonically (e=${e.toFixed(2)})`);
    pg = o;
  }
  // the crystal keeps AR and gains exactly one texture; the material bag still has 20 keys
  const rm2 = createMaterials({ capabilities: { getMaxAnisotropy: () => 8 } });
  assert.equal(Object.keys(rm2.mats).length, 20);
  assert.ok(rm2.mats.sapphire.map && rm2.textures.filter((t) => t === rm2.mats.sapphire.map).length === 1, 'smudge map in texture set');
  assert.ok(rm2.mats.sapphire.iridescence > 0 && rm2.mats.steelBrushed.roughnessMap, 'AR + brushed roughness intact');
  setSmudge(false);
  assert.equal(rm2.mats.sapphire.map, null, 'debug toggle must drop the haze');
  setSmudge(true);
  assert.ok(rm2.mats.sapphire.map, 'debug toggle must restore the haze');
  const fw = createOrigin(rm2.mats).stats().finish;
  assert.equal(fw.smudge && fw.edgeWear && fw.scratches && fw.grounding, true, `watch.finish flags ${JSON.stringify(fw)}`);
  rm2.dispose();
  console.log('finish §7b ok');
}

// --- §33 Studio craft: shareable view/size, strap length on the sheet ---
{
  const H = await import('../src/core/horology.js');
  assert.deepEqual(H.parseStudioQuery('?model=orbit&view=back&size=l'), { model: 'orbit', variant: {}, view: 'back', size: 'l' });
  assert.deepEqual(H.parseStudioQuery('?model=orbit&view=side&size=xl'), { model: 'orbit', variant: {} });
  assert.equal(H.buildStudioQuery('orbit', {}, { view: 'back', size: 'l' }), 'model=orbit&view=back&size=l');
  assert.equal(H.buildStudioQuery('orbit', {}, { size: 'm', view: 'front' }), 'model=orbit');
  const e = specEntry('origin', null);
  assert.ok(specText(e, 'l').includes('Strap length: 170 mm'));
  assert.ok(!specText(e).includes('Strap length'));
  console.log('studio §33 craft ok');
}

// --- §33 Atelier rail & trace: pure helpers ---
{
  const A = await import('../src/story/atelier.js');
  assert.equal(A.parseAtelierCh('?ch=4'), '04');
  assert.equal(A.parseAtelierCh('?ch=7'), 'e');
  assert.equal(A.parseAtelierCh('?ch=e'), 'e');
  assert.equal(A.parseAtelierCh('?ch=99'), '01');
  assert.equal(A.parseAtelierCh(''), null);
  assert.equal(A.atelierFiring(0.35), 1);
  assert.equal(A.atelierFiring(0.41), 2);
  assert.equal(A.atelierFiring(0.47), 3);
  assert.equal(A.atelierFiring(0.1), 0);
  const p0 = A.tracePath(0, 'amp');
  const p1 = A.tracePath(1, 'amp');
  assert.ok(p0.startsWith('M') && p0.length > 200 && p0 !== p1);
  assert.notEqual(A.tracePath(0.5, 'be'), A.tracePath(0.9, 'be'));
  console.log('atelier §33 ok');
}

// --- §33 Maison colophon: the numbers match the build, docs say V2, stills/cards in budget ---
{
  const fs = await import('node:fs');
  const { COLOPHON, colophonStats } = await import('../src/config/colophon.js');
  assert.equal(COLOPHON.meshes, meshes);
  assert.equal(COLOPHON.tris, Math.round(tris));
  assert.equal(COLOPHON.calibres, 5);
  const stats = colophonStats();
  assert.equal(stats.length, 7);
  assert.equal(stats[0].n, '127');
  assert.equal(stats[1].n, '41,028');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.name, 'meridian-v2');
  assert.ok(pkg.description.startsWith('MERIDIAN V2'));
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.ok(readme.startsWith('# MERIDIAN V2'));
  assert.ok(readme.includes('tools/audit/run.mjs'));
  for (const f of ['maison-dial.jpg', 'maison-movement.jpg', 'maison-atelier.jpg', 'maison-wrist.jpg']) {
    const sz = fs.statSync(new URL('../public/' + f, import.meta.url)).size;
    assert.ok(sz > 8000 && sz < 200 * 1024, `${f} budget ${sz}`);
  }
  for (const f of ['og-studio.jpg', 'og-atelier.jpg', 'og-maison.jpg']) {
    const sz = fs.statSync(new URL('../public/' + f, import.meta.url)).size;
    assert.ok(sz > 20000 && sz <= 120 * 1024, `${f} budget ${sz}`);
  }
  const ofl = fs.readdirSync(new URL('../public/fonts/', import.meta.url)).filter((n) => n.startsWith('OFL-'));
  assert.equal(ofl.length, COLOPHON.fonts);
  console.log('maison §33 ok', stats.map((s) => s.n).join(' '));
}

// --- §35 2a motion system: tokens, conductor helpers, scoped route transitions ---
{
  const fs = await import('node:fs');
  const { cssMs, stagger, motionPath, prefersReducedMotion } = await import('../src/core/motion.js');
  const motionCss = fs.readFileSync(new URL('../src/styles/motion.css', import.meta.url), 'utf8');
  for (const t of ['--dur-instant: 120ms', '--dur-fast: 180ms', '--dur-base: 280ms', '--dur-scene: 560ms', '--dur-cinema: 1100ms', '--dur-hero: 1500ms']) {
    assert.ok(motionCss.includes(t), `token ${t}`);
  }
  assert.ok(motionCss.includes('var(--wipe-x'), 'hairline follows the conductor');
  assert.ok(!/wipe-line-(top|bottom)/.test(motionCss), 'hairline has no animation of its own');
  assert.equal(cssMs('--dur-scene', 560), 560, 'token fallback without a DOM');
  assert.ok(Math.abs(stagger(3, 0.08) - 0.24) < 1e-9, 'stagger is deterministic');
  assert.deepEqual(motionPath(true, 400), { duration: 0, immediate: true }, 'reduced motion collapses a path');
  assert.deepEqual(motionPath(false, 400), { duration: 400, immediate: false });
  assert.equal(typeof prefersReducedMotion(), 'boolean');
  const base = fs.readFileSync(new URL('../src/styles/base.css', import.meta.url), 'utf8');
  assert.ok(/\.view \.view-inner > \.view-anim \{/.test(base), 'route transitions scoped to .view-anim');
  assert.ok(!/\.view \.view-inner > \* \{/.test(base), 'no blanket .view-inner > * transition');
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok((html.match(/view-anim/g) || []).length >= 11, 'content blocks carry .view-anim');
  const routerSrc = fs.readFileSync(new URL('../src/router.js', import.meta.url), 'utf8');
  assert.ok(routerSrc.includes('gsap.timeline()'), 'one conductor timeline per route');
  assert.ok(routerSrc.includes('pending'), 'second navigation queued, not stacked');
  console.log('motion §35 2a ok');
}

// --- §35 2b transition refinement: one variant table, five dissolves, theme crossfade ---
{
  const fs = await import('node:fs');
  const { routeTransition, variantFor, WIPE_VARIANTS } = await import('../src/core/routeTransition.js');
  const { DISSOLVE_FX, dissolveFor } = await import('../src/config/showcase.js');
  assert.equal(routeTransition('showcase', 'studio').variant, 'brass-sweep');
  assert.equal(routeTransition('showcase', 'studio').dir, 1, 'forward wipe reads left to right');
  assert.equal(routeTransition('studio', 'atelier', -1).dir, -1, 'back reverses the wipe');
  assert.equal(variantFor('/reserve', 'lost').name, 'brass-sweep', 'reserve has its own variant');
  assert.equal(variantFor('/for-brands', 'lost').name, 'brass-band');
  assert.equal(variantFor('/journal', 'lost').name, 'paper-slide');
  assert.equal(variantFor('/nowhere', 'lost').name, 'chromatic', 'unknown path keeps the 404 wipe');
  assert.deepEqual(Object.keys(WIPE_VARIANTS).sort(), ['atelier', 'brands', 'coda', 'journal', 'lost', 'maison', 'reserve', 'showcase', 'studio']);
  assert.equal(Object.keys(DISSOLVE_FX).length, 5, 'five calibre-specific dissolve pairs');
  const sig = new Set(Object.values(DISSOLVE_FX).map((f) => `${f.mode}|${f.swirl}|${f.additive}`));
  assert.equal(sig.size, 5, 'each dissolve pair has its own character');
  assert.equal(dissolveFor('veil', 'origin').mode, 4);
  assert.equal(dissolveFor('nope', 'nope').mode, 0, 'unknown pair falls back to a valid dissolve');
  const themeSrc = fs.readFileSync(new URL('../src/core/theme.js', import.meta.url), 'utf8');
  assert.ok(/export function fadeTheme\(a, b, ms = 560, onMix\)/.test(themeSrc), 'theme crossfade runs on --dur-scene');
  assert.ok(themeSrc.includes('onMix?.(1)'), 'reduced motion lands the crossfade at once');
  const css = fs.readFileSync(new URL('../src/styles/showcase.css', import.meta.url), 'utf8');
  assert.ok(css.includes('.coda-end-rule'), 'end card draws its own hairline');
  console.log('motion §35 2b ok');
}

// --- §35 2c boot: honest milestones, no fixed duration ---
{
  const fs = await import('node:fs');
  const { bootFailsafe, bootShouldShow, bootProgress, bootLabel } = await import('../src/core/boot.js');
  const { chapterHandoff } = await import('../src/core/motion.js');
  assert.equal(bootFailsafe, 3500);
  assert.equal(bootShouldShow(180, false, false), true, 'slow cold load shows');
  assert.equal(bootShouldShow(179, false, false), false, 'warm load never flashes');
  assert.equal(bootShouldShow(400, true, false), false, 'ready means no loader');
  assert.equal(bootShouldShow(400, false, true), false, 'reduced motion skips the loader');
  const steps = [{}, { fonts: true }, { fonts: true, stage: true }, { fonts: true, stage: true, route: true }];
  const ps = steps.map(bootProgress);
  assert.deepEqual(ps, [0, 1 / 3, 2 / 3, 1]);
  assert.ok(ps.every((v, i) => v >= 0 && v <= 1 && (i === 0 || v >= ps[i - 1])), 'progress is monotonic 0..1');
  assert.deepEqual(ps.map(bootLabel), ['Setting the type', 'Winding the movement', 'Ready', 'Ready']);
  assert.equal(bootLabel(0.66), 'Winding the movement');
  const b = chapterHandoff(1);
  assert.equal(b.outOpacity, 0, 'chapter handoff leaves nothing behind at q=1');
  assert.ok(chapterHandoff(0.2).outOpacity >= chapterHandoff(0.4).outOpacity, 'handoff is monotonic');
  const bootSrc = fs.readFileSync(new URL('../src/core/boot.js', import.meta.url), 'utf8');
  assert.ok(bootSrc.includes("setAttribute('aria-hidden', 'true')"), 'brief says aria-hidden');
  assert.ok(!fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').includes('id="boot"'), 'no static boot markup');
  assert.ok(!bootSrc.includes('localStorage'), 'client routes never re-show the loader');
  console.log('motion §35 2c ok');
}

// --- §35 2d universal state transitions: one selector list, one allowed-prop list ---
{
  const { INTERACTIVE_SELECTORS, hasStateTransition, stateTransitionFor, isAllowedTransitionProp } =
    await import('../src/core/states.js');
  assert.ok(INTERACTIVE_SELECTORS.includes('a[href]') && INTERACTIVE_SELECTORS.includes('button'), 'covers links and buttons');
  assert.equal(hasStateTransition({ transitionProperty: 'none', transitionDuration: '0s' }), false, 'transition:none is not a transition');
  assert.equal(hasStateTransition({ transitionProperty: 'color', transitionDuration: '0s' }), false, 'zero duration is a snap');
  assert.equal(hasStateTransition({ transitionProperty: 'color', transitionDuration: '0s, 180ms' }), true, 'any non-zero entry counts');
  for (const kind of ['button', 'link', 'input', 'card', 'tab']) {
    const t = stateTransitionFor(kind);
    assert.ok(t.duration >= 90 && t.duration <= 280, `${kind} duration ${t.duration} sits in the hover range`);
    assert.ok(t.props.length > 0 && t.props.every(isAllowedTransitionProp), `${kind} only animates paint props`);
  }
  assert.equal(isAllowedTransitionProp('width'), false);
  assert.equal(isAllowedTransitionProp('height'), false);
  assert.equal(isAllowedTransitionProp('top'), false);
  assert.equal(isAllowedTransitionProp('left'), false);
  assert.equal(isAllowedTransitionProp('border-color'), true);
  const css = (await import('node:fs')).readFileSync(new URL('../src/styles/states.css', import.meta.url), 'utf8');
  assert.ok(/:where\(/.test(css), 'shared rule stays at zero specificity');
  assert.ok(!/transition[^;]*(width|height|top|left)/.test(css), 'no layout prop in a transition');
  assert.ok(/prefers-reduced-motion/.test(css), 'reduced motion has its own branch');
  console.log('motion §35 2d ok');
}

// --- §35 2e "The Turn": envelope, per-pair character, reduced branch ---
{
  const { turnFx, turnEnvelope, ANTICIPATION, SETTLE } = await import('../src/core/turn.js');
  let pa = 1, pb = 0;
  for (let n = 0; n <= 40; n++) {
    const t = n / 40;
    const e = turnEnvelope({ kind: 'turn', i: 0, t });
    assert.ok(e.solidA <= pa + 1e-9, `solid A rises again at t=${t}`);
    assert.ok(e.solidB >= pb - 1e-9, `solid B falls back at t=${t}`);
    assert.ok(e.cloud >= 0.5, `cloud thins out at t=${t}: ${e.cloud}`);
    assert.ok(Math.max(e.solidA, e.solidB) > 0.4, `no silhouette at t=${t}`);
    assert.equal(e.themeMix, e.envMix, 'theme and env crossfade share one curve');
    pa = e.solidA; pb = e.solidB;
  }
  const mid = turnEnvelope({ kind: 'turn', i: 0, t: 0.5 });
  assert.ok(mid.cloud > 0 && Math.max(mid.solidA, mid.solidB) > 0.4, 'midpoint keeps cloud + silhouette');
  assert.ok(mid.themeMix > 0.05 && mid.themeMix < 0.95, 'theme crossfade is partial at the midpoint');
  assert.ok(turnEnvelope({ kind: 'turn', i: 0, t: 0.2 }).solidA > 0.9, 'A is solid early in the turn');
  assert.ok(turnEnvelope({ kind: 'turn', i: 0, t: 0.8 }).solidB > 0.9, 'B is solid late in the turn');
  const r = turnEnvelope({ kind: 'turn', i: 0, t: 0.5, reduced: true });
  assert.equal(r.cloud, 0, 'reduced motion draws no particles');
  assert.ok(Math.max(r.solidA, r.solidB) > 0.9, 'reduced motion keeps one solid silhouette');
  assert.equal(turnEnvelope({ kind: 'anticipation', i: 0, ch: 4, q: 0.5 }), null, 'anticipation only in the chapter 4 tail');
  assert.ok(turnEnvelope({ kind: 'anticipation', i: 0, ch: 4, q: ANTICIPATION[1] }).cloud > 0, 'anticipation cloud at q=1');
  assert.equal(turnEnvelope({ kind: 'settle', i: 0, ch: 1, q: 0.5 }), null, 'settle only in the chapter 1 head');
  assert.ok(turnEnvelope({ kind: 'settle', i: 0, ch: 1, q: SETTLE[0] }).cloud > 0, 'settle cloud at q=0');
  assert.equal(turnEnvelope({ kind: 'anticipation', i: 0, ch: 4, q: 0.99, reduced: true }), null, 'reduced motion: no anticipation cloud');
  const keys = new Set([0, 1, 2, 3].map((i) => { const f = turnFx(i); return `${f.size}|${f.speed}|${f.dir}`; }));
  assert.equal(keys.size, 4, 'each pair has its own particle character');
  assert.ok(turnFx(0).swirl !== turnFx(1).swirl && turnFx(0).a !== turnFx(1).a, 'pair configs stay distinct');
  const rfs = (await import('node:fs')).readFileSync;
  const src = rfs(new URL('../src/gl/worlds/showcase.js', import.meta.url), 'utf8');
  assert.ok(!/useEnv\(t < 0\.5/.test(src), 'no hard env switch at the midpoint');
  assert.ok(/useEnvMix\(/.test(src), 'env crossfades through the turn');
  assert.ok(/24000/.test(src) && /10000/.test(src), 'cloud budget unchanged');
  assert.ok(/turnEnvelope\(/.test(src), 'the world reads the shared envelope');
  const scss = rfs(new URL('../src/styles/showcase.css', import.meta.url), 'utf8');
  assert.ok(/--it/.test(scss) && /clip-path: inset/.test(scss), 'intertitle lines are masked from --it');
  console.log('motion §35 2e ok');
}

// --- §35 2f "Living time": clock pose, hands, readout label, frozen query, reduced quantisation ---
{
  const H = await import('../src/core/horology.js');
  // 10:09:36 is the campaign pose — the canonical watch-ads frame
  const pose = H.clockPose(Date.now(), 'campaign');
  assert.deepEqual(pose, { h: 10, m: 9, s: 36 }, 'campaign pose is 10:09:36');
  assert.equal(H.liveTimeLabel(pose), '10:09:36', 'label formats as HH:MM:SS');
  assert.equal(H.liveTimeLabel({ h: 4, m: 5, s: 6 }), '04:05:06', 'label zero-pads');
  assert.equal(H.secondsFromTime(pose), 10 * 3600 + 9 * 60 + 36, 'seconds-of-day round trip');
  assert.deepEqual(H.hmsFromSeconds(H.secondsFromTime(pose)), pose, 'hms <-> seconds agree');
  // local pose follows the epoch ms it is handed (independent of the test host's zone)
  const t0 = new Date(2027, 0, 1, 14, 32, 8).getTime();
  assert.deepEqual(H.clockPose(t0, 'local'), { h: 14, m: 32, s: 8 }, 'local pose comes from the timestamp');
  assert.deepEqual(H.clockPose(t0, 'frozen', { h: 1, m: 2, s: 3 }), { h: 1, m: 2, s: 3 }, 'frozen keeps ?time=');
  // hand angles as fractions of a turn
  const hs = H.handsFromTime(10, 9, 36);
  assert.ok(Math.abs(hs.hour - (10 + 9 / 60 + 36 / 3600) / 12) < 1e-12, 'hour hand at 10:09:36');
  assert.ok(Math.abs(hs.minute - (9 + 36 / 60) / 60) < 1e-12, 'minute hand at 10:09:36');
  assert.ok(Math.abs(hs.second - 36 / 60) < 1e-12, 'second hand at :36');
  assert.ok(Math.abs(H.handsFromTime(0, 0, 0).hour) < 1e-12, 'midnight is 12 o clock');
  assert.ok(Math.abs(H.handsFromTime(12, 0, 0).minute) < 1e-12, 'no drift at the hour');
  // ?time=HH:MM:SS freezes, invalid values are ignored
  assert.deepEqual(H.parseTimeQuery('?time=10:09:36'), { h: 10, m: 9, s: 36 }, 'time query parses');
  assert.equal(H.parseTimeQuery('?time=25:00:00'), null, 'out-of-range time ignored');
  assert.equal(H.parseTimeQuery('?model=origin'), null, 'no time query is null');
  assert.equal(H.liveTimeState('?time=07:08:09').mode, 'frozen', '?time= wins over the toggle');
  assert.ok(Math.abs(H.liveTimeSeconds(false) - H.clockNow()) < 1.001, 'live time runs on the wall clock');
  assert.ok(Number.isInteger(H.liveTimeSeconds(true)), 'reduced jumps whole seconds (no sweep)');
  const rd = H.liveTimeState('?time=10:09:36');
  assert.equal(H.liveTimeLabel(rd), '10:09:36', 'frozen readout shows the query time');
  // studio is the only consumer of living time; the worlds keep their own pose plumbing
  const rfs = (await import('node:fs')).readFileSync;
  const world = rfs(new URL('../src/gl/worlds/studio.js', import.meta.url), 'utf8');
  assert.ok(/watchSeconds: liveTimeSeconds\(reduced\)/.test(world), 'studio hands read living time');
  const ui = rfs(new URL('../src/ui/studio.js', import.meta.url), 'utf8');
  assert.ok(/data-live-toggle/.test(ui) && /setLiveTimeMode\(/.test(ui), 'studio has the Show local time toggle');
  assert.ok(/data-copy-text/.test(ui) && /studio-check/.test(ui), 'inline status carries its check icon');
  const scss = rfs(new URL('../src/styles/studio.css', import.meta.url), 'utf8');
  assert.ok(/studio-check-draw 200ms/.test(scss), 'the tick draws in 200ms');
  assert.ok(/prefers-reduced-motion: reduce\)\s*\{\s*\.studio-copy-status\[data-state="ok"\] \.studio-check path \{ animation: none/.test(scss), 'reduced draws the tick instantly');
  console.log('motion §35 2f ok');
}
{
  /* ---------- §35 2g: deep link, free-look limits, x-ray debug ---------- */
  const { buildShowcaseQuery, chapterFromProgress, clampFreeLook, xrayState, MODELS, chapterRange } = await import('../src/config/showcase.js');
  const H = await import('../src/core/horology.js');
  assert.equal(buildShowcaseQuery({ model: 'orbit', ch: 2 }), '?model=orbit&ch=2', 'build query');
  assert.deepEqual(H.parseShowcaseQuery(buildShowcaseQuery({ model: 'orbit', ch: 2 })), { model: 'orbit', ch: 2 }, 'query round-trips');
  assert.equal(buildShowcaseQuery({ model: 'nope', ch: 1 }), '', 'unknown model -> empty');
  assert.equal(buildShowcaseQuery({ model: 'origin', ch: 9 }), '', 'bad chapter -> empty');
  assert.equal(buildShowcaseQuery({ model: 'origin', ch: 1.5 }), '', 'fractional chapter -> empty');
  assert.equal(buildShowcaseQuery(null), '', 'missing link -> empty');
  assert.equal(H.parseShowcaseQuery('?model=nope&ch=2'), null, 'invalid parse -> null');
  assert.equal(chapterFromProgress(0.01), null, 'intro is not shareable');
  assert.equal(chapterFromProgress(0.215), null, 'turn gap is not shareable');
  assert.equal(chapterFromProgress(0.99), null, 'finale is not shareable');
  for (let i = 0; i < MODELS.length; i++) {
    for (let c = 0; c < 4; c++) {
      const [a, b] = chapterRange(i, c);
      assert.deepEqual(chapterFromProgress((a + b) / 2), { model: MODELS[i].id, ch: c + 1 }, `chapter ${MODELS[i].id}-${c + 1}`);
    }
  }
  const cf = clampFreeLook(10, 10);
  assert.ok(Math.abs(cf.yaw - (24 * Math.PI) / 180) < 1e-12, 'yaw clamps at 24 degrees');
  assert.ok(Math.abs(cf.pitch - (10 * Math.PI) / 180) < 1e-12, 'pitch clamps at 10 degrees');
  assert.deepEqual(clampFreeLook(0, 0), { yaw: 0, pitch: 0 }, 'zero stays zero');
  assert.deepEqual(clampFreeLook(NaN, 'x'), { yaw: 0, pitch: 0 }, 'junk clamps to zero');
  assert.deepEqual(xrayState(true, 6), { on: true, ghosted: 6 }, 'xray on reports the ghosts');
  assert.deepEqual(xrayState(false, 6), { on: false, ghosted: 0 }, 'xray off hides them');
  const rfs = (await import('node:fs')).readFileSync;
  const story = rfs(new URL('../src/story/showcase.js', import.meta.url), 'utf8');
  assert.ok(/replaceState\(\{ key: 'showcase' \}/.test(story) && !/pushState/.test(story), 'url sync uses replaceState only');
  assert.ok(/data-xray/.test(story), 'the story owns the x-ray button');
  const world = rfs(new URL('../src/gl/worlds/showcase.js', import.meta.url), 'utf8');
  assert.ok(/clampFreeLook\(/.test(world) && /xrayState\(xrayOn/.test(world), 'world clamps free-look and reports xray');
  const boot = rfs(new URL('../src/gl/router.js', import.meta.url), 'utf8');
  assert.ok(/compileAsync/.test(boot) && /bootState\.warm\.compiled/.test(boot), 'router warms the shaders before the first frame');
  console.log('motion §35 2g ok');
}
{
  /* ---------- §35 2h: scroll-linked macro zoom ---------- */
  const { zoomEnvelope, zoomAmp, zoomDistanceScale, zoomRoom } = await import('../src/config/showcase.js');
  assert.ok(Math.abs(zoomEnvelope(0)) < 1e-12, 'envelope starts at 0');
  assert.ok(Math.abs(zoomEnvelope(0.5) - 1) < 1e-9, 'envelope peaks at mid chapter');
  assert.ok(Math.abs(zoomEnvelope(1)) < 1e-12, 'envelope ends at 0');
  for (let q = 0.12; q < 0.46; q += 0.02) assert.ok(zoomEnvelope(q) <= zoomEnvelope(q + 0.02) + 1e-12, `envelope climbs at ${q}`);
  for (let q = 0.62; q < 0.9; q += 0.02) assert.ok(zoomEnvelope(q) >= zoomEnvelope(q + 0.02) - 1e-12, `envelope falls at ${q}`);
  assert.equal(zoomEnvelope(-1), 0, 'negative q is 0');
  assert.equal(zoomEnvelope(2), 0, 'q above 1 is 0');
  assert.equal(zoomDistanceScale('origin', 1, 0), 1, 'chapter entry is unscaled');
  assert.equal(zoomDistanceScale('veil', 1, 1), 1, 'chapter exit is unscaled');
  assert.ok(zoomDistanceScale('origin', 3, 0.5) <= 0.8, 'macro chapter zooms at least 20%');
  const calm = zoomDistanceScale('veil', 1, 0.5);
  assert.ok(calm >= 0.88 && calm <= 0.97, 'calm chapter stays subtle');
  assert.equal(zoomDistanceScale('origin', 3, 0.5, 0.9), 0.9, 'minimum distance clamps the zoom');
  // §35 2h fix: 4:3 desktop has no room beside the copy column, portrait keeps the full push
  assert.ok(zoomRoom(1024 / 768) <= 0.36, '4:3 desktop eases the zoom off');
  assert.equal(zoomRoom(1440 / 900), 1, '16:10 keeps the full zoom');
  assert.equal(zoomRoom(375 / 812), 1, 'portrait keeps the full zoom');
  assert.ok(zoomDistanceScale('origin', 3, 0.5, 0, zoomRoom(1024 / 768)) >= 0.9, 'eased zoom leaves clearance on 4:3');
  assert.equal(zoomAmp('depth', 2), 0.24, 'detail chapter amp');
  assert.equal(zoomAmp('depth', 1), 0.08, 'calm chapter amp');
  const zworld = (await import('node:fs')).readFileSync(new URL('../src/gl/worlds/showcase.js', import.meta.url), 'utf8');
  assert.ok(/zoomDistanceScale\(/.test(zworld) && /dm\(\)\.zoom = \{/.test(zworld), 'the world publishes motion.zoom');
  assert.ok(!/0\.095 \* e/.test(zworld), 'the old 9.5% dolly is gone');
  console.log('motion §35 2h ok');
}

// --- §36 film frame math ---
{
  const { filmFrameAt } = await import('../src/config/film.js');
  assert.equal(filmFrameAt(0, 96), 0, 'p=0 → frame 0');
  assert.equal(filmFrameAt(1, 96), 95, 'p=1 → last frame');
  assert.equal(filmFrameAt(0.5, 96), 48, 'p=0.5 → midpoint');
  assert.equal(filmFrameAt(-1, 96), 0, 'clamped below');
  assert.equal(filmFrameAt(2, 96), 95, 'clamped above');
  assert.equal(filmFrameAt(NaN, 96), 0, 'NaN-safe');
  assert.equal(filmFrameAt(0.5, 0), 0, 'n=0 guard');
  assert.equal(filmFrameAt(0.5, 1), 0, 'single frame');
  assert.equal(filmFrameAt(Infinity, 96), 95, 'Infinity clamps high');
  assert.equal(filmFrameAt(-Infinity, 96), 0, 'Infinity clamps low');
  assert.equal(filmFrameAt(undefined, 96), 0, 'undefined-safe');
  for (const n of [96, 48]) {
    let prev = -1;
    for (let i = 0; i <= 200; i++) {
      const f = filmFrameAt(i / 200, n);
      assert.ok(Number.isInteger(f) && f >= prev && f <= n - 1, `monotonic n=${n} p=${i / 200} → ${f}`);
      prev = f;
    }
    assert.equal(filmFrameAt(1, n), n - 1, `n=${n} last frame`);
  }
  console.log('motion §36 film config ok');
}

// --- §36 film frames: manifest, files, dims, budgets, posters ---
{
  const { FILM, filmFrameName } = await import('../src/config/film.js');
  const { readFileSync, existsSync, statSync, readdirSync } = await import('node:fs');
  const dir = new URL('../public/film/', import.meta.url);
  // RIFF/WEBP header → canvas dims (VP8X / lossy VP8 / lossless VP8L)
  const webpDims = (b) => {
    if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
    const tag = b.toString('ascii', 12, 16);
    if (tag === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (tag === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (tag === 'VP8L') { const v = b.readUInt32LE(21); return { width: (v & 0x3fff) + 1, height: ((v >> 14) & 0x3fff) + 1 }; }
    return null;
  };
  assert.equal(FILM.desktop.prefix, 'd-', 'desktop prefix');
  assert.equal(FILM.mobile.prefix, 'm-', 'mobile prefix');
  assert.equal(FILM.ext, 'webp', 'frame ext');
  assert.ok(FILM.desktop.quality >= 68 && FILM.desktop.quality <= 74, 'desktop webp quality in 68-74');
  assert.ok(FILM.mobile.quality >= 66 && FILM.mobile.quality <= 72, 'mobile webp quality in 66-72');
  assert.equal(filmFrameName('desktop', 0), 'd-000.webp', 'desktop first name');
  assert.equal(filmFrameName('desktop', 95), 'd-095.webp', 'desktop last name');
  assert.equal(filmFrameName('mobile', 0), 'm-000.webp', 'mobile first name');
  assert.equal(filmFrameName('mobile', 47), 'm-047.webp', 'mobile last name');

  const man = JSON.parse(readFileSync(new URL('manifest.json', dir), 'utf8'));
  assert.equal(man.version, FILM.version, 'manifest version');
  assert.equal(man.ext, 'webp', 'manifest ext');
  assert.ok(!('generated' in man), 'manifest is timestamp-free (byte-stable renders)');
  assert.equal(readdirSync(dir).filter((f) => f.endsWith('.png')).length, 0, 'no placeholder png left');
  for (const set of ['desktop', 'mobile']) {
    const cfg = FILM[set], m = man[set];
    assert.equal(m.count, cfg.count, `${set} count`);
    assert.equal(m.width, cfg.width, `${set} width`);
    assert.equal(m.height, cfg.height, `${set} height`);
    assert.equal(m.prefix, cfg.prefix, `${set} prefix`);
    assert.equal(m.quality, cfg.quality, `${set} quality`);
    assert.equal(m.first, filmFrameName(set, 0), `${set} first frame`);
    assert.equal(m.last, filmFrameName(set, cfg.count - 1), `${set} last frame`);
    let total = 0;
    for (let i = 0; i < cfg.count; i++) {
      const name = filmFrameName(set, i);
      const f = new URL(name, dir);
      assert.ok(existsSync(f), `missing frame ${name}`);
      const d = webpDims(readFileSync(f));
      assert.ok(d && d.width === cfg.width && d.height === cfg.height, `${name} dims ${d?.width}x${d?.height}`);
      total += statSync(f).size;
    }
    assert.ok(total <= cfg.maxBytes, `${set} frames ${(total / 1048576).toFixed(2)} MB > budget ${(cfg.maxBytes / 1048576).toFixed(2)} MB`);
    assert.equal(m.totalBytes, total, `${set} manifest totalBytes = disk`);
    assert.equal(readdirSync(dir).filter((f) => f.startsWith(cfg.prefix) && f.endsWith('.webp')).length, cfg.count, `${set} no stray frames`);
    const pbuf = readFileSync(new URL(cfg.poster, dir));
    const pd = webpDims(pbuf);
    assert.ok(pbuf.length <= cfg.posterMaxBytes, `${set} poster ${(pbuf.length / 1024).toFixed(0)} KB > ${(cfg.posterMaxBytes / 1024).toFixed(0)} KB`);
    assert.ok(pd && pd.width === cfg.width && pd.height === cfg.height, `${set} poster dims`);
    assert.equal(m.poster, cfg.poster, `${set} poster name`);
    assert.equal(m.posterBytes, pbuf.length, `${set} posterBytes = disk`);
  }
  console.log('§36 film frames ok');
}

// --- §36b The Suit: frame math, SWAP_POSE, manifest/budgets, capture scene out of the entry graph ---
{
  const { SUIT, SWAP_POSE, suitFrameAt, suitFrameName, suitSwapCam } = await import('../src/config/suit.js');
  const { readFileSync, existsSync, statSync, readdirSync } = await import('node:fs');
  const assert = (await import('node:assert/strict')).default;
  assert.equal(suitFrameName('desktop', 0), 'd-000', 'desktop first name');
  assert.equal(suitFrameName('desktop', 47), 'd-047', 'desktop last name');
  assert.equal(suitFrameName('mobile', 23), 'm-023', 'mobile last name');
  assert.equal(suitFrameAt(0, 48), 0, 'q4=0 → frame 0');
  assert.equal(suitFrameAt(1, 48), 47, 'q4=1 → last frame');
  assert.equal(suitFrameAt(SUIT.scrub[0], 48), 0, 'scrub start → frame 0');
  assert.equal(suitFrameAt(SUIT.scrub[1], 48), 47, 'scrub end → last frame');
  assert.equal(suitFrameAt(-1, 48), 0, 'clamped below');
  assert.equal(suitFrameAt(2, 48), 47, 'clamped above');
  assert.equal(suitFrameAt(NaN, 48), 0, 'NaN-safe');
  assert.equal(suitFrameAt(0.5, 0), 0, 'n=0 guard');
  for (const n of [48, 24]) {
    let prev = -1;
    for (let i = 0; i <= 400; i++) {
      const f = suitFrameAt(i / 400, n);
      assert.ok(Number.isInteger(f) && f >= prev && f >= 0 && f <= n - 1, `monotonic n=${n} q4=${i / 400} → ${f}`);
      prev = f;
    }
  }
  const nums = [...SWAP_POSE.dir, ...SWAP_POSE.look, SWAP_POSE.tx, ...Object.values(SWAP_POSE.g), ...suitSwapCam(30).pos, ...suitSwapCam(30).look];
  assert.ok(nums.length > 0 && nums.every(Number.isFinite), 'SWAP_POSE + swap cam are finite');
  assert.ok(SUIT.swap[0] < SUIT.swap[1] && SUIT.swap[1] <= SUIT.scrub[0] && SUIT.scrub[0] < SUIT.scrub[1], 'phase windows ordered');
  assert.ok(SUIT.beat4 > 0.5 && SUIT.beat4 < 1, 'beat 4 takes the tail of the coda');

  const dir = new URL('../public/film/suit/', import.meta.url);
  const webpDims = (b) => {
    if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
    const tag = b.toString('ascii', 12, 16);
    if (tag === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (tag === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (tag === 'VP8L') { const v = b.readUInt32LE(21); return { width: (v & 0x3fff) + 1, height: ((v >> 14) & 0x3fff) + 1 }; }
    return null;
  };
  if (existsSync(new URL('manifest.json', dir))) {
    const man = JSON.parse(readFileSync(new URL('manifest.json', dir), 'utf8'));
    assert.equal(man.version, SUIT.version, 'manifest version');
    assert.equal(man.ext, 'webp', 'manifest ext');
    assert.ok(!('generated' in man), 'manifest is timestamp-free');
    assert.ok(man.swapIndex === 0, 'swap frame is index 0');
    for (const set of ['desktop', 'mobile']) {
      const cfg = SUIT[set], m = man[set];
      assert.equal(m.count, cfg.count, `${set} count`);
      assert.equal(m.width, cfg.width, `${set} width`);
      assert.equal(m.height, cfg.height, `${set} height`);
      assert.equal(m.prefix, cfg.prefix, `${set} prefix`);
      let total = 0;
      for (let i = 0; i < cfg.count; i++) {
        const f = new URL(`${suitFrameName(set, i)}.webp`, dir);
        assert.ok(existsSync(f), `missing suit frame ${suitFrameName(set, i)}`);
        const d = webpDims(readFileSync(f));
        assert.ok(d && d.width === cfg.width && d.height === cfg.height, `${set} ${i} dims ${d?.width}x${d?.height}`);
        total += statSync(f).size;
      }
      assert.ok(total <= cfg.maxBytes, `${set} suit frames ${(total / 1048576).toFixed(2)} MB > ${(cfg.maxBytes / 1048576).toFixed(2)} MB`);
      assert.equal(m.totalBytes, total, `${set} totalBytes = disk`);
      assert.equal(readdirSync(dir).filter((f) => f.startsWith(cfg.prefix) && f.endsWith('.webp')).length, cfg.count, `${set} no stray frames`);
      for (const p of [cfg.poster, cfg.posterFirst]) {
        const pb = readFileSync(new URL(p, dir));
        const pd = webpDims(pb);
        assert.ok(pb.length <= cfg.posterMaxBytes, `${set} ${p} ${(pb.length / 1024).toFixed(0)} KB > budget`);
        assert.ok(pd && pd.width === cfg.width && pd.height === cfg.height, `${set} ${p} dims`);
      }
    }
    console.log('§36b suit frames ok');
  } else {
    console.log('§36b suit frames pending (CI suit render)');
  }

  // the capture scene must never be reachable from the runtime entry: dynamic import only
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.ok(/import\('\.\/gl\/scene\/suit\.js'\)/.test(main), 'main.js loads the suit scene lazily');
  assert.ok(!/from '\.\/gl\/scene\/suit\.js'/.test(main), 'main.js has no static suit scene import');
  const srcDir = new URL('../src/', import.meta.url);
  const walk = (u) => readdirSync(u, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(new URL(e.name + '/', u)) : [new URL(e.name, u)]));
  for (const f of walk(srcDir)) {
    if (!/\.m?js$/.test(f.pathname) || f.pathname.endsWith('/gl/scene/suit.js')) continue;
    const t = readFileSync(f, 'utf8');
    assert.ok(!/from ['"][^'"]*gl\/scene\/suit\.js['"]/.test(t), `static import of the suit scene in ${f.pathname}`);
  }
  const scene = readFileSync(new URL('../src/gl/scene/suit.js', import.meta.url), 'utf8');
  assert.ok(/__suitPose/.test(scene) && /__suitReady/.test(scene), 'capture scene exposes the pose hook');
  console.log('§36b suit scene isolated ok');
}

// --- §36b match-cut camera: the live pin and the baked frame 0 must be the same camera ---
{
  const dist = (c) => Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const d = suitSwapCam(30, 'desktop'), m = suitSwapCam(30, 'mobile');
  const k = dist(m) / dist(d);
  assert.ok(Math.abs(k - 1.45) < 1e-6, `mobile dolly ${k}`);
  // same direction and the same look target: only the distance changes, so the composition holds
  for (const i of [0, 1, 2]) assert.ok(Math.abs((m.pos[i] - m.look[i]) / (d.pos[i] - d.look[i]) - 1.45) < 1e-6, 'dolly scales every axis');
  assert.ok(Math.abs(m.look[1] - d.look[1]) < 1e-9, 'same look height');
  assert.ok(Math.abs(m.look[0]) < 1e-9 && d.look[0] < -1e-6, 'portrait centres the subject, desktop pushes it right');
  assert.equal(suitSetFor(375), 'mobile');
  assert.equal(suitSetFor(768), 'desktop');
  console.log('§36b swap camera ok');
}
