import * as THREE from 'three';
import { createWatch } from '../watch.js';
import { makeGear, makeHand, makeBridge } from '../shapes.js';
import { sweep6 } from '../../core/horology.js';

const TAU = Math.PI * 2;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function wrap(base, id, texs, update) {
  return {
    id,
    root: base.root,
    update(state) {
      base.update(state);
      update(state);
    },
    stats: base.stats, // §31b debug surface (watch.*)
    reg: base.reg,
    refs: base.refs,
    dispose() {
      base.dispose();
      texs.forEach((t) => t.dispose());
    },
  };
}

// §8b: front-exploded calibres (Orbit/Split/Veil) keep the calibre seated behind the closed
// exhibition caseback — only their own module parts lift toward the camera.
function seatMovement(base) {
  const { refs } = base;
  for (const o of [refs.rotorG, refs.plateG, refs.barrelG, refs.palletG, refs.balanceG, refs.click]) {
    base.reg(o, [0, 0, 0]);
  }
  for (const k of Object.keys(refs.gears)) base.reg(refs.gears[k], [0, 0, 0]);
  for (const g of refs.bridgesG.children) base.reg(g, [0, 0, 0]);
}

/* ================= 02 DEPTH — diver, numbered bezel, lume, depth gauge ================= */
// discard fragments inside an NDC rect (used to keep scene props off the text block)
export function clipNdc(mat, clip) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uClip = clip;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vNdc;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvNdc = gl_Position.xy / gl_Position.w;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec4 uClip;\nvarying vec2 vNdc;')
      .replace('#include <clipping_planes_fragment>', 'float clipD = max(max(uClip.x - vNdc.x, vNdc.x - uClip.z), max(uClip.y - vNdc.y, vNdc.y - uClip.w));\nif (clipD < 0.0) discard;\ndiffuseColor.a *= smoothstep(0.0, 0.14, clipD);\n#include <clipping_planes_fragment>');
  };
}

