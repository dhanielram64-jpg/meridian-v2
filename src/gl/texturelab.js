// §30 procedural texture lab — every map is painted on a 2D canvas and cached by
// (kind, size, seed). No image files, no network. heightToNormal runs a Sobel pass
// over a height canvas so the PBR maps are derived, not hand-painted.
import * as THREE from 'three';

const cache = new Map();

function canvas(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
}

const gray = (v) => {
  const n = Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${n},${n},${n})`;
};

function cached(key, make) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
}

// Height canvas (grayscale) -> normal map CanvasTexture (Sobel, OpenGL tangent space).
export function heightToNormal(src, strength = 2) {
  const ctx = src.getContext('2d');
  let img;
  try {
    img = ctx.getImageData(0, 0, src.width, src.height);
  } catch {
    return null;
  }
  if (!img || !img.data || !img.data.length) return null; // headless canvas stub (smoke)
  const w = src.width;
  const h = src.height;
  const out = canvas(w);
  const octx = out.getContext('2d');
  const dst = octx.createImageData(w, h);
  const d = img.data;
  const o = dst.data;
  const at = (x, y) => d[((((y + h) % h) * w) + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1));
      const dy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1));
      let nx = -dx * strength;
      let ny = -dy * strength;
      let nz = 1;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l;
      ny /= l;
      nz /= l;
      const i = (y * w + x) * 4;
      o[i] = (nx * 0.5 + 0.5) * 255;
      o[i + 1] = (ny * 0.5 + 0.5) * 255;
      o[i + 2] = (nz * 0.5 + 0.5) * 255;
      o[i + 3] = 255;
    }
  }
  octx.putImageData(dst, 0, 0);
  const t = new THREE.CanvasTexture(out);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

// Brushed steel: fine lengthwise streaks + coarser bands (colour + height for Sobel).
export function makeBrushed({ size = 512, seed = 7 } = {}) {
  return cached(`brushed:${size}:${seed}`, () => {
    const R = rng(seed);
    const c = canvas(size);
    const g = c.getContext('2d');
    const h = canvas(size);
    const hg = h.getContext('2d');
    g.fillStyle = '#c9cbcc';
    g.fillRect(0, 0, size, size);
    hg.fillStyle = gray(128);
    hg.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 1) {
      const base = 200 + (R() - 0.5) * 46;
      g.strokeStyle = `rgba(${base | 0},${base | 0},${(base + 2) | 0},0.55)`;
      g.beginPath();
      g.moveTo(0, y + R() * 0.6);
      g.lineTo(size, y + R() * 0.6);
      g.stroke();
      const hv = 128 + (R() - 0.5) * 110;
      hg.strokeStyle = gray(hv);
      hg.beginPath();
      hg.moveTo(0, y + 0.5);
      hg.lineTo(size, y + 0.5);
      hg.stroke();
    }
    for (let i = 0; i < 90; i++) {
      const y = R() * size;
      const a = R() * size;
      const b = Math.min(size, a + 40 + R() * 260);
      hg.strokeStyle = gray(128 + (R() - 0.5) * 140);
      hg.lineWidth = 0.6 + R() * 1.4;
      hg.beginPath();
      hg.moveTo(a, y);
      hg.lineTo(b, y);
      hg.stroke();
    }
    return { color: c, height: h };
  });
}

// Leather grain: pebbled cells with pores (height + colour).
export function makeLeather({ size = 512, seed = 11 } = {}) {
  return cached(`leather:${size}:${seed}`, () => {
    const R = rng(seed);
    const c = canvas(size);
    const g = c.getContext('2d');
    const h = canvas(size);
    const hg = h.getContext('2d');
    g.fillStyle = '#8a5a34';
    g.fillRect(0, 0, size, size);
    hg.fillStyle = gray(128);
    hg.fillRect(0, 0, size, size);
    const cell = size / 34;
    for (let y = 0; y < 34; y++) {
      for (let x = 0; x < 34; x++) {
        const cx = (x + 0.5 + (R() - 0.5) * 0.5) * cell;
        const cy = (y + 0.5 + (R() - 0.5) * 0.5) * cell;
        const r = cell * (0.42 + R() * 0.22);
        const hg2 = hg.createRadialGradient(cx, cy, 0, cx, cy, r);
        hg2.addColorStop(0, gray(205 + R() * 30));
        hg2.addColorStop(1, gray(78));
        hg.fillStyle = hg2;
        hg.beginPath();
        hg.arc(cx, cy, r, 0, Math.PI * 2);
        hg.fill();
        const t = 0.9 + (R() - 0.5) * 0.16;
        g.fillStyle = `rgba(${(138 * t) | 0},${(90 * t) | 0},${(52 * t) | 0},0.55)`;
        g.beginPath();
        g.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
        g.fill();
      }
    }
    for (let i = 0; i < size * 5; i++) {
      g.fillStyle = `rgba(60,38,22,${0.25 + R() * 0.35})`;
      g.fillRect(R() * size, R() * size, 1 + R() * 1.2, 1);
    }
    return { color: c, height: h };
  });
}

// Woven cloth (twill for wool, plain for cotton) -> height canvas.
export function makeWeave({ size = 512, seed = 3, kind = 'twill' } = {}) {
  return cached(`weave:${size}:${seed}:${kind}`, () => {
    const R = rng(seed);
    const h = canvas(size);
    const hg = h.getContext('2d');
    const img = hg.createImageData(size, size);
    if (!img || !img.data) return { height: h }; // headless canvas stub
    const d = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const v = y / size;
        let s;
        if (kind === 'twill') {
          const diag = Math.sin((u + v * 0.5) * Math.PI * 2 * 48);
          const warp = Math.sin(u * Math.PI * 2 * 96);
          s = 0.62 * diag + 0.38 * warp;
        } else {
          s = Math.sin(u * Math.PI * 2 * 64) * Math.sin(v * Math.PI * 2 * 64);
        }
        const n = (R() - 0.5) * 0.18;
        const val = 128 + (s + n) * 78;
        const i = (y * size + x) * 4;
        d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, val));
        d[i + 3] = 255;
      }
    }
    hg.putImageData(img, 0, 0);
    return { height: h };
  });
}

// §34 skin: soft mottling + pores + a few fine crease lines, as a height canvas.
export function makeSkin({ size = 256, seed = 29 } = {}) {
  return cached(`skin:${size}:${seed}`, () => {
    const R = rng(seed);
    const h = canvas(size);
    const hg = h.getContext('2d');
    if (!hg) return { height: h };
    const img = hg.createImageData(size, size);
    if (!img || !img.data) return { height: h };
    const d = img.data;
    const G = 6, grid = [];
    for (let i = 0; i < G * G; i++) grid.push(R());
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const gx = (x / size) * G, gy = (y / size) * G;
        const x0 = Math.floor(gx) % G, y0 = Math.floor(gy) % G, x1 = (x0 + 1) % G, y1 = (y0 + 1) % G;
        const fx = gx - Math.floor(gx), fy = gy - Math.floor(gy);
        const a = grid[y0 * G + x0] + (grid[y0 * G + x1] - grid[y0 * G + x0]) * fx;
        const b = grid[y1 * G + x0] + (grid[y1 * G + x1] - grid[y1 * G + x0]) * fx;
        const v = 128 + ((a + (b - a) * fy) - 0.5) * 26;
        const i = (y * size + x) * 4;
        d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, v));
        d[i + 3] = 255;
      }
    }
    hg.putImageData(img, 0, 0);
    // pores
    for (let i = 0; i < 2200; i++) {
      const r = 0.5 + R() * 1.1;
      hg.fillStyle = `rgba(70,70,70,${0.25 + R() * 0.35})`;
      hg.beginPath();
      hg.arc(R() * size, R() * size, r, 0, Math.PI * 2);
      hg.fill();
    }
    // fine crease lines
    for (let i = 0; i < 26; i++) {
      hg.strokeStyle = `rgba(86,86,86,${0.3 + R() * 0.3})`;
      hg.lineWidth = 0.7 + R() * 0.6;
      const y = R() * size;
      hg.beginPath();
      hg.moveTo(0, y);
      hg.bezierCurveTo(size * 0.33, y + (R() - 0.5) * 18, size * 0.66, y + (R() - 0.5) * 18, size, y + (R() - 0.5) * 10);
      hg.stroke();
    }
    return { height: h };
  });
}

// Guilloché on the dial: overlapping radial waves (barley) or sunburst lines.
export function makeGuilloche({ size = 1024, seed = 5, pattern = 'barley' } = {}) {
  return cached(`guilloche:${size}:${seed}:${pattern}`, () => {
    const h = canvas(size);
    const hg = h.getContext('2d');
    const img = hg.createImageData(size, size);
    if (!img || !img.data) return { height: h }; // headless canvas stub
    const d = img.data;
    const c = size / 2;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - c;
        const dy = y - c;
        const r = Math.hypot(dx, dy) / c;
        const a = Math.atan2(dy, dx);
        let s;
        if (pattern === 'barley') {
          // rings whose phase is modulated by the angle -> barley-grain diamonds
          s = Math.sin(r * 210 + Math.sin(a * 24) * 2.4) * Math.sin(a * 48 + r * 18);
        } else {
          s = Math.sin(a * 240) * 0.8 + Math.sin(r * 180) * 0.2;
        }
        const fall = r <= 1 ? 1 : 0;
        const val = 128 + s * 90 * fall;
        const i = (y * size + x) * 4;
        d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, val));
        d[i + 3] = 255;
      }
    }
    hg.putImageData(img, 0, 0);
    return { height: h };
  });
}

// Perlage: overlapping circular graining for the main plate.
export function makePerlage({ size = 512, seed = 13, pitch = 46 } = {}) {
  return cached(`perlage:${size}:${seed}:${pitch}`, () => {
    const R = rng(seed);
    const h = canvas(size);
    const hg = h.getContext('2d');
    hg.fillStyle = gray(60);
    hg.fillRect(0, 0, size, size);
    for (let y = -pitch; y < size + pitch; y += pitch) {
      for (let x = -pitch; x < size + pitch; x += pitch) {
        const ox = x + ((Math.round(y / pitch) & 1) ? pitch / 2 : 0) + (R() - 0.5) * 4;
        const oy = y + (R() - 0.5) * 4;
        const g2 = hg.createRadialGradient(ox - pitch * 0.15, oy - pitch * 0.15, 1, ox, oy, pitch * 0.72);
        g2.addColorStop(0, gray(215));
        g2.addColorStop(0.7, gray(150));
        g2.addColorStop(1, gray(40));
        hg.fillStyle = g2;
        hg.beginPath();
        hg.arc(ox, oy, pitch * 0.68, 0, Math.PI * 2);
        hg.fill();
      }
    }
    return { height: h };
  });
}

// Côtes de Genève: parallel stripes with a soft arc inside each one.
export function makeGeneva({ size = 512, seed = 17, stripes = 9 } = {}) {
  return cached(`geneva:${size}:${seed}:${stripes}`, () => {
    const R = rng(seed);
    const h = canvas(size);
    const hg = h.getContext('2d');
    const w = size / stripes;
    for (let i = 0; i < stripes; i++) {
      const x0 = i * w;
      const g2 = hg.createLinearGradient(x0, 0, x0 + w, size * 0.35);
      g2.addColorStop(0, gray(60));
      g2.addColorStop(0.45, gray(205));
      g2.addColorStop(0.55, gray(235));
      g2.addColorStop(1, gray(70));
      hg.fillStyle = g2;
      hg.fillRect(x0, 0, w + 1, size);
      hg.strokeStyle = gray(48);
      hg.lineWidth = 2;
      hg.beginPath();
      hg.moveTo(x0, 0);
      hg.lineTo(x0, size);
      hg.stroke();
    }
    for (let i = 0; i < 260; i++) {
      hg.fillStyle = `rgba(255,255,255,${0.03 + R() * 0.05})`;
      hg.fillRect(R() * size, R() * size, 1 + R() * 3, 1);
    }
    return { height: h };
  });
}

// Grand feu enamel: almost flat, with slow undulation so reflections aren't CG-perfect.
export function makeEnamel({ size = 512, seed = 23 } = {}) {
  return cached(`enamel:${size}:${seed}`, () => {
    const R = rng(seed);
    const h = canvas(size);
    const hg = h.getContext('2d');
    hg.fillStyle = gray(128);
    hg.fillRect(0, 0, size, size);
    for (let i = 0; i < 70; i++) {
      const x = R() * size;
      const y = R() * size;
      const r = 40 + R() * 120;
      const g2 = hg.createRadialGradient(x, y, 0, x, y, r);
      const v = 128 + (R() - 0.5) * 36;
      g2.addColorStop(0, `rgba(${v | 0},${v | 0},${v | 0},0.25)`);
      g2.addColorStop(1, 'rgba(128,128,128,0)');
      hg.fillStyle = g2;
      hg.beginPath();
      hg.arc(x, y, r, 0, Math.PI * 2);
      hg.fill();
    }
    return { height: h };
  });
}

export function clearTextureCache() {
  cache.clear();
}
