import * as THREE from 'three';

/* ---------- gear ---------- */

export function makeGear(teeth, radius, thickness, toothDepth, holeR = 0.055) {
  const rOuter = radius;
  const rRoot = radius - toothDepth;
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.5;
    const a3 = a0 + step * 0.68;
    const pts = [
      [rRoot, a0],
      [rOuter, a1],
      [rOuter, a2],
      [rRoot, a3],
    ];
    for (let k = 0; k < 4; k++) {
      const [r, a] = pts[k];
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0 && k === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
  }
  shape.closePath();

  if (holeR > 0) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true, // §30: real chamfer on the tooth flanks so macro light catches them
    bevelSize: Math.min(0.004, thickness * 0.3),
    bevelThickness: Math.min(0.003, thickness * 0.25),
    bevelSegments: 1,
    curveSegments: 4,
    steps: 1,
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

/* ---------- applied index (faceted baton, pivot at origin) ---------- */

export function makeIndex(len = 0.15, w = 0.05) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, -len / 2);
  s.lineTo(w / 2, -len / 2);
  s.lineTo(w * 0.34, len / 2);
  s.lineTo(-w * 0.34, len / 2);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.016,
    bevelEnabled: true,
    bevelSize: 0.007,
    bevelThickness: 0.006,
    bevelSegments: 1,
    steps: 1,
  });
  geo.translate(0, 0, -0.008);
  return geo;
}

/* ---------- hand (dauphine, pivot at origin, pointing +Y) ---------- */

export function makeHand(length, tail, width) {
  const w = width / 2;
  const s = new THREE.Shape();
  s.moveTo(0, -tail);
  s.lineTo(w * 0.55, -tail * 0.25);
  s.lineTo(w, length * 0.1);
  s.lineTo(w * 0.42, length * 0.46);
  s.lineTo(0, length);
  s.lineTo(-w * 0.42, length * 0.46);
  s.lineTo(-w, length * 0.1);
  s.lineTo(-w * 0.55, -tail * 0.25);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true, // §30: faceted edges + a centre ridge via the small bevel
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 1,
    curveSegments: 4,
    steps: 1,
  });
  geo.translate(0, 0, -0.006);
  return geo;
}

/* ---------- organic bridge ---------- */

export function makeBridge(length, width) {
  const L = length / 2;
  const w = width / 2;
  const s = new THREE.Shape();
  s.moveTo(-w * 0.9, -L);
  s.bezierCurveTo(-w * 1.25, -L * 0.35, -w * 0.8, L * 0.1, -w * 1.05, L * 0.55);
  s.quadraticCurveTo(-w * 1.1, L, -w * 0.25, L);
  s.lineTo(w * 0.35, L * 0.98);
  s.quadraticCurveTo(w * 1.1, L * 0.96, w * 0.95, L * 0.45);
  s.bezierCurveTo(w * 0.72, 0, w * 0.62, -L * 0.45, w * 0.85, -L);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.026,
    bevelEnabled: true,
    bevelSize: 0.011,
    bevelThickness: 0.01,
    bevelSegments: 1,
    curveSegments: 10,
    steps: 1,
  });
  geo.translate(0, 0, -0.013);
  return geo;
}

/* ---------- spiral (hairspring / mainspring) ---------- */

export function makeSpiral(turns, r0, r1, tube, segments) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const a = t * turns * Math.PI * 2;
    const r = r0 + (r1 - r0) * t;
    pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, segments, tube, 5, false);
}

/* ---------- strap ribbon along a CatmullRom curve ---------- */

export function makeRibbonGeometry(points, widthStart, widthEnd, thickness, samples = 26) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5);
  const frames = curve.computeFrenetFrames(samples, false);
  const P = [];
  const pos = [];
  const uv = [];
  const idx = [];
  const h = thickness / 2;
  let dist = 0;
  let prev = null;

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const p = curve.getPointAt(t);
    const tan = frames.tangents[i];
    // normal in the YZ plane (width always runs along world X, like the lugs)
    const n = new THREE.Vector3(0, -tan.z, tan.y).normalize();
    const w = (widthStart + (widthEnd - widthStart) * t) / 2;
    if (prev) dist += p.distanceTo(prev);
    prev = p.clone();
    P.push({ p, n, w, u: dist });
  }

  for (let i = 0; i <= samples; i++) {
    const { p, n, w, u } = P[i];
    const o = 0.5; // uv u repeats handled by texture.repeat
    const quad = [
      [-w, h],
      [w, h],
      [w, -h],
      [-w, -h],
    ];
    for (let k = 0; k < 4; k++) {
      const [sx, sn] = quad[k];
      pos.push(p.x + sx, p.y + n.y * sn, p.z + n.z * sn);
      uv.push(u * o, k === 0 || k === 3 ? 0 : 1);
    }
    if (i < samples) {
      const a = i * 4;
      const b = a + 4;
      // outer face, inner face, two edges
      idx.push(a, b, b + 1, a, b + 1, a + 1);
      idx.push(a + 2, b + 2, b + 3, a + 2, b + 3, a + 3);
      idx.push(a, a + 3, b + 3, a, b + 3, b);
      idx.push(a + 1, b + 1, b + 2, a + 1, b + 2, a + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.userData.curve = curve;
  return geo;
}
