import * as THREE from 'three';
import { createMaterials } from '../materials.js';
import { groundShadowOpacity, regGround } from '../finish.js';
import { createOrigin } from '../models/origin.js';
import { createWrist } from '../models/wrist.js';
import { clamp, lerp, smoothstep, prefersReducedMotion } from '../../core/motion.js';
import { SWAP_POSE, suitSwapCam, suitSetFor } from '../../config/suit.js';
import { clockNow } from '../../core/horology.js';

const TAN = Math.tan((15 * Math.PI) / 180);
// §36b: the camera + pose the sequence's frame 0 was rendered from. The live world is pinned to
// these at the end of the timeline, so the swap is a match-cut instead of a jump.
const SWAP_CAMS = [suitSwapCam(30, 'desktop'), suitSwapCam(30, 'mobile')];
const swapPos = new THREE.Vector3(), swapLook = new THREE.Vector3(), lookT = new THREE.Vector3();
const BND = [0.30, 0.60, 0.85]; // beat boundaries
const ZC = -0.95; // wrist centre depth (matches models/wrist.js)

// V2.19 Coda world: 01 ORIGIN on an abstract forearm, strap wrap + clasp snap.
const POSES = [
  { dir: [6.0, 1.6, 4.4], look: [0, 0.0, -0.1], tx: 0.32, ty: 0.43, pz: 2.14 }, // exploded, 3/4 side-on
  { dir: [3.8, 1.5, 6.6], look: [0, 0.0, -0.55], tx: 0.30, ty: 0.44, pz: 2.18 }, // assemble, wrist rises
  { dir: [3.4, 1.6, 6.0], look: [0, 0.05, -0.55], tx: 0.30, ty: 0.46, pz: 2.52 }, // wrap + clasp close
  { dir: [2.4, 1.0, 5.6], look: [0, 0.0, -0.55], tx: 0.34, ty: 0.42, pz: 2.55 }, // settle: 3/4 macro
];

const spring = (k) => (k <= 0 ? 0 : 1 - Math.exp(-7 * k) * Math.cos(7.5 * k)); // ±6 % overshoot → settle

