import * as THREE from 'three';

// Procedural studio environment: a few emissive "light cards" baked through PMREM
// so brushed steel picks up long, clean highlights instead of a generic sky.
// V2.6: three themes — bright (Origin/Split/Veil), deep (Depth), night (Orbit).
const THEMES = {
  bright: {
    stops: [[0, '#4a5a54'], [0.42, '#161d1a'], [0.7, '#080c0b'], [1, '#242b28']],
    cards: [
      [0xffe7c4, 6], [0xb9d2ff, 3], [0xffffff, 2], [0xfff1dc, 5.5],
      [0xffd9a8, 3.2], [0xfff1dc, 4.2], [0xffffff, 16], [0xfff6e8, 11],
    ],
  },
  deep: {
    stops: [[0, '#0a2a4a'], [0.42, '#061a33'], [0.7, '#020a16'], [1, '#071b2e']],
    cards: [
      [0x9fd8ff, 4], [0x2f7fd0, 2], [0xdff3ff, 1.2], [0x6fb8ff, 4.5],
      [0x3f8fd8, 2.4], [0x8fcfff, 3], [0xffffff, 12], [0xbfe6ff, 8],
    ],
  },
  night: {
    stops: [[0, '#1a2145'], [0.42, '#0b0e1f'], [0.7, '#05060e'], [1, '#0d1124']],
    cards: [
      [0xdfe4ff, 3.5], [0x6f7fd0, 1.6], [0xe8ecff, 1.6], [0xaab4ff, 3.2],
      [0x8f9be8, 1.8], [0xbcc4ff, 2.4], [0xffffff, 9], [0xe8ecff, 6],
    ],
  },
};
// card placement shared by all themes (same key/rim/fill positions as v1)
const CARDS = [
  [6, 4, [-4, 4, 3]], [2, 5, [5, 1, -2]], [5, 1.2, [0, 6, 0]], [6.5, 4.5, [1.5, 2.6, -4.6]],
  [2.4, 4, [5.2, 1.4, -3.4]], [8, 5, [1.6, -3.4, -4.4]], [1.4, 1.4, [-2.4, -2.6, -3.8]], [1.8, 1.1, [3.2, -1.8, -3.2]],
];

export function createEnv(renderer, scene, theme = 'bright') {
  const T = THEMES[theme] || THEMES.bright;
  const envScene = new THREE.Scene();
  // vertical gradient backdrop: metals need a falloff across their surface, flat
  // cards alone give them a single tone.
  const gc = document.createElement('canvas');
  gc.width = 16;
  gc.height = 256;
  const gg = gc.getContext('2d');
  const grad = gg.createLinearGradient(0, 0, 0, 256);
  for (const [o, c] of T.stops) grad.addColorStop(o, c);
  gg.fillStyle = grad;
  gg.fillRect(0, 0, 16, 256);
  const bg = new THREE.CanvasTexture(gc);
  bg.mapping = THREE.EquirectangularReflectionMapping;
  bg.colorSpace = THREE.SRGBColorSpace;
  envScene.background = bg;

  const card = (color, intensity, w, h, pos) => {
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
    mat.color.set(color).multiplyScalar(intensity);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
    return mesh;
  };

  T.cards.forEach(([color, intensity], i) => {
    const [w, h, pos] = CARDS[i];
    card(color, intensity, w, h, pos);
  });

  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(envScene, 0.02);
  if (scene.environment == null) {
    scene.environment = rt.texture;
    scene.environmentIntensity = 1.0;
  }
  pmrem.dispose();
  envScene.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  return rt;
}
