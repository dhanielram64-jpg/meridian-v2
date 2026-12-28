import * as THREE from 'three';
import { makeWeave, heightToNormal } from '../texturelab.js';

// V2.19 / §28 Coda: tailored sleeve + shirt cuff + warm forearm, strap wrap with
// keepers riding the curve and a tang clasp seated on the strap. Fully procedural.
const ZC = -0.95; // wrist centre depth: front surface ≈ -0.35 (watch caseback)
const A = 1.3, B = 0.78; // strap centreline ellipse (Y, Z)
const LUG_Y = 1.1, LUG_Z = -0.02;
const FIELD = new THREE.Color(0xefeae0);
const FIELD_OUT = new THREE.Color().setRGB(0xef / 255, 0xea / 255, 0xe0 / 255);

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

  /* ---- warm forearm: elliptical lathe, taper 1.0 → 1.24, fades at cut ends ---- */
  const prof = [
    [-1.35, 0], [-1.35, 1.0], [-0.9, 1.0], [-0.5, 1.02], [0, 1.0], [0.5, 1.0],
    [1.2, 1.05], [1.8, 1.09], [2.2, 1.12], [2.2, 0],
  ].map(([x, y]) => new THREE.Vector2(y, x));
  const armGeo = new THREE.LatheGeometry(prof, 64);
  armGeo.scale(1.23, 1, 0.60);
  armGeo.rotateZ(-Math.PI / 2);
  armGeo.translate(0, 0, ZC);
  armGeo.computeVertexNormals();

  const armMat = new THREE.MeshPhysicalMaterial({
    color: 0xb9896c,
    roughness: 0.58,
    metalness: 0,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xe8c3a6),
    sheenRoughness: 0.6,
    bumpMap: bump || null,
    bumpScale: 0.004,
  });
  if (!reduced) {
    armMat.onBeforeCompile = (sh) => {
      sh.uniforms.uField = { value: FIELD_OUT };
      sh.vertexShader = 'varying vec3 vWPos;\nvarying vec3 vWN;\nvarying float vAxial;\n' + sh.vertexShader
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvWN = normalize(mat3(modelMatrix) * objectNormal);')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAxial = position.x;\nvWPos = (modelMatrix * vec4(position, 1.0)).xyz;');
      sh.fragmentShader = 'uniform vec3 uField;\nvarying vec3 vWPos;\nvarying vec3 vWN;\nvarying float vAxial;\n' + sh.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
  float fadeEnd = 1.0 - smoothstep(-1.30, -0.78, vAxial);
  float fres = pow(1.0 - clamp(dot(normalize(vWN), normalize(cameraPosition - vWPos)), 0.0, 1.0), 3.0);
  diffuseColor.rgb += vec3(1.0, 0.9, 0.8) * fres * 0.12;`)
        .replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uField, fadeEnd);`);
    };
  }
  const arm = new THREE.Mesh(armGeo, armMat);
  arm.name = 'forearm';
  root.add(arm);

  /* ---- shirt cuff: bone cotton ring between sleeve and watch ---- */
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
  root.add(cuff);
  const threadMat = new THREE.MeshStandardMaterial({ color: 0xb3a486, roughness: 0.9 });
  for (const x of [0.88, 1.52]) {
    const stitchGeo = new THREE.TorusGeometry(1, 0.028, 8, 64);
    stitchGeo.rotateY(Math.PI / 2);
    stitchGeo.scale(1, 1.47, 0.77);
    const stitch = new THREE.Mesh(stitchGeo, threadMat);
    stitch.position.set(x, 0, ZC);
    stitch.name = 'cuff-stitch';
    root.add(stitch);
  }

  /* ---- tailored wool sleeve: charcoal, extends right and fades into the field ---- */
  const sleeveGeo = new THREE.CylinderGeometry(1, 1.04, 2.0, 64, 28, true);
  sleeveGeo.rotateZ(-Math.PI / 2);
  sleeveGeo.scale(1, 1.56, 0.80);
  sleeveGeo.translate(2.42, 0, ZC);
  const sp = sleeveGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i) - ZC;
    const t = Math.min(1, Math.max(0, (x - 1.42) / 2.0));
    const env = Math.sin(t * Math.PI);
    const ang = Math.atan2(y / 1.56, z / 0.80);
    const f = env * (0.07 * Math.sin(ang * 5 + x * 3.1) + 0.045 * Math.sin(ang * 9 - x * 5.3 + 1.3));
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
      .replace('#include <color_fragment>', '#include <color_fragment>\n  float fade = smoothstep(2.62, 3.36, vAxial);')
      .replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, uField, fade);');
  };
  const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
  sleeve.name = 'sleeve';
  root.add(sleeve);
  // clean tailored hem at the sleeve mouth
  const hemGeo = new THREE.TorusGeometry(1, 0.042, 16, 96);
  hemGeo.rotateY(Math.PI / 2);
  hemGeo.scale(1, 1.615, 0.825);
  const hemMat = new THREE.MeshStandardMaterial({ color: 0x1b1c19, roughness: 0.97 });
  const hem = new THREE.Mesh(hemGeo, hemMat);
  hem.position.set(1.435, 0, ZC);
  hem.name = 'sleeve-hem';
  root.add(hem);

  /* ---- strap halves ---- */
  const N = 40, TH = 0.05;
  const strapMat = mats.leather.clone();
  strapMat.flatShading = false;
  strapMat.side = THREE.DoubleSide;
  const keeperMat = mats.leather.clone();
  keeperMat.flatShading = false;

  const LIFT = 0.55;
  const sv = new THREE.Vector3(), tn = new THREE.Vector3(), nv = new THREE.Vector3();
  const Z_AXIS = new THREE.Vector3(0, 0, 1);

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

    const pos = new Float32Array((N + 1) * 4 * 3);
    const idx = [];
    for (let i = 0; i < N; i++) {
      const a = i * 4, b = (i + 1) * 4;
      idx.push(a, b, b + 1, a, b + 1, a + 1);
      idx.push(a + 2, b + 3, b + 2, a + 2, a + 3, b + 3);
      idx.push(a, a + 2, b + 2, a, b + 2, b);
      idx.push(a + 1, b + 1, b + 3, a + 1, b + 3, a + 3);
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
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.3, 0.055), mats.steelPolished);
      plate.name = 'buckle';
      clasp.add(plate);
      for (const dy of [-0.14, 0.14]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.06, 0.09), mats.steelPolished);
        bar.name = 'buckle-bar';
        bar.position.y = dy;
        clasp.add(bar);
      }
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.03), mats.steelPolished);
      pin.name = 'clasp';
      pin.position.set(0.05, 0, 0.035);
      clasp.add(pin);
      hinge.add(clasp);
      half.add(hinge);
    }

    function setBend(b) {
      for (let i = 0; i <= N; i++) {
        const v = sv.copy(S[i]).lerp(W[i], b);
        const n = tn.copy(SN[i]).lerp(WN[i], b).normalize();
        const hw = (0.72 - 0.06 * (i / N)) / 2, hd = TH / 2;
        const o = i * 12;
        pos[o] = -hw; pos[o + 1] = v.y + n.y * hd; pos[o + 2] = v.z + n.z * hd;
        pos[o + 3] = hw; pos[o + 4] = v.y + n.y * hd; pos[o + 5] = v.z + n.z * hd;
        pos[o + 6] = -hw; pos[o + 7] = v.y - n.y * hd; pos[o + 8] = v.z - n.z * hd;
        pos[o + 9] = hw; pos[o + 10] = v.y - n.y * hd; pos[o + 11] = v.z - n.z * hd;
      }
      geo.attributes.position.needsUpdate = true;
      const fi = keeperT * N, i0 = Math.floor(fi), i1 = Math.min(N, i0 + 1), ft = fi - i0;
      sv.copy(S[i0]).lerp(W[i0], b).lerp(tn.copy(S[i1]).lerp(W[i1], b), ft);
      nv.copy(SN[i0]).lerp(WN[i0], b).lerp(tn.copy(SN[i1]).lerp(WN[i1], b), ft).normalize();
      keeper.position.copy(sv).addScaledVector(nv, 0.004);
      tn.copy(ST[i0]).lerp(WT[i0], b).lerp(tn.copy(ST[i1]).lerp(WT[i1], b), ft).normalize();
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

  function update({ appear = 1, bend = 0, snap = 1, sep = 0 }) {
    const on = appear > 0.005;
    for (const o of [arm, cuff, sleeve, hem, ...root.children.filter((c) => c.name === 'cuff-stitch')]) o.visible = on;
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
    dispose() {
      root.traverse((o) => {
        if (o.isMesh && o.geometry) o.geometry.dispose();
      });
      armMat.dispose();
      cuffMat.dispose();
      sleeveMat.dispose();
      hemMat.dispose();
      threadMat.dispose();
      strapMat.dispose();
      keeperMat.dispose();
      bump?.dispose();
    },
  };
}
