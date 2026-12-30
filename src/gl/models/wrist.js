import * as THREE from 'three';
import { makeWeave, makeSkin, heightToNormal } from '../texturelab.js';

// V2.19 / §28 Coda: tailored sleeve + shirt cuff + warm forearm, strap wrap with
// keepers riding the curve and a tang clasp seated on the strap. Fully procedural.
// §34: anatomical forearm loft (styloid, tendon ridge, crease, strap compression),
// skin sheen + pore normals, cuff placket/button/buttonhole, sleeve creases + lining,
// strap bevel + stitching.
const ZC = -0.95; // wrist centre depth: front surface ≈ -0.35 (watch caseback)
const A = 1.3, B = 0.78; // strap centreline ellipse (Y, Z)
const LUG_Y = 1.1, LUG_Z = -0.02;
const FIELD_OUT = new THREE.Color().setRGB(0xef / 255, 0xea / 255, 0xe0 / 255);

const s01 = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const gauss = (v, s) => Math.exp(-(v * v) / (2 * s * s));
const wrapA = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

function clothBump() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 256, 256);
  let seed = 17;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = 0; i < 900; i++) {
    const v = 90 + Math.floor(rnd() * 90);
    g.strokeStyle = `rgba(${v},${v},${v},0.38)`;
    g.lineWidth = 0.6 + rnd() * 1.2;
    const y = rnd() * 256;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y + (rnd() - 0.5) * 3);
    g.stroke();
  }
  for (let i = -256; i < 512; i += 6) {
    const v = 80 + Math.floor(rnd() * 100);
    g.strokeStyle = `rgba(${v},${v},${v},0.38)`;
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + 256, 256);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4);
  return t;
}

