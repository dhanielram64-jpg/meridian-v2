// §33 M3: the only place the "By the numbers" claims live.
// test/smoke.mjs measures the real build and fails if these drift, so the block can never brag.
export const COLOPHON = {
  meshes: 127, // one piece (Origin), counted in test/smoke.mjs §30
  tris: 41028,
  calibres: 5,
  fonts: 3, // Bodoni Moda, Archivo, IBM Plex Mono — all OFL, all self-hosted
  external: 0, // requests leaving the origin: none
  trackers: 0,
  extraDeps: 0, // runtime dependencies added since §30 (three, gsap, lenis only)
};

export function colophonStats(c = COLOPHON) {
  return [
    { n: c.meshes.toLocaleString('en-US'), label: 'meshes in one piece', note: 'every part built in code — Origin' },
    { n: c.tris.toLocaleString('en-US'), label: 'triangles', note: 'one piece, no imported model' },
    { n: String(c.calibres), label: 'calibres', note: 'one per piece, nothing shared' },
    { n: String(c.fonts), label: 'typefaces', note: 'Bodoni Moda, Archivo, IBM Plex Mono — OFL' },
    { n: String(c.external), label: 'external requests', note: 'no CDN, no image host, no font host' },
    { n: String(c.trackers), label: 'trackers', note: 'no analytics, no pixels' },
    { n: String(c.extraDeps), label: 'extra runtime dependencies', note: 'three, gsap, lenis — unchanged since §30' },
  ];
}
