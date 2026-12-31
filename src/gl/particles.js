import * as THREE from 'three';

// V2.5 The Turn — point-cloud particle dissolution between two model clouds.
// sampleCloud(root): area-weighted triangle sampling into a Float32Array cloud (no assets).
export function sampleCloud(root, count) {
  const meshes = [];
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh || !o.visible || !o.geometry?.attributes?.position) return;
    if (o.material?.transparent && o.material?.opacity < 0.5) return;
    const g = o.geometry;
    const pos = g.attributes.position;
    const idx = g.index;
    const triCount = idx ? idx.count / 3 : pos.count / 3;
    if (!triCount) return;
    meshes.push({ o, pos, idx, triCount });
  });
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const c = new THREE.Vector3();
  const tri = (m, t) => {
    const i0 = m.idx ? m.idx.getX(t * 3) : t * 3;
    const i1 = m.idx ? m.idx.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = m.idx ? m.idx.getX(t * 3 + 2) : t * 3 + 2;
    v[0].fromBufferAttribute(m.pos, i0).applyMatrix4(m.o.matrixWorld);
    v[1].fromBufferAttribute(m.pos, i1).applyMatrix4(m.o.matrixWorld);
    v[2].fromBufferAttribute(m.pos, i2).applyMatrix4(m.o.matrixWorld);
    return v;
  };
  // cumulative area table per mesh (local area is enough for uniform pick)
  const areas = meshes.map((m) => {
    let a = 0;
    const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
    for (let t = 0; t < m.triCount; t++) {
      const i0 = m.idx ? m.idx.getX(t * 3) : t * 3;
      const i1 = m.idx ? m.idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = m.idx ? m.idx.getX(t * 3 + 2) : t * 3 + 2;
      A.fromBufferAttribute(m.pos, i0); B.fromBufferAttribute(m.pos, i1); C.fromBufferAttribute(m.pos, i2);
      a += B.sub(A).cross(C.sub(A)).length() * 0.5;
    }
    m.totalArea = a;
    return a;
  });
  const total = areas.reduce((s, a) => s + a, 0) || 1;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const col = new THREE.Color();
  const n = new THREE.Vector3();
  let seed = 1234567;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < count; i++) {
    let r = rnd() * total;
    let mi = 0;
    while (mi < meshes.length - 1 && r > meshes[mi].totalArea) { r -= meshes[mi].totalArea; mi++; }
    const m = meshes[mi];
    const t = Math.min(m.triCount - 1, Math.floor(rnd() * m.triCount));
    const p = tri(m, t);
    const u = Math.sqrt(rnd()), w = rnd();
    c.copy(p[0]).multiplyScalar(1 - u).addScaledVector(p[1], u * (1 - w)).addScaledVector(p[2], u * w);
    n.copy(p[1]).sub(p[0]).cross(new THREE.Vector3().copy(p[2]).sub(p[0])).normalize();
    positions.set([c.x, c.y, c.z], i * 3);
    normals.set([n.x, n.y, n.z], i * 3);
    const mat = Array.isArray(m.o.material) ? m.o.material[0] : m.o.material;
    col.copy(mat?.color || { r: 0.7, g: 0.7, b: 0.7 });
    colors.set([col.r, col.g, col.b], i * 3);
    seeds[i] = rnd();
  }
  return { positions, colors, normals, seeds, count };
}

