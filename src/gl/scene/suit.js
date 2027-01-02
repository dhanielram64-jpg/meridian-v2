// §36b The Suit — offline capture scene (?capture=suit), driven by tools/film/render-suit.mjs.
// Imported on demand from main.js, so the runtime bundle never carries it.
// Frame 0 is the live Coda's Phase-A end pose (SUIT_SWAP), so the swap is a match-cut.
import * as THREE from 'three';
import { createStage } from '../stage.js';
import { createEnv } from '../env.js';
import { createMaterials } from '../materials.js';
import { createOrigin } from '../models/origin.js';
import { createWrist } from '../models/wrist.js';
import { makeWeave, heightToNormal, makeSkin } from '../texturelab.js';
import { clamp, lerp, smoothstep } from '../../core/motion.js';
import { CAMPAIGN_TIME } from '../../core/horology.js';
import { SWAP_POSE, suitSwapCam, suitSetFor } from '../../config/suit.js';

const PAPER = 0xefeae0;
const T0 = CAMPAIGN_TIME.h * 3600 + CAMPAIGN_TIME.m * 60 + CAMPAIGN_TIME.s;
// 1 unit ≈ 3.6 cm (the rig's sleeve is a real 8 cm): torso half-width 5.6 = 40 cm shoulders.
const SX = 5.6, SZ = 2.6, CX = -1.6, CZ = -4.2;

// torso silhouette r(y), lathe space (x·SX, z·SZ): waist (cropped) → shoulder → neck
const PROF = [[-6.2, 0.9], [-3.0, 0.93], [0, 0.96], [2.5, 0.99], [3.9, 1.0], [4.6, 0.9], [5.0, 0.62], [5.35, 0.34]];
const rAt = (y) => {
  for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][0]) {
    const a = PROF[i - 1], b = PROF[i];
    return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0])));
  }
  return PROF[PROF.length - 1][1];
};
const surf = (a, y, k = 1) => new THREE.Vector3(CX + Math.sin(a) * rAt(y) * k * SX, y, CZ + Math.cos(a) * rAt(y) * k * SZ);
const key = (t, ks) => {
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], clamp((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])));
  return ks[ks.length - 1][1];
};

// hero frame: pulled back to the chest — collar, knot, tie, watch, hand
function cam(look, dir, d, tx, fov = 30) {
  const l = Math.hypot(dir[0], dir[1], dir[2]);
  const n = [dir[0] / l, dir[1] / l, dir[2] / l];
  const rl = Math.hypot(n[2], n[0]) || 1;
  const rx = n[2] / rl, rz = -n[0] / rl;
  const hh = d * Math.tan((fov * Math.PI) / 360);
  const ox = look[0] - rx * tx * hh, oz = look[2] - rz * tx * hh;
  return { pos: [ox + n[0] * d, look[1] + n[1] * d, oz + n[2] * d], look: [ox, look[1], oz], fov };
}
const A = suitSwapCam(30, suitSetFor(innerWidth));
const HERO = cam([-1.3, 1.6, -1.2], [0.30, 0.16, 0.94], 14, 0.16);

