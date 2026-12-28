// §30 budget probe: mesh / triangle counts for watch, every variant and the wrist.
import * as THREE from 'three';
const gradient = { addColorStop() {} };
const ctx2d = new Proxy({ createLinearGradient: () => gradient, createRadialGradient: () => gradient }, { get: (t, k) => (k in t ? t[k] : () => {}), set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d }) };
const root = new URL('../../', import.meta.url).href;
const { createMaterials } = await import(root + 'src/gl/materials.js');
const real = createMaterials({ capabilities: { getMaxAnisotropy: () => 8 } });
const keys = ['steelBrushed', 'steelPolished', 'steelDark', 'brass', 'brassPlain', 'gilt', 'bridge', 'perlage', 'blueSteel', 'enamel', 'rehautMat', 'dialPrint', 'sapphire', 'ruby', 'leather', 'dialMat', 'lume', 'stitch', 'weave', 'casebackPrint'];
const mats = Object.fromEntries(keys.map((k) => [k, new THREE.MeshStandardMaterial()]));
const V = await import(root + 'src/gl/models/variants.js');
const W = await import(root + 'src/gl/models/wrist.js');
const { createWatch } = await import(root + 'src/gl/watch.js');
const count = (r) => {
  let m = 0, t = 0;
  r.traverse((o) => {
    if (o.isMesh) {
      m++;
      const g = o.geometry;
      const c = g.index ? g.index.count : g.attributes.position.count;
      t += (c / 3) * (o.isInstancedMesh ? o.count : 1);
    }
  });
  return `${m} meshes / ${Math.round(t)} tris`;
};
for (const [n, fn] of [['origin', null], ['depth', V.createDepth], ['orbit', V.createOrbit], ['split', V.createSplit], ['veil', V.createVeil]]) {
  const w = fn ? fn(mats) : createWatch(mats);
  console.log(n, count(w.root));
  w.dispose?.();
}
const wr = W.createWrist(mats);
console.log('wrist', count(wr.root));
wr.dispose();
console.log('textures', real.textures?.length ?? 'n/a');
