import * as THREE from 'three';
import { createEnv } from '../env.js';
import { createMaterials } from '../materials.js';
import { createOrigin } from '../models/origin.js';
import { createDepth, createOrbit, createSplit, createVeil } from '../models/variants.js';
import { sampleCloud, createDissolve } from '../particles.js';
import { byId, optionOf } from '../../config/models.js';
import { clamp, prefersReducedMotion } from '../../core/motion.js';

// V2.17 Studio world: one watch, 360° drag, live material swaps, model dissolve.
const TAN = Math.tan((15 * Math.PI) / 180);
const BUILDERS = { origin: createOrigin, depth: createDepth, orbit: createOrbit, split: createSplit, veil: createVeil };
const ENV_OF = { origin: 'bright', depth: 'deep', orbit: 'night', split: 'bright', veil: 'bright' };
const STEEL = { brush: 0xc6cacd, polish: 0xd8dcde };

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

  // variant state the showcase drives from scroll; the studio holds it still
  const EXTRA = {
    depth: () => ({ lume: 0.35, depthM: 92 }),
    orbit: (t) => ({ stars: 1, moonT: 0.3 + ((t * 0.004) % 1) }),
    split: (t) => ({ chrono: 14 + ((t * 6) % 60) }),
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
    if (dialOpt?.hex) {
      mats.enamel.color.set(dialOpt.hex);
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
  }

  /* ---------- interaction ---------- */
  let active = false;
  let yaw = 0, pitch = 0, vy = 0, vp = 0;
  let idle = 9;
  let drawerOpen = false;
  let shift = 0;
  let flyK = 0;

  function spin(dx, dy) {
    yaw += dx;
    pitch = clamp(pitch + dy, -0.5, 0.5);
    vy = dx; vp = dy;
    idle = 0;
  }
  function nudge(dx, dy) {
    spin(dx * 0.6, dy * 0.6);
    vy = 0; vp = 0;
  }

  function select(id, { instant = false } = {}) {
    if (!id || id === currentId) return;
    ensureModel(id);
    const from = currentId;
    currentId = id;
    useEnv(ENV_OF[id] || 'bright');
    if (reduced || instant) {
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
  }

  function snapshot() {
    try {
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(scene, camera);
      const c = document.createElement('canvas');
      c.width = c.height = 112;
      const g = c.getContext('2d');
      const src = renderer.domElement;
      const s = Math.min(src.width, src.height);
      g.drawImage(src, (src.width - s) / 2, (src.height - s) / 2, s, s, 0, 0, 112, 112);
      const url = c.toDataURL('image/jpeg', 0.62);
      return url.length <= 20000 ? url : null; // V2.18: thumbnail capped at 20 KB
    } catch {
      return null;
    }
  }

  const hv = new THREE.Vector3();
  const hn = new THREE.Vector3();
  const hc = new THREE.Vector3();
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
      const p = hv.clone().project(camera);
      const x = (p.x * 0.5 + 0.5) * W;
      const y = (-p.y * 0.5 + 0.5) * H;
      const inView = p.z < 1 && x > W * 0.05 && x < W * 0.95 && y > H * 0.08 && y < H * 0.92;
      out.push({ id: h.id, x, y, visible: facing && inView });
    }
    return out;
  }

  // camera frames the watch into the empty band left by the DOM layout
  // (measured, not guessed — panel and hero move across breakpoints)
  let band = { tx: 0, ty: 0, f: 0.6 };
  let bandAt = 0;
  function readBand() {
    const now = performance.now();
    if (now - bandAt < 250) return band;
    bandAt = now;
    const r = document.querySelector('[data-studio-drag]')?.getBoundingClientRect();
    if (!r || r.width < 20 || r.height < 20) return band;
    // the viewer box also carries the page title at its top edge: keep the watch below it
    const hr = document.querySelector('.hero--studio')?.getBoundingClientRect();
    const top = hr && hr.height > 1 ? Math.max(r.top, hr.bottom + 16) : r.top;
    const h = Math.max(40, r.bottom - top);
    band = {
      tx: ((r.left + r.width / 2) / window.innerWidth) * 2 - 1,
      ty: -((((top + h / 2) / window.innerHeight) * 2) - 1),
      f: (Math.min(r.width, h) / window.innerHeight) * 0.84,
    };
    return band;
  }

  function applyCamera(aspect) {
    const port = aspect < 1.05;
    const b = readBand();
    const tx = b.tx - (port ? 0 : 0.3) * shift;
    const ty = b.ty + (port ? 0.34 : 0) * shift;
    const f = Math.max(0.18, b.f - (port ? 0.18 : 0.1) * shift);
    const dist = clamp(1.95 / (TAN * f), 3.6, 42);
    const halfW = dist * TAN * aspect, halfH = dist * TAN;
    // the camera axis passes through (tx, ty); the subject at the origin lands at (-tx, -ty)
    const lx = -tx * halfW, ly = -ty * halfH;
    // V2.20 fly-through envelope: orbit in / closer and settle back to the framed pose.
    const ang = 0.5 * flyK;
    const d2 = Math.max(3.6, dist * (1 - 0.34 * flyK));
    camera.position.set(lx + Math.sin(ang) * d2, ly + 0.45 * flyK, Math.cos(ang) * d2);
    camera.lookAt(lx, ly, 0);
  }

  return {
    activate() {
      active = true;
      renderer.toneMappingExposure = 1.05;
      key.intensity = 2.0; rim.intensity = 1.3; fill.intensity = 0.65; hemi.intensity = 0.5;
      shadow.visible = true;
      root.visible = true;
      useEnv(ENV_OF[currentId] || 'bright');
      // a dissolve cut short by a route change must not leave both pieces hidden
      if (dissolve) {
        scene.remove(dissolve.points);
        dissolve.dispose?.();
        dissolve = null;
        dissolveFrom = dissolveTo = null;
      }
      applyVariant(currentId, currentVariant);
      for (const id in models) models[id].root.visible = id === currentId;
      idle = 9;
      flyK = 0;
      vy = vp = 0;
    },
    deactivate() {
      active = false;
      key.intensity = rim.intensity = fill.intensity = hemi.intensity = 0;
      shadow.visible = false;
      root.visible = false;
      for (const id in models) models[id].root.visible = false;
      if (dissolve) dissolve.points.visible = false;
    },
    select,
    applyVariant,
    spin,
    nudge,
    snapshot,
    projectHotspots,
    setDrawer(open) { drawerOpen = open; idle = 0; },
    fly(t) { flyK = clamp(t); },
    update(time, dt) {
      if (!active) return;
      const aspect = camera.aspect || 1;
      const m = models[currentId];

      if (!reduced) {
        idle += dt;
        if (!drawerOpen && idle > 4) yaw += 0.12 * dt;
        yaw += vy;
        pitch = clamp(pitch + vp, -0.5, 0.5);
        vy *= 0.94; vp *= 0.94;
        if (Math.abs(vy) < 0.0004) vy = 0;
        if (Math.abs(vp) < 0.0004) vp = 0;
      }
      root.rotation.set(pitch, yaw, 0);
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
      m.update({
        watchSeconds: 10 * 3600 + 9 * 60 + time * 8,
        explode: 0, reserve: 42, strapT: 1, showStrap: true, time, reduced,
        strapHex: m.root.userData.strapHex,
        ...(extra ? extra(time) : null),
      });

      const a = time * 0.12;
      key.position.set(Math.cos(a) * 4.4, 4, Math.sin(a) * 3.2);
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
