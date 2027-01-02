import * as THREE from 'three';
import { createEnv } from '../env.js';
import { createMaterials } from '../materials.js';
import { groundShadowOpacity, regGround } from '../finish.js';
import { createOrigin } from '../models/origin.js';
import { createDepth, createOrbit, createSplit, createVeil } from '../models/variants.js';
import { sampleCloud, createDissolve } from '../particles.js';
import { turnFx, turnEnvelope } from '../../core/turn.js';
import { INTRO_END, MODELS, TURNS, FINALE_START, chapterRange, LAYOUTS, DISSOLVE_FX, dissolveFor, clampFreeLook, xrayState, DETAIL, ZOOM_MIN, zoomEnvelope, zoomAmp, zoomDistanceScale, zoomRoom } from '../../config/showcase.js';
import { clamp, lerp, smoothstep, prefersReducedMotion } from '../../core/motion.js';
import { clockNow } from '../../core/horology.js';
import { mechAt } from '../mech.js';

const TAN = Math.tan((15 * Math.PI) / 180);

// V2.4 chapter layouts → where the subject sits on screen (NDC x, y, size mul).
// desktop text owns its column; the watch gets the free side. portrait: subject up top.
function frameTarget(layout, port) {
  if (port) {
    switch (layout) {
      case 'bottom': return [0, 0.30, 1];
      case 'left': return [0.20, 0.34, 1];
      case 'right': return [-0.20, 0.34, 1];
      case 'corner': return [-0.16, 0.30, 1];
      default: return [0, 0.34, 0.85];
    }
  }
  switch (layout) {
    case 'left': return [0.36, 0.02, 1];
    case 'right': return [-0.36, 0.02, 1];
    case 'bottom': return [0.34, 0.06, 0.60];
    case 'corner': return [-0.30, 0.24, 0.8];
    default: return [0, 0.49, 0.49];
  }
}

// base pose = camera direction + lens + subject nominal radius + fill + layout target
const POSES = {
  intro: { pos: [2.6, 2.2, 7.6], look: [0, 0.2, 0.1], r: 1.35, fill: 0.44, nt: [0.30, 0.02] },
  finale: { pos: [0, 1.2, 16], look: [0, 0, 0], r: 4.5, fill: 0.9, nt: [0, 0], lineup: true },
  origin: [
    { pos: [3.7, 0.9, 3.3], look: [0.35, 0, 0.05], r: 1.35, fill: 0.62 },
    { pos: [0.5, 0.85, 3.3], look: [0, 0.12, 0.2], r: 1.0, fill: 0.40 },
    { pos: [-2.9, 0.9, -4.6], look: [0, 0, -0.45], r: 0.95, fill: 0.6 },
    { pos: [2.8, 1.6, 4.4], look: [0, -0.35, -0.45], r: 1.3, fill: 0.58 },
  ],
  depth: [
    { pos: [2.4, 1.2, 5.4], look: [0, 0, 0], r: 1.3, fill: 0.55 },
    { pos: [3.5, 0.9, 3.2], look: [0.3, 0, 0.1], r: 1.0, fill: 0.42, ntx: -0.46 },
    { pos: [2.9, 1.0, 3.6], look: [0, 0.05, 0.05], r: 1.3, fill: 0.44 },
    { pos: [2.8, 0.6, 3.4], look: [0.4, -0.1, 0.1], r: 1.0, fill: 0.40 },
  ],
  orbit: [
    { pos: [2.4, 1.3, 5.5], look: [0, 0, 0], r: 1.3, fill: 0.42, nty: 0.62 },
    { pos: [0.4, -0.35, 3.2], look: [0, -0.42, 0.22], r: 0.85, fill: 0.30 },
    { pos: [1.9, 1.2, 4.9], look: [0, 0, 0.3], r: 1.5, fill: 0.48 },
    { pos: [0.5, 1.0, 4.6], look: [0, -0.15, 0.1], r: 1.3, fill: 0.55 },
  ],
  split: [
    { pos: [2.4, 1.3, 5.5], look: [0, 0, 0], r: 1.3, fill: 0.55 },
    { pos: [2.9, 0.5, 2.4], look: [0.75, 0.15, -0.02], r: 0.9, fill: 0.42 },
    { pos: [1.8, 1.0, 5.0], look: [0, 0, 0.3], r: 1.5, fill: 0.48 },
    { pos: [2.6, 0.3, 3.6], look: [0.3, 0, 0.05], r: 1.1, fill: 0.46 },
  ],
  veil: [
    { pos: [1.8, 1.0, 5.2], look: [0, 0, 0], r: 1.3, fill: 0.17, nty: 0.56 },
    { pos: [0.4, 0.8, 3.6], look: [0, 0.05, 0.12], r: 1.0, fill: 0.42 },
    { pos: [-1.3, 0.7, 4.7], look: [0, 0, 0.35], r: 1.45, fill: 0.32, ntx: -0.42 },
    { pos: [2.8, 1.2, 5.8], look: [0, 0, -0.2], r: 1.3, fill: 0.55 },
  ],
};

const BUILDERS = { origin: createOrigin, depth: createDepth, orbit: createOrbit, split: createSplit, veil: createVeil };
const ENV_OF = { origin: 'bright', depth: 'deep', orbit: 'night', split: 'bright', veil: 'bright' };
// V2.5 per-pair dissolve character
// §35 2e: per-pair character (size/speed/dir) on top of the §2b.3 dissolve config
const TURN_FX = [0, 1, 2, 3].map((i) => turnFx(i));
export { DISSOLVE_FX };