export function createWrist(mats, { reduced = false } = {}) {
  const root = new THREE.Group();
  const bump = clothBump();
  // §30 cloth: Sobel normals from the weave height maps (twill for wool, plain for cotton)
  const twillN = heightToNormal(makeWeave({ size: 256, kind: 'twill' }).height, 1.8);
  const cottonN = heightToNormal(makeWeave({ size: 256, kind: 'cotton' }).height, 1.4);
  for (const t of [twillN, cottonN]) if (t) { t.repeat.set(6, 3); t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  // §34 skin: pores + fine creases as a Sobel normal map
  const skinN = heightToNormal(makeSkin({ size: 256 }).height, 1.5);
  if (skinN) { skinN.wrapS = skinN.wrapT = THREE.RepeatWrapping; skinN.repeat.set(5, 9); }

  /* ---- §34 warm forearm: anatomical loft, taper 0.98 → 1.25, length 5.15 ---- */
  const AX0 = -1.45, AX1 = 3.70, NA = 64, NR = 96;
  const armPos = new Float32Array((NA + 1) * (NR + 1) * 3);
  const armUv = new Float32Array((NA + 1) * (NR + 1) * 2);
  const armIdx = [];
  for (let i = 0; i <= NA; i++) {
    const x = AX0 + (AX1 - AX0) * (i / NA);
    // §34 ronde 2 (P1-D): the forearm stays well inside the cuff/sleeve bore (was 1.25 → poked through)
    const taper = x <= 0 ? 0.98 + 0.02 * s01((x - AX0) / -AX0) : 1 + 0.10 * s01(x / AX1);
    const ax = Math.abs(x);
    const under = 1 - s01((ax - 0.30) / 0.13); // compressed under the strap band
    const edge = gauss(ax - 0.45, 0.06); // skin pushed up at the strap edges
    for (let j = 0; j <= NR; j++) {
      const ang = (j / NR) * Math.PI * 2;
      let r = 1 - 0.016 * under + 0.012 * edge;
      r += 0.052 * gauss(x + 0.88, 0.26) * gauss(wrapA(ang - 0.95), 0.32); // ulnar styloid
      r += 0.030 * gauss(x - 1.55, 0.95) * gauss(wrapA(ang - 0.52), 0.26); // tendon ridge
      r -= 0.016 * gauss(x + 0.62, 0.055) * (0.35 + 0.65 * Math.max(0, Math.cos(ang))); // wrist crease
      const o = (i * (NR + 1) + j) * 3;
      armPos[o] = x;
      armPos[o + 1] = Math.sin(ang) * 1.23 * taper * r;
      armPos[o + 2] = ZC + Math.cos(ang) * 0.60 * taper * r;
      const q = (i * (NR + 1) + j) * 2;
      armUv[q] = (j / NR) * 3;
      armUv[q + 1] = x * 1.7;
    }
  }
  for (let i = 0; i < NA; i++) {
    for (let j = 0; j < NR; j++) {
      const a = i * (NR + 1) + j, b = a + NR + 1;
      armIdx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const armGeo = new THREE.BufferGeometry();
  armGeo.setAttribute('position', new THREE.BufferAttribute(armPos, 3));
  armGeo.setAttribute('uv', new THREE.BufferAttribute(armUv, 2));
  armGeo.setIndex(armIdx);
  armGeo.computeVertexNormals();
  armGeo.computeBoundingBox();
  armGeo.computeBoundingSphere();

  const armMat = new THREE.MeshPhysicalMaterial({
    color: 0xb9896c,
    roughness: 0.56,
    metalness: 0,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xe8c3a6),
    sheenRoughness: 0.6,
    normalMap: skinN || null,
    normalScale: new THREE.Vector2(0.45, 0.45),
    bumpMap: bump || null,
    bumpScale: 0.003,
  });
  // §34: colour variation (redder under the strap, lighter on the back of the wrist) and the
  // contact occlusion under the strap band, the caseback and the cuff mouth.
  armMat.onBeforeCompile = (sh) => {
    sh.uniforms.uField = { value: FIELD_OUT };
    sh.vertexShader = 'varying vec3 vWPos;\nvarying vec3 vWN;\nvarying float vAxial;\n' + sh.vertexShader
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvWN = normalize(mat3(modelMatrix) * objectNormal);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAxial = position.x;\nvWPos = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = 'uniform vec3 uField;\nvarying vec3 vWPos;\nvarying vec3 vWN;\nvarying float vAxial;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
  float band = 1.0 - smoothstep(0.30, 0.54, abs(vAxial));
  float top = clamp(vWN.z, 0.0, 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, 0.93, 0.91), band * 0.7);
  diffuseColor.rgb *= 1.0 + 0.09 * top;
  float ao = 1.0 - 0.20 * band;
  ao *= 1.0 - 0.22 * band * top;
  ao *= 1.0 - 0.32 * smoothstep(0.70, 0.88, vAxial);
  diffuseColor.rgb *= ao;
  float fadeEnd = 1.0 - smoothstep(-1.32, -0.80, vAxial);
  float fadeFar = smoothstep(2.25, 2.95, vAxial); // §34 ronde 2: the elbow end dissolves inside the sleeve
  float fres = pow(1.0 - clamp(dot(normalize(vWN), normalize(cameraPosition - vWPos)), 0.0, 1.0), 3.0);
  diffuseColor.rgb += vec3(1.0, 0.9, 0.8) * fres * 0.12;`)
      .replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uField, max(fadeEnd, fadeFar));`);
  };
  const arm = new THREE.Mesh(armGeo, armMat);
  arm.name = 'forearm';
  root.add(arm);

  /* ---- shirt cuff: bone cotton ring between sleeve and watch ---- */
  const cloth = new THREE.Group();
  root.add(cloth);
  const cuffGeo = new THREE.CylinderGeometry(1, 1, 0.78, 64, 1, true);
  cuffGeo.rotateZ(-Math.PI / 2);
  cuffGeo.scale(1, 1.46, 0.76);
  cuffGeo.translate(1.20, 0, ZC);
  const cuffMat = new THREE.MeshStandardMaterial({
    color: 0xe7dcc6,
    roughness: 0.90,
    metalness: 0,
    bumpMap: bump || null,
    bumpScale: 0.055,
    normalMap: cottonN || null,
    normalScale: new THREE.Vector2(0.8, 0.8),
    side: THREE.DoubleSide,
  });
  const cuff = new THREE.Mesh(cuffGeo, cuffMat);
  cuff.name = 'cuff';
  cloth.add(cuff);
  const threadMat = new THREE.MeshStandardMaterial({ color: 0xb3a486, roughness: 0.9 });
  for (const x of [0.88, 1.52]) {
    const stitchGeo = new THREE.TorusGeometry(1, 0.028, 8, 64);
    stitchGeo.rotateY(Math.PI / 2);
    stitchGeo.scale(1, 1.47, 0.77);
    const stitch = new THREE.Mesh(stitchGeo, threadMat);
    stitch.position.set(x, 0, ZC);
    stitch.name = 'cuff-stitch';
    cloth.add(stitch);
  }
  // §34: dark inner cuff band (the mouth reads as a gap, not a paper edge)
  const innerMat = new THREE.MeshStandardMaterial({ color: 0x2f2822, roughness: 0.95, side: THREE.DoubleSide });
  const innerGeo = new THREE.CylinderGeometry(0.975, 0.975, 0.82, 48, 1, true);
  innerGeo.rotateZ(-Math.PI / 2);
  innerGeo.scale(1, 1.46, 0.76);
  innerGeo.translate(1.22, 0, ZC);
  const cuffInner = new THREE.Mesh(innerGeo, innerMat);
  cuffInner.name = 'cuff-inner';
  cloth.add(cuffInner);
  // §34: placket overlap (a raised cotton strip on the front), its stitch rows, button + buttonhole
  // §34 ronde 4 (P1-D): the placket (and the button that sits on it) moves to the upper cuff —
  // at theta 0 the fluted crown sat in front of the button and hid it completely.
  const CB_TH = -0.85;
  const plqGeo = new THREE.CylinderGeometry(1.012, 1.012, 0.64, 12, 1, true, CB_TH - 0.34, 0.68);
  plqGeo.rotateZ(-Math.PI / 2);
  plqGeo.scale(1, 1.46, 0.76);
  plqGeo.translate(1.20, 0, ZC);
  const placket = new THREE.Mesh(plqGeo, cuffMat);
  placket.name = 'cuff-placket';
  cloth.add(placket);
  // surface point on the cuff for a given theta and x (after the same rotate/scale as the cuff)
  const cuffAt = (x, th, k = 1) => new THREE.Vector3(x, -1.46 * Math.sin(th) * k, ZC + 0.76 * Math.cos(th) * k);
  // §34 ronde 2 (P1-D): the 22 instanced stitch dashes read as a barcode on the cream cuff — gone.
  // button + buttonhole now sit on the same placket line, clear of the raised strip (1.012)
  const buttonMat = new THREE.MeshStandardMaterial({ color: 0xd3c2a2, roughness: 0.55, metalness: 0.05 });
  const btnGeo = new THREE.CylinderGeometry(0.078, 0.078, 0.024, 24);
  btnGeo.rotateX(Math.PI / 2);
  const btnRimGeo = new THREE.CylinderGeometry(0.104, 0.104, 0.012, 24);
  btnRimGeo.rotateX(Math.PI / 2);
  const btnRim = new THREE.Mesh(btnRimGeo, new THREE.MeshStandardMaterial({ color: 0x8d8069, roughness: 0.9 }));
  btnRim.name = 'cuff-button-rim';
  btnRim.position.copy(cuffAt(1.18, CB_TH, 1.022));
  btnRim.rotation.x = CB_TH;
  cloth.add(btnRim);
  const button = new THREE.Mesh(btnGeo, buttonMat);
  button.name = 'cuff-button';
  button.position.copy(cuffAt(1.18, CB_TH, 1.038));
  button.rotation.x = CB_TH;
  cloth.add(button);
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x5c5142, roughness: 0.95 });
  const hole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.032, 0.014), holeMat);
  hole.name = 'cuff-buttonhole';
  hole.position.copy(cuffAt(1.34, CB_TH, 1.026));
  hole.rotation.set(CB_TH, 0, 0);
  cloth.add(hole);

  /* ---- tailored wool sleeve: charcoal, extends right and fades into the field ---- */
  // §34 ronde 4 (P1-D): the fade is a short hem, not a 0.74-world wash across the paper. The
  // sleeve keeps its 2.0 run: a longer one pushed the hem into the Coda copy band at t768.
  const sleeveGeo = new THREE.CylinderGeometry(1, 1.04, 2.0, 64, 34, true);
  sleeveGeo.rotateZ(-Math.PI / 2);
  sleeveGeo.scale(1, 1.56, 0.80);
  sleeveGeo.translate(2.42, 0, ZC);
  const sp = sleeveGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i) - ZC;
    const t = Math.min(1, Math.max(0, (x - 1.42) / 2.0));
    const env = Math.sin(t * Math.PI);
    const ang = Math.atan2(y / 1.56, z / 0.80);
    // §34: 3 soft breaks across the arm (gaussian folds on the visible side); outward only —
    // an inward dip let the forearm poke through the wool (the round-1 skin ovals)
    const cr = 0.034 * (gauss(x - 2.02, 0.10) + 0.8 * gauss(x - 2.42, 0.11) + 0.65 * gauss(x - 2.80, 0.12)) * Math.max(0, Math.cos(ang - 0.35));
    const f = Math.max(-0.03, env * (0.07 * Math.sin(ang * 5 + x * 3.1) + 0.045 * Math.sin(ang * 9 - x * 5.3 + 1.3)) + cr);
    sp.setY(i, y * (1 + f));
    sp.setZ(i, ZC + z * (1 + f));
  }
  sp.needsUpdate = true;
  sleeveGeo.computeVertexNormals();
  const sleeveMat = new THREE.MeshStandardMaterial({
    color: 0x22242a,
    roughness: 0.78,
    metalness: 0,
    bumpMap: bump || null,
    bumpScale: 0.12,
    normalMap: twillN || null,
    normalScale: new THREE.Vector2(1.2, 1.2),
    side: THREE.DoubleSide,
  });
  sleeveMat.onBeforeCompile = (sh) => {
    sh.uniforms.uField = { value: FIELD_OUT };
    sh.vertexShader = 'varying float vAxial;\n' + sh.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAxial = position.x;');
    sh.fragmentShader = 'uniform vec3 uField;\nvarying float vAxial;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n  float fade = smoothstep(3.12, 3.36, vAxial);')
      .replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, uField, fade);');
  };
  const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
  sleeve.name = 'sleeve';
  cloth.add(sleeve);
  // clean tailored hem at the sleeve mouth, with a sliver of lining inside it
  const hemGeo = new THREE.TorusGeometry(1, 0.042, 16, 96);
  hemGeo.rotateY(Math.PI / 2);
  hemGeo.scale(1, 1.615, 0.825);
  const hemMat = new THREE.MeshStandardMaterial({ color: 0x1b1c19, roughness: 0.97 });
  const hem = new THREE.Mesh(hemGeo, hemMat);
  hem.position.set(1.435, 0, ZC);
  hem.name = 'sleeve-hem';
  cloth.add(hem);
  const linGeo = new THREE.TorusGeometry(1, 0.03, 10, 64);
  linGeo.rotateY(Math.PI / 2);
  linGeo.scale(1, 1.50, 0.77);
  const lining = new THREE.Mesh(linGeo, new THREE.MeshStandardMaterial({ color: 0x3a3f4a, roughness: 0.85 }));
  lining.position.set(1.52, 0, ZC);
  lining.name = 'sleeve-lining';
  cloth.add(lining);

  /* ---- strap halves ---- */
  const N = 40, TH = 0.05, BV = 0.018;
  const strapMat = mats.leather.clone();
  strapMat.flatShading = false;
  strapMat.side = THREE.DoubleSide;
  const keeperMat = mats.leather.clone();
  keeperMat.flatShading = false;

  const LIFT = 0.55;
  const sv = new THREE.Vector3(), tn = new THREE.Vector3(), nv = new THREE.Vector3();
  const Z_AXIS = new THREE.Vector3(0, 0, 1);
  const RING = 8; // §34: beveled strap cross-section
  const NEG_X = new THREE.Vector3(-1, 0, 0);
  const stitchT = new THREE.Vector3(), tmp = new THREE.Vector3();
  const stitchGeo = new THREE.BoxGeometry(0.016, 0.055, 0.012);
  const stitchM = new THREE.Matrix4(), stitchP = new THREE.Vector3();

  function makeHalf(sign, withClasp, keeperName, keeperT) {
    const pts = [new THREE.Vector3(0, sign * LUG_Y, LUG_Z)];
    for (let th = 0.75; th <= 2.95; th += 0.15) {
      pts.push(new THREE.Vector3(0, sign * A * Math.sin(th), ZC + B * Math.cos(th)));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
    const S = [], SN = [], ST = [], W = [], WN = [], WT = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = curve.getPointAt(t);
      const tg = curve.getTangentAt(t).normalize();
      const n = new THREE.Vector3(0, tg.z, -tg.y);
      if (n.y * p.y + n.z * (p.z - ZC) < 0) n.negate();
      W.push(p);
      WN.push(n.normalize());
      WT.push(tg);
      const lift = 1 + LIFT * t;
      S.push(new THREE.Vector3(0, p.y * lift, ZC + (p.z - ZC) * lift));
      SN.push(WN[WN.length - 1]);
      ST.push(tg);
    }

    const pos = new Float32Array((N + 1) * RING * 3);
    const idx = [];
    for (let i = 0; i < N; i++) {
      const a = i * RING, b = (i + 1) * RING;
      for (let j = 0; j < RING; j++) {
        const j2 = (j + 1) % RING;
        idx.push(a + j, b + j, b + j2, a + j, b + j2, a + j2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, strapMat);
    mesh.name = 'strap-half';
    mesh.frustumCulled = false;

    const half = new THREE.Group();
    half.add(mesh);
    root.add(half);

    // §34: stitch rows on both edges of the outer face (one instanced draw)
    const stitches = new THREE.InstancedMesh(stitchGeo, threadMat, 2 * 20);
    stitches.name = 'strap-stitch';
    stitches.frustumCulled = false;
    half.add(stitches);

    // keeper rides the strap curve: a thin leather loop around width + thickness
    const kGeo = new THREE.TorusGeometry(0.36, 0.045, 8, 24);
    kGeo.scale(1.08, 0.30, 1);
    const keeper = new THREE.Mesh(kGeo, keeperMat);
    keeper.name = keeperName;
    half.add(keeper);

    let hinge = null, clasp = null;
    if (withClasp) {
      hinge = new THREE.Group();
      clasp = new THREE.Group();
      clasp.name = 'clasp';
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.26, 0.045), mats.steelPolished);
      plate.name = 'buckle';
      clasp.add(plate);
      for (const dy of [-0.12, 0.12]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.055, 0.075), mats.steelPolished);
        bar.name = 'buckle-bar';
        bar.position.y = dy;
        clasp.add(bar);
      }
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.24, 0.028), mats.steelPolished);
      pin.name = 'clasp';
      pin.position.set(0.05, 0, 0.03);
      clasp.add(pin);
      hinge.add(clasp);
      half.add(hinge);
    }

    function setBend(b) {
      for (let i = 0; i <= N; i++) {
        const v = sv.copy(S[i]).lerp(W[i], b);
        const n = tn.copy(SN[i]).lerp(WN[i], b).normalize();
        const hw = (0.72 - 0.06 * (i / N)) / 2, hd = TH / 2, e = BV;
        const ring = [
          [-hw + e, hd], [hw - e, hd], [hw, hd - e], [hw, -hd + e],
          [hw - e, -hd], [-hw + e, -hd], [-hw, -hd + e], [-hw, hd - e],
        ];
        const o = i * RING * 3;
        for (let j = 0; j < RING; j++) {
          pos[o + j * 3] = ring[j][0];
          pos[o + j * 3 + 1] = v.y + n.y * ring[j][1];
          pos[o + j * 3 + 2] = v.z + n.z * ring[j][1];
        }
      }
      geo.attributes.position.needsUpdate = true;
      // stitches follow the same curve, one row per edge
      let k = 0;
      for (let i = 0; i < N; i++) {
        if (i % 2) continue;
        const t = i / N;
        const hw = (0.72 - 0.06 * t) / 2;
        for (const sx of [-(hw - 0.075), hw - 0.075]) {
          const v = sv.copy(S[i]).lerp(W[i], b);
          const n = tn.copy(SN[i]).lerp(WN[i], b).normalize();
          const tg = stitchT.copy(ST[i]).lerp(WT[i], b).normalize();
          // right-handed basis: (-x width, tangent, normal) → stitch lies flat on the strap face
          stitchM.makeBasis(NEG_X, tg, n);
          stitchP.set(sx, v.y + n.y * (TH / 2 + 0.004), v.z + n.z * (TH / 2 + 0.004));
          stitchM.setPosition(stitchP);
          stitches.setMatrixAt(k++, stitchM);
        }
      }
      stitches.instanceMatrix.needsUpdate = true;
      const fi = keeperT * N, i0 = Math.floor(fi), i1 = Math.min(N, i0 + 1), ft = fi - i0;
      sv.copy(S[i0]).lerp(W[i0], b).lerp(tn.copy(S[i1]).lerp(W[i1], b), ft);
      nv.copy(SN[i0]).lerp(WN[i0], b).lerp(tn.copy(SN[i1]).lerp(WN[i1], b), ft).normalize();
      keeper.position.copy(sv).addScaledVector(nv, 0.004);
      tn.copy(ST[i0]).lerp(WT[i0], b).lerp(tmp.copy(ST[i1]).lerp(WT[i1], b), ft).normalize();
      keeper.quaternion.setFromUnitVectors(Z_AXIS, tn);
    }
    setBend(0);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();

    return {
      group: half,
      set(b, snap) {
        setBend(b);
        if (!hinge) return;
        sv.copy(S[N]).lerp(W[N], b);
        tn.copy(ST[N]).lerp(WT[N], b).normalize();
        hinge.position.set(0, sv.y, sv.z);
        hinge.rotation.x = Math.atan2(tn.z, tn.y);
        clasp.rotation.x = -1.15 * (1 - snap);
      },
    };
  }

  const h12 = makeHalf(1, true, 'keeper-0', 0.68);
  const h6 = makeHalf(-1, false, 'keeper-1', 0.60);

  // §34 Studio try-on: the wrist follows the piece's strap choice (leather colour or steel bracelet)
  function setStrap(hex, bracelet) {
    const c = hex || 0x7a4e2e;
    strapMat.color.set(c);
    keeperMat.color.set(c);
    for (const g of [h12.group, h6.group]) {
      g.traverse((o) => {
        if (!o.isMesh) return;
        if (o.name === 'strap-stitch') o.visible = !bracelet;
        else if (o.name === 'keeper-0' || o.name === 'keeper-1') o.material = bracelet ? mats.steelPolished : keeperMat;
        else if (o.name === 'strap-half') o.material = bracelet ? mats.steelBrushed : strapMat;
      });
    }
  }

  function update({ appear = 1, bend = 0, snap = 1, sep = 0 }) {
    const on = appear > 0.005;
    cloth.visible = on;
    arm.visible = on;
    armMat.opacity = appear;
    armMat.transparent = appear < 0.995;
    armMat.depthWrite = appear >= 0.995;
    arm.position.y = -(1 - appear) * 0.16;
    h12.group.position.set(0, sep * 0.5, sep * 0.35);
    h6.group.position.set(0, -sep * 0.5, sep * 0.35);
    h12.set(bend, snap);
    h6.set(bend, snap);
  }
  update({ appear: reduced ? 1 : 0, bend: reduced ? 1 : 0.55, snap: reduced ? 1 : 0, sep: reduced ? 0 : 1 });

  return {
    root,
    update,
    setStrap,
    dispose() {
      root.traverse((o) => {
        if (o.isMesh && o.geometry) o.geometry.dispose();
      });
      armMat.dispose();
      cuffMat.dispose();
      innerMat.dispose();
      buttonMat.dispose();
      holeMat.dispose();
      sleeveMat.dispose();
      hemMat.dispose();
      lining.material.dispose();
      threadMat.dispose();
      strapMat.dispose();
      keeperMat.dispose();
      bump?.dispose();
    },
  };
}
