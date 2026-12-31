import * as THREE from 'three';

// Fullscreen shader wipe drawn in-canvas after the world render (V2.16B).
const vertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const fragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uProgress, uTime, uAspect, uVariant, uDir;
uniform vec3 uFieldA, uFieldB, uAccentA, uAccentB;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v;
}
float mask(vec2 uv) {
  if (uVariant < 0.5) {
    vec2 c = uv - 0.5; c.x *= uAspect;
    return fbm(uv * vec2(6.0 * uAspect, 6.0) + vec2(0.0, uTime * 0.5)) * 0.6 + length(c) * 0.8;
  }
  if (uVariant < 1.5) {
    vec2 q = uv * vec2(5.0 * uAspect, 5.0);
    return sin((q.x + q.y) * 2.2 + uTime * 0.8) * 0.25 + fbm(q) * 0.75;
  }
  if (uVariant < 2.5) {
    vec2 g = floor(uv * vec2(22.0 * uAspect, 22.0));
    return hash(g) * 0.85 + noise(g * 0.2) * 0.15;
  }
  // §35 2a.6: brass light-sweep — a single soft diagonal band crossing left to right
  return clamp(uv.x * 0.88 + uv.y * 0.12 + fbm(vec2(uv.x * 3.0, uv.y * 2.0)) * 0.08, 0.0, 1.0);
}
void main() {
  float env = uProgress < 0.55 ? uProgress / 0.55
            : uProgress < 0.62 ? 1.0
            : 1.0 - (uProgress - 0.62) / 0.38;
  vec2 uvw = vec2(uDir < 0.0 ? 1.0 - vUv.x : vUv.x, vUv.y);
  float m = clamp(mask(uvw), 0.0, 1.0);
  float T = mix(-0.25, 1.25, env);
  float d = T - m;
  float a = smoothstep(-0.07, 0.07, d);
  if (a <= 0.001) discard;
  vec3 base = mix(uFieldA, uFieldB, clamp(env, 0.0, 1.0));
  vec3 accent = mix(uAccentA, uAccentB, clamp(env, 0.0, 1.0));
  float band = 1.0 - smoothstep(0.0, 0.10, abs(d));
  vec3 col = mix(base, accent, band * 0.7);
  if (uVariant > 0.5 && uVariant < 1.5) {
    col.r = mix(col.r, 1.0, band * 0.35 * step(0.5, fract((uvw.x + uvw.y) * 14.0 + uTime)));
    col.b = mix(col.b, 0.1, band * 0.25 * step(0.5, fract((uvw.x - uvw.y) * 11.0)));
  }
  gl_FragColor = vec4(col, a);
}`;

export function createWipe() {
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  const uniforms = {
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uAspect: { value: 1 },
    uVariant: { value: 0 },
    uDir: { value: 1 },
    uFieldA: { value: new THREE.Color() },
    uFieldB: { value: new THREE.Color() },
    uAccentA: { value: new THREE.Color() },
    uAccentB: { value: new THREE.Color() },
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  scene.add(quad);
  let active = false;

  return {
    get active() { return active; },
    start({ variant, dir = 1, fromTheme, toTheme, aspect }) {
      uniforms.uVariant.value = variant;
      uniforms.uDir.value = dir;
      uniforms.uFieldA.value.set(fromTheme.field);
      uniforms.uFieldB.value.set(toTheme.field);
      uniforms.uAccentA.value.set(fromTheme.accent);
      uniforms.uAccentB.value.set(toTheme.accent);
      uniforms.uAspect.value = aspect;
      uniforms.uProgress.value = 0;
      active = true;
    },
    set(p, t) {
      uniforms.uProgress.value = p;
      uniforms.uTime.value = t;
    },
    render(renderer) { renderer.render(scene, camera); },
    end() {
      active = false;
      uniforms.uProgress.value = 0;
    },
    dispose() {
      mat.dispose();
      quad.geometry.dispose();
    },
  };
}
