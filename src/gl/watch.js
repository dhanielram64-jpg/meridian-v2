import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeGear, makeHand, makeIndex, makeBridge, makeSpiral, makeRibbonGeometry } from './shapes.js';
import { sweep6 } from '../core/horology.js';
import { DIMS } from '../config/dims.js';

const TAU = Math.PI * 2;

export function createWatch(mats) {
  const {
    steelBrushed,
    steelPolished,
    steelDark,
    brassPlain,
    gilt,
    bridge,
    perlage,
    blueSteel,
    enamel,
    rehautMat,
    dialPrint,
    sapphire,
    ruby,
    leather,
    dialMat,
    lume,
    stitch,
    casebackPrint,
  } = mats;

  const root = new THREE.Group();
  const parts = []; // explode registry
  const reg = (obj, off = [0, 0, 0]) => {
    parts.push({ obj, base: obj.position.clone(), off: new THREE.Vector3(...off) });
    return obj;
  };

  const mesh = (geo, mat) => {
    const m = new THREE.Mesh(geo, mat);
    return m;
  };

  // §32.1 winding rotor: a gold half-disc on a hub, behind the bridges, spins with q
  const rotorG = new THREE.Group();
  rotorG.name = 'rotor';
  rotorG.position.set(0, 0, -0.42);
  // added to root at the END of createWatch: worlds/wrist.js indexes root children by order
  const rotorW = mesh(new THREE.CircleGeometry(0.76, 40, 0.35, Math.PI), gilt);
  rotorG.add(rotorW);
  const rotorHub = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 24), steelPolished);
  rotorHub.rotation.x = Math.PI / 2;
  rotorG.add(rotorHub);
  const rotorRing = mesh(new THREE.RingGeometry(0.6, 0.76, 40, 1, 0.35, Math.PI), steelPolished);
  rotorRing.position.z = 0.004;
  rotorG.add(rotorRing);
  reg(rotorG, [0, 0, -0.63]); // lands between caseback (-1.34) and bridges (-0.92) when open

  /* ================= CASE ================= */
  const caseG = new THREE.Group();
  root.add(caseG);

  // ponytail: open-ended — the caps sat exactly on the dial/caseback planes and
  // z-fought them (radial hatch). Depth on mobile GPUs is 16-bit; never stack caps.
  // §30a: the case proportions follow DIMS.origin (42 mm => 2.0 scene units at 21 mm/unit)
  const middle = mesh(new THREE.CylinderGeometry(1, 1, 0.36, 96, 1, true), steelBrushed);
  middle.name = 'case';
  middle.rotation.x = Math.PI / 2;
  middle.position.z = 0.02;
  caseG.add(middle);

  for (const z of [0.225, -0.17]) {
    const chamfer = mesh(new THREE.TorusGeometry(0.985, 0.028, 12, 96), steelPolished);
    chamfer.position.z = z;
    caseG.add(chamfer);
  }

  const bezel = mesh(new THREE.TorusGeometry(0.93, 0.052, 16, 96), steelPolished);
  bezel.position.z = 0.265;
  caseG.add(bezel);

  const rehaut = mesh(new THREE.CylinderGeometry(0.88, 0.86, 0.06, 96, 1, true), rehautMat);
  rehaut.name = 'rehaut';
  rehaut.rotation.x = Math.PI / 2;
  rehaut.position.z = 0.25;
  caseG.add(rehaut);

  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const lug = mesh(new RoundedBoxGeometry(0.2, 0.34, 0.26, 4, 0.07), steelBrushed);
      lug.position.set(sx * 0.42, sy * 1.02, -0.02);
      lug.rotation.z = sy * 0.18;
      caseG.add(lug);
    }
  }
  for (const sy of [-1, 1]) {
    const bar = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 12), steelPolished);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, sy * 1.14, -0.02);
    caseG.add(bar);
  }

  // crown
  const crown = new THREE.Group();
  crown.position.set(1.08, 0, 0);
  caseG.add(crown);
  const tube = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 24), steelPolished);
  tube.rotation.z = Math.PI / 2;
  crown.add(tube);

  const crownSpin = new THREE.Group();
  crownSpin.position.set(0.05, 0, 0);
  crown.add(crownSpin);
  const head = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.16, 32), steelPolished);
  head.rotation.z = Math.PI / 2;
  crownSpin.add(head);

  const knurlGeo = new THREE.BoxGeometry(0.16, 0.05, 0.03);
  const knurl = new THREE.InstancedMesh(knurlGeo, steelPolished, 20);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const eul = new THREE.Euler();
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU;
    eul.set(a, 0, 0);
    q.setFromEuler(eul);
    m4.compose(
      new THREE.Vector3(0, Math.cos(a) * 0.168, Math.sin(a) * 0.168),
      q,
      new THREE.Vector3(1, 1, 1)
    );
    knurl.setMatrixAt(i, m4);
  }
  knurl.instanceMatrix.needsUpdate = true;
  crownSpin.add(knurl);
  // §30 crown: outer face disc + pip so the macro reads a finished crown, not an open cylinder
  const cFace = mesh(new THREE.CircleGeometry(0.168, 32), steelPolished);
  cFace.rotation.y = Math.PI / 2;
  cFace.position.x = 0.081;
  crownSpin.add(cFace);
  const cPip = mesh(new THREE.SphereGeometry(0.03, 16, 10, 0, TAU, 0, Math.PI / 2), steelPolished);
  cPip.rotation.z = -Math.PI / 2;
  cPip.position.x = 0.081;
  crownSpin.add(cPip);

  // caseback + crystals
  const casebackG = new THREE.Group();
  root.add(casebackG);
  const cbRing = mesh(new THREE.TorusGeometry(0.86, 0.05, 16, 96), steelPolished);
  cbRing.position.z = -0.19;
  casebackG.add(cbRing);
  if (casebackPrint) {
    const eng = mesh(new THREE.CircleGeometry(0.845, 64), casebackPrint);
    eng.rotation.y = Math.PI;
    eng.position.z = -0.1975;
    eng.renderOrder = 3;
    eng.name = 'caseback-engraving';
    casebackG.add(eng);
  }
  const cbGlass = mesh(new THREE.CircleGeometry(0.8, 64), sapphire);
  cbGlass.rotation.y = Math.PI;
  cbGlass.position.z = -0.195;
  cbGlass.renderOrder = 4;
  casebackG.add(cbGlass);
  reg(casebackG, [0, 0, -1.15]);

  // §30 double-domed sapphire: shallow spherical cap (sag ≈ 0.07 units) that clears the
  // minute hand at its tip (0.267) while meeting the bezel at the rim (0.257).
  const DOME_R = 6;
  const domeCut = Math.asin(0.9 / DOME_R);
  const crystal = mesh(new THREE.SphereGeometry(DOME_R, 64, 12, 0, TAU, 0, domeCut), sapphire);
  crystal.name = 'crystal';
  crystal.rotation.x = Math.PI / 2;
  crystal.position.z = 0.325 - DOME_R;
  crystal.renderOrder = 5;
  caseG.add(crystal);

  // gasket line between case band and bezel
  const gasket = mesh(new THREE.TorusGeometry(0.955, 0.012, 8, 96), steelDark);
  gasket.position.z = 0.185;
  caseG.add(gasket);

  // P0-B: the case front/dial/hands recede with the explode so the dark case
  // silhouette never sits right behind the train.
  reg(caseG, [0, 0, 5]);

  /* ================= DIAL ================= */
  const dialG = new THREE.Group();
  root.add(dialG);

  const disc = mesh(new THREE.CircleGeometry(0.9, 96), dialMat || enamel);
  disc.name = 'dial';
  disc.position.z = 0.2;
  dialG.add(disc);

  const print = mesh(new THREE.CircleGeometry(0.9, 96), dialPrint);
  print.name = 'dialPrint';
  print.position.z = 0.214;
  print.renderOrder = 2;
  dialG.add(print);

  // §30 applied indices: faceted batons (bevelled extrude) + lume inlay, both instanced
  const idxGeo = makeIndex(0.15, 0.05);
  const idxSpots = [];
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * TAU;
    for (const dx of h === 0 ? [-0.05, 0.05] : [0]) idxSpots.push([Math.sin(a) * 0.72 + dx, Math.cos(a) * 0.72, -a]);
  }
  const idxMesh = new THREE.InstancedMesh(idxGeo, steelPolished, idxSpots.length);
  const lumeGeo = new THREE.BoxGeometry(0.022, 0.105, 0.006);
  const lumeMesh = new THREE.InstancedMesh(lumeGeo, lume || steelPolished, idxSpots.length);
  idxSpots.forEach(([x, y, rot], i) => {
    q.setFromEuler(eul.set(0, 0, rot));
    m4.compose(new THREE.Vector3(x, y, 0.228), q, new THREE.Vector3(1, 1, 1));
    idxMesh.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(x, y, 0.249), q, new THREE.Vector3(1, 1, 1));
    lumeMesh.setMatrixAt(i, m4);
  });
  idxMesh.instanceMatrix.needsUpdate = true;
  lumeMesh.instanceMatrix.needsUpdate = true;
  idxMesh.name = 'indices';
  dialG.add(idxMesh, lumeMesh);

  const subRing = mesh(new THREE.TorusGeometry(0.17, 0.008, 8, 48), steelPolished);
  subRing.position.set(0, -0.46, 0.214);
  dialG.add(subRing);

  /* ================= HANDS ================= */
  const handsG = new THREE.Group();
  root.add(handsG);

  const hourHand = mesh(makeHand(0.5, 0.1, 0.062), steelPolished);
  hourHand.position.z = 0.246;
  handsG.add(hourHand);

  const minuteHand = mesh(makeHand(0.76, 0.12, 0.05), steelPolished);
  minuteHand.position.z = 0.26;
  handsG.add(minuteHand);

  const cap = mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.03, 24), steelPolished);
  cap.rotation.x = Math.PI / 2;
  cap.position.z = 0.264;
  handsG.add(cap);
  const capJewel = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 16), brassPlain);
  capJewel.rotation.x = Math.PI / 2;
  capJewel.position.z = 0.282;
  handsG.add(capJewel);

  const subHandGeo = new THREE.BoxGeometry(0.014, 0.16, 0.008);
  subHandGeo.translate(0, 0.03, 0);
  const subHand = mesh(subHandGeo, brassPlain);
  subHand.position.set(0, -0.46, 0.228);
  handsG.add(subHand);

  /* ================= MOVEMENT ================= */
  const moveG = new THREE.Group();
  root.add(moveG);

  // main plate
  const plateG = new THREE.Group();
  moveG.add(plateG);
  const plate = mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.028, 64), perlage);
  plate.name = 'plate';
  plate.rotation.x = Math.PI / 2;
  plate.position.z = -0.07;
  plateG.add(plate);
  const pillarGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.1, 10);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i / 4) * TAU;
    const p = mesh(pillarGeo, brassPlain);
    p.rotation.x = Math.PI / 2;
    p.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, -0.12);
    plateG.add(p);
  }
  reg(plateG, [0, 0, -0.06]);

  // dial + hands are re-mapped after the registry is built
  reg(dialG, [0, 0, 5]);
  reg(handsG, [0, 0, 5]);

  // gear train — 5 meshing wheels (centre distance ≈ (r1+r2)·0.95) + steel ratchet
  const trainG = new THREE.Group();
  moveG.add(trainG);
  // t 0.010 + z step 0.030 keeps a 0.02 axial gap between neighbouring wheels so
  // meshing teeth never intersect in depth.
  const gearDefs = [
    { teeth: 40, r: 0.24, t: 0.01, d: 0.013, pos: [0.3, 0.2, -0.115], hole: 0.19, key: 'barrel', ex: -0.44, mat: brassPlain },
    { teeth: 36, r: 0.22, t: 0.01, d: 0.012, pos: [-0.05, -0.08, -0.145], hole: 0.06, key: 'center', ex: -0.48, mat: brassPlain },
    { teeth: 28, r: 0.17, t: 0.01, d: 0.009, pos: [-0.38, 0.09, -0.175], hole: 0.05, key: 'third', ex: -0.52, mat: brassPlain },
    { teeth: 24, r: 0.13, t: 0.01, d: 0.007, pos: [-0.32, -0.21, -0.205], hole: 0.045, key: 'fourth', ex: -0.56, mat: brassPlain },
    { teeth: 18, r: 0.09, t: 0.01, d: 0.0055, pos: [-0.11, -0.27, -0.235], hole: 0.035, key: 'escape', ex: -0.6, mat: brassPlain },
    { teeth: 24, r: 0.17, t: 0.01, d: 0.016, pos: [0.56, -0.08, -0.13], hole: 0.11, key: 'ratchet', ex: -0.4, mat: gilt },
  ];
  const gears = {};
  for (const g of gearDefs) {
    const m = mesh(makeGear(g.teeth, g.r, g.t, g.d, g.hole), g.mat);
    m.position.set(...g.pos);
    if (g.key === 'ratchet') for (let i = 0; i < 4; i++) {
      const bar = mesh(new THREE.BoxGeometry(0.30, 0.03, 0.012), g.mat);
      bar.rotation.z = (i * Math.PI) / 4;
      m.add(bar);
    }
    trainG.add(m);
    gears[g.key] = m;
    reg(m, [0, 0, g.ex]);
  }

  const click = mesh(new THREE.BoxGeometry(0.14, 0.045, 0.026), steelBrushed);
  click.position.set(0.78, 0.06, -0.125);
  click.rotation.z = 0.5;
  trainG.add(click);
  reg(click, [0, 0, -0.4]);

  // barrel: solid brass drum inside the toothed rim, mainspring spiral on top
  const barrelG = new THREE.Group();
  barrelG.position.set(0.3, 0.2, -0.115);
  moveG.add(barrelG);
  const drum = mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.05, 48), brassPlain);
  drum.rotation.x = Math.PI / 2;
  barrelG.add(drum);
  const spring = mesh(makeSpiral(9, 0.045, 0.185, 0.008, 280), blueSteel);
  spring.position.z = -0.034;
  barrelG.add(spring);
  const arbor = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.09, 12), steelPolished);
  arbor.rotation.x = Math.PI / 2;
  barrelG.add(arbor);
  reg(barrelG, [0, 0, -0.44]);

  // pallet fork (two small ruby stones)
  const palletG = new THREE.Group();
  moveG.add(palletG);
  const fork = mesh(new THREE.BoxGeometry(0.18, 0.03, 0.02), steelPolished);
  fork.position.set(-0.26, -0.33, -0.168);
  fork.rotation.z = -0.4;
  palletG.add(fork);
  for (const dx of [-0.06, 0.06]) {
    const pal = mesh(new THREE.BoxGeometry(0.022, 0.036, 0.03), ruby);
    pal.position.set(-0.26 + dx, -0.33 + dx * 0.4, -0.168);
    pal.rotation.z = -0.4;
    palletG.add(pal);
  }
  reg(palletG, [0, 0, -0.3]);

  // balance
  const balanceG = new THREE.Group();
  balanceG.position.set(-0.46, -0.33, -0.17);
  moveG.add(balanceG);
  const balWheel = mesh(new THREE.TorusGeometry(0.19, 0.02, 12, 48), brassPlain);
  balanceG.add(balWheel);
  const spokeGeo = new THREE.BoxGeometry(0.38, 0.022, 0.018);
  const sp1 = mesh(spokeGeo, brassPlain);
  const sp2 = mesh(spokeGeo, brassPlain);
  sp2.rotation.z = Math.PI / 2;
  balanceG.add(sp1, sp2);
  const staff = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 12), steelPolished);
  staff.rotation.x = Math.PI / 2;
  balanceG.add(staff);
  const hairspring = mesh(makeSpiral(6, 0.045, 0.115, 0.004, 160), blueSteel);
  hairspring.position.z = 0.03;
  balanceG.add(hairspring);
  reg(balanceG, [0, 0, -0.7]);

  // plate furniture: 3 countersunk screw holes + gold chaton at the centre
  const holeGeo = new THREE.CylinderGeometry(0.035, 0.018, 0.02, 16);
  for (const [x, y] of [
    [0.62, 0.42],
    [-0.68, 0.2],
    [0.06, -0.66],
  ]) {
    const h = mesh(holeGeo, steelDark);
    h.rotation.x = Math.PI / 2;
    h.position.set(x, y, -0.085);
    plateG.add(h);
  }
  const hubChaton = mesh(new THREE.TorusGeometry(0.05, 0.016, 8, 20), gilt);
  hubChaton.position.set(0, 0, -0.086);
  plateG.add(hubChaton);

  // bridges: 2 slim train bridges + escape cock + balance cock, rhodium, bevelled
  const bridgesG = new THREE.Group();
  moveG.add(bridgesG);
  // each bridge carries its own pivot jewels and slides off the train on explode
  const bridgeDefs = [
    { c: [0.125, 0.06], len: 0.62, wid: 0.15, dir: Math.atan2(-0.781, -0.625), z: -0.30,
      slide: [0, 0.42], jewels: [[0.3, 0.2, -0.326], [-0.05, -0.08, -0.326]] },
    { c: [-0.335, -0.0475], len: 0.36, wid: 0.14, dir: Math.atan2(0.311, -0.951), z: -0.30,
      slide: [-0.40, 0.02], jewels: [[-0.38, 0.09, -0.326], [-0.32, -0.21, -0.326]] },
    { c: [-0.11, -0.27], len: 0.26, wid: 0.12, dir: Math.atan2(0.6, -0.8), z: -0.30,
      slide: [0.02, -0.40], jewels: [[-0.11, -0.27, -0.326]] },
    { c: [-0.5, -0.36], len: 0.36, wid: 0.14, dir: Math.atan2(-0.16, -0.12), z: -0.32,
      slide: [-0.28, 0.18], jewels: [[-0.46, -0.33, -0.346]] },
  ];
  const rubyGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.03, 14);
  const chatonGeo = new THREE.TorusGeometry(0.024, 0.008, 6, 16);
  const screwGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.018, 12);
  const slotGeo = new THREE.BoxGeometry(0.05, 0.007, 0.004);

  const addJewel = (parent, x, y, z) => {
    const j = mesh(rubyGeo, ruby);
    j.rotation.x = Math.PI / 2;
    j.position.set(x, y, z);
    parent.add(j);
    const c = mesh(chatonGeo, gilt);
    c.position.set(x, y, z - 0.008);
    parent.add(c);
  };
  const addScrew = (parent, x, y, z, rot) => {
    const s = mesh(screwGeo, steelPolished);
    s.rotation.x = Math.PI / 2;
    s.position.set(x, y, z);
    parent.add(s);
    const slot = mesh(slotGeo, steelDark);
    slot.position.set(x, y, z - 0.011);
    slot.rotation.z = rot;
    parent.add(slot);
  };

  bridgeDefs.forEach((b, i) => {
    const g = new THREE.Group();
    bridgesG.add(g);
    const m = mesh(makeBridge(b.len, b.wid), bridge);
    m.position.set(b.c[0], b.c[1], b.z);
    m.rotation.z = -b.dir;
    g.add(m);
    const dx = Math.sin(b.dir);
    const dy = Math.cos(b.dir);
    for (const f of [-0.47, 0.45]) {
      addScrew(g, b.c[0] + dx * b.len * f, b.c[1] + dy * b.len * f, b.z - 0.026, i * 0.7 + f);
    }
    for (const [jx, jy, jz] of b.jewels) addJewel(g, jx, jy, jz);
    reg(g, [b.slide[0], b.slide[1], -0.62]);
  });

  /* ================= STRAP ================= */
  const strapG = new THREE.Group();
  root.add(strapG);
  const strapLug12 = new THREE.Group();
  strapLug12.position.set(0, 1.1, -0.02);
  const strapLug6 = new THREE.Group();
  strapLug6.position.set(0, -1.1, -0.02);
  strapG.add(strapLug12, strapLug6);

  const pts12 = [
    [0, 1.1, -0.02],
    [0, 1.4, -0.06],
    [0, 1.58, -0.35],
    [0, 1.52, -0.85],
    [0, 1.15, -1.32],
    [0, 0.55, -1.55],
    [0, -0.02, -1.52],
    [0, -0.42, -1.5],
  ];
  const pts6 = [
    [0, -1.1, -0.02],
    [0, -1.4, -0.06],
    [0, -1.58, -0.35],
    [0, -1.52, -0.85],
    [0, -1.15, -1.32],
    [0, -0.55, -1.55],
    [0, -0.05, -1.47],
  ];
  const rel = (pts, pivot) => pts.map(([x, y, z]) => [x, y - pivot[1], z - pivot[2]]);

  const strap12 = mesh(makeRibbonGeometry(rel(pts12, [0, 1.1, -0.02]), 0.72, 0.66, 0.05, 26), leather);
  strap12.name = 'strapRibbon';
  strapLug12.add(strap12);
  const strap6 = mesh(makeRibbonGeometry(rel(pts6, [0, -1.1, -0.02]), 0.72, 0.68, 0.05, 26), leather);
  strap6.name = 'strapRibbon';
  strapLug6.add(strap6);

  // §30 raised saddle stitching along both strap edges (one InstancedMesh per half)
  for (const strap of [strap12, strap6]) {
    const curve = strap.geometry.userData.curve;
    const N = 22;
    const st = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.02, 0.03), stitch || leather, N * 2);
    const p = new THREE.Vector3();
    const T = new THREE.Vector3();
    let k = 0;
    for (let i = 1; i < N; i++) {
      const t = i / N;
      curve.getPointAt(t, p);
      curve.getTangentAt(t, T);
      const ang = Math.atan2(T.y, T.z);
      for (const side of [-1, 1]) {
        q.setFromEuler(eul.set(ang, 0, 0));
        m4.compose(new THREE.Vector3(side * 0.29, p.y, p.z), q, new THREE.Vector3(1, 1, 1));
        st.setMatrixAt(k++, m4);
      }
    }
    st.instanceMatrix.needsUpdate = true;
    st.name = 'strap-stitch';
    st.visible = true;
    strap.add(st);
  }

  // buckle at the end of the 12-o'clock half
  const buckle = new THREE.Group();
  buckle.position.set(0, -1.52, -1.52);
  buckle.rotation.x = Math.PI + 0.05;
  strapLug12.add(buckle);
  const bPlate = mesh(new THREE.BoxGeometry(0.78, 0.12, 0.06), steelPolished);
  buckle.add(bPlate);
  const frameBits = [
    [new THREE.BoxGeometry(0.05, 0.2, 0.1), -0.4, 0],
    [new THREE.BoxGeometry(0.05, 0.2, 0.1), 0.4, 0],
    [new THREE.BoxGeometry(0.85, 0.05, 0.1), 0, 0.075],
    [new THREE.BoxGeometry(0.85, 0.05, 0.1), 0, -0.075],
  ];
  for (const [geo, x, y] of frameBits) {
    const b = mesh(geo, steelPolished);
    b.position.set(x, y, 0);
    buckle.add(b);
  }
  const pin = mesh(new THREE.BoxGeometry(0.02, 0.18, 0.02), steelPolished);
  pin.position.set(0.06, 0, 0.02);
  buckle.add(pin);

  // keeper loops: leather bands wrapping the strap curve at the 12-o'clock tail
  for (const [y, z] of [
    [-1.2, -1.48],
    [-1.36, -1.47],
  ]) {
    const kg = new THREE.TorusGeometry(0.36, 0.042, 8, 24);
    kg.rotateX(Math.PI / 2);
    kg.scale(1.05, 1, 0.26);
    const k = mesh(kg, leather);
    k.name = 'keeper';
    k.position.set(0, y, z);
    strapLug12.add(k);
  }

  /* ================= UPDATE ================= */
  const leatherA = new THREE.Color(0x8a5a34);
  const leatherB = new THREE.Color(0x7a4a2a);

  function update(state) {
    const { watchSeconds, explode, reserve, strapT, time, reduced, showStrap } = state;

    // hands
    hourHand.rotation.z = -((watchSeconds % 43200) / 43200) * TAU;
    minuteHand.rotation.z = -((watchSeconds % 3600) / 3600) * TAU;
    const sub = sweep6(watchSeconds); // §29: 21,600 vph = 6 beats / s
    subHand.rotation.z = -(sub / 60) * TAU;

    // crown winds with the reserve
    crownSpin.rotation.x = (reserve / 42) * Math.PI * 6;

    // gear train: escape wheel drives the ratios so the train visibly turns with the scroll
    const s = (watchSeconds / 20) * TAU + (state.train || 0) * TAU;
    gears.escape.rotation.z = -s;
    gears.fourth.rotation.z = s * (18 / 24);
    gears.third.rotation.z = -s * (18 / 28);
    gears.center.rotation.z = s * (18 / 36);
    gears.barrel.rotation.z = -s * (18 / 40);
    gears.ratchet.rotation.z = -s * (18 / 24);

    // §32.1 rotor + balance follow the showcase scrub (origin-3 / veil-3)
    rotorG.visible = !state.skipExplode; // coda poses parts by hand (§28b) — keep its geometry as approved
    rotorG.rotation.z = state.rotor || 0;
    balanceG.rotation.z = reduced
      ? 0
      : Math.sin(TAU * 3 * time + (state.balancePhase || 0)) * (state.balanceAmp ?? 0.85);

    // explosion
    if (state.skipExplode) return;
    for (const p of parts) {
      p.obj.position.set(
        p.base.x + p.off.x * explode,
        p.base.y + p.off.y * explode,
        p.base.z + p.off.z * explode
      );
    }
    // P0-B: the caseback (ring + glass) would float in front of the calibre — hide
    // it once the view opens, so the train is unobstructed. Closed again by 0.76.
    casebackG.visible = explode < 0.05;
    // front watch is gone by explode 0.25 (p ~ 0.54) so no mini-watch floats
    // beside the calibre; back to full size once explode drops below 0.25.
    const ex01 = Math.min(1, explode / 0.25);
    const cs = 1 - ex01 * ex01 * (3 - 2 * ex01);
    caseG.scale.setScalar(cs); dialG.scale.setScalar(cs); handsG.scale.setScalar(cs);
    caseG.visible = dialG.visible = handsG.visible = cs > 0.01;

    // strap
    strapG.visible = !!showStrap;
    const sc = 0.03 + 0.97 * strapT;
    strapLug12.scale.set(1, sc, sc);
    strapLug6.scale.set(1, sc, sc);
    if (state.strapHex) { leatherA.set(state.strapHex).multiplyScalar(1.08); leatherB.set(state.strapHex); }
    leather.color.lerpColors(leatherA, leatherB, strapT);
  }

  root.add(rotorG); // stays last so case/caseback/dial/hands/movement/strap order holds

  return {
    root,
    update,
    dispose() {
      root.traverse((o) => {
        if (o.isMesh) {
          if (o.geometry) o.geometry.dispose();
        }
      });
    },
  };
}