export async function start() {
  const html = document.documentElement;
  html.dataset.capture = 'suit';
  document.body.innerHTML = '';
  document.body.style.cssText = 'margin:0;background:#efeae0;overflow:hidden';
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:block';
  document.body.appendChild(canvas);

  const stage = createStage(canvas);
  const { renderer, scene, camera } = stage;
  renderer.setClearColor(PAPER, 1);
  renderer.autoClear = true;
  renderer.toneMappingExposure = 1.05;
  createEnv(renderer, scene, 'bright');

  const matBag = createMaterials(renderer);
  const watch = createOrigin(matBag.mats);
  watch.root.getObjectByName('rotor')?.removeFromParent();
  const wrist = createWrist(matBag.mats, { reduced: false });
  const g = new THREE.Group();
  g.add(watch.root, wrist.root);
  scene.add(g);
  watch.root.children[0].children[5].visible = false; // the rig's cuff/strap replaces the runtime strap

  // same lamps as worlds/wrist.js so frame 0 matches the live Coda
  const keyL = new THREE.DirectionalLight(0xffeedd, 1.1);
  keyL.position.set(-3.5, 4, 5);
  const rim = new THREE.SpotLight(0xfff6ea, 45, 40, 0.8, 0.8, 1.5);
  rim.position.set(3.2, 2.2, -5);
  rim.target.position.set(0, 0, -0.95);
  const sweep = new THREE.DirectionalLight(0xffe2b8, 0);
  sweep.position.set(-6, 2.6, 4.5);
  const hemi = new THREE.HemisphereLight(0xf4f1e8, 0x141513, 0.3);
  scene.add(keyL, rim, rim.target, sweep, hemi);

  /* ---------------- the suit ---------------- */
  const twillN = heightToNormal(makeWeave({ size: 512, seed: 11, kind: 'twill' }).height, 2.0);
  const silkN = heightToNormal(makeWeave({ size: 512, seed: 23, kind: 'twill' }).height, 3.0);
  const skinN = heightToNormal(makeSkin({ size: 256, seed: 31 }).height, 1.4);
  for (const m of [twillN, silkN, skinN]) if (m) { m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(4, 4); }
  const mat = (o) => new THREE.MeshStandardMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide, ...o });
  const suitMats = [
    mat({ color: 0x2b2d33, roughness: 0.84, normalMap: twillN, normalScale: new THREE.Vector2(0.5, 0.5) }), // jacket
    mat({ color: 0x24262c, roughness: 0.8, normalMap: twillN, normalScale: new THREE.Vector2(0.45, 0.45) }), // lapel
    mat({ color: 0xe9e4d8, roughness: 0.7 }), // shirt + collar
    mat({ color: 0x1a2238, roughness: 0.42, metalness: 0.05, normalMap: silkN, normalScale: new THREE.Vector2(0.7, 0.7) }), // silk tie
    mat({ color: 0xb9896c, roughness: 0.62, normalMap: skinN, normalScale: new THREE.Vector2(0.5, 0.5) }), // hand
  ];
  const [mJacket, mLapel, mShirt, mTie, mSkin] = suitMats;
  const suit = new THREE.Group();
  suit.visible = false;
  scene.add(suit);

  const profV = new THREE.CatmullRomCurve3(PROF.map(([y, r]) => new THREE.Vector3(r, y, 0))).getPoints(48);
  const lathePts = profV.map((p) => new THREE.Vector2(p.x, p.y));
  const torso = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 64), mJacket);
  torso.scale.set(SX, 1, SZ);
  torso.position.set(CX, 0, CZ);
  suit.add(torso);

  // shirt front: the lathe wedge between the lapels, button line upward
  const shirtPts = lathePts.filter((p) => p.y >= -1.25 && p.y <= 5.3).map((p) => new THREE.Vector2(p.x * 1.015, p.y));
  const shirt = new THREE.Mesh(new THREE.LatheGeometry(shirtPts, 16, -0.52, 1.04), mShirt);
  shirt.scale.set(SX, 1, SZ);
  shirt.position.set(CX, 0, CZ);
  suit.add(shirt);

  // a surface strip on the torso between two angles per row (lapels, tie blade)
  const strip = (rows, k, m) => {
    const NC = 4, pos = [], idx = [];
    for (const r of rows) for (let c = 0; c <= NC; c++) {
      const p = surf(lerp(r.a0, r.a1, c / NC), r.y, k);
      pos.push(p.x, p.y, p.z);
    }
    for (let i = 0; i < rows.length - 1; i++) for (let c = 0; c < NC; c++) {
      const a = i * (NC + 1) + c, b = a + 1, d = a + NC + 1, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, m);
  };
  const lapelRows = (sgn) => {
    const rows = [];
    for (let i = 0; i <= 14; i++) {
      const y = lerp(5.3, -1.25, i / 14), s = i / 14;
      const a0 = 0.42 * Math.pow(1 - s, 0.85), a1 = Math.min(1.45, a0 + 0.5 - 0.16 * s);
      rows.push(sgn > 0 ? { y, a0, a1 } : { y, a0: -a1, a1: -a0 });
    }
    return rows;
  };
  suit.add(strip(lapelRows(1), 1.03, mLapel), strip(lapelRows(-1), 1.03, mLapel));

  const tieRows = [];
  for (let i = 0; i <= 16; i++) {
    const s = i / 16, y = lerp(4.05, -3.8, s), w = lerp(0.1, 0.19, s);
    tieRows.push({ y, a0: -w, a1: w });
  }
  suit.add(strip(tieRows, 1.05, mTie));
  const knot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.5, 0.86, 4, 1), mTie);
  knot.geometry.rotateY(Math.PI / 4);
  knot.scale.set(1, 1, 0.5);
  const kp = surf(0, 4.2, 1.05);
  knot.position.set(kp.x, kp.y + 0.05, kp.z + 0.1);
  knot.rotation.x = -0.12;
  suit.add(knot);

  // neck + collar band (the frame cuts the neck: no chin, no face)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 4.5, 32), mSkin);
  neck.scale.z = 0.8;
  neck.position.set(CX, 6.6, CZ + 0.3);
  suit.add(neck);
  const collar = new THREE.Mesh(
    new THREE.LatheGeometry([new THREE.Vector2(1.78, 4.85), new THREE.Vector2(1.7, 5.55)], 20, -0.85, 1.7), mShirt,
  );
  collar.scale.z = 0.78;
  collar.position.set(CX, 0, CZ + 0.3);
  suit.add(collar);

  // hand at the knot: wrist at the sleeve mouth, fingers up the tie
  const handG = new THREE.Group();
  const P0 = new THREE.Vector3(-1.45, 0.1, -0.95);
  handG.position.copy(P0);
  {
    const Y = new THREE.Vector3(-0.05, 0.998, -0.03).normalize();
    const camDir = new THREE.Vector3(HERO.pos[0], HERO.pos[1], HERO.pos[2]).sub(new THREE.Vector3(-1.6, 2.5, -1.2)).normalize();
    const Z = camDir.clone().addScaledVector(Y, -camDir.dot(Y)).normalize();
    const X = new THREE.Vector3().crossVectors(Y, Z).normalize();
    handG.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  }
  const part = (geo, m, x, y, z, rx = 0, rz = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.rotation.set(rx, 0, rz);
    handG.add(o);
    return o;
  };
  const wristStub = part(new THREE.CapsuleGeometry(0.62, 0.5, 6, 20), mSkin, 0, 0.2, 0);
  wristStub.scale.z = 0.62;
  const palm = part(new THREE.CapsuleGeometry(0.8, 1.0, 8, 24), mSkin, 0, 1.25, 0);
  palm.scale.set(1, 1, 0.55);
  for (const x of [-0.58, -0.19, 0.19, 0.58]) part(new THREE.CapsuleGeometry(0.2, 1.5, 5, 14), mSkin, x, 2.35 + 0.95, 0, -0.16).position.y = 2.35 + 0.95;
  part(new THREE.CapsuleGeometry(0.24, 0.95, 5, 14), mSkin, -0.74, 1.8, -0.06, -0.1, 0.22);
  suit.add(handG);

  /* ---------------- pose ---------------- */
  function pose(t) {
    const k = smoothstep(0.1, 0.46, t); // pull-back: ~2 % at f6, done by f21
    const drift = 1 - 0.02 * smoothstep(0.46, 0.8, t);
    const pos = A.pos.map((v, i) => lerp(v, HERO.pos[i], k));
    const look = A.look.map((v, i) => lerp(v, HERO.look[i], k));
    for (let i = 0; i < 3; i++) pos[i] = look[i] + (pos[i] - look[i]) * drift;
    camera.fov = 30;
    camera.updateProjectionMatrix();
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(look[0], look[1], look[2]);
    camera.updateMatrixWorld();

    const roll = smoothstep(0.44, 0.78, t); // wrist turns ~14° → dial faces the lens
    g.rotation.x = lerp(SWAP_POSE.g.rx, 0.16, roll);
    g.rotation.y = lerp(SWAP_POSE.g.ry, 0.18, roll);
    g.rotation.z = SWAP_POSE.g.rz;
    g.position.y = SWAP_POSE.g.y;
    wrist.update({ appear: 1, bend: 1, snap: 1, sep: 0 });
    watch.update({ watchSeconds: T0, explode: 0, reserve: 42, strapT: 1, showStrap: false, skipExplode: true, time: 0, reduced: true });

    sweep.intensity = 3.2 * smoothstep(0.44, 0.5, t) * (1 - smoothstep(0.72, 0.8, t));
    sweep.position.set(lerp(-6, 6, smoothstep(0.44, 0.8, t)), 2.6, 4.5);

    const op = smoothstep(0.12, 0.3, t);
    for (const m of suitMats) m.opacity = op;
    suit.visible = op > 0.002;
    const hy = key(t, [[0.12, -0.55], [0.3, 0], [0.55, 0.03], [0.72, -0.12], [1, -0.1]]);
    handG.position.set(P0.x, P0.y + hy, P0.z + hy * 0.3);
  }

  window.__suitPose = (t) => {
    pose(clamp(t));
    renderer.render(scene, camera);
    return true;
  };
  window.__suitPose(0);
  window.__suitReady = true;
}