export function createWorld(stage) {
  const { scene, camera, renderer } = stage;
  const rt = createEnv(renderer, scene, 'bright');
  const envs = { bright: rt };
  const matBag = createMaterials(renderer);
  const mats = matBag.mats;
  const reduced = prefersReducedMotion();

  const key = new THREE.DirectionalLight(0xffe7c4, 2.1);
  key.position.set(-4, 4, 3);
  const rim = new THREE.DirectionalLight(0xb9d2ff, 1.4);
  rim.position.set(5, 1.5, -2.5);
  const fill = new THREE.DirectionalLight(0xfff1dc, 0.7);
  fill.position.set(1.5, -3, 4);
  const hemi = new THREE.HemisphereLight(0xf4f1e8, 0x1a1c19, 0.5);
  scene.add(key, rim, fill, hemi);

  // §7b grounding: soft contact shadow billboarded just behind the watch (never over the copy)
  const groundCv = document.createElement('canvas');
  groundCv.width = groundCv.height = 128;
  {
    const g2 = groundCv.getContext('2d');
    const gr = g2.createRadialGradient(64, 64, 6, 64, 64, 64);
    gr.addColorStop(0, 'rgba(8,9,8,1)');
    gr.addColorStop(0.42, 'rgba(8,9,8,0.72)');
    gr.addColorStop(0.82, 'rgba(8,9,8,0.1)');
    gr.addColorStop(1, 'rgba(8,9,8,0)');
    g2.fillStyle = gr;
    g2.fillRect(0, 0, 128, 128);
  }
  const groundTex = new THREE.CanvasTexture(groundCv);
  const groundMat = new THREE.MeshBasicMaterial({ map: groundTex, transparent: true, depthWrite: false, opacity: 0 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), groundMat);
  ground.renderOrder = -2;
  ground.visible = false;
  ground.userData.bg = true; // scenery: not part of the watch silhouette
  scene.add(ground);
  let groundOp = 0;
  let groundOn = true;
  regGround((on) => { groundOn = on; ground.visible = on && ground.visible; groundMat.opacity = on ? groundOp : 0; });
  function groundAt(op, x, y, z, sx, sy = sx) {
    ground.position.set(x, y, z);
    ground.quaternion.copy(camera.quaternion);
    ground.translateZ(-1.7);
    ground.translateY(-0.22);
    ground.scale.set(sx, sy, 1);
    groundOp = op;
    groundMat.opacity = groundOn ? op : 0;
    ground.visible = groundOn && op > 0.01;
  }

  let p = 0;
  let lastP = 0;
  let active = false;
  let mode = '';
  let cloudTick = 0;
  let flyK = 0;
  // §32.2 DETAIL chapters also get a raking light cue; the macro zoom itself is §35 2h.
  const SUBJECT_R = 1.05; // watch radius in world units (case band ≈ 1.0)
  const fwd = new THREE.Vector3();
  let lastDbg = null;
  // §32.6 ambient: pointer parallax source (desktop fine pointer only, never touch/reduced).
  const finePointer = !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches && !navigator.maxTouchPoints;
  let ptrX = 0, ptrY = 0, ambX = 0, ambY = 0, lastT = 0;
  const onPtr = (e) => {
    ptrX = (e.clientX / window.innerWidth) * 2 - 1;
    ptrY = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (finePointer) window.addEventListener('pointermove', onPtr, { passive: true });

  /* ---------- §35 2g.3: free-look — drag the empty canvas in a calm chapter, spring back ---------- */
  const fl = { active: false, yaw: 0, pitch: 0, returning: false, id: -1, x: 0, y: 0, moved: false, calm: false };
  let lastScrollAt = -1e9;
  const flReset = () => {
    lastScrollAt = performance.now();
    if (fl.yaw || fl.pitch || fl.active || fl.returning) { fl.yaw = 0; fl.pitch = 0; fl.active = false; fl.returning = false; }
  };
  const flDown = (e) => {
    if (!fl.calm || performance.now() - lastScrollAt < 180) return;
    // the canvas sits under pointer-events:none, so the hit target is the page itself: only
    // start when nothing interactive or readable is under the pointer
    const t = e.target;
    if (t !== stage.canvas && t !== document.body && t !== document.documentElement) {
      if (t?.closest?.('a,button,[role="button"],input,select,textarea,label,.ch-text,.rail,.hud,.site-head,.site-foot,.coda,.intertitle')) return;
    }
    fl.id = e.pointerId; fl.x = e.clientX; fl.y = e.clientY; fl.moved = false; fl.returning = false;
  };
  const flMove = (e) => {
    if (e.pointerId !== fl.id) return;
    const dx = e.clientX - fl.x, dy = e.clientY - fl.y;
    if (!fl.moved && Math.hypot(dx, dy) < 6) return;
    fl.moved = true; fl.active = true;
    const c = clampFreeLook(dx * 0.0026, dy * 0.0016);
    fl.yaw = c.yaw; fl.pitch = c.pitch;
  };
  const flUp = (e) => {
    if (e.pointerId !== fl.id) return;
    fl.id = -1;
    if (fl.active) { fl.active = false; fl.returning = true; }
  };
  if (finePointer && !reduced) {
    window.addEventListener('pointerdown', flDown, { passive: true });
    window.addEventListener('pointermove', flMove, { passive: true });
    window.addEventListener('pointerup', flUp, { passive: true });
    window.addEventListener('pointercancel', flUp, { passive: true });
    for (const ev of ['wheel', 'touchmove', 'scroll']) window.addEventListener(ev, flReset, { passive: true });
  }

  /* ---------- §35 2g.4: x-ray — the case goes ghost so the calibre reads in situ ---------- */
  const GHOST = new THREE.MeshStandardMaterial({ color: 0x9fb0c2, transparent: true, opacity: 0.16, roughness: 0.5, metalness: 0.25, depthWrite: false, side: THREE.DoubleSide });
  let xrayOn = false, ghostSig = '';
  const ghosted = new Map();
  function syncXray(id) {
    const sig = xrayOn ? id : '';
    if (sig === ghostSig) return;
    for (const [mesh, mat] of ghosted) mesh.material = mat;
    ghosted.clear();
    ghostSig = sig;
    if (!sig) return;
    const refs = ensureModel(sig).m.refs;
    for (const g of [refs?.caseG, refs?.casebackG, refs?.cbCover]) {
      g?.traverse((o) => { if (o.isMesh && o.material && !ghosted.has(o)) { ghosted.set(o, o.material); o.material = GHOST; } });
    }
  }

  const models = {};
  const dissolves = {};
  const cloudCount = typeof window !== 'undefined' && window.innerWidth < 900 ? 10000 : 24000;

  function ensureModel(id) {
    if (!models[id]) {
      const m = BUILDERS[id](mats);
      m.root.visible = mode === 'finale' || mode === id;
      scene.add(m.root);
      models[id] = { m, cloud: null };
    }
    return models[id];
  }
  ensureModel('origin');

  function useEnv(theme) {
    if (!envs[theme]) envs[theme] = createEnv(renderer, scene, theme);
    if (scene.environment !== envs[theme].texture) scene.environment = envs[theme].texture;
  }

  // §35 2e.4: env crossfade through the turn — the swap sits at the midpoint under an
  // exposure dip, so neither env lands at full strength
  function useEnvMix(a, b, mix) {
    useEnv(mix < 0.5 ? a : b);
    scene.environmentIntensity = 1 - 0.45 * Math.sin(Math.PI * mix);
  }

  const dm = () => (window.__meridianMotion ||= { active: 0, peak: 0, lastRoute: null });

  function ensureCloud(id) {
    const r = ensureModel(id);
    if (!r.cloud) r.cloud = sampleCloud(r.m.root, cloudCount);
    return r.cloud;
  }
  function ensureDissolve(i) {
    if (dissolves[i]) return dissolves[i];
    const a = ensureCloud(MODELS[i].id);
    const b = ensureCloud(MODELS[i + 1].id);
    const fx = TURN_FX[i];
    const d = createDissolve(a, b, { additive: fx.additive, mode: fx.mode, speed: fx.speed, dir: fx.dir });
    d.uniforms.uAccentA.value.setHex(fx.a);
    d.uniforms.uAccentB.value.setHex(fx.b);
    scene.add(d.points);
    dissolves[i] = d;
    return d;
  }

  // background build: one model every 350 ms, then one particle cloud every 700 ms
  function buildNext(now) {
    if (now - cloudTick < 350) return;
    for (const d of MODELS) {
      if (!models[d.id]) {
        ensureModel(d.id);
        cloudTick = now;
        return;
      }
    }
    if (now - cloudTick < 700) return;
    for (const d of MODELS) {
      if (!models[d.id].cloud) {
        ensureCloud(d.id);
        cloudTick = now;
        return;
      }
    }
  }

  /* ---------- camera helpers ---------- */
  const camA = { pos: [0, 0, 0], look: [0, 0, 0], r: 1, fill: 0.5, nt: [0, 0] };
  const camB = { pos: [0, 0, 0], look: [0, 0, 0], r: 1, fill: 0.5, nt: [0, 0] };

  function copyPose(o, src) {
    for (let i = 0; i < 3; i++) { o.pos[i] = src.pos[i]; o.look[i] = src.look[i]; }
    o.r = src.r; o.fill = src.fill;
    const nt = src.nt || [0, 0];
    o.nt[0] = nt[0]; o.nt[1] = nt[1];
  }
  function lerpPose(o, a, b, t) {
    for (let i = 0; i < 3; i++) {
      o.pos[i] = lerp(a.pos[i], b.pos[i], t);
      o.look[i] = lerp(a.look[i], b.look[i], t);
    }
    o.r = lerp(a.r, b.r, t); o.fill = lerp(a.fill, b.fill, t);
    o.nt[0] = lerp(a.nt[0], b.nt[0], t); o.nt[1] = lerp(a.nt[1], b.nt[1], t);
  }
  function withLayout(pose, layout, port) {
    const [x, y, fm] = frameTarget(layout, port);
    return { ...pose, fill: pose.fill * fm, nt: [port ? x : pose.ntx ?? x, port ? y : pose.nty ?? y] };
  }

  /* active copy box in px, cached per chapter+viewport (used to keep sky/moon/lineup off the text) */
  let rectKey = '';
  let rectVal = null;
  function textRect() {
    const act = document.querySelector('.chapter.is-active');
    if (!act) return null;
    const key = act.dataset.chapter + '|' + window.innerWidth + 'x' + window.innerHeight;
    if (key === rectKey) return rectVal;
    rectKey = key;
    const r = act.querySelector('.ch-text')?.getBoundingClientRect();
    rectVal = r ? { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom } : null;
    return rectVal;
  }
  const moonV = new THREE.Vector3();
  const moonTgt = new THREE.Vector3();
  const starClipOff = new THREE.Vector4(2, 2, -2, -2);

  function modelPose(idx, progress, port) {
    const id = MODELS[idx].id;
    const lay = LAYOUTS[id];
    const O = POSES[id];
    let ci = 0;
    for (let c = 0; c < 4; c++) {
      const [a] = chapterRange(idx, c);
      if (progress >= a - (c ? 0.006 : 0)) ci = c;
    }
    const [a] = chapterRange(idx, ci);
    const cur = withLayout(O[ci], lay[ci], port);
    const blend = ci === 0 ? 1 : smoothstep(a - 0.006, a, progress);
    if (ci > 0 && blend < 1) {
      copyPose(camA, withLayout(O[ci - 1], lay[ci - 1], port));
      copyPose(camB, cur);
      lerpPose(camA, camA, camB, blend);
      return camA;
    }
    copyPose(camA, cur);
    return camA;
  }

  function turnPose(i, t, port) {
    const idA = MODELS[i].id, idB = MODELS[i + 1].id;
    copyPose(camA, withLayout(POSES[idA][3], LAYOUTS[idA][3], port));
    copyPose(camB, withLayout(POSES[idB][0], LAYOUTS[idB][0], port));
    const k = smoothstep(0.12, 0.88, t);
    lerpPose(camA, camA, camB, k);
    // arc: pull back and orbit ~28 deg around the subject mid-turn (reduced: straight lerp)
    const arc = reduced ? 0 : Math.sin(Math.PI * k);
    const mul = 1 + 0.22 * arc;
    const ang = 0.5 * arc;
    const x = camA.pos[0] * mul, z = camA.pos[2] * mul;
    camA.pos[0] = x * Math.cos(ang) - z * Math.sin(ang);
    camA.pos[2] = x * Math.sin(ang) + z * Math.cos(ang);
    camA.pos[1] *= mul;
    return camA;
  }

  function applyCamera(pose, aspect) {
    const port = aspect < 1.05;
    const [px, py, pz] = pose.pos;
    const [lx, ly, lz] = pose.look;
    const dx = px - lx, dy = py - ly, dz = pz - lz;
    const d0 = Math.hypot(dx, dy, dz) || 1;
    if (pose.lineup) {
      camera.position.set(px, py, pz);
      camera.lookAt(lx, ly, lz);
      return;
    }
    const [tx, ty] = pose.nt;
    const fill = pose.fill * (port ? 1.05 : 1);
    const fillH = port ? 0.44 : 0.82;
    // portrait: r alone under-measures the strap span, so frame a fixed world span instead
    const d = port
      ? Math.max(4.4 / (2 * 0.46 * TAN), d0)
      : Math.max(pose.r / (fill * TAN * Math.min(aspect, 1.8)), pose.r / (fillH * TAN), d0);
    const k = Math.max(1, d / d0);
    const fl = Math.hypot(dx, dy, dz) || 1;
    const fx = dx / fl, fy = dy / fl, fz = dz / fl;
    const rx = -fz, rz = fx;
    const rl = Math.hypot(rx, rz) || 1;
    const halfW = d * TAN * aspect, halfH = d * TAN;
    const ox = lx + rx * (tx * halfW) / rl;
    const oz = lz + rz * (tx * halfW) / rl;
    const oy = ly - ty * halfH;
    camera.position.set(ox + dx * k, oy + dy * k, oz + dz * k);
    camera.lookAt(ox, oy, oz);
  }

  /* ---------- per-model animation state ---------- */
  function ck(idx, c, progress) {
    const [a, b] = chapterRange(idx, c);
    return clamp((progress - a) / (b - a));
  }
  function chapterOf(idx, progress) {
    let r = 0;
    for (let c = 0; c < 4; c++) {
      const [a] = chapterRange(idx, c);
      if (progress >= a - (c ? 0.006 : 0.004)) r = c;
    }
    return r;
  }

  function buildState(idx, progress, time) {
    const id = MODELS[idx].id;
    const q = clamp((progress - INTRO_END) / (FINALE_START - INTRO_END));
    const st = {
      watchSeconds: clockNow() + 102 * q,
      explode: 0, reserve: 42 * q, strapT: 1, showStrap: true,
      time, reduced,
    };
    const c = chapterOf(idx, progress);
    const k = [0, 1, 2, 3].map((i) => ck(idx, i, progress));
    // §32.1: one pure source for every mechanism; reduced motion freezes a representative pose.
    const mq = reduced ? (id === 'depth' && c === 2 ? 1 : 0.5) : k[c];
    const mech = mechAt(id, c + 1, mq);
    Object.assign(st, {
      train: mech.train, rotor: mech.rotor,
      balanceAmp: mech.balanceAmp, balancePhase: mech.balancePhase,
      bezelDeg: mech.bezelDeg, lume: mech.lume, dark: mech.dark,
      moonT: mech.moonT, camTurns: mech.camTurns, stars: mech.stars,
      chrono: mech.chrono, pushTop: mech.pushTop, pushBottom: mech.pushBottom,
      skeleton: mech.skeleton,
      explode: reduced ? 0 : mech.explode,
    });
    if (id === 'origin') {
      st.showStrap = progress > 0.162;
      st.strapT = smoothstep(0.162, 0.206, progress);
    } else if (id === 'depth') {
      st.waterT = c === 2 ? smoothstep(0.02, 0.8, k[2]) : c === 3 ? 1 : 0;
      st.depthM = c === 3 ? 300 * k[3] : 0;
    }
    lastDbg = { model: id, ch: c + 1, q: mq, mech: { ...mech, explode: st.explode } };
    return st;
  }

  /* ---------- mode / visibility ---------- */
  function classify(progress) {
    if (progress < INTRO_END) return { kind: 'intro' };
    if (progress >= FINALE_START) return { kind: 'finale' };
    for (let i = 0; i < MODELS.length; i++) {
      const m = MODELS[i];
      if (progress >= m.start && progress < m.end) return { kind: 'model', idx: i };
    }
    for (let i = 0; i < TURNS.length; i++) {
      const t = TURNS[i];
      if (progress >= t.start && progress < t.end) {
        return { kind: 'turn', idx: i, t: (progress - t.start) / (t.end - t.start) };
      }
    }
    return { kind: 'intro' };
  }

  function setMode(next) {
    if (next === mode) return;
    mode = next;
    for (const id in models) {
      models[id].m.root.visible = next === 'finale' ? true : id === next;
      if (next !== 'finale') {
        models[id].m.root.position.set(0, 0, 0);
        models[id].m.root.scale.setScalar(1);
        models[id].m.root.rotation.y = 0;
      }
    }
    for (const k in dissolves) dissolves[k].points.visible = false;
    if (next !== 'turn' && next !== 'finale' && ENV_OF[next]) useEnv(ENV_OF[next]);
  }


  // §28b spec callout anchors: one part per detail chapter
  let calloutTarget = null;
  const CALL_LOCAL = {
    'depth-2': [0.62, 0.68, 0.30],
    'orbit-3': [0.10, -0.10, -0.36],
    'split-3': [0.00, 0.30, -0.30],
    'veil-3': [-0.46, -0.33, 0.14],
  };
  let occCache = [];
  let occAt = -1e9;
  function calloutAnchors() {
    if (!active || !calloutTarget) return {};
    const modelId = calloutTarget.split('-')[0];
    const r = ensureModel(modelId);
    r.m.root.updateMatrixWorld(true);
    let pos;
    // §28b: the watch is the only solid in this view; sibling movement parts (bridges, gears
    // exploded over the plate) must not hide a callout that is pinned to the watch itself.
    const exclude = [r.m.root];
    if (calloutTarget === 'origin-3') {
      const plate = r.m.root.getObjectByName('plate');
      if (plate) pos = plate.getWorldPosition(new THREE.Vector3());
    }
    // §31b: exploded callouts ride their own part (moonphase cam / column wheel / balance)
    const follow = { 'orbit-3': 'moonphase-cam', 'split-3': 'column-wheel', 'veil-3': 'balance' }[calloutTarget];
    if (follow) {
      const part = r.m.root.getObjectByName(follow);
      if (part) pos = part.getWorldPosition(new THREE.Vector3());
    }
    if (!pos) {
      const a = CALL_LOCAL[calloutTarget];
      if (!a) return {};
      pos = new THREE.Vector3(a[0], a[1], a[2]).applyMatrix4(r.m.root.matrixWorld);
    }
    const toCam = camera.position.clone().sub(pos);
    if (toCam.lengthSq() > 1e-6) pos.addScaledVector(toCam.normalize(), 0.16);
    return { [calloutTarget]: { pos, exclude } };
  }
  function calloutOccluders() {
    const now = performance.now();
    if (now - occAt < 140) return occCache;
    occAt = now;
    const list = [];
    for (const id in models) {
      const rootObj = models[id].m.root;
      if (!rootObj.visible) continue;
      rootObj.traverse((o) => {
        if (!o.isMesh) return;
        for (let n = o; n; n = n.parent) if (!n.visible) return;
        list.push(o);
      });
    }
    occCache = list;
    return list;
  }

  // §7a silhouette signature: the model's own geometry projected front-on in its local frame into
  // an 8×8 occupancy map. Pure vertex math — debug() must never touch the render loop: a
  // renderer.render()/canvas readback here frozen the audit page and timed out screenshots.
  const silV3 = new THREE.Vector3();
  const silInv = new THREE.Matrix4();
  function silSig() {
    const root = lastDbg && models[lastDbg.model] && models[lastDbg.model].m.root;
    if (!root) return null;
    const N = 16, R = 0.95;
    const grid = new Float32Array(N * N);
    let n = 0;
    root.updateWorldMatrix(true, true);
    silInv.copy(root.matrixWorld).invert();
    root.traverse((o) => {
      if (!o.isMesh || !o.geometry?.attributes?.position) return;
      for (let a = o; a; a = a.parent) if (!a.visible || a.userData?.bg) return;
      const pa = o.geometry.attributes.position;
      const stride = Math.max(1, Math.floor(pa.count / 400));
      for (let i = 0; i < pa.count; i += stride) {
        const v = silV3.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld).applyMatrix4(silInv);
        const nx = (v.x + R) / (2 * R), ny = (R - v.y) / (2 * R);
        if (nx < 0 || nx >= 1 || ny < 0 || ny >= 1) continue;
        grid[Math.min(N - 1, Math.floor(ny * N)) * N + Math.min(N - 1, Math.floor(nx * N))] += 1;
        n++;
      }
    });
    if (!n) return null;
    let mx = 1;
    for (const g of grid) if (g > mx) mx = g;
    const cells = [];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const c = grid[(2 * y) * N + 2 * x] + grid[(2 * y) * N + 2 * x + 1] + grid[(2 * y + 1) * N + 2 * x] + grid[(2 * y + 1) * N + 2 * x + 1];
      cells.push(Math.round((c / mx) * 48));
    }
    return { cells, sig: cells.join(','), pts: n };
  }

  // §28b: screen box of the visible model (+ exploded parts) — labels park outside it
  // sampled vertex cloud in world space — tighter than a bbox for rotated discs
  const silPts = [];
  let silN = 0;
  function calloutSilhouette() {
    if (!active) return null;
    silN = 0;
    for (const id in models) {
      const rootObj = models[id].m.root;
      if (!rootObj?.visible) continue;
      rootObj.updateWorldMatrix(true, true);
      rootObj.traverse((o) => {
        if (!o.isMesh || !o.geometry?.attributes?.position) return;
        for (let n = o; n; n = n.parent) if (!n.visible || n.userData?.bg) return; // backdrop scenery
        const pa = o.geometry.attributes.position;
        const stride = Math.max(1, Math.floor(pa.count / 320));
        for (let i = 0; i < pa.count; i += stride) {
          const v = silPts[silN] || (silPts[silN] = new THREE.Vector3());
          v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld);
          silN++;
        }
      });
    }
    silPts.length = silN;
    return silN ? { pts: silPts } : null;
  }

  // §31b pixel proof: CSS-px screen box of the visible model — the watch is not at viewport
  // centre on desktop (copy column left), so a fixed centre clip only measured backdrop
  function modelBox() {
    const s = calloutSilhouette();
    if (!s) return null;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < s.pts.length; i++) {
      const v = silV3.copy(s.pts[i]).project(camera);
      if (v.z < -1 || v.z > 1) continue;
      if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x;
      if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;
    }
    if (!(x1 > x0)) return null;
    const W = window.innerWidth, H = window.innerHeight;
    const cx = (v) => Math.max(0, Math.min(W, Math.round((v + 1) / 2 * W)));
    const cy = (v) => Math.max(0, Math.min(H, Math.round((1 - v) / 2 * H)));
    return { x: cx(x0), y: cy(y1), w: cx(x1) - cx(x0), h: cy(y0) - cy(y1) };
  }

  return {
    getCamera() { return camera; },
    setCalloutTarget(id) { calloutTarget = id; },
    calloutAnchors,
    calloutOccluders,
    calloutSilhouette,
    setProgress(v) { p = clamp(v); },
    setXray(on) { xrayOn = !!on; },
    activate() {
      active = true;
      mode = '';
      for (const id in models) { models[id].m.root.visible = id === 'origin'; }
      renderer.toneMappingExposure = 1.05;
      key.intensity = 2.1; rim.intensity = 1.4; fill.intensity = 0.7; hemi.intensity = 0.5;
      cloudTick = 0;
      flyK = 0;
    },
    deactivate() {
      active = false;
      mode = '';
      ground.visible = false;
      for (const id in models) models[id].m.root.visible = false;
      for (const k in dissolves) dissolves[k].points.visible = false;
      // coda's wrist world owns the stage while it is active — no double lighting
      key.intensity = rim.intensity = fill.intensity = hemi.intensity = 0;
      xrayOn = false; syncXray(null);
      fl.yaw = fl.pitch = 0; fl.active = fl.returning = fl.calm = false;
      dm().zoom = null;
    },
    fly(k) { flyK = clamp(k); },
    debug() {
      if (!lastDbg) return null;
      const out = { ...lastDbg, ambient: !reduced && finePointer };
      const r = models[lastDbg.model] || null;
      if (r) { out.watch = { ...r.m.stats(), xray: xrayState(xrayOn, ghosted.size) }; out.silhouette = silSig(); out.box = modelBox(); }
      out.freeLook = { active: fl.active, yaw: +fl.yaw.toFixed(4), pitch: +fl.pitch.toFixed(4), returning: fl.returning };
      dm().freeLook = out.freeLook;
      const W = window.innerWidth, H = window.innerHeight;
      const c = ground.position.clone().project(camera);
      const rv = new THREE.Vector3(ground.scale.x * 2.2, 0, 0).applyQuaternion(camera.quaternion).add(ground.position).project(camera);
      const gx = ((c.x + 1) / 2) * W, gy = ((1 - c.y) / 2) * H;
      // §35 2e: camera pose + live cloud count, so the gate can check continuity and budget
      out.cam = { x: +camera.position.x.toFixed(3), y: +camera.position.y.toFixed(3), z: +camera.position.z.toFixed(3),
        az: +(Math.atan2(camera.position.x, camera.position.z) * 180 / Math.PI).toFixed(2) };
      const vis = Object.values(dissolves).filter((d) => d.points.visible);
      out.cloud = { n: vis.reduce((a, d) => a + d.points.geometry.attributes.position.count, 0), budget: cloudCount };
      out.ground = ground.visible && groundOn
        ? { x: Math.round(gx), y: Math.round(gy), r: Math.round(Math.abs(((rv.x + 1) / 2) * W - gx)), op: +groundOp.toFixed(3) }
        : null;
      return out;
    },
    update(time) {
      if (!active) return;
      buildNext(performance.now());
      const aspect = camera.aspect || 1;
      const port = aspect < 1.05;
      const cls = classify(p);
      let dark = 0;
      // §35 2g fix: the spring must finish in wall-clock time even when a stalled frame hands
      // us a whole second, so this dt is not capped at a frame
      const dt = clamp(time - lastT, 0, 1); lastT = time;
      if (cls.kind !== 'model') {
        fl.calm = false;
        if (xrayOn) xrayOn = false;
        syncXray(null);
        if (cls.kind !== 'finale') dm().zoom = null;
      }

      if (cls.kind !== 'model' && cls.kind !== 'turn') dm().turn = null;
      if (cls.kind === 'intro') {
        setMode('origin');
        copyPose(camA, POSES.intro);
        if (port) { camA.nt[0] = 0.08; camA.nt[1] = -0.35; }
        applyCamera(camA, aspect);
        const st = buildState(0, INTRO_END * 0.5, time);
        st.watchSeconds = clockNow();
        ground.visible = false;
        models.origin.m.update(st);
      } else if (cls.kind === 'model') {
        const idx = cls.idx;
        const id = MODELS[idx].id;
        setMode(id);
        applyCamera(modelPose(idx, p, port), aspect);
        // §35 2h: one scroll-linked macro zoom for every chapter (replaces the DETAIL dolly)
        {
          const chZ = chapterOf(idx, p);
          const qz = reduced ? 0 : ck(idx, chZ, p);
          const push = reduced ? 0 : zoomEnvelope(qz);
          const room = zoomRoom(aspect);
          const amp = +(zoomAmp(id, chZ + 1) * room).toFixed(3);
          const camDist = camera.position.length();
          const minScale = Math.min(1, (ZOOM_MIN * SUBJECT_R) / Math.max(camDist, 1e-3));
          const zscale = reduced ? 1 : zoomDistanceScale(id, chZ + 1, qz, minScale, room);
          if (zscale < 0.999) {
            camera.getWorldDirection(fwd);
            camera.position.addScaledVector(fwd, camDist * (1 - zscale));
          }
          dm().zoom = { model: id, ch: chZ + 1, q: +qz.toFixed(3), push: +push.toFixed(3), amp, scale: +zscale.toFixed(3), dist: +(camDist * zscale).toFixed(3) };
        }
        const st = buildState(idx, p, time);
        // §7a rotor inertia: the rotor takes a kick from scroll velocity, then spins down
        const dpv = p - lastP; lastP = p;
        st.rotorVel = reduced ? 0 : clamp(dpv * 26, -1.6, 1.6);
        const m = ensureModel(id);
        const r = textRect();
        const orb = id === 'orbit' ? m.m.root.userData.orbit : null;
        if (r) {
          const W = window.innerWidth, H = window.innerHeight;
          const M = 0;
          const n = [(2 * r.x0) / W - 1 - M, (1 - (2 * r.y1) / H) - M, (2 * r.x1) / W - 1 + M, 1 - (2 * r.y0) / H + M];
          const clip = orb ? orb.starClip : id === 'depth' ? m.m.root.userData.depth?.waterClip : null;
          if (clip) clip.value.set(n[0], n[1], n[2], n[3]);
          if (orb) {
            const cx = (n[0] + n[2]) / 2, cy = (n[1] + n[3]) / 2;
            let bx = 0, by = 0.62, bd = -1;
            for (const [ux, uy] of [[-0.62, 0.6], [0.62, 0.6], [0.62, -0.5], [-0.62, -0.5], [0, 0.66], [0.68, 0], [-0.68, 0], [0, -0.62]]) {
              const d = Math.hypot(ux - cx, uy - cy);
              if (d > bd) { bd = d; bx = ux; by = uy; }
            }
            camera.updateMatrixWorld();
            moonV.set(bx, by, 0.5).unproject(camera).sub(camera.position).normalize();
            moonTgt.copy(camera.position).addScaledVector(moonV, camera.position.length() * 1.5);
            // snap when the target jumps (a scroll jump would otherwise drag the moon across the copy)
            orb.bigMoon.position.lerp(moonTgt, orb.bigMoon.position.distanceTo(moonTgt) > 1.5 * orb.bigMoon.scale.x ? 1 : 0.15);
            orb.bigMoon.scale.setScalar(camera.position.length() * 0.075); // constant apparent size (~15% half-height)
          }
        }
        if (!r && orb) orb.starClip.value.copy(starClipOff);
        groundAt(groundShadowOpacity(st.explode), 0, 0, 0, 0.45, 0.4); // §7b: hug the case — a wide plane reaches the copy on light themes
        m.m.update(st);
        dark = st.dark || 0;
        const chN = chapterOf(idx, p) + 1;
        // §35 2g.3: free-look rides on top of the pose (calm chapters only) and springs back
        fl.calm = chN !== 3;
        if (!reduced && finePointer) {
          if (fl.returning && !fl.active) {
            const k = Math.exp(-dt / 0.12);
            fl.yaw *= k; fl.pitch *= k;
            if (Math.abs(fl.yaw) < 0.002 && Math.abs(fl.pitch) < 0.002) { fl.yaw = 0; fl.pitch = 0; fl.returning = false; }
          }
          m.m.root.rotation.set(fl.pitch, fl.yaw, 0);
        }
        // §35 2g.4: x-ray only exists inside the exploded chapter
        if (xrayOn && chN !== 3) xrayOn = false;
        syncXray(xrayOn ? id : null);
        // §35 2e.1: anticipation (chapter 4 tail) / settle (chapter 1 head) — the cloud licks
        // off the case before the turn and rejoins the new silhouette after it
        const ql = ck(idx, chapterOf(idx, p), p);
        let env = turnEnvelope({ kind: 'anticipation', i: idx, ch: chN, q: ql, reduced });
        if (!env && idx > 0) env = turnEnvelope({ kind: 'settle', i: idx - 1, ch: chN, q: ql, reduced });
        dm().turn = env;
        if (env && env.cloud > 0.01) {
          const d = ensureDissolve(env.i);
          const fx = TURN_FX[env.i];
          d.points.visible = true;
          d.uniforms.uPixelRatio.value = renderer.getPixelRatio();
          d.uniforms.uSize.value = (fx.size || 6.5) * env.cloud * 1.6;
          d.set(env.t === 0 ? 0.02 + 0.1 * env.cloud : 0.9 + 0.08 * env.cloud, time, null, null, fx.swirl, fx.mode);
        }
      } else if (cls.kind === 'turn') {
        const i = cls.idx;
        const t = cls.t;
        setMode('turn');
        const d = ensureDissolve(i);
        const fx = TURN_FX[i];
        const env = turnEnvelope({ kind: 'turn', i, t, reduced });
        dm().turn = env;
        d.points.visible = env.cloud > 0.01;
        d.uniforms.uPixelRatio.value = renderer.getPixelRatio();
        d.uniforms.uSize.value = (fx.size || 6.5) * env.cloud;
        d.set(t, time, null, null, fx.swirl, fx.mode);
        ground.visible = false;
        // §35 2e.2: A fades out through t≈0.20–0.66, B is built from t≈0.32 — the two overlap
        // across the middle so no frame is ever without a silhouette
        models[MODELS[i].id].m.root.visible = env.solidA > 0.02;
        models[MODELS[i + 1].id].m.root.visible = env.solidB > 0.02;
        useEnvMix(ENV_OF[MODELS[i].id], ENV_OF[MODELS[i + 1].id], env.envMix);
        applyCamera(turnPose(i, t, port), aspect);
      } else {
        // finale: five models in a row, neutral gallery light
        setMode('finale');
        // lineup fills the band under the finale copy (text rect drives scale/spacing per viewport)
        const W = window.innerWidth, H = window.innerHeight;
        const D = port ? 20 : 16;
        const r = textRect();
        const topPx = r ? Math.max(H * 0.34, r.y1 + 70) : H * 0.62; // §36b ronde 1: +70 clears the copy box with margin
        const bandH = Math.max(60, H - (port ? 16 : 24) - topPx);
        const kpx = H / 2 / (D * TAN);
        const sc = Math.min((bandH * 0.94) / (3.5 * kpx), port ? 0.42 : 0.8);
        const spacing = Math.min(sc * 4.2, ((W - 2 * (port ? 18 : 64)) / kpx - 2.35 * sc) / 4);
        const yOff = (1 - (2 * (topPx + bandH / 2)) / H) * D * TAN;
        MODELS.forEach((d, i) => {
          const r = ensureModel(d.id);
          r.m.root.visible = true;
          r.m.root.position.set((i - 2) * spacing, yOff, 0);
          r.m.root.scale.setScalar(sc);
          r.m.root.rotation.y = (i - 2) * 0.12;
        });
        groundAt(groundShadowOpacity(0) * 0.78, 0, yOff, 0, (spacing * 4.6) / 4.4, Math.max(0.42, sc * 1.1));
        useEnv('bright');
        const pose = POSES.finale;
        pose.pos[1] = 0;
        pose.pos[2] = D;
        applyCamera(pose, aspect);
        // §35 2h.2: the finale pulls back 6% as the lineup arrives, then returns
        {
          const fin = clamp((p - FINALE_START) / Math.max(1e-6, 1 - FINALE_START));
          const pull = reduced ? 0 : smoothstep(0, 0.35, fin) * (1 - smoothstep(0.72, 1, fin)) * 0.06;
          if (pull > 0.001) {
            camera.getWorldDirection(fwd);
            camera.position.addScaledVector(fwd, -camera.position.length() * pull);
          }
          dm().zoom = { model: 'finale', ch: 0, q: +fin.toFixed(3), push: +pull.toFixed(4), amp: 0.06, scale: +(1 + pull).toFixed(4), dist: +(camera.position.length()).toFixed(3) };
        }
        for (let i = 0; i < MODELS.length; i++) {
          const s = buildState(i, MODELS[i].start + 0.03, time);
          s.showStrap = true;
          s.strapT = 1;
          s.explode = 0;
          s.stars = 0; // no Orbit sky/moon behind the finale copy
          ensureModel(MODELS[i].id).m.update(s);
        }
      }

      // studio light drift + depth dimming
      const a = time * 0.12;
      key.intensity = 2.1 * (1 - 0.5 * dark);
      hemi.intensity = 0.5 * (1 - 0.4 * dark);
      rim.intensity = 1.4 * (1 - 0.3 * dark);
      key.position.set(Math.cos(a) * 4.4, 4, Math.sin(a) * 3.2);
      rim.position.set(Math.cos(a + 2) * 5, 1.5 + Math.sin(a) * 0.8, -2.5);
      if (lastDbg) lastDbg.kind = cls.kind;
      // §32.2 light cue: raking key + rim sweep across detail chapters, flat at both ends.
      if (lastDbg?.kind === 'model' && DETAIL.has(`${lastDbg.model}-${lastDbg.ch}`)) {
        const sw = Math.sin(Math.PI * lastDbg.q) ** 2;
        key.intensity *= 1 + 0.16 * sw;
        rim.intensity *= 1 + 0.4 * sw;
        fill.intensity *= 1 - 0.25 * sw;
        key.position.x += 2.4 * sw;
      }

      // V2.20 fly-through envelope: swing the camera toward a closer frontal view (and back).
      if (flyK > 0.001) {
        const dir = new THREE.Vector3();
        camera.getWorldDirection(dir);
        const look = camera.position.clone().addScaledVector(dir, 4);
        const dx = camera.position.x - look.x, dy = camera.position.y - look.y, dz = camera.position.z - look.z;
        const rad = Math.hypot(dx, dy, dz) || 1;
        const r2 = rad * (1 - 0.34 * flyK);
        const az = Math.atan2(dx, dz) * (1 - 0.65 * flyK);
        const h2 = Math.sqrt(Math.max(0, r2 * r2 - (dy / rad * r2) ** 2));
        camera.position.set(look.x + Math.sin(az) * h2, look.y + (dy / rad) * r2, look.z + Math.cos(az) * h2);
        camera.lookAt(look);
      }

      // §32.6 ambient micro-drift (±0.5°) + pointer parallax (≤6px), still under reduced motion.
      if (!reduced && finePointer) {
        ambX += (ptrX - ambX) * 0.06;
        ambY += (ptrY - ambY) * 0.06;
        camera.rotateY(Math.sin(time * 0.18) * 0.0087 + ambX * 0.0087);
        camera.rotateX(Math.cos(time * 0.14) * 0.006 - ambY * 0.005);
        const k = Math.min(camera.position.length() * TAN * 0.0133, 0.09); // 6px of a 450px half-height
        camera.translateX(ambX * k);
        camera.translateY(-ambY * k);
      }
    },
    dispose() {
      if (finePointer) window.removeEventListener('pointermove', onPtr);
      for (const [fn, ev] of [[flDown, 'pointerdown'], [flMove, 'pointermove'], [flUp, 'pointerup'], [flUp, 'pointercancel'], [flReset, 'wheel'], [flReset, 'touchmove'], [flReset, 'scroll']]) window.removeEventListener(ev, fn);
      xrayOn = false; syncXray(null); GHOST.dispose();
      scene.remove(key, rim, fill, hemi);
      for (const id in models) {
        scene.remove(models[id].m.root);
        models[id].m.dispose();
      }
      for (const k in dissolves) {
        scene.remove(dissolves[k].points);
        dissolves[k].dispose();
      }
      for (const t in envs) envs[t].dispose?.();
      matBag.dispose();
    },
  };
}
