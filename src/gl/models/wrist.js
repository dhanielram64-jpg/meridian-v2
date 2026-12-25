import * as THREE from 'three';

// V2.19 Coda: cropped forearm (elliptical lathe, flat matte caps), two-half strap
// bent per-vertex from straight to a wrapped ellipse, and a hinged clasp.
// Fully procedural — no skin tone, no fingers, no assets.
const ZC = -0.95; // wrist centre depth: front surface ≈ -0.35 (watch caseback)
const A = 1.3, B = 0.78; // strap centreline ellipse (Y, Z)
const LUG_Y = 1.1, LUG_Z = -0.02;

export function createWrist(mats, { reduced = false } = {}) {
  const root = new THREE.Group();
  const FIELD = new THREE.Color(0xf1efe9);

  /* ---- forearm silhouette: axis along X, cross-section Y 1.48 / Z 0.77 ---- */
  const prof = [
    [-1.9, 0], [-1.9, 1.04], [-1.2, 1.06], [-0.5, 1.03], [0, 1.0], [0.5, 1.0],
    [1.2, 1.06], [2.0, 1.14], [2.8, 1.2], [3.4, 1.16], [3.4, 0],
  ].map(([x, y]) => new THREE.Vector2(y, x)); // lathe: (radius, height)
  const armGeo = new THREE.LatheGeometry(prof, 64);
  armGeo.scale(1.23, 1, 0.60); // elliptical section, wider than tall
  armGeo.rotateZ(-Math.PI / 2); // lathe Y → arm axis X
  armGeo.translate(0, 0, ZC);
  armGeo.computeVertexNormals();

  const armMat = new THREE.MeshStandardMaterial({ color: 0x1b1c1a, roughness: 0.82, metalness: 0 });
  if (!reduced) {
    // fresnel rim + depth fade to paper at the cut ends (onBeforeCompile)
    armMat.onBeforeCompile = (sh) => {
      sh.uniforms.uField = { value: FIELD };
      sh.vertexShader = 'varying vec3 vWPos;\nvarying vec3 vWN;\nvarying float vAxial;\n' + sh.vertexShader
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvWN = normalize(mat3(modelMatrix) * objectNormal);')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAxial = position.x;\nvWPos = (modelMatrix * vec4(position, 1.0)).xyz;');
      sh.fragmentShader = 'uniform vec3 uField;\nvarying vec3 vWPos;\nvarying vec3 vWN;\nvarying float vAxial;\n' + sh.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
  float fadeEnd = max(smoothstep(1.15, 1.85, -vAxial), smoothstep(2.9, 3.35, vAxial));
  float fres = pow(1.0 - clamp(dot(normalize(vWN), normalize(cameraPosition - vWPos)), 0.0, 1.0), 3.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, uField, fadeEnd * 0.95);
  diffuseColor.rgb += vec3(1.0, 0.93, 0.84) * fres * 0.14;`);
    };
  }
  const arm = new THREE.Mesh(armGeo, armMat);
  arm.name = 'forearm';
  root.add(arm);

  /* ---- strap halves ---- */
  const N = 28, TH = 0.05;

  const strapMat = mats.leather.clone();
  strapMat.flatShading = true;
  strapMat.side = THREE.DoubleSide;

  const LIFT = 0.55; // open state: strap peeled radially off the wrist (no chord through the arm)
  const sv = new THREE.Vector3(), tn = new THREE.Vector3();

  function makeHalf(sign, withClasp) {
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
      if (n.y * p.y + n.z * (p.z - ZC) < 0) n.negate(); // outward from wrist centre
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
      idx.push(a, b, b + 1, a, b + 1, a + 1); // top (+N)
      idx.push(a + 2, b + 3, b + 2, a + 2, a + 3, b + 3); // bottom
      idx.push(a, a + 2, b + 2, a, b + 2, b); // -x side
      idx.push(a + 1, b + 1, b + 3, a + 1, b + 3, a + 3); // +x side
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, strapMat);
    mesh.frustumCulled = false;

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
    }
    setBend(0);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();

    const half = new THREE.Group();
    half.add(mesh);
    root.add(half);

    let hinge = null, clasp = null;
    if (withClasp) {
      hinge = new THREE.Group();
      clasp = new THREE.Group();
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.3, 0.05), mats.steelPolished);
      clasp.add(plate);
      for (const dy of [-0.14, 0.14]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.06, 0.09), mats.steelPolished);
        bar.position.y = dy;
        clasp.add(bar);
      }
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.03), mats.steelPolished);
      pin.position.set(0.05, 0, 0.03);
      clasp.add(pin);
      hinge.add(clasp);
      half.add(hinge);
    }

    return {
      group: half,
      set(b, snap) {
        setBend(b);
        if (!hinge) return;
        sv.copy(S[N]).lerp(W[N], b);
        tn.copy(ST[N]).lerp(WT[N], b).normalize();
        hinge.position.set(0, sv.y, sv.z);
        hinge.rotation.x = Math.atan2(tn.z, tn.y);
        clasp.rotation.x = -1.15 * (1 - snap); // folding clasp: open → closed
      },
    };
  }

  const h12 = makeHalf(1, true);
  const h6 = makeHalf(-1, false);

  function update({ appear = 1, bend = 0, snap = 1, sep = 0 }) {
    arm.visible = appear > 0.005;
    armMat.opacity = appear;
    armMat.transparent = appear < 0.995;
    armMat.depthWrite = appear >= 0.995;
    arm.position.y = -(1 - appear) * 0.16; // rise ≈ 35 px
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
      strapMat.dispose();
    },
  };
}