export function createWorld(stage) {
  const { scene, camera, renderer } = stage;
  const reduced = prefersReducedMotion();
  const matBag = createMaterials(renderer);
  const mats = matBag.mats;
  const watch = createOrigin(mats);
  // §28b coda predates the §32.1 rotor; it poses parts by hand, so drop the rotor completely
  watch.root.getObjectByName('rotor')?.removeFromParent();
  const wrist = createWrist(mats, { reduced });

  const g = new THREE.Group();
  g.add(watch.root, wrist.root);
  g.visible = false;
  scene.add(g);

  // watch.js group order: case, caseback, dial, hands, movement, strap
  const [caseG, casebackG, dialG, handsG, moveG, strapG] = watch.root.children[0].children;
  strapG.visible = false; // coda straps replace the wrapped origin strap

  const key = new THREE.DirectionalLight(0xffeedd, 1.1);
  key.position.set(-3.5, 4, 5);
  const rim = new THREE.SpotLight(0xfff6ea, 45, 40, 0.8, 0.8, 1.5);
  rim.position.set(3.2, 2.2, -5);
  rim.target.position.set(0, 0, ZC);
  const sweep = new THREE.DirectionalLight(0xffe2b8, 0);
  const hemi = new THREE.HemisphereLight(0xf4f1e8, 0x141513, 0.3);
  const lights = [key, rim, rim.target, sweep, hemi];
  scene.add(...lights);

  // §7b grounding: soft contact shadow behind the forearm, faded out while the watch is exploded
  const gCv = document.createElement('canvas');
  gCv.width = gCv.height = 128;
  {
    const c2 = gCv.getContext('2d');
    const gr = c2.createRadialGradient(64, 64, 6, 64, 64, 64);
    gr.addColorStop(0, 'rgba(6,6,6,1)');
    gr.addColorStop(0.55, 'rgba(6,6,6,0.6)');
    gr.addColorStop(1, 'rgba(6,6,6,0)');
    c2.fillStyle = gr;
    c2.fillRect(0, 0, 128, 128);
  }
  const groundMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gCv), transparent: true, depthWrite: false, opacity: 0 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.2), groundMat);
  ground.visible = false;
  scene.add(ground);
  let gOn = true;
  regGround((on) => { gOn = on; ground.visible = on && ground.visible; groundMat.opacity = on ? groundMat.opacity : 0; });

  let c = 0, active = false, runStart = null;
  const cur = { dir: [0, 0, 0], look: [0, 0, 0], tx: 0, ty: 0, pz: 1 };

  function cameraFor(v) {
    let i = 0;
    for (let k = 0; k < 3; k++) if (v >= BND[k]) i = k + 1;
    if (i > 0 && v < BND[i - 1] + 0.05) {
      const a = POSES[i - 1], b = POSES[i], t = smoothstep(BND[i - 1] - 0.05, BND[i - 1] + 0.05, v);
      for (let j = 0; j < 3; j++) { cur.dir[j] = lerp(a.dir[j], b.dir[j], t); cur.look[j] = lerp(a.look[j], b.look[j], t); }
      cur.tx = lerp(a.tx, b.tx, t); cur.ty = lerp(a.ty, b.ty, t); cur.pz = lerp(a.pz, b.pz, t);
      return cur;
    }
    return POSES[i];
  }

  // Portrait: fit the subject between the HUD strip and the active beat's text block.
  let fitCache = null, fitKey = '', fitAt = -1e9;
  function fitPortrait() {
    const now = performance.now();
    const beat = document.querySelector('.coda-beat.is-active');
    const key = `${innerWidth}x${innerHeight}:${beat?.dataset.beat ?? '-'}`;
    if (fitCache && key === fitKey && now - fitAt < 400) return fitCache;
    fitKey = key; fitAt = now;
    const r = beat?.querySelector('.ch-text')?.getBoundingClientRect();
    const H = innerHeight || 1;
    const topPx = 122;
    const botPx = Math.max(topPx + 60, Math.min(r ? r.top - 44 : H * 0.52, H - 40));
    const ndcTop = 1 - (2 * topPx) / H, ndcBot = 1 - (2 * botPx) / H;
    const half = Math.max(0.06, (ndcTop - ndcBot) / 2);
    fitCache = { d: Math.max(6.4, 1.95 / (half * TAN)), ty: (ndcTop + ndcBot) / 2 };
    return fitCache;
  }

  // desktop: fit the subject into the free band right of the active beat's copy
  const box = new THREE.Box3();
  const corner = new THREE.Vector3();
  function edgesNdc() {
    box.setFromObject(g);
    let minX = 2, maxX = -2;
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
      if (corner.x < minX) minX = corner.x;
      if (corner.x > maxX) maxX = corner.x;
    }
    return [minX, maxX];
  }

  function applyCamera(p, aspect) {
    const port = aspect < 1.05;
    const [lx, ly, lz] = p.look;
    const d0 = Math.hypot(p.dir[0], p.dir[1], p.dir[2]);
    const fit = port && !reduced ? fitPortrait() : null;
    let d = fit ? fit.d : d0 * (port ? p.pz : 1);
    const dx = p.dir[0] / d0, dy = p.dir[1] / d0, dz = p.dir[2] / d0;
    const ty = fit ? fit.ty : (port ? p.ty : 0);
    const rl = Math.hypot(dz, dx) || 1;
    const rx = dz / rl, rz = -dx / rl; // screen-right in world (for dir = scene→camera)
    const place = (tx, dd) => {
      const hw = dd * TAN * aspect, hh = dd * TAN;
      const ox = lx - rx * tx * hw, oy = ly - ty * hh, oz = lz - rz * tx * hw;
      lookT.set(ox, oy, oz);
      camera.position.set(ox + dx * dd, oy + dy * dd, oz + dz * dd);
      camera.lookAt(ox, oy, oz);
      camera.updateMatrixWorld();
      camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    };
    let tx = port ? 0 : p.tx;
    place(tx, d);
    if (!port) {
      const r = document.querySelector('.coda-beat.is-active .ch-text')?.getBoundingClientRect();
      const W = window.innerWidth || 1;
      if (r && r.width > 1) {
        const need = ((r.right + 32) / W) * 2 - 1;
        const free = 1 - need;
        let [minX, maxX] = edgesNdc();
        if (maxX - minX > free * 0.92) { d *= (maxX - minX) / (free * 0.92); place(tx, d); [minX] = edgesNdc(); }
        if (minX < need) place(tx + Math.min(1.4, need - minX), d);
      }
    }
    // §36b hand-over: both fits above are viewport-dependent, so beat 3 ends by blending into
    // the shared SWAP_POSE camera — exact at v = 1, which is where the sequence takes over.
    const pin = smoothstep(0.88, 1, c); // c, not v: reduced collapses v to 1 and would pin every beat
    if (pin > 1e-4) {
      const cam = SWAP_CAMS[suitSetFor(innerWidth) === 'mobile' ? 1 : 0];
      swapPos.fromArray(cam.pos);
      camera.position.lerp(swapPos, pin);
      camera.lookAt(lookT.lerp(swapLook.fromArray(cam.look), pin));
      camera.updateMatrixWorld();
      camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    }
  }

  function update(time) {
    if (!active) return;
    const v = reduced ? 1 : c;
    const e = reduced ? 0 : 1 - smoothstep(0.30, 0.54, v);
    const appear = reduced ? 1 : smoothstep(0.30, 0.58, v);
    const bend = reduced ? 1 : smoothstep(0.60, 0.82, v);
    const sep = reduced ? 0 : 0.65 * (1 - smoothstep(0.26, 0.42, v));
    const snap = reduced ? 1 : spring(clamp((v - 0.78) / 0.07));
    const tilt = reduced ? 0 : 0.32 * smoothstep(0.85, 0.92, v) * (1 - 0.3 * smoothstep(0.94, 1, v));
    const sweepT = reduced ? 0 : smoothstep(0.85, 0.90, v) * (1 - smoothstep(0.95, 1, v));

    const watchSeconds = clockNow();
    watch.update({ watchSeconds, explode: 0, reserve: 42, strapT: 1, showStrap: false, skipExplode: true, time, reduced });

    // exploded view: dial and hands lift forward, movement and caseback fall back
    caseG.position.z = 0.22 * e;
    dialG.position.z = 0.85 * e;
    handsG.position.z = 1.48 * e;
    moveG.position.z = -0.58 * e;
    casebackG.position.z = -1.5 * e;
    casebackG.visible = true;
    watch.root.rotation.y = (0.5 * Math.sin(time * 0.45) + 0.2) * e;

    wrist.update({ appear, bend, snap, sep });
    // §34 beat 3: the wrist rolls ±7° under the light sweep, and settles with a breath
    // one roll out and back inside the sweep window, level again by the beat's end pose
    const roll = reduced ? 0 : 0.13 * Math.sin(clamp((v - 0.85) / 0.075) * Math.PI);
    // §36b: land the pose exactly on SWAP_POSE.g too — rotation and lift are part of frame 0
    const pin = smoothstep(0.88, 1, c);
    g.rotation.x = lerp(-tilt + roll, SWAP_POSE.g.rx, pin);
    g.rotation.z = lerp(-0.28 * smoothstep(0.82, 0.96, v), SWAP_POSE.g.rz, pin);
    // §34: the assembled wrist lifts clear of the beat-3 copy block as it settles
    g.position.y = lerp((reduced ? 0 : Math.sin(time * 0.9) * 0.006) + 0.12 * smoothstep(0.9, 0.96, v), SWAP_POSE.g.y, pin);

    sweep.intensity = 3.2 * sweepT;
    sweep.position.set(lerp(-6, 6, smoothstep(0.85, 1, v)), 2.6, 4.5);

    applyCamera(reduced ? POSES[3] : cameraFor(v), camera.aspect || 1);

    ground.position.set(0, 0.1, ZC);
    ground.quaternion.copy(camera.quaternion);
    ground.translateZ(-1.9);
    groundMat.opacity = gOn ? groundShadowOpacity(e) : 0;
    ground.visible = groundMat.opacity > 0.01;
  }

  // §28b exploded callout anchors: part world positions in the exploded beat
  const crystalMesh = watch.root.getObjectByName('crystal');
  const anchorV = new THREE.Vector3();
  const camDirV = new THREE.Vector3();
  let occCache = [];
  let occAt = -1e9;
  const partBox = new THREE.Box3(), partV = new THREE.Vector3();
  function anchorAt(x, y, z, frame, exclude, lift = 0.14, posFrame = frame) {
    const v = new THREE.Vector3(x, y, z);
    if (posFrame) v.applyMatrix4(posFrame.matrixWorld);
    camDirV.copy(camera.position).sub(v);
    if (camDirV.lengthSq() > 1e-6) v.addScaledVector(camDirV.normalize(), lift);
    // §28b: world box of the part itself, so the leader can start on its screen edge
    partBox.makeEmpty();
    frame?.traverse?.((o) => {
      if (!o.isMesh || !o.geometry) return;
      for (let n = o; n; n = n.parent) if (!n.visible) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox;
      for (let i = 0; i < 8; i++) partBox.expandByPoint(partV.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(o.matrixWorld));
    });
    return { pos: v, box: partBox.isEmpty() ? null : partBox.clone(), exclude: exclude ? (Array.isArray(exclude) ? exclude : [exclude]) : [] };
  }
  function calloutAnchors() {
    if (!active) return {};
    g.updateMatrixWorld(true);
    watch.root.updateMatrixWorld(true);
    const out = {
      // §33: moved out toward the case edge (y 0.52→0.45 keeps the dot inside the case box) — at the
      // c=0.19 sway phase the right-column leader sat at 340.7px at d1920 with 0.72.
      'coda-case': anchorAt(0.80, 0.45, 0.05, caseG, caseG),
      // §30: nudged left of centre so the left-column leader stays ~15px below the 340px cap in
      // the worst sway phase (it sat at 335.8px with -0.46).
      'coda-dial': anchorAt(-0.55, 0.38, 0.22, dialG, dialG),
      // §31: nudged right of the calibre centre — the right-column leader reached 347px at d1920
      // in the widest sway phase (yaw ±0.5 rad); 0.38 keeps it ~15px under the 340px cap.
      'coda-cal': anchorAt(0.38, -0.24, -0.02, moveG, moveG),
      // §30: the crystal is a rotated domed cap (local +Y is the watch axis), so its anchor is
      // given in the case frame (dial face plane) while the part box still comes from the crystal.
      // Upper-left of the dome keeps the left-column leader well under the 340px cap while the
      // watch sways (top-centre sat at 342px at d1920 once the dome widened the silhouette).
      'coda-crystal': anchorAt(-0.3, 0.55, 0.34, crystalMesh || caseG, crystalMesh || caseG, 0.14, caseG),
    };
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
    add(watch.root);
    add(wrist.root);
    occCache = list;
    return list;
  }

  // §28b: exploded watch screen box — callout labels park outside it
  const silBox = new THREE.Box3(), silV = new THREE.Vector3();
  function calloutSilhouette() {
    if (!active) return null;
    silBox.makeEmpty();
    watch.root.updateWorldMatrix(true, true);
    watch.root.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      for (let n = o; n; n = n.parent) if (!n.visible) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const bb = o.geometry.boundingBox;
      for (let i = 0; i < 8; i++) {
        silV.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(o.matrixWorld);
        silBox.expandByPoint(silV);
      }
    });
    return silBox.isEmpty() ? null : silBox;
  }

  return {
    getCamera() { return camera; },
    calloutAnchors,
    calloutOccluders,
    calloutSilhouette,
    setProgress(v) { c = clamp(v); },
    activate() {
      active = true;
      g.visible = true;
      ground.visible = true;
      runStart = null;
      renderer.toneMappingExposure = 1.05;
      for (const l of lights) l.visible = true;
    },
    deactivate() {
      active = false;
      g.visible = false;
      ground.visible = false;
      for (const l of lights) l.visible = false;
    },
    fly() {},
    update,
    dispose() {
      scene.remove(g, ground, ...lights);
      watch.dispose();
      wrist.dispose();
      matBag.dispose();
    },
  };
}
