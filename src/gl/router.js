import gsap from 'gsap';
import { createStage } from './stage.js';
import { createWipe } from './wipe.js';
import { themeColors } from '../core/theme.js';
import { smoothstep } from '../core/motion.js';
import { stepTier } from '../core/quality.js';
import { routeTransition } from '../core/routeTransition.js';
import { bootState } from '../core/boot.js';
import { liveTimeState, liveTimeSeconds } from '../core/horology.js';

const LOADERS = {
  showcase: () => import('./worlds/showcase.js'),
  studio: () => import('./worlds/studio.js'),
  atelier: () => import('./worlds/atelier.js'),
  wrist: () => import('./worlds/wrist.js'), // coda (V2.19), swapped inside the showcase route
};

// World manager for the persistent stage (V2.16): active world, page transitions, wipe.
export function createGLRouter(canvas, opts = {}) {
  const stage = createStage(canvas);
  const wipe = createWipe();
  const worlds = new Map();
  let active = null;
  let activeKey = null;
  let worldTok = 0;

  // §30: quality tier hook (tier logic lands in §31) + live scene stats for gate 16
  if (typeof window !== 'undefined') {
    if (!document.documentElement.dataset.quality) document.documentElement.dataset.quality = 'high';
    window.__meridianStats = () => {
      let meshes = 0, tris = 0, calls = 0;
      const texs = new Set();
      const walk = (o) => {
        if (!o.visible) return;
        if (o.isMesh) {
          meshes++;
          calls++;
          const g = o.geometry;
          if (g) {
            const n = g.index ? g.index.count : (g.attributes?.position?.count || 0);
            tris += (n / 3) * (o.isInstancedMesh ? o.count : 1);
          }
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of ms) {
            if (!m) continue;
            for (const k of ['map', 'normalMap', 'roughnessMap', 'bumpMap', 'emissiveMap']) if (m[k]) texs.add(m[k].uuid);
          }
        }
        for (const ch of o.children) walk(ch);
      };
      walk(stage.scene);
      return { meshes, tris: Math.round(tris), drawCalls: calls, textures: texs.size, quality: document.documentElement.dataset.quality, pixelRatio: stage.renderer.getPixelRatio(), frames, hidden: document.hidden, dbg: active?.debug?.() ?? null, studio: active?.studioStats?.() ?? null, boot: bootState, motion: window.__meridianMotion ?? null, watch: { liveTime: liveTimeState(), seconds: liveTimeSeconds(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) } };
    };
  }

  // §31 adaptive quality: rolling FPS, hysteresis (see quality.js stepTier), at most two changes.
  const reducedMq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let qTier = document.documentElement.dataset.quality || 'high';
  let qState = { tier: qTier, lowMs: 0, highMs: 0, changes: 0 };
  function applyTier(tier) {
    if (tier === qTier) return;
    qTier = tier;
    document.documentElement.dataset.quality = tier;
    stage.resize(); // re-caps the pixel ratio; the canvas CSS size stays put
  }

  async function load(key) {
    let w = worlds.get(key);
    if (!w) {
      const mod = await LOADERS[key]();
      w = mod.createWorld(stage);
      worlds.set(key, w);
      // §35 2g.2: pay the shader compile before the world's first visible frame
      // ponytail: sync compile (compileAsync can hang on some GPUs and stall the route); the
      // scene is still small here — the models compile on first activation
      const t0 = performance.now();
      try {
        stage.renderer.compile(stage.scene, stage.camera);
        bootState.warm.compiled++;
      } catch { /* a failed warm-up must never block the route */ }
      bootState.warm.ms += Math.round(performance.now() - t0);
    }
    return w;
  }

  async function setWorld(key) {
    const my = ++worldTok;
    const next = LOADERS[key] ? await load(key) : null;
    if (my !== worldTok) return; // V2.20: a slow older import must not overwrite a newer route
    if (active && active !== next) active.deactivate?.();
    active = next;
    activeKey = next ? key : null;
    active?.activate?.();
    active?.setProgress?.(opts.progress?.() ?? 0);
  }

  function modeFor(from, to) {
    const fly = (from === 'showcase' && to === 'studio') || (from === 'studio' && to === 'showcase');
    return fly ? 'fly' : 'wipe';
  }

  // §35 2a.1: the single progress point where the world swaps — the wipe is at full cover,
  // the fly is at the bottom of its dip. The conductor uses it to fold theme + DOM into it.
  const swapAt = (mode) => (mode === 'wipe' ? 0.55 : 0.5);

  // §35 2b.4: variant + direction come from the one table in core/routeTransition.js
  function variantFor(from, to, dir) {
    return routeTransition(from, to, dir ?? 0).shader;
  }

  // §35 2a.1: the route conductor (router.js) owns the timeline; play() only feeds it
  // progress + swap at the safe point, so one gsap.timeline drives wipe, DOM and theme.
  function play(mode, { from, to, dir = 1, swap, tl, dur, onProgress }) {
    if (mode === 'cut') {
      swap();
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      let swapped = false;
      const once = () => {
        if (!swapped) {
          swapped = true;
          swap();
        }
      };
      if (mode === 'wipe') {
        wipe.start({
          variant: variantFor(from, to, dir),
          dir,
          fromTheme: themeColors(from),
          toTheme: themeColors(to),
          aspect: window.innerWidth / window.innerHeight,
        });
      }
      const state = { p: 0 };
      const run = {
        p: 1,
        duration: dur ?? (mode === 'wipe' ? 0.56 : 0.7),
        ease: mode === 'wipe' ? 'none' : 'sine.inOut',
        onUpdate: () => {
          const at = swapAt(mode);
          if (mode === 'wipe') wipe.set(state.p, performance.now() / 1000);
          else active?.fly?.(smoothstep(0, 1, state.p < at ? state.p / at : 1 - (state.p - at) / (1 - at)));
          if (state.p >= at) once();
          onProgress?.(state.p);
        },
        onComplete: () => {
          if (mode === 'wipe') wipe.end();
          else active?.fly?.(0);
          resolve();
        },
      };
      if (tl) tl.to(state, run, 0);
      else gsap.to(state, run);
    });
  }

  let frames = 0, paused3d = false;
  const frame = (_time, dt) => {
    frames++;
    if (document.hidden || stage.lost() || paused3d) {
      qState = stepTier(qState, { ms: 0, hidden: true }); // hold the tier; no gap carried on resume
      return;
    }
    const r = stage.renderer;
    // lagSmoothing is off for the scroll lerp: a stalled frame hands us the whole gap as dt,
    // so cap it or a tab that was throttled for minutes spins the turntables on the next frame
    active?.update?.(performance.now() / 1000, Math.min(dt || 0.016, 0.05));
    // §31 adaptive quality: GSAP hands dt in ms. Skip stalls, hold tiers under reduced motion.
    if (dt > 4 && dt < 250) {
      qState = stepTier(qState, { fps: 1000 / dt, ms: dt, reduced: !!reducedMq?.matches });
      applyTier(qState.tier);
    }
    r.setRenderTarget(null);
    r.clear();
    r.render(stage.scene, stage.camera);
    active?.afterRender?.(r); // §29 loupe copies the frame before the drawing buffer is cleared
    if (wipe.active) wipe.render(r);
  };
  gsap.ticker.add(frame);

  return {
    stage,
    setWorld,
    prefetch(key) {
      if (LOADERS[key] && !worlds.has(key)) load(key).catch(() => {});
    },
    play,
    modeFor,
    swapAt,
    get activeKey() { return activeKey; },
    get activeWorld() { return active; },
    // §36b: beat-4 film phases pause the 3D wrist (no rAF work, canvas hidden)
    setPaused3d(v) {
      paused3d = !!v;
      stage.renderer.domElement.style.visibility = paused3d ? 'hidden' : '';
    },
    dispose() {
      gsap.ticker.remove(frame);
      wipe.dispose();
      for (const w of worlds.values()) w.dispose?.();
      stage.dispose();
    },
  };
}