export function createDepth(mats) {
  const base = createWatch(mats, { model: 'depth' });
  const root = base.root;
  const texs = [];

  // bezel insert: ceramic ring with 60-minute scale + lume pip (procedural canvas)
  // light grey base so the Studio can tint the insert by material.color (V2.17)
  const bezelTex = canvasTex(512, 512, (g) => {
    g.fillStyle = '#c8ccd0';
    g.fillRect(0, 0, 512, 512);
    g.translate(256, 256);
    g.strokeStyle = '#f4f7fa';
    g.fillStyle = '#f4f7fa';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i < 60; i++) {
      const a = -Math.PI / 2 + (i / 60) * TAU;
      const major = i % 5 === 0;
      g.lineWidth = major ? 4.5 : 2.2;
      const r1 = major ? 222 : 232;
      g.beginPath();
      g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      g.lineTo(Math.cos(a) * 250, Math.sin(a) * 250);
      g.stroke();
      if (major && i > 0) {
        g.save();
        g.translate(Math.cos(a) * 208, Math.sin(a) * 208);
        g.rotate(a + Math.PI / 2);
        g.font = 'bold 40px sans-serif';
        g.fillText(String(i), 0, 0);
        g.restore();
      }
    }
    // lume triangle pip at 12
    g.beginPath();
    g.moveTo(0, -252);
    g.lineTo(-15, -218);
    g.lineTo(15, -218);
    g.closePath();
    g.fillStyle = '#a8f5d6';
    g.fill();
  });
  texs.push(bezelTex);
  const bezelG = new THREE.Group();
  const bezelMat = new THREE.MeshStandardMaterial({
    map: bezelTex, color: 0x101d2a, roughness: 0.18, metalness: 0.25,
  });
  const bezelRing = new THREE.Mesh(
    new THREE.RingGeometry(0.8, 0.99, 96),
    bezelMat
  );
  bezelRing.position.z = 0.318;
  bezelG.add(bezelRing);
  root.add(bezelG);
  root.userData.bezelMat = bezelMat;

  // lume bars on the indices + hands (emissive driven by `lume`)
  const lumeMat = new THREE.MeshStandardMaterial({
    color: 0xd6ffe9, emissive: 0x2bdc8c, emissiveIntensity: 0.2, roughness: 0.5,
    toneMapped: false, // §34: self-luminous — ACES washed the green to pale mint (g/r 1.33) at night
  });
  const idxGeo = new THREE.BoxGeometry(0.046, 0.14, 0.012);
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * TAU;
    for (const dx of h === 0 ? [-0.05, 0.05] : [0]) {
      const m = new THREE.Mesh(idxGeo, lumeMat);
      m.position.set(Math.sin(a) * 0.72 + dx, Math.cos(a) * 0.72, 0.246);
      m.rotation.z = -a;
      root.add(m);
    }
  }
  const hourGeo = new THREE.BoxGeometry(0.034, 0.4, 0.01);
  hourGeo.translate(0, 0.22, 0);
  const hourLume = new THREE.Mesh(hourGeo, lumeMat);
  hourLume.position.z = 0.27;
  root.add(hourLume);
  const minGeo = new THREE.BoxGeometry(0.026, 0.62, 0.01);
  minGeo.translate(0, 0.33, 0);
  const minLume = new THREE.Mesh(minGeo, lumeMat);
  minLume.position.z = 0.282;
  root.add(minLume);

  // depth gauge subdial at 9 o'clock (0–300 m)
  const gaugeTex = canvasTex(256, 256, (g) => {
    g.fillStyle = '#0b131c';
    g.fillRect(0, 0, 256, 256);
    g.translate(128, 128);
    g.strokeStyle = '#dce9f7';
    g.fillStyle = '#dce9f7';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i <= 15; i++) {
      const a = -Math.PI * 0.75 + (i / 15) * Math.PI * 1.5;
      const major = i % 5 === 0;
      g.lineWidth = major ? 3.4 : 1.6;
      g.beginPath();
      g.moveTo(Math.cos(a) * (major ? 74 : 86), Math.sin(a) * (major ? 74 : 86));
      g.lineTo(Math.cos(a) * 104, Math.sin(a) * 104);
      g.stroke();
      if (major) {
        g.font = 'bold 22px sans-serif';
        g.fillText(String(i * 20), Math.cos(a) * 56, Math.sin(a) * 56);
      }
    }
  });
  texs.push(gaugeTex);
  const gauge = new THREE.Mesh(
    new THREE.CircleGeometry(0.16, 48),
    new THREE.MeshStandardMaterial({ map: gaugeTex, roughness: 0.4 })
  );
  gauge.position.set(-0.44, 0, 0.2165);
  root.add(gauge);
  const gaugeRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.01, 8, 40), mats.steelPolished);
  gaugeRing.position.set(-0.44, 0, 0.218);
  root.add(gaugeRing);
  const ghGeo = new THREE.BoxGeometry(0.02, 0.12, 0.01);
  ghGeo.translate(0, 0.045, 0);
  const gaugeHand = new THREE.Mesh(ghGeo, mats.brassPlain);
  gaugeHand.position.set(-0.44, 0, 0.228);
  root.add(gaugeHand);

  // water surface plane (descends over the crystal during the descent chapter)
  const caustic = canvasTex(256, 256, (g) => {
    g.fillStyle = '#1f5e8c';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 46; i++) {
      const x = (i * 97) % 256;
      const y = (i * 151) % 256;
      const r = 12 + ((i * 37) % 26);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(180,225,255,0.55)');
      gr.addColorStop(1, 'rgba(120,190,240,0)');
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // radial alpha mask so the plane never shows a hard rectangular edge
    g.globalCompositeOperation = 'destination-in';
    const mask = g.createRadialGradient(128, 128, 8, 128, 128, 128);
    mask.addColorStop(0, 'rgba(0,0,0,1)');
    mask.addColorStop(0.55, 'rgba(0,0,0,0.7)');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = mask;
    g.fillRect(0, 0, 256, 256);
  });
  texs.push(caustic);
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 4.2),
    new THREE.MeshBasicMaterial({
      map: caustic, color: 0x4f9fd8, transparent: true, opacity: 0.42,
      depthWrite: false, side: THREE.DoubleSide,
    })
  );
  water.position.z = 0.42;
  water.visible = false;
  const waterClip = { value: new THREE.Vector4(2, 2, -2, -2) }; // NDC rect kept water-free (text block)
  clipNdc(water.material, waterClip);
  root.add(water);
  root.userData.depth = { waterClip };

  // rising bubbles
  const N = 140;
  const bp = new Float32Array(N * 3);
  let s = 7;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < N; i++) {
    bp[i * 3] = (rnd() - 0.5) * 1.9;
    bp[i * 3 + 1] = (rnd() - 0.5) * 2.6;
    bp[i * 3 + 2] = 0.4 + (rnd() - 0.5) * 0.7;
  }
  const bgeo = new THREE.BufferGeometry();
  bgeo.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const bubbles = new THREE.Points(bgeo, new THREE.PointsMaterial({
    color: 0xcfeaff, size: 0.032, transparent: true, opacity: 0.7, depthWrite: false,
  }));
  bubbles.visible = false;
  clipNdc(bubbles.material, waterClip);
  root.add(bubbles);
  const dr = base.refs;
  // offsets pushed sideways (not just back) so the stack clears the case silhouette: from the ch3
  // front camera the cover, gasket, rotor and bridges read as a parts tray beside the dial
  base.reg(dr.cbCover, [1.65, -0.35, -0.35], 'explode-cover');
  base.reg(dr.cbScrews, [1.65, -0.35, -0.5], 'explode-cover-screws');
  base.reg(dr.cbGasket, [1.5, -0.3, -0.3], 'explode-gasket');
  base.reg(dr.rotorG, [1.55, 0.5, -0.4], 'explode-rotor');
  const drB = [[1.25, 0.35, -0.3], [1.35, 0.25, -0.35], [1.45, 0.15, -0.4], [1.55, 0.05, -0.45]];
  dr.bridgesG.children.forEach((g, i) => base.reg(g, drB[i % 4], 'explode-bridges'));
  const drG = { barrel: [1.1, 0.3, -0.25], center: [1.2, 0.2, -0.3], third: [1.3, 0.1, -0.35], fourth: [1.4, 0.0, -0.4], escape: [1.5, -0.1, -0.45] };
  for (const k in drG) if (dr.gears[k]) base.reg(dr.gears[k], drG[k], 'explode-gears');

  let lastT = 0;

  return wrap(base, 'depth', texs, (st) => {
    bezelG.rotation.z = -((st.bezelDeg || 0) * Math.PI) / 180;
    lumeMat.emissiveIntensity = st.lume ?? 0.2;
    const w = st.watchSeconds || 0;
    hourLume.rotation.z = -((w % 43200) / 43200) * TAU;
    minLume.rotation.z = -((w % 3600) / 3600) * TAU;
    gaugeHand.rotation.z = -(-Math.PI * 0.75 + Math.min(1, (st.depthM || 0) / 300) * Math.PI * 1.5);

    const wt = st.waterT || 0;
    water.visible = wt > 0.002 && wt < 0.998;
    water.position.y = 1.75 - 1.9 * wt;
    water.material.opacity = 0.42 + 0.1 * Math.sin((st.time || 0) * 1.7);

    bubbles.visible = wt > 0.05;
    if (bubbles.visible) {
      const dt = Math.min(0.05, Math.max(0, (st.time || 0) - lastT));
      const arr = bgeo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        arr[i * 3 + 1] += dt * (0.5 + (i % 7) * 0.08);
        if (arr[i * 3 + 1] > 1.4) arr[i * 3 + 1] = -1.4;
      }
      bgeo.attributes.position.needsUpdate = true;
    }
    lastT = st.time || 0;
  });
}