const vertex = /* glsl */ `
attribute vec3 aTarget;
attribute vec3 aColorA;
attribute vec3 aColorB;
attribute vec3 aNormal;
attribute float aSeed;
uniform float uProgress, uSize, uPixelRatio, uSwirl, uTime, uMode, uSpeed, uDir;
uniform vec3 uAccentA, uAccentB;
varying vec3 vColor;
varying float vAlpha;
float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
vec3 noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(vec3(hash(i)), vec3(hash(i + vec3(1,0,0))), f.x), mix(vec3(hash(i + vec3(0,1,0))), vec3(hash(i + vec3(1,1,0))), f.x), f.y),
             mix(mix(vec3(hash(i + vec3(0,0,1))), vec3(hash(i + vec3(1,0,1))), f.x), mix(vec3(hash(i + vec3(0,1,1))), vec3(hash(i + vec3(1,1,1))), f.x), f.y), f.z);
}
void main() {
  float delay = aSeed * 0.35;
  float t = smoothstep(delay, 1.0, uProgress);
  vec3 base = mix(position, aTarget, t);
  vec3 sw = (noise3(base * 2.5 + uTime * 0.15 + aSeed * 10.0) - 0.5) * uSwirl * uSpeed * sin(3.14159 * t) * 2.0;
  // §35 2b.3: five calibre characters — ember flakes, rising bubbles, stardust, sparks, shards
  float arc = sin(3.14159 * t);
  vec3 shape = vec3(0.0, arc * 0.12, 0.0); // 0 ember: slow upward drift
  if (uMode > 0.5 && uMode < 1.5) shape = vec3(sin(aSeed * 40.0 + uTime * 1.6) * 0.05, arc * 0.55, cos(aSeed * 31.0 + uTime * 1.2) * 0.05);
  else if (uMode > 1.5 && uMode < 2.5) shape = vec3(0.0); // 2 stardust: no travel, swirl only
  else if (uMode > 2.5 && uMode < 3.5) shape = aNormal * arc * 0.3 + vec3(sin(uTime * 6.0 + aSeed * 20.0) * 0.06, 0.0, 0.0);
  else if (uMode >= 3.5) shape = normalize(position + vec3(0.0001)) * arc * 0.22;
  vec3 pos = base + sw + shape * uSpeed * vec3(1.0, uDir, 1.0) + aNormal * 0.04 * arc;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  float edge = smoothstep(0.0, 0.25, t) * (1.0 - smoothstep(0.75, 1.0, t));
  vColor = mix(mix(aColorA, uAccentA, edge), mix(aColorB, uAccentB, edge), t);
  float life = smoothstep(0.0, 0.12, uProgress) * (1.0 - smoothstep(0.88, 1.0, uProgress));
  vAlpha = life;
  float sizeMul = uMode > 0.5 && uMode < 1.5 ? 0.8 : uMode > 1.5 && uMode < 2.5 ? 0.55 : uMode > 2.5 && uMode < 3.5 ? 0.7 : uMode >= 3.5 ? 1.35 : 1.0;
  gl_PointSize = uSize * sizeMul * uPixelRatio * (0.6 + aSeed * 0.8) * (0.5 + sin(3.14159 * t) * 0.9) / max(0.1, -mv.z);
}`;

const fragment = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vAlpha;
uniform float uAdditive;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.1, d) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a * (uAdditive > 0.5 ? 0.9 : 0.85));
}`;

export function createDissolve(cloudA, cloudB, { additive = false, mode = 0, speed = 1, dir = 1 } = {}) {
  const count = Math.min(cloudA.count, cloudB.count);
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(cloudA.positions.subarray(0, count * 3));
  const tgt = new Float32Array(cloudB.positions.subarray(0, count * 3));
  const cA = new Float32Array(cloudA.colors.subarray(0, count * 3));
  const cB = new Float32Array(cloudB.colors.subarray(0, count * 3));
  const nrm = new Float32Array(cloudA.normals.subarray(0, count * 3));
  const seed = new Float32Array(cloudA.seeds.subarray(0, count));
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aTarget', new THREE.BufferAttribute(tgt, 3));
  geo.setAttribute('aColorA', new THREE.BufferAttribute(cA, 3));
  geo.setAttribute('aColorB', new THREE.BufferAttribute(cB, 3));
  geo.setAttribute('aNormal', new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
  const uniforms = {
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uSize: { value: additive ? 5.5 : 6.5 },
    uPixelRatio: { value: 1 },
    uSwirl: { value: 0.35 },
    uMode: { value: mode },
    uSpeed: { value: speed },
    uDir: { value: dir },
    uAccentA: { value: new THREE.Color() },
    uAccentB: { value: new THREE.Color() },
    uAdditive: { value: additive ? 1 : 0 },
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: vertex, fragmentShader: fragment, uniforms,
    transparent: true, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.visible = false;
  return {
    points, uniforms,
    set(progress, time, accentA, accentB, swirl, mode) {
      if (mode != null) uniforms.uMode.value = mode;
      uniforms.uProgress.value = progress;
      uniforms.uTime.value = time;
      if (accentA) uniforms.uAccentA.value.copy(accentA);
      if (accentB) uniforms.uAccentB.value.copy(accentB);
      if (swirl != null) uniforms.uSwirl.value = swirl;
    },
    dispose() { geo.dispose(); mat.dispose(); },
  };
}
