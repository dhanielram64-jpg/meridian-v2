// §35 2e "The Turn": pure progress envelope for the between-model transition.
// No DOM, no three — the world reads it, the smoke test asserts it, the gate probes it.
import { MODELS, TURNS, dissolveFor } from '../config/showcase.js';

// per-pair particle character: size/speed/dir on top of the §2b.3 dissolve config
const CHAR = [
  { size: 6.2, speed: 0.9, dir: 1 }, // origin>depth  gilt embers drift up
  { size: 7.4, speed: 0.7, dir: 1 }, // depth>orbit   bubbles rise slower and fatter
  { size: 5.0, speed: 1.5, dir: -1 }, // orbit>split  stardust fast, sinks
  { size: 6.8, speed: 1.2, dir: -1 }, // split>veil   brass sparks fall
];

export const turnFx = (i) => {
  const t = TURNS[i] || TURNS[0];
  return { ...dissolveFor(MODELS[t.from].id, MODELS[t.to].id), ...CHAR[i % CHAR.length] };
};

// anticipation = tail of chapter 4 of model i, settle = head of chapter 1 of model i+1
export const ANTICIPATION = [0.86, 1];
export const SETTLE = [0, 0.1];

const ss = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// { i, t, solidA, solidB, cloud, envMix, themeMix } during turn/anticipation/settle, else null
export function turnEnvelope({ kind, i = 0, t = 0, q = 0, ch = 0, reduced = false }) {
  if (kind === 'turn') {
    // reduced motion: no particles, one silhouette is always solid, the swap is a single step
    if (reduced) return { i, t, solidA: t < 0.5 ? 1 : 0, solidB: t < 0.5 ? 0 : 1, cloud: 0, envMix: t < 0.5 ? 0 : 1, themeMix: t < 0.5 ? 0 : 1 };
    const envMix = ss(0.12, 0.88, t);
    return {
      i, t,
      // A fades out through t≈0.20–0.66, B is built from t≈0.32 and solid by 0.62, so the two
      // overlap across the middle and one of them is always well above half strength
      solidA: 1 - ss(0.2, 0.66, t),
      solidB: ss(0.32, 0.62, t),
      cloud: Math.min(1, 0.55 + 0.45 * Math.sin(Math.PI * t)), // never an empty frame
      envMix, themeMix: envMix,
    };
  }
  if (reduced) return null;
  if (kind === 'anticipation' && ch === 4 && q >= ANTICIPATION[0]) {
    const k = ss(ANTICIPATION[0], ANTICIPATION[1], q);
    return { i, t: 0, solidA: 1, solidB: 0, cloud: +(0.22 * k).toFixed(3), envMix: 0, themeMix: 0 };
  }
  if (kind === 'settle' && ch === 1 && q <= SETTLE[1]) {
    const k = 1 - ss(SETTLE[0], SETTLE[1], q);
    return { i, t: 1, solidA: 0, solidB: 1, cloud: +(0.22 * k).toFixed(3), envMix: 1, themeMix: 1 };
  }
  return null;
}
