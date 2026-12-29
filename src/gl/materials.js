import * as THREE from 'three';
import { SCRATCHES, smudgeCanvas } from './finish.js';
import { makeBrushed, makeLeather, makeWeave, makeGuilloche, makePerlage, makeGeneva, makeEnamel, heightToNormal } from './texturelab.js';

const bags = []; // §7b: every material bag, so the debug smudge toggle reaches all worlds

const rnd = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function tex(c, { srgb = false, repeat = null, maxAniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = maxAniso;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.needsUpdate = true;
  return t;
}

/* ---------- procedural texture painters ---------- */

function brushCanvas() {
  const [c, g] = canvas(512, 512);
  g.fillStyle = '#8a8a8a';
  g.fillRect(0, 0, 512, 512);
  const r = rnd(7);
  for (let i = 0; i < 1200; i++) {
    const y = r() * 512;
    const v = 110 + Math.floor(r() * 140);
    g.strokeStyle = `rgba(${v},${v},${v},${0.1 + r() * 0.22})`;
    g.lineWidth = 0.4 + r() * 0.9;
    g.beginPath();
    const x0 = r() * 512;
    const len = 80 + r() * 420;
    g.moveTo(x0 - len / 2, y);
    g.lineTo(x0 + len / 2, y + (r() - 0.5) * 0.6);
    g.stroke();
  }
  // §7b edge wear + micro-scratches: hairlines (4-20 px, 0.05-0.12) baked into the existing map
  const w = rnd(19);
  for (let i = 0; i < SCRATCHES; i++) {
    const x = w() * 512, y = w() * 512, len = 4 + w() * 16, a = w() * Math.PI;
    g.strokeStyle = `rgba(70,70,70,${(0.05 + w() * 0.07).toFixed(3)})`;
    g.lineWidth = 0.6 + w() * 0.6;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  return c;
}

function genevaCanvas() {
  const [c, g] = canvas(512, 512);
  const n = 26;
  const step = 512 / n;
  for (let i = 0; i < n; i++) {
    const grad = g.createLinearGradient(0, i * step, 512, i * step + step);
    const tone = 126 + ((i * 37) % 5) * 6;
    grad.addColorStop(0, `rgb(${tone},${tone},${tone})`);
    grad.addColorStop(0.5, `rgb(${tone + 46},${tone + 46},${tone + 46})`);
    grad.addColorStop(1, `rgb(${tone + 6},${tone + 6},${tone + 6})`);
    g.fillStyle = grad;
    g.fillRect(0, i * step - 1, 512, step + 2);
  }
  g.strokeStyle = 'rgba(96,96,96,0.28)';
  g.lineWidth = 1;
  for (let i = 0; i <= n; i++) {
    g.beginPath();
    g.moveTo(0, i * step);
    g.lineTo(512, i * step);
    g.stroke();
  }
  return c;
}

function enamelCanvas() {
  const [c, g] = canvas(1024, 1024);
  g.fillStyle = '#EDE6D6';
  g.fillRect(0, 0, 1024, 1024);
  const r = rnd(33);
  for (let i = 0; i < 3000; i++) {
    const x = r() * 1024;
    const y = r() * 1024;
    const rad = 1 + r() * 2.4;
    g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(60,52,40,0.025)';
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

function polar(g, cx, cy, r, deg) {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function dialPrintCanvas() {
  const [c, g] = canvas(1024, 1024);
  const cx = 512;
  const cy = 512;
  const u = 512 / 0.9; // px per watch unit

  g.strokeStyle = 'rgba(42,38,32,0.8)';
  g.fillStyle = 'rgba(42,38,32,0.82)';
  g.lineCap = 'butt';

  // minute track
  for (let i = 0; i < 60; i++) {
    const a = i * 6;
    const long = i % 5 === 0;
    const [x1, y1] = polar(g, cx, cy, long ? 0.8 * u : 0.86 * u, a);
    const [x2, y2] = polar(g, cx, cy, long ? 0.88 * u : 0.885 * u, a);
    g.lineWidth = long ? 4.5 : 2;
    if (i === 0) g.strokeStyle = 'rgba(176,120,40,0.9)';
    else g.strokeStyle = 'rgba(42,38,32,0.8)';
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  }
  g.strokeStyle = 'rgba(42,38,32,0.35)';
  g.lineWidth = 1.5;
  for (const rr of [0.89, 0.78]) {
    g.beginPath();
    g.arc(cx, cy, rr * u, 0, Math.PI * 2);
    g.stroke();
  }

  // wordmark
  g.fillStyle = 'rgba(42,38,32,0.85)';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '600 44px Georgia, "Times New Roman", serif';
  g.fillText('M E R I D I A N', cx, cy - 0.52 * u);
  g.font = '500 22px "IBM Plex Mono", monospace';
  g.fillStyle = 'rgba(42,38,32,0.72)';
  g.fillText('M É C A N I Q U E  ·  4 2 H', cx, cy - 0.4 * u);

  // small print between centre and sub-dial
  g.font = '400 20px "IBM Plex Mono", monospace';
  g.fillStyle = 'rgba(42,38,32,0.6)';
  g.fillText('21 600 V P H', cx, cy + 0.245 * u);

  // sub-dial ring + ticks + numerals
  const sy = cy + 0.46 * u;
  g.strokeStyle = 'rgba(42,38,32,0.6)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, sy, 0.17 * u, 0, Math.PI * 2);
  g.stroke();
  for (let i = 0; i < 60; i++) {
    const a = i * 6;
    const long = i % 5 === 0;
    const [x1, y1] = polar(g, cx, sy, long ? 0.132 * u : 0.152 * u, a);
    const [x2, y2] = polar(g, cx, sy, 0.168 * u, a);
    g.lineWidth = long ? 2.4 : 1.2;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  }
  g.font = '500 17px "IBM Plex Mono", monospace';
  g.fillStyle = 'rgba(42,38,32,0.7)';
  for (let n = 10; n <= 60; n += 10) {
    const [px, py] = polar(g, cx, sy, 0.108 * u, n * 6);
    g.fillText(String(n), px, py);
  }
  g.fillText('60', ...polar(g, cx, sy, 0.108 * u, 0));
  return c;
}

function leatherCanvases() {
  const W = 1024;
  const H = 256;
  const [c, g] = canvas(W, H);
  const [b, gb] = canvas(W, H);
  g.fillStyle = '#7A4E2E';
  g.fillRect(0, 0, W, H);
  gb.fillStyle = '#808080';
  gb.fillRect(0, 0, W, H);

  const r = rnd(91);
  // pores + fibres
  for (let i = 0; i < 1500; i++) {
    const x = r() * W;
    const y = r() * H;
    const rad = 0.6 + r() * 2.2;
    const dark = r() > 0.45;
    g.fillStyle = dark
      ? `rgba(60,36,20,${0.05 + r() * 0.12})`
      : `rgba(168,118,72,${0.05 + r() * 0.12})`;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
    gb.fillStyle = dark ? 'rgba(40,40,40,0.12)' : 'rgba(210,210,210,0.12)';
    gb.beginPath();
    gb.arc(x, y, rad, 0, Math.PI * 2);
    gb.fill();
  }
  for (let i = 0; i < 500; i++) {
    const x = r() * W;
    const y = r() * H;
    const len = 8 + r() * 26;
    g.strokeStyle = `rgba(${r() > 0.5 ? '52,30,16' : '150,102,62'},0.1)`;
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + len, y + (r() - 0.5) * 4);
    g.stroke();
  }

  // saddle stitches along both edges
  const stitch = (gg) => {
    gg.lineCap = 'round';
    gg.lineWidth = 3;
    gg.strokeStyle = '#D8C7A6';
    gg.setLineDash([14, 9]);
    for (const y of [20, H - 20]) {
      gg.beginPath();
      gg.moveTo(0, y);
      gg.lineTo(W, y);
      gg.stroke();
    }
    gg.setLineDash([]);
  };
  stitch(g);
  // bump: stitches raised + grain
  gb.strokeStyle = '#e8e8e8';
  gb.lineWidth = 4;
  gb.setLineDash([14, 9]);
  for (const y of [20, H - 20]) {
    gb.beginPath();
    gb.moveTo(0, y);
    gb.lineTo(W, y);
    gb.stroke();
  }
  gb.setLineDash([]);

  // edge burnish (darker strip at very edges)
  const eg = g.createLinearGradient(0, 0, 0, H);
  eg.addColorStop(0, 'rgba(40,22,10,0.55)');
  eg.addColorStop(0.08, 'rgba(40,22,10,0)');
  eg.addColorStop(0.92, 'rgba(40,22,10,0)');
  eg.addColorStop(1, 'rgba(40,22,10,0.55)');
  g.fillStyle = eg;
  g.fillRect(0, 0, W, H);

  return [c, b];
}

/* ---------- material set ---------- */

// P0-B: circular graining (perlage) — overlapping discs, each with its own
// concentric brush rings; drives both albedo and roughness.
function perlageCanvas() {
  const [c, g] = canvas(512, 512);
  g.fillStyle = '#a8aeb2';
  g.fillRect(0, 0, 512, 512);
  const step = 18;
  const R = 18;
  for (let row = -1; row * step * 0.86 < 512 + step; row++) {
    for (let col = -1; col * step < 512 + step; col++) {
      const cx = col * step + (row & 1 ? step / 2 : 0);
      const cy = row * step * 0.86;
      for (const ox of [-512, 0, 512]) {
        for (const oy of [-512, 0, 512]) {
          const x = cx + ox;
          const y = cy + oy;
          if (x < -R || x > 512 + R || y < -R || y > 512 + R) continue;
          const grad = g.createRadialGradient(x - R * 0.22, y - R * 0.22, 0, x, y, R);
          grad.addColorStop(0, 'rgba(202,206,209,0.95)');
          grad.addColorStop(0.55, 'rgba(178,183,187,0.9)');
          grad.addColorStop(1, 'rgba(150,156,161,0.85)');
          g.fillStyle = grad;
          g.beginPath();
          g.arc(x, y, R, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = 'rgba(120,126,131,0.22)';
          g.lineWidth = 1;
          g.beginPath();
          g.arc(x, y, R * 0.96, 0, Math.PI * 2);
          g.stroke();
        }
      }
    }
  }
  return c;
}

export function createMaterials(renderer) {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const brushedRough = tex(brushCanvas(), { maxAniso, repeat: [2, 1] });
  // §7b crystal haze: one colour map for the sapphire (clean = white, film = cool grey)
  const smudgeMap = tex(smudgeCanvas(7), { srgb: true, maxAniso });
  const genevaRough = tex(genevaCanvas(), { maxAniso, repeat: [1, 1] });
  const perlageMap = tex(perlageCanvas(), { srgb: true, maxAniso, repeat: [1, 1] });
  const perlageRough = tex(perlageCanvas(), { maxAniso, repeat: [1, 1] });
  const enamelMap = tex(enamelCanvas(), { srgb: true, maxAniso });
  const printMap = tex(dialPrintCanvas(), { srgb: true, maxAniso });
  const [leatherC, grainC] = leatherCanvases();
  const leatherMap = tex(leatherC, { srgb: true, maxAniso, repeat: [3, 1] });
  const leatherBump = tex(grainC, { maxAniso, repeat: [3, 1] });

  // §30 texture lab: Sobel-derived tangent normals from the height canvases
  const brushedN = heightToNormal(makeBrushed({ size: 512 }).height, 1.1);
  const enamelN = heightToNormal(makeEnamel({ size: 256 }).height, 0.5);
  const guillocheN = heightToNormal(makeGuilloche({ size: 1024 }).height, 1.2);
  const perlageN = heightToNormal(makePerlage({ size: 512 }).height, 1.4);
  const genevaN = heightToNormal(makeGeneva({ size: 512 }).height, 1.2);
  const leatherN = heightToNormal(makeLeather({ size: 512 }).height, 2.4);
  const weaveHeight = makeWeave({ size: 256, kind: 'twill' }).height;
  for (const t of [brushedN, enamelN, guillocheN, perlageN, genevaN, leatherN]) {
    if (t) { t.repeat.set(1, 1); t.anisotropy = maxAniso; }
  }
  const cbCanvas = document.createElement('canvas');
  cbCanvas.width = cbCanvas.height = 512;
  const cbg = cbCanvas.getContext('2d');
  const cbTex = (() => {
    try {
      cbg.clearRect(0, 0, 512, 512);
      cbg.translate(256, 256);
      cbg.fillStyle = '#3a3c3b';
      cbg.textAlign = 'center';
      cbg.textBaseline = 'middle';
      const ring = (text, r, a0, dir) => {
        const step = (dir * 2 * Math.PI) / text.length;
        for (let i = 0; i < text.length; i++) {
          cbg.save();
          cbg.rotate(a0 + i * step);
          cbg.translate(0, -r);
          cbg.fillText(text[i], 0, 0);
          cbg.restore();
        }
      };
      cbg.font = '600 26px ui-monospace, monospace';
      ring('MERIDIAN  \u00b7  316L STEEL  \u00b7  SAPPHIRE  \u00b7  ', 196, 0, 1);
      cbg.font = '500 22px ui-monospace, monospace';
      ring('N\u00b0 0281 / 0500  \u00b7  WATER RESISTANT  \u00b7  ', 168, Math.PI, -1);
      const t = new THREE.CanvasTexture(cbCanvas);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      return t;
    } catch {
      return null;
    }
  })();

  const steelBrushed = new THREE.MeshStandardMaterial({
    color: 0xc9cbcc,
    metalness: 1,
    roughness: 0.28,
    roughnessMap: brushedRough,
    normalMap: brushedN || null,
    normalScale: new THREE.Vector2(0.35, 0.35),
    envMapIntensity: 1.25,
  });
  // ponytail: anisotropy only on flank reads best; guarded because it is optional in three.
  if ('anisotropy' in steelBrushed) {
    try {
      steelBrushed.anisotropy = 0.55;
      steelBrushed.anisotropyRotation = Math.PI / 2;
    } catch {
      /* noop */
    }
  }

  const steelPolished = new THREE.MeshStandardMaterial({
    color: 0xdde0e1,
    metalness: 1,
    roughness: 0.05,
    envMapIntensity: 1.55,
  });

  const steelDark = new THREE.MeshStandardMaterial({
    color: 0x1b1f1e,
    metalness: 0.6,
    roughness: 0.6,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xc8a061,
    metalness: 1,
    roughness: 0.24,
    envMapIntensity: 1.3,
  });

  // P0-B: calibre palette — pale gilt bridges, bright brass train, rhodium plate
  const gilt = new THREE.MeshStandardMaterial({
    color: 0xdcbb80,
    metalness: 1,
    roughness: 0.3,
    roughnessMap: genevaRough,
    normalMap: genevaN || null,
    normalScale: new THREE.Vector2(0.6, 0.6),
    envMapIntensity: 1.35,
  });

  const perlage = new THREE.MeshStandardMaterial({
    color: 0xbfc4c7,
    metalness: 1,
    map: perlageMap,
    roughness: 0.4,
    roughnessMap: perlageRough,
    normalMap: perlageN || null,
    normalScale: new THREE.Vector2(0.7, 0.7),
    envMapIntensity: 1.4,
  });

  // bridges: bright rhodium, geneva stripes live in the roughness map only
  const bridge = new THREE.MeshStandardMaterial({
    color: 0xd3d7da,
    metalness: 1,
    roughness: 0.3,
    roughnessMap: genevaRough,
    normalMap: genevaN || null,
    normalScale: new THREE.Vector2(0.8, 0.8),
    envMapIntensity: 1.4,
  });

  const brassPlain = new THREE.MeshStandardMaterial({
    color: 0xe0b872,
    metalness: 1,
    roughness: 0.24,
    envMapIntensity: 1.35,
  });

  const blueSteel = new THREE.MeshStandardMaterial({
    color: 0x3e5a7a,
    metalness: 1,
    roughness: 0.22,
    envMapIntensity: 1.3,
  });

  const enamel = new THREE.MeshPhysicalMaterial({
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    color: 0xede6d6,
    map: enamelMap,
    roughness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    metalness: 0,
    normalMap: enamelN || null,
    normalScale: new THREE.Vector2(0.3, 0.3),
  });

  // §30 dial face: same grand-feu enamel but with a guilloché depth map under the print
  const dialMat = enamel.clone();
  dialMat.normalMap = guillocheN || null;
  dialMat.normalScale = new THREE.Vector2(0.9, 0.9);
  dialMat.roughness = 0.24;

  const dialPrint = new THREE.MeshBasicMaterial({
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    map: printMap,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });

  const sapphire = new THREE.MeshPhysicalMaterial({
    map: smudgeMap,
    color: 0xffffff,
    metalness: 0,
    roughness: 0.02,
    transparent: true,
    opacity: 0.12,
    envMapIntensity: 2.0,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    depthWrite: false,
    // §7a crystal AR: MgF2 coating — violet/blue sheen appears at grazing angles only
    iridescence: 1,
    iridescenceIOR: 1.38,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 420,
  });

  const ruby = new THREE.MeshPhysicalMaterial({
    color: 0x8e1f2a,
    metalness: 0,
    roughness: 0.14,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    emissive: 0x2e0810,
    emissiveIntensity: 0.35,
    envMapIntensity: 1.7,
  });

  const leather = new THREE.MeshStandardMaterial({
    color: 0x7a4e2e,
    map: leatherMap,
    roughness: 0.82,
    roughnessMap: leatherBump,
    normalMap: leatherN || null,
    normalScale: new THREE.Vector2(1.1, 1.1),
    bumpMap: leatherBump,
    bumpScale: 0.01,
    envMapIntensity: 0.9,
    side: THREE.DoubleSide, // ponytail: thin ribbon, no back faces to hide
  });

  // §30 lume compound, stitch thread, caseback engraving, cloth weave
  const lume = new THREE.MeshStandardMaterial({ color: 0xe3ead0, emissive: 0x8ea36a, emissiveIntensity: 0.45, roughness: 0.55, metalness: 0 });
  const stitch = new THREE.MeshStandardMaterial({ color: 0xd9c7a2, roughness: 0.85, metalness: 0 });
  const weave = new THREE.MeshStandardMaterial({ color: 0x777066, roughness: 0.92, metalness: 0, normalMap: heightToNormal(weaveHeight, 1.6), normalScale: new THREE.Vector2(1, 1) });
  const casebackPrint = new THREE.MeshBasicMaterial({ map: cbTex, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

  const rehautMat = enamel.clone();
  rehautMat.side = THREE.DoubleSide;
  rehautMat.color.set(0xe2d9c6);

  const mats = {
    steelBrushed,
    steelPolished,
    steelDark,
    brass,
    brassPlain,
    gilt,
    bridge,
    perlage,
    blueSteel,
    enamel,
    rehautMat,
    dialPrint,
    sapphire,
    ruby,
    leather,
    dialMat,
    lume,
    stitch,
    weave,
    casebackPrint,
  };
  const textures = [
    brushedRough,
    smudgeMap,
    genevaRough,
    perlageMap,
    perlageRough,
    enamelMap,
    printMap,
    leatherMap,
    leatherBump,
    ...[brushedN, enamelN, guillocheN, perlageN, genevaN, leatherN, weave.normalMap, cbTex].filter(Boolean),
  ];

  bags.push({ mats, smudgeMap });
  return {
    mats,
    textures,
    dispose() {
      for (const m of Object.values(mats)) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}

// §7b audit hook: the smudge gate compares a capture with the haze on and off
export function setSmudge(on) {
  for (const b of bags) {
    b.mats.sapphire.map = on ? b.smudgeMap : null;
    b.mats.sapphire.needsUpdate = true;
  }
}