/* ================= 03 ORBIT — moonphase aperture, star dome ================= */
export function createOrbit(mats) {
  const base = createWatch(mats, { model: 'orbit' });
  const root = base.root;
  const texs = [];

  const cover = new THREE.Mesh(
    (() => {
      const sh = new THREE.Shape();
      sh.absarc(0, 0, 0.895, 0, TAU, false);
      const hole = new THREE.Path();
      hole.absarc(0, -0.44, 0.175, 0, TAU, true);
      sh.holes.push(hole);
      return new THREE.ShapeGeometry(sh, 64);
    })(),
    new THREE.MeshPhysicalMaterial({
      color: 0x0a1330, roughness: 0.22, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08,
    })
  );
  cover.position.z = 0.2235;
  root.add(cover);
  // §34: Orbit's dial is this cover, so Studio's dial variant must tint it directly
  root.userData.dialMat = cover.material;
  root.userData.dialHex = 0x0a1330;

  // moonphase disc (2 cream moons + stars), rotates behind the aperture
  const moonTex = canvasTex(256, 256, (g) => {
    g.fillStyle = '#070b18';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#dfe6f5';
    for (let i = 0; i < 60; i++) {
      const x = (i * 73) % 256;
      const y = (i * 191) % 256;
      g.globalAlpha = 0.3 + ((i * 13) % 7) / 10;
      g.fillRect(x, y, 2, 2);
    }
    g.globalAlpha = 1;
    for (const [x, y] of [[128, 78], [128, 178]]) {
      const gr = g.createRadialGradient(x - 14, y - 16, 4, x, y, 46);
      gr.addColorStop(0, '#fffaf0');
      gr.addColorStop(0.7, '#e6d9b8');
      gr.addColorStop(1, '#a89a78');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, 44, 0, TAU);
      g.fill();
    }
  });
  texs.push(moonTex);
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.178, 48),
    new THREE.MeshBasicMaterial({ map: moonTex })
  );
  moonDisc.position.set(0, -0.44, 0.2185);
  root.add(moonDisc);

  // night sky dome + stars + big moon behind (visible in sky/aperture chapters)
  const domeTex = canvasTex(256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#0a0f26');
    gr.addColorStop(0.6, '#101a3c');
    gr.addColorStop(1, '#060916');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
  });
  texs.push(domeTex);
  const skyMat = new THREE.MeshBasicMaterial({
    map: domeTex, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 24), skyMat);
  dome.userData.bg = true;
  root.add(dome);

  const SN = 1200;
  const sp = new Float32Array(SN * 3);
  let s2 = 11;
  const rnd2 = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
  for (let i = 0; i < SN; i++) {
    const u = rnd2() * 2 - 1;
    const th = rnd2() * TAU;
    const r = 8.2 + rnd2() * 0.5;
    const q = Math.sqrt(1 - u * u);
    sp[i * 3] = Math.cos(th) * q * r;
    sp[i * 3 + 1] = u * r;
    sp[i * 3 + 2] = Math.sin(th) * q * r;
  }
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xeaf0ff, size: 0.075, transparent: true, opacity: 0, depthWrite: false,
  });
  const starClip = { value: new THREE.Vector4(2, 2, -2, -2) }; // NDC rect kept star-free (text block)
  clipNdc(starMat, starClip);
  const stars = new THREE.Points(sgeo, starMat);
  root.add(stars);

  const bigMoonTex = canvasTex(256, 256, (g) => {
    const gr = g.createRadialGradient(100, 96, 10, 128, 128, 128);
    gr.addColorStop(0, '#fffdf2');
    gr.addColorStop(0.72, '#e4dcc2');
    gr.addColorStop(1, '#9d947a');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(150,140,115,0.35)';
    for (let i = 0; i < 16; i++) {
      const x = (i * 71) % 240 + 8;
      const y = (i * 137) % 240 + 8;
      g.beginPath();
      g.arc(x, y, 6 + ((i * 13) % 14), 0, TAU);
      g.fill();
    }
  });
  texs.push(bigMoonTex);
  const moonMat = new THREE.MeshBasicMaterial({ map: bigMoonTex, transparent: true, opacity: 0 });
  const bigMoon = new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 16), moonMat);
  bigMoon.userData.bg = true;
  bigMoon.position.set(2.6, 1.5, -6.4);
  root.add(bigMoon);

  // 59-tooth moonphase cam + drive wheel + lever on the back
  const cam = new THREE.Mesh(makeGear(59, 0.33, 0.012, 0.008, 0.14), mats.gilt);
  cam.position.set(-0.1, -0.08, -0.345);
  cam.name = 'moonphase-cam';
  root.add(cam);
  const moonGear = new THREE.Mesh(makeGear(36, 0.2, 0.01, 0.01, 0.05), mats.brassPlain);
  moonGear.position.set(0.34, -0.3, -0.26);
  moonGear.name = 'moonphase-gear';
  root.add(moonGear);
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.045, 0.02), mats.steelPolished);
  lever.position.set(-0.36, -0.3, -0.34);
  lever.rotation.z = 0.55;
  lever.name = 'moonphase-lever';
  root.add(lever);

  // §31b: the cover is Orbit's dial face — hide the shared enamel dial under it so the
  // exploded stack reads as dial > moon discs > cam > lever, not a second cream dial.
  root.traverse((o) => {
    if (o.isMesh && ['dial', 'dialPrint'].includes(o.name)) o.visible = false;
  });
  // §8b orbit-3: moonphase module lays out toward the front (exhibition back stays shut)
  seatMovement(base);
  base.reg(cover, [0.8, 0.32, 0.85], 'explode-moonphase-dial');
  base.reg(moonDisc, [-0.3, 0.1, 0.55], 'explode-moonphase');
  base.reg(moonGear, [0.1, 0.15, 0.85], 'explode-moonphase');
  base.reg(cam, [-0.35, 0.15, 0.9], 'explode-moonphase');
  base.reg(lever, [-0.6, 0.05, 0.8], 'explode-moonphase');

  root.userData.orbit = { starClip, bigMoon };

  return wrap(base, 'orbit', texs, (st) => {
    const mt = st.moonT || 0;
    moonDisc.rotation.z = -mt * TAU;
    // §32.1 orbit-3: the 59-tooth cam advances in whole-tooth steps (camTurns is quantised)
    cam.rotation.z = -(st.camTurns ?? mt) * TAU;
    moonGear.rotation.z = (st.camTurns ?? mt) * TAU * (36 / 59); // drives the cam through its teeth
    lever.rotation.z = 0.55 + Math.sin(mt * TAU * 29.5) * 0.05;
    const k = st.stars ?? 0;
    skyMat.opacity = 0.92 * k;
    dome.visible = k > 0.01;
    starMat.opacity = 0.9 * k;
    stars.visible = k > 0.01;
    moonMat.opacity = k;
    bigMoon.visible = k > 0.01;
    stars.rotation.y = (st.time || 0) * 0.01;
  });
}

