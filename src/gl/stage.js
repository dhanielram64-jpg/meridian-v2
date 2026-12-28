import * as THREE from 'three';
import { pixelRatioFor } from '../core/quality.js';

// Persistent WebGL stage: one renderer + camera for every route (V2.16).
export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearAlpha(0);
  renderer.autoClear = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 60);
  camera.position.set(2.3, 1.4, 5.6);

  // §31 quality tiers: the pixel ratio cap comes from quality.js; CSS size never changes.
  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const tier = document.documentElement.dataset.quality || 'high';
    renderer.setPixelRatio(pixelRatioFor(tier, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();

  let ro = null;
  if ('ResizeObserver' in window) {
    ro = new ResizeObserver(resize);
    ro.observe(document.documentElement);
  } else {
    window.addEventListener('resize', resize);
  }

  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    document.documentElement.classList.add('gl-lost');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    document.documentElement.classList.remove('gl-lost');
  });

  return {
    renderer,
    scene,
    camera,
    resize,
    lost: () => lost,
    dispose() {
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
