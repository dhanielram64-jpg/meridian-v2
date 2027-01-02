// §36 The Film — offline capture hook (?capture=film), driven by tools/film/render.mjs.
// Imported on demand from main.js, so the runtime bundle never carries it.
// One deterministic frame per call: no idle drift, no breathing, frozen clock.
import * as THREE from 'three';
import { createStage } from './stage.js';
import { createMaterials } from './materials.js';
import { createOrigin } from './models/origin.js';
import { createWrist } from './models/wrist.js';
import { createEnv } from './env.js';
import { smoothstep } from '../core/motion.js';
import { CAMPAIGN_TIME } from '../core/horology.js';

const TAN = Math.tan((15 * Math.PI) / 180);
const PAPER = 0xefeae0;
const T0 = CAMPAIGN_TIME.h * 3600 + CAMPAIGN_TIME.m * 60 + CAMPAIGN_TIME.s; // 10:09:36
const RUN = 8; // seconds the second hand walks across the whole film

// framing: the watch's own span fills FILL of the frame height; the arm runs out of frame
// ponytail: one constant tuned by eye; re-tune if the rig's proportions change
const FILL = 0.58;
const DPR = 2; // offline quality: supersampled, then downsampled to the frame size
const AZ0 = 24; // opening/closing azimuth in degrees: 3/4 front, like the Coda settle pose
// §36 r1: swing the camera toward the dial and back instead of a full 360° orbit. ARC stays inside the
// arc the studio wrist view already validates (§34 clamps the rig yaw to −24° ± 35° → az +59°…−11°), so
// every frame keeps the case as the hero: no rear-of-arm frames, no sleeve bore, no cuff gap.
const ARC = 34;
const EL0 = 13, EL1 = 7;

export async function start() {
  const html = document.documentElement;
  html.dataset.capture = 'film';
  document.body.innerHTML = '';
  document.body.style.cssText = `margin:0;background:#efeae0;overflow:hidden`;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:block';
  document.body.appendChild(canvas);

  const stage = createStage(canvas);
  const { renderer, scene, camera } = stage;
  renderer.setClearColor(PAPER, 1);
  renderer.autoClear = true;
  renderer.toneMappingExposure = 1.05;
  createEnv(renderer, scene, 'bright'); // sets scene.environment

  const matBag = createMaterials(renderer);
  const watch = createOrigin(matBag.mats);
  const wrist = createWrist(matBag.mats, { reduced: false });
  const g = new THREE.Group();
  g.add(watch.root, wrist.root);
  scene.add(g);
  // the rig's cuff and strap ends replace the wrapped runtime strap (same as the Coda world)
  watch.root.children[0].children[5].visible = false;

  const key = new THREE.DirectionalLight(0xffeedd, 1.15);
  key.position.set(-3.5, 4, 5);
  const rim = new THREE.SpotLight(0xfff6ea, 40, 40, 0.8, 0.8, 1.5);
  rim.position.set(3.2, 2.2, -5);
  const sweep = new THREE.DirectionalLight(0xffe2b8, 0);
  sweep.position.set(-6, 2.6, 4.5);
  const hemi = new THREE.HemisphereLight(0xf4f1e8, 0x141513, 0.32);
  scene.add(key, rim, rim.target, sweep, sweep.target, hemi);

  g.updateMatrixWorld(true);
  // frame the case (not the strap wrap), so the dial is the hero
  const cb = new THREE.Box3().setFromObject(watch.root.children[0].children[0]);
  const target = cb.getCenter(new THREE.Vector3());
  rim.target.position.copy(target);
  sweep.target.position.copy(target);
  const span = cb.getSize(new THREE.Vector3());
  const dist = Math.max(span.x, span.y, span.z) / (2 * FILL * TAN);

  window.__filmFrame = (p) => {
    const v = Math.max(0, Math.min(1, +p || 0));
    if (renderer.getPixelRatio() !== DPR) renderer.setPixelRatio(DPR); // stage.resize() may reset it
    const az = THREE.MathUtils.degToRad(AZ0 - ARC * Math.sin(v * Math.PI)); // 3/4 front → dial → 3/4 front
    const el = THREE.MathUtils.degToRad(EL0 + EL1 * Math.sin(v * Math.PI));
    // a breath of pull-back only: the case has to stay the subject of every frame
    const d = dist * (1 + 0.06 * Math.sin(v * Math.PI));
    camera.position.set(
      target.x + d * Math.cos(el) * Math.sin(az),
      target.y + d * Math.sin(el),
      target.z + d * Math.cos(el) * Math.cos(az),
    );
    camera.lookAt(target);
    camera.updateMatrixWorld();
    // light sweeps across the crystal twice per orbit
    const sw = smoothstep(0, 1, Math.pow(Math.sin(v * Math.PI * 2), 2));
    sweep.intensity = 3.0 * sw;
    sweep.position.set(target.x + 5 * Math.sin(az + 0.9), target.y + 2.6, target.z + 5 * Math.cos(az + 0.9));

    watch.update({ watchSeconds: T0 + RUN * v, explode: 0, reserve: 42, strapT: 1, showStrap: false, skipExplode: true, time: 0, reduced: true });
    wrist.update({ appear: 1, bend: 1, snap: 1, sep: 0 });
    renderer.render(scene, camera);
    // resolve after the frame is composited, so a screenshot right after sees it
    return new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res({ p: v, t: T0 + RUN * v }))));
  };

  window.__filmReady = true;
}