/* ================= 04 SPLIT — chronograph, 2 pushers, 2 registers, sweep ================= */
export function createSplit(mats) {
  const base = createWatch(mats, { model: 'split' });
  const root = base.root;
  const texs = [];

  const mkPusher = (ang) => {
    const g = new THREE.Group();
    g.name = 'pusher';
    g.rotation.z = -ang;
    g.position.set(Math.sin(ang) * 1.03, Math.cos(ang) * 1.03, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.16, 20), mats.steelPolished);
    stem.position.y = 0.05;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.09, 24), mats.steelPolished);
    cap.position.y = 0.15;
    g.add(stem, cap);
    root.add(g);
    return { g, cap, ang };
  };
  const pt = mkPusher(Math.PI / 3);
  const pb = mkPusher(-Math.PI / 3);
  const pushTop = pt.cap;
  const pushBot = pb.cap;

  // §31b column wheel: 8 polished-steel columns on a gilt star wheel + chrono bridge + clutch
  const colG = new THREE.Group();
  colG.name = 'column-wheel';
  colG.position.set(0.4, 0.32, -0.31);
  const colDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 32), mats.gilt);
  colDisc.rotation.x = Math.PI / 2;
  colG.add(colDisc);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 10), mats.steelPolished);
    col.rotation.x = Math.PI / 2;
    col.position.set(Math.cos(a) * 0.105, Math.sin(a) * 0.105, 0.02);
    col.name = 'column';
    colG.add(col);
  }
  const colScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12), mats.blueSteel);
  colScrew.rotation.x = Math.PI / 2;
  colScrew.position.z = 0.03;
  colScrew.name = 'screw';
  colG.add(colScrew);
  root.add(colG);
  const chronoBridge = new THREE.Mesh(makeBridge(0.56, 0.17), mats.bridge);
  chronoBridge.position.set(0.36, 0.3, -0.35);
  chronoBridge.rotation.z = -0.35;
  chronoBridge.name = 'chrono-bridge';
  root.add(chronoBridge);
  const clutchG = new THREE.Group();
  clutchG.name = 'clutch';
  clutchG.position.set(-0.24, 0.3, -0.28);
  const clutchCog = new THREE.Mesh(makeGear(20, 0.11, 0.01, 0.007, 0.035), mats.brassPlain);
  clutchCog.rotation.x = Math.PI / 2;
  clutchCog.position.z = -0.0;
  clutchG.add(clutchCog);
  const clutchArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.016), mats.steelPolished);
  clutchArm.position.set(0.13, 0.02, 0.02);
  clutchArm.rotation.z = 0.35;
  clutchG.add(clutchArm);
  root.add(clutchG);
  // §8b split-3: column wheel, chrono bridge, clutch and both pump pushers rise from the dial
  seatMovement(base);
  base.reg(colG, [0.15, -0.1, 1.0], 'explode-columnwheel');
  base.reg(chronoBridge, [0.05, 0.15, 0.78], 'explode-columnwheel');
  base.reg(clutchG, [0.3, 0.1, 0.85], 'explode-columnwheel');
  base.reg(pt.g, [Math.sin(pt.ang) * 0.5, Math.cos(pt.ang) * 0.3, 0.85], 'explode-pushers');
  base.reg(pb.g, [Math.sin(pb.ang) * 0.5, Math.cos(pb.ang) * 0.3, 0.85], 'explode-pushers');

  const subTex = (label) =>
    canvasTex(256, 256, (g) => {
      g.fillStyle = '#f2eee2';
      g.fillRect(0, 0, 256, 256);
      g.translate(128, 128);
      g.strokeStyle = '#17181a';
      g.fillStyle = '#17181a';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (let i = 0; i < 60; i++) {
        const a = -Math.PI / 2 + (i / 60) * TAU;
        const major = i % 5 === 0;
        g.lineWidth = major ? 3.4 : 1.4;
        g.beginPath();
        g.moveTo(Math.cos(a) * (major ? 86 : 96), Math.sin(a) * (major ? 86 : 96));
        g.lineTo(Math.cos(a) * 112, Math.sin(a) * 112);
        g.stroke();
        if (i % 10 === 0) {
          const n = i === 0 ? 30 : i / 2;
          g.font = 'bold 20px sans-serif';
          g.fillText(String(n), Math.cos(a) * 68, Math.sin(a) * 68);
        }
      }
      g.font = 'bold 16px sans-serif';
      g.fillText(label, 0, 36);
    });
  const t30 = subTex('30');
  const tSec = subTex('60');
  texs.push(t30, tSec);
  const regMat = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 });
  const reg30 = new THREE.Mesh(new THREE.CircleGeometry(0.195, 48), regMat(t30));
  reg30.position.set(0.42, 0.04, 0.2165);
  root.add(reg30);
  const regS = new THREE.Mesh(new THREE.CircleGeometry(0.195, 48), regMat(tSec));
  regS.position.set(-0.42, 0.04, 0.2165);
  root.add(regS);

  const bar = (len, w, mat) => {
    const geo = new THREE.BoxGeometry(w, len, 0.01);
    geo.translate(0, len * 0.36, 0);
    return new THREE.Mesh(geo, mat);
  };
  const h30 = bar(0.17, 0.018, mats.blueSteel);
  h30.position.set(0.42, 0.04, 0.23);
  root.add(h30);
  const hSec = bar(0.17, 0.018, mats.blueSteel);
  hSec.position.set(-0.42, 0.04, 0.23);
  root.add(hSec);

  // central brass sweep hand
  const sweep = new THREE.Mesh(makeHand(0.82, 0.16, 0.028), mats.gilt);
  sweep.position.z = 0.272;
  root.add(sweep);

  return wrap(base, 'split', texs, (st) => {
    const ch = st.chrono || 0;
    sweep.rotation.z = -(sweep6(ch) / 60) * TAU; // §29: 6 beats / s like a 21,600 vph chrono
    h30.rotation.z = -(ch / 1800) * TAU;
    hSec.rotation.z = -(((st.watchSeconds || 0) % 60) / 60) * TAU;
    pushTop.position.y = 0.15 - 0.07 * (st.pushTop || 0); // §7a pump-pusher travel
    pushBot.position.y = 0.15 - 0.07 * (st.pushBottom || 0);
    // column wheel turns one column per elapsed chrono minute while exploded
    colG.rotation.z = -((st.chrono || 0) / 60) * (TAU / 8);
    clutchG.rotation.z = 0.2 * Math.sin((st.chrono || 0) * 0.05);
  });
}

