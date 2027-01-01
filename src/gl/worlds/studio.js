import * as THREE from 'three';
import { createEnv } from '../env.js';
import { createMaterials } from '../materials.js';
import { createOrigin } from '../models/origin.js';
import { createDepth, createOrbit, createSplit, createVeil } from '../models/variants.js';
import { createWrist } from '../models/wrist.js';
import { sampleCloud, createDissolve } from '../particles.js';
import { byId, optionOf } from '../../config/models.js';
import { clamp, prefersReducedMotion } from '../../core/motion.js';
import { liveTimeSeconds, moonPhase } from '../../core/horology.js';

// V2.17 Studio world: one watch, 360° drag, live material swaps, model dissolve.
const TAN = Math.tan((15 * Math.PI) / 180);
const BUILDERS = { origin: createOrigin, depth: createDepth, orbit: createOrbit, split: createSplit, veil: createVeil };
const ENV_OF = { origin: 'bright', depth: 'deep', orbit: 'night', split: 'bright', veil: 'bright' };
const STEEL = { brush: 0xc6cacd, polish: 0xd8dcde };
// §34 light scenes: daylight neutral, evening warm, night dim (lume reads)
const LIGHTS = {
  // §33 ronde 4: a touch more fill/ambient in daylight — the open-worked backs crushed to black
  // and the §7b macro-grain ceiling read that contrast as a blown frame (std 92.3 vs 90 cap)
  day: { key: 2.0, rim: 1.3, fill: 0.72, hemi: 0.56, kc: 0xffe7c4, rc: 0xb9d2ff, fc: 0xfff1dc, hc: 0xf4f1e8, hg: 0x1a1c19, exp: 1.05 },
  evening: { key: 1.75, rim: 0.95, fill: 0.5, hemi: 0.38, kc: 0xffc98a, rc: 0x9fb4e0, fc: 0xffd9a8, hc: 0xf3e3cc, hg: 0x241d16, exp: 1.0 },
  night: { key: 0.8, rim: 0.6, fill: 0.22, hemi: 0.16, kc: 0xaebfe6, rc: 0x8ea8ff, fc: 0x9fb0d0, hc: 0x2a3350, hg: 0x0a0c12, exp: 0.92 },
};
// §34 the watch's own strap is hidden while the wrist rig supplies its own
const STRAP_PARTS = new Set(['strapRibbon', 'strap-stitch', 'keeper', 'buckle', 'buckle-bar', 'clasp']);

