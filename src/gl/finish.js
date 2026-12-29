// §31b §7b — surface imperfection & grounding: procedural, deterministic, no assets.
// One source of truth for the smudge mask, the scratch count and the contact shadow fade,
// so the audit gate and test/smoke.mjs read the same numbers the textures are painted from.

export const SCRATCHES = 32; // ≤40 hairlines per model, painted into the existing brushed roughness map

export function scratchCount() {
  return SCRATCHES;
}

// deterministic crystal haze: a soft arc band covering ≤15% of the surface, never over 0.35
export function smudgeAlpha(seed, u, v) {
  const r = Math.hypot(u - 0.58, v - 0.44);
  const band = Math.exp(-((r - 0.3) ** 2) / 0.0004) + 0.85 * Math.exp(-((r - 0.4) ** 2) / 0.0003);
  const streak = 0.78 + 0.22 * Math.sin((u * 7.1 + seed) * 3.3) * Math.cos((v * 6.3 - seed) * 2.9);
  const m = Math.min(1, Math.max(0, (band * 1.35 - 0.45) / 0.55));
  return Math.max(0, Math.min(0.35, 0.35 * m * streak));
}

// contact shadow under the watch: full strength when solid, faded once the stack lifts off
export function groundShadowOpacity(explode) {
  const e = Math.max(0, Math.min(1, explode || 0));
  return +(0.28 - 0.23 * Math.min(1, Math.max(0, (e - 0.15) / 0.35))).toFixed(4);
}

// 512 px colour map: white where clean, cool grey film where the haze sits (read as `map` on the crystal)
export function smudgeCanvas(seed = 7, size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, size, size);
  const n = 48;
  const cell = size / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const a = smudgeAlpha(seed, (x + 0.5) / n, (y + 0.5) / n) / 0.35;
      if (a <= 0.01) continue;
      const v = Math.round(255 - a * 110);
      g.fillStyle = `rgb(${v - 4},${v},${v + 6})`;
      g.fillRect(x * cell, y * cell, cell + 1, cell + 1);
    }
  }
  return c;
}

// §7b audit hook: worlds register their contact shadow so the gate can capture it on and off
const grounds = new Set();
export function regGround(fn) {
  grounds.add(fn);
}
export function setGround(on) {
  for (const f of grounds) f(!!on);
}