/* ================= 05 VEIL — open-worked skeleton, balance at 7, chapter ring ================= */
export function createVeil(mats) {
  const base = createWatch(mats, { model: 'veil' });
  const root = base.root;
  root.traverse((o) => {
    if (o.isMesh && ['dial', 'dialPrint', 'plate'].includes(o.name)) o.visible = false;
  });
  const texs = [];

  // open-worked main plate: 4 big apertures + a window on the balance
  const plateSh = new THREE.Shape();
  plateSh.absarc(0, 0, 0.84, 0, TAU, false);
  const holes = [
    [0.04, 0.36, 0.27], [0.36, -0.22, 0.25], [-0.3, -0.06, 0.2],
    [-0.06, 0.06, 0.0], [-0.46, -0.33, 0.26], [0.2, -0.5, 0.0],
  ];
  for (const [x, y, r] of holes) {
    if (r < 0.05) continue;
    const h = new THREE.Path();
    h.absarc(x, y, r, 0, TAU, true);
    plateSh.holes.push(h);
  }
  const plate = new THREE.Mesh(new THREE.ShapeGeometry(plateSh, 48), mats.perlage);
  plate.position.z = -0.062;
  root.add(plate);

  // thin chapter ring: minute track + baton indices
  const ringTex = canvasTex(512, 512, (g) => {
    g.fillStyle = '#f4f2ec';
    g.fillRect(0, 0, 512, 512);
    g.translate(256, 256);
    g.strokeStyle = '#141513';
    g.fillStyle = '#141513';
    for (let i = 0; i < 60; i++) {
      const a = -Math.PI / 2 + (i / 60) * TAU;
      g.lineWidth = i % 5 === 0 ? 5 : 2;
      g.beginPath();
      g.moveTo(Math.cos(a) * 226, Math.sin(a) * 226);
      g.lineTo(Math.cos(a) * 250, Math.sin(a) * 250);
      g.stroke();
    }
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * TAU - Math.PI / 2;
      for (const dx of h === 0 ? [-13, 13] : [0]) {
        g.save();
        g.translate(Math.cos(a) * 237 + dx * Math.cos(a + Math.PI / 2), Math.sin(a) * 237 + dx * Math.sin(a + Math.PI / 2));
        g.rotate(a + Math.PI / 2);
        g.fillRect(-7, -12, 14, 24);
        g.restore();
      }
    }
  });
  texs.push(ringTex);
  const chapter = new THREE.Mesh(
    new THREE.RingGeometry(0.79, 0.9, 96),
    new THREE.MeshStandardMaterial({ map: ringTex, roughness: 0.55 })
  );
  chapter.position.z = 0.205;
  root.add(chapter);

  // §8b veil-3: watchmaker tray — skeleton plate eases back, bridges, train, escapement and
  // balance lift forward together, chapter ring floats ahead of them. Exhibition back stays shut.
  seatMovement(base);
  base.reg(plate, [0, 0, -0.25], 'explode-skeleton');
  base.reg(chapter, [0, 0, 0.55], 'explode-skeleton');
  base.reg(base.refs.gears.escape, [0, -0.1, 0.62], 'explode-escapement');
  base.reg(base.refs.palletG, [-0.1, 0.05, 0.7], 'explode-escapement');
  base.reg(base.refs.balanceG, [0.18, 0.26, 1.05], 'explode-balance');
  base.reg(base.refs.gears.fourth, [0.05, 0.22, 0.5], 'explode-gears');
  base.reg(base.refs.gears.third, [-0.25, 0.2, 0.55], 'explode-gears');
  base.reg(base.refs.gears.center, [0.15, -0.2, 0.6], 'explode-gears');
  base.reg(base.refs.barrelG, [0.3, 0.2, 0.45], 'explode-gears');
  const bSlides = [[0, 0.45, 0.95], [-0.42, 0.05, 1.0], [0.05, -0.42, 1.05], [-0.3, 0.2, 1.12]];
  base.refs.bridgesG.children.forEach((g, i) => base.reg(g, bSlides[i % 4], 'explode-bridges'));

  // §32.1 veil-3: the open-worked plate eases back and the ring lifts so the escapement shows
  return wrap(base, 'veil', texs, (st) => {
    const sk = st.skeleton || 0;
    const ex = st.explode || 0;
    plate.position.z = -0.062 - 0.075 * sk - 0.25 * ex;
    chapter.position.z = 0.205 + 0.03 * sk + 0.55 * ex;
    plate.rotation.z = 0.06 * sk;
  });
}