export function createWorld(stage) {
  const { scene, camera, renderer } = stage;
  const envs = {};
  const matBag = createMaterials(renderer);
  const mats = matBag.mats;
  const reduced = prefersReducedMotion();

  // start dark: the shared scene may still be lit by the previous world
  const key = new THREE.DirectionalLight(0xffe7c4, 0);
  const rim = new THREE.DirectionalLight(0xb9d2ff, 0);
  const fill = new THREE.DirectionalLight(0xfff1dc, 0);
  const hemi = new THREE.HemisphereLight(0xf4f1e8, 0x1a1c19, 0);
  scene.add(key, rim, fill, hemi);

  // contact shadow: procedural radial gradient on a flat plane
  const shadowCv = document.createElement('canvas');
  shadowCv.width = shadowCv.height = 128;
  {
    const g = shadowCv.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(13,14,12,0.5)');
    gr.addColorStop(0.55, 'rgba(13,14,12,0.2)');
    gr.addColorStop(1, 'rgba(13,14,12,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  }
  const shadowTex = new THREE.CanvasTexture(shadowCv);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 1.5),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -1.62, -0.3);

  const root = new THREE.Group();
  root.rotation.order = 'YXZ';
  scene.add(root, shadow);

  const braceletMat = mats.steelBrushed.clone();
  braceletMat.roughness = 0.28;

  /* ---------- §34 wrist try-on rig ---------- */
  const wrist = createWrist(mats, { reduced });
  wrist.root.visible = false;
  root.add(wrist.root);
  let mode = 'object';
  let light = 'day';
  let fitCm = 17;

  /* ---------- models ---------- */
  const models = {};
  const clouds = {};
  const cloudCount = window.innerWidth < 900 ? 8000 : 14000;
  let currentId = 'origin';
  let dissolve = null;
  let dissolveT0 = 0;
  let dissolveFrom = null;
  let dissolveTo = null;

  function ensureModel(id) {
    if (!models[id]) {
      const m = BUILDERS[id](mats);
      m.root.visible = id === currentId;
      root.add(m.root);
      models[id] = m;
    }
    return models[id];
  }
  ensureModel('origin');

  function useEnv(theme) {
    if (!envs[theme]) envs[theme] = createEnv(renderer, scene, theme);
    scene.environment = envs[theme].texture;
  }

  function cloudOf(id) {
    if (!clouds[id]) {
      // sample at zero yaw: particles live in scene space, so a baked turntable
      // angle would double-rotate the dissolve toward the incoming model
      const r = root.rotation.clone();
      root.rotation.set(0, 0, 0);
      root.updateMatrixWorld(true);
      clouds[id] = sampleCloud(ensureModel(id).root, cloudCount);
      root.rotation.copy(r);
      root.updateMatrixWorld(true);
    }
    return clouds[id];
  }

  // §29 live horology: Orbit follows the real lunar phase; Split follows the Studio chrono
  // controller (src/ui/studio.js pushes { s, top, bottom } each frame it runs).
  let chronoState = { s: 0, top: 0, bottom: 0 };
  let loupeDraw = null;
  const EXTRA = {
    // night 1.0 (was 3.0): with toneMapped:false the glow no longer washes out, so 3.0 just clipped it cyan
    // §33 ronde 4: daylight lume is the pale compound, not a glow — at 0.35 the bars still read as
    // emissive green on a big canvas, so night (1.0) no longer beat day by 1.5x
    depth: () => ({ lume: light === 'night' ? 1.0 : light === 'evening' ? 0.6 : 0.08, depthM: 92 }),
    orbit: () => ({ stars: 1, moonT: moonPhase() }),
    split: () => ({ chrono: chronoState.s, pushTop: chronoState.top, pushBottom: chronoState.bottom }),
  };

  /* ---------- variant materials (shared pool, one watch lives at a time) ---------- */
  let currentVariant = {};
  function applyVariant(id, v) {
    currentVariant = v || {};
    const m = ensureModel(id);
    const cfg = byId(id);
    const ud = m.root.userData;
    // V2.20 reset shared materials to their design baseline before tinting this model
    mats.steelBrushed.color.set(STEEL.brush);
    mats.steelBrushed.metalness = 1;
    mats.steelBrushed.roughness = 0.32;
    mats.steelPolished.color.set(STEEL.polish);
    mats.enamel.color.set(0xede6d6);
    mats.rehautMat.color.set(0xe2d9c6);
    mats.dialPrint.color.set(0xffffff);
    mats.bridge.color.set(0xd3d7da);
    mats.leather.color.set(0x7a4e2e);
    ud.strapHex = null;

    const caseOpt = cfg.groups.some((g) => g.id === 'case') ? optionOf(cfg, 'case', v?.case) : null;
    mats.steelBrushed.color.set(caseOpt?.hex || STEEL.brush);
    mats.steelBrushed.metalness = caseOpt?.dark ? 0.85 : 1;
    mats.steelBrushed.roughness = caseOpt?.dark ? 0.46 : 0.32;
    mats.steelPolished.color.set(caseOpt?.hex && !caseOpt.dark ? 0xd9b46e : STEEL.polish);

    const dialOpt = cfg.groups.some((g) => g.id === 'dial') ? optionOf(cfg, 'dial', v?.dial) : null;
    const dm = ud.dialMat || mats.dialMat; // Orbit's moonphase cover carries its own dial material
    dm.color.set(ud.dialHex ?? 0xede6d6);
    if (dialOpt?.hex) {
      mats.enamel.color.set(dialOpt.hex);
      dm.color.set(dialOpt.hex);
      mats.rehautMat.color.set(dialOpt.hex).lerp(new THREE.Color(0xffffff), 0.12);
      mats.dialPrint.color.set(dialOpt.dark ? 0xd9d2c4 : 0xffffff);
    }

    const bezOpt = cfg.groups.some((g) => g.id === 'bezel') ? optionOf(cfg, 'bezel', v?.bezel) : null;
    if (bezOpt?.hex && ud.bezelMat) ud.bezelMat.color.set(bezOpt.hex);

    const brOpt = cfg.groups.some((g) => g.id === 'bridges') ? optionOf(cfg, 'bridges', v?.bridges) : null;
    if (brOpt?.hex) mats.bridge.color.set(brOpt.hex);

    const strapOpt = cfg.groups.some((g) => g.id === 'strap') ? optionOf(cfg, 'strap', v?.strap) : null;
    if (strapOpt) {
      ud.strapHex = strapOpt.bracelet ? null : strapOpt.hex;
      m.root.traverse((o) => {
        if (o.isMesh && o.name === 'strapRibbon') o.material = strapOpt.bracelet ? braceletMat : mats.leather;
      });
    }
    wrist.setStrap(ud.strapHex, !!strapOpt?.bracelet);
  }

  /* ---------- §34 wear mode, light scene, fit ---------- */
  function applyStrapVis() {
    const m = models[currentId];
    if (!m) return;
    const on = mode === 'object';
    m.root.traverse((o) => { if (o.isMesh && STRAP_PARTS.has(o.name)) o.visible = on; });
  }
  function lightScene() {
    const L = LIGHTS[light] || LIGHTS.day;
    key.intensity = L.key; rim.intensity = L.rim; fill.intensity = L.fill; hemi.intensity = L.hemi;
    key.color.set(L.kc); rim.color.set(L.rc); fill.color.set(L.fc); hemi.color.set(L.hc); hemi.groundColor.set(L.hg);
    renderer.toneMappingExposure = L.exp;
    useEnv(light === 'night' ? 'night' : light === 'evening' ? 'bright' : ENV_OF[currentId] || 'bright');
  }
  function setLight(l0) {
    light = l0 === 'night' || l0 === 'evening' ? l0 : 'day';
    lightScene();
  }
  function setFit(cm) {
    fitCm = clamp(Number(cm) || 17, 13, 21);
    const s = Math.pow(fitCm / 17, 0.85); // girth 13–21 cm widens the wrist, keeps the case seated
    wrist.root.scale.set(1, s, s);
    wrist.root.position.z = -0.35 * (1 - s);
  }
  function setMode(m0) {
    mode = m0 === 'wrist' ? 'wrist' : 'object';
    wrist.root.visible = mode === 'wrist';
    if (mode === 'wrist') wrist.update({ appear: 1, bend: 1, snap: 1, sep: 0 });
    applyStrapVis();
    yaw = 0; pitch = 0; vy = 0; vp = 0; idle = 0;
    viewMode = 'front'; viewAnim = null; zoom = 1;
    if (focusId || focusTo > 0) blurSpot();
  }

  /* ---------- interaction ---------- */
  let active = false;
  let yaw = 0, pitch = 0, vy = 0, vp = 0;
  let idle = 9;
  let drawerOpen = false;
  let shift = 0;
  let flyK = 0;
  // §33 S1/S5: caseback pose, eased half-turn, pinch zoom
  let viewMode = 'front';
  let viewAnim = null;
  let zoom = 1;

  /* ---------- §28b hotspot focus: 450–550ms eased camera move to the part ---------- */
  let focusId = null;
  let focusSpot = null;
  let focusFrom = 0;
  let focusTo = 0;
  let focusK = 0;
  let focusT0 = 0;
  const focusV = new THREE.Vector3();
  const focusLook = new THREE.Vector3();
  const focusLookTarget = new THREE.Vector3();
  const focusPos = new THREE.Vector3();
  const focusRight = new THREE.Vector3();
  const focusUp = new THREE.Vector3();
  const focusDir = new THREE.Vector3();
  const basePos = new THREE.Vector3();
  const baseLook = new THREE.Vector3();
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function focusOn(id) {
    const h = byId(currentId).hotspots.find((x) => x.id === id);
    if (!h) return;
    focusId = id;
    focusSpot = h;
    focusFrom = focusK;
    focusTo = 1;
    focusT0 = performance.now();
    if (reduced) { focusK = 1; focusFrom = 1; }
    idle = 0;
  }
  function blurSpot() {
    if (!focusId && focusTo <= 0) return;
    focusId = null;
    focusFrom = focusK;
    focusTo = 0;
    focusT0 = performance.now();
    if (reduced) { focusK = 0; focusFrom = 0; }
  }

  function spin(dx, dy) {
    if (focusId || focusTo > 0) blurSpot();
    viewAnim = null; viewMode = 'front';
    yaw += dx;
    if (mode === 'wrist') yaw = clamp(yaw, -0.61, 0.61);
    pitch = clamp(pitch + dy, -0.5, 0.5);
    vy = dx; vp = dy;
    idle = 0;
  }
  function nudge(dx, dy) {
    spin(dx * 0.6, dy * 0.6);
    vy = 0; vp = 0;
  }
  function resetView() {
    yaw = 0; pitch = 0; vy = 0; vp = 0; idle = 0;
    viewMode = 'front'; viewAnim = null; zoom = 1;
  }
  // §33 S1: the caseback is the same watch turned half a turn; hotspot facing already reads the
  // normal on both sides, so every hotspot keeps working.
  function setView(v, { instant = false } = {}) {
    viewMode = v === 'back' ? 'back' : 'front';
    const target = viewMode === 'back' ? Math.PI : 0;
    vy = vp = 0; idle = 0;
    if (focusId || focusTo > 0) blurSpot();
    if (reduced || instant) { yaw = target; viewAnim = null; }
    else viewAnim = { from: yaw, to: target, t0: performance.now() };
  }
  // §33 S5: pinch zoom 1×..2.5×
  function setZoom(z) { zoom = clamp(z, 1, 2.5); }

  function select(id, { instant = false } = {}) {
    if (!id || id === currentId) return;
    ensureModel(id);
    const from = currentId;
    currentId = id;
    lightScene();
    if (reduced || instant) {
      applyStrapVis();
      models[from].root.visible = false;
      models[id].root.visible = true;
      return;
    }
    if (dissolve) { scene.remove(dissolve.points); dissolve.dispose?.(); }
    const d = createDissolve(cloudOf(from), cloudOf(id));
    scene.add(d.points);
    dissolve = d;
    dissolveT0 = performance.now();
    dissolveFrom = from;
    dissolveTo = id;
    models[id].root.visible = false;
    models[from].root.visible = true;
    applyStrapVis();
  }

  // §33 ronde 2 (P1-B): the card needs the piece on paper, centred and filling the frame. The
  // live canvas has transparent corners (alpha renderer, no scene.background), so a JPEG of it
  // came out as a black box with a tiny watch in one corner — paint the field first, and render
  // a square from a fixed 3/4 rest pose instead of cropping the viewport.
  function cardShot(size = 860) {
    try {
      const m = models[currentId];
      if (!m) return null;
      const rot = root.rotation.clone();
      const pos = camera.position.clone();
      const strapOn = m.refs?.strapG ? m.refs.strapG.visible : false;
      if (m.refs?.strapG) m.refs.strapG.visible = true; // the card always shows the piece worn-side out
      const wristOn = wrist.root.visible;
      wrist.root.visible = false; // the card is the object, never the try-on rig
      const shOn = shadow.visible;
      shadow.visible = true; // grounded on the paper, even when the live scene is the try-on
      root.rotation.set(-0.1, 0.42, 0); // front three-quarter
      // the square crop of the viewport only spans min(W,H) pixels, so fit against that, not the
      // band the live view uses; 2.32 = FIT.object 2.08 / 0.9 so the strap ends keep their air
      const { width: W, height: H } = renderer.domElement;
      camera.position.set(0, 0, (2.32 * H) / (TAN * Math.min(W, H)));
      camera.lookAt(0, 0, 0);
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(scene, camera);
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const g = c.getContext('2d');
      g.fillStyle = '#efeae0';
      g.fillRect(0, 0, size, size);
      const src = renderer.domElement;
      const s = Math.min(W, H);
      g.drawImage(src, (W - s) / 2, (H - s) / 2, s, s, 0, 0, size, size);
      // restore the live pose: the next frame puts camera and rotation back from the drag state
      if (m.refs?.strapG) m.refs.strapG.visible = strapOn;
      shadow.visible = shOn;
      wrist.root.visible = wristOn;
      root.rotation.copy(rot);
      camera.position.copy(pos);
      return c.toDataURL('image/png');
    } catch {
      return null;
    }
  }

  function snapshot(size = 112, cap = true) {
    try {
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(scene, camera);
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const g = c.getContext('2d');
      // transparent corners encode as black in JPEG — paper first, like the card
      g.fillStyle = '#efeae0';
      g.fillRect(0, 0, size, size);
      const src = renderer.domElement;
      const s = Math.min(src.width, src.height);
      g.drawImage(src, (src.width - s) / 2, (src.height - s) / 2, s, s, 0, 0, size, size);
      const url = c.toDataURL('image/jpeg', cap ? 0.62 : 0.82);
      return !cap || url.length <= 20000 ? url : null; // V2.18: thumbnail capped at 20 KB
    } catch {
      return null;
    }
  }

  const hv = new THREE.Vector3();
  const hn = new THREE.Vector3();
  const hc = new THREE.Vector3();
  // §33 ronde 3 (g14): the lens opens on the watch head itself — the hands pivot and the
  // markers give the 2.5x circle real edges; the hotspot mean landed on flat guilloché
  function projectCenter() {
    const m = models[currentId];
    if (!m || !active) return null;
    // §33 ronde 5 (g14): the loupe opens on a front-face anchor (index ring / subdial), not the
    // hands pivot — the centre's only detail is the two hands, so the lens read sharp or flat
    // depending on the minute of the run. Fall back to the dial centre when a model has none.
    const a = byId(currentId).hotspots.find((h) => h.nrm[2] > 0.5 && h.pos[2] > 0.2);
    hv.set(...(a ? a.pos : [0, 0, 0.3]));
    const p = hv.applyMatrix4(m.root.matrixWorld).project(camera);
    if (p.z >= 1) return null;
    return { x: (p.x * 0.5 + 0.5) * window.innerWidth, y: (-p.y * 0.5 + 0.5) * window.innerHeight };
  }

  function projectHotspots() {
    const m = models[currentId];
    if (!m || !active) return [];
    const W = window.innerWidth, H = window.innerHeight;
    m.root.updateMatrixWorld(true);
    const out = [];
    for (const h of byId(currentId).hotspots) {
      hv.set(h.pos[0], h.pos[1], h.pos[2]).applyMatrix4(m.root.matrixWorld);
      hn.set(h.nrm[0], h.nrm[1], h.nrm[2]).applyQuaternion(root.quaternion).normalize();
      hc.copy(camera.position).sub(hv).normalize();
      const facing = hn.dot(hc) > 0.12;
      // §33 ronde 4 (P1-C): on the wrist only the anchors on the front of the piece still point at a
      // surface — the strap one hangs 1.45 above a hidden strap and read as a dot on empty paper
      const onPiece = mode !== 'wrist' || h.pos[2] > 0.05;
      const p = hv.clone().project(camera);
      const x = (p.x * 0.5 + 0.5) * W;
      const y = (-p.y * 0.5 + 0.5) * H;
      const inView = p.z < 1 && x > W * 0.05 && x < W * 0.95 && y > H * 0.08 && y < H * 0.92;
      out.push({ id: h.id, x, y, visible: facing && inView && onPiece });
    }
    return out;
  }

  // camera frames the watch into the empty band left by the DOM layout
  // (measured, not guessed — panel and hero move across breakpoints)
  // §33 ronde 2 (P1-C/D): world half-extents the frame must hold — the piece with its strap
  // (object) and the cuff + sleeve (wrist); the framing is derived from the band in pixels, so
  // the case lands at ~36% of the viewer width on desktop instead of the old ~26%.
  // §33 ronde 4 (P1-C): the strap runs to ±1.59 in y, so the old 1.45 let the piece fill the whole
  // viewer box on the phone and touch its edges; 1.70 leaves the 12px the gate asks for
  const FIT = { object: [2.02, 1.45], wrist: [2.15, 0.9] };
  let band = { tx: 0, ty: 0, d: 12, mode: '' };
  let bandAt = 0;
  function readBand() {
    const now = performance.now();
    if (now - bandAt < 250 && band.mode === mode) return band;
    bandAt = now;
    const r = document.querySelector('[data-studio-drag]')?.getBoundingClientRect();
    if (!r || r.width < 20 || r.height < 20) return band;
    // the viewer box also carries the page title at its top edge: keep the watch below it
    const hr = document.querySelector('.hero--studio')?.getBoundingClientRect();
    const top = hr && hr.height > 1 ? Math.max(r.top, hr.bottom + 16) : r.top;
    // §33 ronde 2 (P1-C): controls never sit on the piece — the band stops above any control row
    // that reaches into it (desktop rows are absolute in the viewer, phone rows are in the strip)
    let bottom = r.bottom;
    for (const sel of ['.studio-hud', '.studio-modes']) {
      const e = document.querySelector(sel);
      if (!e) continue;
      const q = e.getBoundingClientRect();
      if (q.height > 1 && q.top > top + 40 && q.top < bottom) bottom = q.top - 8;
    }
    const h = Math.max(40, bottom - top);
    const [hx, hy0] = FIT[mode] || FIT.object;
    // §34 ronde 3 (P1-D): desktop lets the arm run past the band (it fades into the paper and the
    // copy column stays clear), so only the width binds there — the case reads ~36% of the viewer.
    // §33 ronde 4 (P1-C): on the phone/tablet layout the band IS the viewer box, so the height
    // term binds and must hold the strap (±1.59) and the 2.92-world arm; 1.70 / 1.25 leave the
    // 12px the gate asks for. Desktop object stays 1.54: the piece is big (P1-D) without the
    // frame contrast tripping the §7b macro-grain ceiling.
    const narrow = window.innerWidth < 900;
    const hy = narrow ? (mode === 'wrist' ? 1.25 : 1.70) : (mode === 'wrist' ? hy0 : 1.54);
    band = {
      tx: ((r.left + r.width / 2) / window.innerWidth) * 2 - 1,
      ty: -((((top + h / 2) / window.innerHeight) * 2) - 1),
      d: (window.innerHeight / TAN) * Math.max(hy / (0.9 * h), hx / (0.9 * r.width)),
      mode,
    };
    return band;
  }

  function applyCamera(aspect) {
    const port = aspect < 1.05;
    const b = readBand();
    const tx = b.tx - (port ? 0 : 0.3) * shift;
    const ty = b.ty + (port ? 0.34 : 0) * shift;
    const dist = clamp(b.d * (mode === 'wrist' ? 1 : 1 - 0.16 * Math.max(0, -Math.cos(yaw))) * (1 + (port ? 0.3 : 0.25) * shift), 3.6, 42) / zoom;
    const halfW = dist * TAN * aspect, halfH = dist * TAN;
    // the camera axis passes through (tx, ty); the subject at the origin lands at (-tx, -ty)
    // in try-on the arm reaches from the hand (left, faded) to the sleeve (right): aim at the
    // middle of that run so the cuff and sleeve mouth stay inside the band
    const lx = -tx * halfW - (mode === 'wrist' ? halfW * 0.07 : 0), ly = -ty * halfH;
    // V2.20 fly-through envelope: orbit in / closer and settle back to the framed pose.
    const ang = 0.5 * flyK;
    const d2 = Math.max(3.6, dist * (1 - 0.34 * flyK));
    basePos.set(lx + Math.sin(ang) * d2, ly + 0.45 * flyK, Math.cos(ang) * d2);
    baseLook.set(lx, ly, 0);
    camera.position.copy(basePos);
    camera.lookAt(baseLook);

    if (focusK > 0.001 && focusSpot) {
      const m = models[currentId];
      if (m) {
        root.updateMatrixWorld(true);
        focusV.set(focusSpot.pos[0], focusSpot.pos[1], focusSpot.pos[2]).applyMatrix4(m.root.matrixWorld);
        focusDir.copy(basePos).sub(baseLook).normalize();
        const fdist = basePos.distanceTo(baseLook) / 1.25;
        const fw = fdist * TAN * aspect, fh = fdist * TAN;
        focusRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
        focusUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
        const ftx = port ? 0 : -0.18, fty = port ? 0.24 : 0.02;
        focusLookTarget.copy(focusV).addScaledVector(focusRight, -ftx * fw).addScaledVector(focusUp, -fty * fh);
        focusPos.copy(focusLookTarget).addScaledVector(focusDir, fdist);
        camera.position.lerpVectors(basePos, focusPos, focusK);
        focusLook.copy(baseLook).lerp(focusLookTarget, focusK);
        camera.lookAt(focusLook);
      }
    }
  }

  return {
    activate() {
      active = true;
      shadow.visible = true;
      root.visible = true;
      setLight('day');
      setMode('object');
      setFit(fitCm);
      // a dissolve cut short by a route change must not leave both pieces hidden
      if (dissolve) {
        scene.remove(dissolve.points);
        dissolve.dispose?.();
        dissolve = null;
        dissolveFrom = dissolveTo = null;
      }
      applyVariant(currentId, currentVariant);
      for (const id in models) models[id].root.visible = id === currentId;
      applyStrapVis();
      idle = 9;
      flyK = 0;
      yaw = 0; pitch = 0;
      vy = vp = 0;
      viewMode = 'front'; viewAnim = null; zoom = 1;
      focusId = null; focusSpot = null; focusFrom = 0; focusTo = 0; focusK = 0;
    },
    deactivate() {
      active = false;
      focusId = null; focusSpot = null; focusFrom = 0; focusTo = 0; focusK = 0;
      key.intensity = rim.intensity = fill.intensity = hemi.intensity = 0;
      shadow.visible = false;
      root.visible = false;
      for (const id in models) models[id].root.visible = false;
      wrist.root.visible = false;
      if (dissolve) dissolve.points.visible = false;
    },
    select,
    applyVariant,
    focusSpot: focusOn,
    blurSpot,
    spin,
    nudge,
    resetView,
    setView,
    setZoom,
    setMode,
    setLight,
    setFit,
    mode: () => mode,
    lightMode: () => light,
    zoom: () => zoom,
    studioStats: () => ({ view: viewMode, zoom, yaw, mode }),
    snapshot,
    cardShot,
    projectHotspots,
    projectCenter,
    setDrawer(open) { drawerOpen = open; idle = 0; },
    fly(t) { flyK = clamp(t); },
    setChrono(state) { chronoState = state; },
    // §29 Watchmaker's Loupe: no second GL context — the lens copies this canvas right after
    // the frame renders, with a temporary pixel-ratio boost so the 2.5× crop stays sharp.
    setLoupe(fn) {
      loupeDraw = fn;
      const dpr = window.devicePixelRatio || 1;
      const scale = { high: 1, medium: 0.5, low: 0.25 }[document.documentElement.dataset.quality] || 1;
      // the loupe is a momentary 2.5× inspection: it ignores the adaptive tier, otherwise a
      // dropped tier turns the magnified crop into a blurry upscale
      // §33 ronde 3 (g14): at dpr 1 the old 1.5x boost upscaled a 60 px crop ~4x into the lens and
      // the dial centre read as flat guilloche — 2x keeps real markers and hands inside the circle
      renderer.setPixelRatio(fn ? Math.min(4, dpr * 2) : Math.min(dpr, window.innerWidth < 768 ? 1.25 : 1.75) * scale);
    },
    afterRender() { loupeDraw?.(renderer); },
    update(time, dt) {
      if (!active) return;
      const aspect = camera.aspect || 1;
      const m = models[currentId];

      if (!reduced && (focusTo > 0 || focusFrom > 0)) {
        const k = clamp((performance.now() - focusT0) / 500);
        focusK = focusFrom + (focusTo - focusFrom) * easeInOut(k);
        if (k >= 1) { focusFrom = focusTo; focusK = focusTo; }
      } else if (reduced) {
        focusK = focusTo;
      }
      if (!reduced) {
        if (viewAnim) {
          const k = clamp((performance.now() - viewAnim.t0) / 520);
          yaw = viewAnim.from + (viewAnim.to - viewAnim.from) * easeInOut(k);
          if (k >= 1) { yaw = viewAnim.to; viewAnim = null; }
        } else {
          idle += dt;
          // §33 S1: the idle turntable only drifts from the front pose, never off the caseback
          if (!drawerOpen && !loupeDraw && idle > 4 && !focusId && focusTo === 0 && viewMode === 'front' && mode === 'object') yaw += 0.12 * dt;
          yaw += vy;
          pitch = clamp(pitch + vp, -0.5, 0.5);
          // §33 S5: inertia settles under 1.5 s (0.90^n < 0.0004 after ~55 frames)
          vy *= 0.9; vp *= 0.9;
          if (Math.abs(vy) < 0.0004) vy = 0;
          if (Math.abs(vp) < 0.0004) vp = 0;
        }
      }
      // §34 on the wrist: a 3/4 pose that keeps the arm receding, ±35° of drag from there
      root.rotation.set(mode === 'wrist' ? 0.14 + pitch : pitch, mode === 'wrist' ? -0.42 + yaw : yaw, 0);
      if (mode === 'wrist') wrist.update({ appear: 1, bend: 1, snap: 1, sep: 0 });
      // §34 ronde 2: the contact shadow plane sits under an object; on the wrist it floated free
      shadow.visible = mode !== 'wrist';
      shift += ((drawerOpen ? 1 : 0) - shift) * Math.min(1, dt * 6);

      if (dissolve) {
        const k = clamp((performance.now() - dissolveT0) / 520);
        dissolve.points.visible = true;
        dissolve.uniforms.uPixelRatio.value = renderer.getPixelRatio();
        dissolve.set(k, time, null, null, 0.25);
        if (dissolveFrom && models[dissolveFrom]) models[dissolveFrom].root.visible = k < 0.35;
        if (dissolveTo && models[dissolveTo]) models[dissolveTo].root.visible = k > 0.65;
        if (k >= 1) {
          dissolve.points.visible = false;
          if (dissolveFrom && models[dissolveFrom]) models[dissolveFrom].root.visible = false;
          if (dissolveTo && models[dissolveTo]) models[dissolveTo].root.visible = true;
          dissolveFrom = dissolveTo = null;
        }
      }

      applyCamera(aspect);

      const extra = EXTRA[currentId];
      // §33 ronde 2 (P1-A): the strap is folded out of the way as the piece turns over, so the
      // caseback is never behind a ribbon; cos(yaw) flips sign exactly when the case is edge-on
      const backK = Math.max(0, -Math.cos(yaw));
      m.update({
        watchSeconds: liveTimeSeconds(reduced),
        explode: 0, reserve: 42, strapT: 1, showStrap: backK < 0.02, time, reduced,
        strapHex: m.root.userData.strapHex,
        ...(extra ? extra(time) : null),
      });

      const a = reduced ? 0.9 : time * 0.12; // §34 ronde 3: a drifting key light kept the reduced frame moving
      // the key steps in front of the piece once it is shown from the back: the caseback faces
      // +z after the half-turn, so a light parked at the side leaves it flat
      key.position.set(Math.cos(a) * 4.4 * (1 - 0.6 * backK), 4, Math.sin(a) * 3.2 + 5.4 * backK);
      rim.position.set(Math.cos(a + 2) * 5, 1.5 + Math.sin(a) * 0.8, -2.5);
    },
    dispose() {
      scene.remove(key, rim, fill, hemi, root, shadow);
      if (dissolve) { scene.remove(dissolve.points); dissolve.dispose(); }
      for (const id in models) { root.remove(models[id].root); models[id].dispose(); }
      for (const t in envs) envs[t].dispose?.();
      matBag.dispose();
      braceletMat.dispose();
      shadowTex.dispose();
    },
  };
}
