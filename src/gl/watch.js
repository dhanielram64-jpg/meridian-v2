import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeGear, makeHand, makeIndex, makeBridge, makeSpiral, makeRibbonGeometry } from './shapes.js';
import { sweep6 } from '../core/horology.js';
import { DIMS } from '../config/dims.js';
import { CAL, EXPLODE_KIND } from './calibres.js';

const TAU = Math.PI * 2;

// §31b: per-model caseback engraving on a transparent canvas (raised relief over the metal).
// ring=true paints only the annulus band of a RingGeometry (exhibition retaining ring).
function engraveCanvas(cal, ring) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const g = c.getContext('2d');
  if (!g || !g.fillText) return c;
  const cx = S / 2, cy = S / 2;
  // §33 ronde 2 (P1-A): the back is lit steel now — laser-etched ink is dark, not white-on-white
  g.fillStyle = ring ? 'rgba(34,40,48,0.80)' : 'rgba(30,36,44,0.88)';
  g.strokeStyle = ring ? 'rgba(34,40,48,0.62)' : 'rgba(30,36,44,0.66)';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const circ = (txt, r, size) => {
    g.font = `600 ${size}px Georgia, serif`;
    const step = TAU / txt.length;
    for (let i = 0; i < txt.length; i++) {
      const a = -Math.PI / 2 + i * step;
      g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a + Math.PI / 2);
      g.fillText(txt[i], 0, 0); g.restore();
    }
  };
  if (ring) {
    circ(`MERIDIAN · CAL. ${cal.label} · ${cal.name} · `, 226, 18);
    return c;
  }
  circ(`MERIDIAN · CAL. ${cal.label} · ${cal.name} · WATER RESISTANT ${cal.water} · `, 228, 18);
  g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 210, 0, TAU); g.stroke();
  g.font = '600 44px Georgia, serif'; g.fillText('MERIDIAN', cx, cy - 118);
  g.font = '600 26px Georgia, serif'; g.fillText(`CAL. ${cal.label}`, cx, cy - 68);
  g.font = '22px Georgia, serif'; g.fillText(cal.name, cx, cy - 34);
  g.fillText(`WATER RESISTANT ${cal.water}`, cx, cy + 10);
  g.fillText('STAINLESS STEEL', cx, cy + 42);
  g.fillText(cal.serial, cx, cy + 76);
  g.font = '16px Georgia, serif'; g.fillText('A FICTIONAL OBJECT', cx, cy + 110);
  return c;
}

export function createWatch(mats, opts = {}) {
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

  const cal = CAL(opts.model || 'origin'); // §31b: caseback type, rotor, signature
  const root = new THREE.Group();
  const parts = []; // explode registry
  // §31b: tagged registry (name feeds watch.explode.parts); re-registering an object replaces
  // its entry so a model variant can redirect a shared part (e.g. veil lifts the balance forward).
  const reg = (obj, off = [0, 0, 0], tag) => {
    const e = { obj, base: obj.position.clone(), off: new THREE.Vector3(...off), name: tag || obj.name || 'part' };
    const i = parts.findIndex((x) => x.obj === obj);
    if (i >= 0) parts[i] = e; else parts.push(e);
    return obj;
  };

  const mesh = (geo, mat) => {
    const m = new THREE.Mesh(geo, mat);
    return m;
  };

  // §31b: automatic calibres get the §32.1 winding rotor; Origin is hand-wound (no rotor —
  // mechAt's `rotor` turns the ratchet/crown wheel instead).
  const rotorG = new THREE.Group();
  rotorG.name = 'rotor';
  rotorG.position.set(0, 0, -0.42);
  // added to root at the END of createWatch: worlds/wrist.js indexes root children by order
  if (cal.rotor) {
    const rotorW = mesh(new THREE.CircleGeometry(0.76, 40, 0.35, Math.PI), gilt);
    rotorG.add(rotorW);
    const rotorHub = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 24), steelPolished);
    rotorHub.rotation.x = Math.PI / 2;
    rotorG.add(rotorHub);
    const rotorRing = mesh(new THREE.RingGeometry(0.6, 0.76, 40, 1, 0.35, Math.PI), steelPolished);
    rotorRing.position.z = 0.004;
    rotorG.add(rotorRing);
    reg(rotorG, [0, 0, -0.63], 'explode-rotor'); // between caseback (-1.34) and bridges (-0.92)
  }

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

  // §31b caseback: SOLID (Origin/Depth) = closed brushed disc + engraved ring + 6 slotted
  // screws + gasket; EXHIBITION (Orbit/Split/Veil) = closed retaining ring + micro-screws +
  // gasket + sapphire window over the calibre. Both default closed; only solid parts lift.
  const casebackG = new THREE.Group();
  casebackG.name = 'caseback';
  root.add(casebackG);
  const cbRing = mesh(new THREE.TorusGeometry(0.86, 0.05, 16, 96), steelPolished);
  cbRing.position.z = -0.19;
  casebackG.add(cbRing);
  const solid = cal.caseback === 'solid';
  const engTex = new THREE.CanvasTexture(engraveCanvas(cal, !solid));
  engTex.anisotropy = 4;
  const engMat = new THREE.MeshStandardMaterial({
    map: engTex, transparent: true, depthWrite: false, metalness: 0.9, roughness: 0.32,
  });
  const coverG = new THREE.Group();
  coverG.name = 'caseback-cover';
  casebackG.add(coverG);
  const cbR = solid ? 0.845 : 0.845;
  // §33 ronde 2 (P1-A): the closed back gets its own brighter brushed disc. The shared steel is
  // tinted by the case option and, facing the camera, mirrors the dark half of the env to near
  // black; 0.62 metalness keeps enough diffuse for the key light to rake across the brushing.
  const cbMat = solid ? steelBrushed.clone() : null;
  if (cbMat) { cbMat.color.setHex(0xd6d9db); cbMat.metalness = 0.62; cbMat.roughness = 0.36; }
  if (solid) {
    const disc = mesh(new THREE.CircleGeometry(cbR, 64), cbMat);
    disc.rotation.y = Math.PI;
    disc.position.z = -0.1975;
    coverG.add(disc);
  } else {
    const winRing = mesh(new THREE.RingGeometry(0.66, cbR, 64), steelPolished);
    winRing.rotation.y = Math.PI;
    winRing.position.z = -0.1975;
    coverG.add(winRing);
    const cbGlass = mesh(new THREE.CircleGeometry(0.67, 48), sapphire);
    cbGlass.rotation.y = Math.PI;
    cbGlass.position.z = -0.2015;
    cbGlass.renderOrder = 4;
    cbGlass.name = 'caseback-glass';
    coverG.add(cbGlass);
  }
  const eng = mesh(new THREE.CircleGeometry(solid ? cbR : cbR, 64), engMat);
  eng.rotation.y = Math.PI;
  eng.position.z = -0.1995;
  eng.renderOrder = 3;
  eng.name = 'caseback-engraving';
  coverG.add(eng);
  // thin black gasket in the case/back seam (§7a contact detail)
  const cbGasket = mesh(new THREE.TorusGeometry(solid ? 0.812 : 0.85, solid ? 0.018 : 0.014, 6, 48), steelDark);
  cbGasket.position.z = -0.203;
  cbGasket.name = 'caseback-gasket';
  casebackG.add(cbGasket);
  // 6 slotted caseback screws — slots share one angle (±≤2°, watchmaker habit)
  const cbScrews = new THREE.Group();
  cbScrews.name = 'caseback-screws';
  casebackG.add(cbScrews);
  const cbScrewR = solid ? 0.67 : 0.755; // §33 ronde 4: clear of the engraved rim legend
  const cbScrewRad = solid ? 0.052 : 0.034;
  const slotAng = [0.35, 0.357, 0.344, 0.352, 0.348, 0.355];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3;
    const sx = Math.cos(a) * cbScrewR, sy = Math.sin(a) * cbScrewR;
    const s = mesh(new THREE.CylinderGeometry(cbScrewRad, cbScrewRad, 0.022, 10), blueSteel);
    s.rotation.x = Math.PI / 2;
    s.position.set(sx, sy, -0.214);
    s.name = 'caseback-screw';
    cbScrews.add(s);
    const sl = mesh(new THREE.BoxGeometry(cbScrewRad * 1.7, cbScrewRad * 0.24, 0.004), steelDark);
    sl.position.set(sx, sy, -0.2268);
    sl.rotation.z = slotAng[i];
    sl.name = 'caseback-screw-slot';
    cbScrews.add(sl);
  }
  if (solid) {
    // §8b: cover + screws + gasket lift back and aside so the calibre stays readable from behind
    reg(coverG, [0.95, -0.6, -1.35], 'explode-cover');
    reg(cbScrews, [0.95, -0.6, -1.6], 'explode-cover-screws');
    reg(cbGasket, [0.6, -0.4, -0.95], 'explode-gasket');
  }
  let cbState = 'closed';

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
  reg(plateG, [0, 0, -0.06], 'explode-mainplate');

  // §8b: the front stack only lifts for Origin (its exploded is the back); the other four
  // keep dial/case/hands planted (their signature opens from the front or over the dial).
  const frontLift = cal.model === 'origin' ? 5 : 0;
  reg(dialG, [0, 0, frontLift], 'front-dial');
  reg(handsG, [0, 0, frontLift], 'front-hands');
  reg(caseG, [0, 0, frontLift], 'front-case');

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
    m.name = 'gear';
    trainG.add(m);
    gears[g.key] = m;
    reg(m, [0, 0, g.ex], 'explode-gears');
  }

  const click = mesh(new THREE.BoxGeometry(0.14, 0.045, 0.026), steelBrushed);
  click.position.set(0.78, 0.06, -0.125);
  click.rotation.z = 0.5;
  trainG.add(click);
  click.name = 'click';
  reg(click, [0, 0, -0.4], 'explode-gears');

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
  reg(barrelG, [0, 0, -0.44], 'explode-gears');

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
  reg(palletG, [0, 0, -0.3], 'explode-escapement');

  // balance
  const balanceG = new THREE.Group();
  balanceG.position.set(-0.46, -0.33, -0.17);
  moveG.add(balanceG);
  const balWheel = mesh(new THREE.TorusGeometry(0.19, 0.02, 12, 48), brassPlain);
  balWheel.name = 'balance';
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
  hairspring.name = 'hairspring';
  balanceG.add(hairspring);
  balanceG.name = 'balance-group';
  reg(balanceG, [0, 0, -0.7], 'explode-balance');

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
    j.name = 'jewel';
    parent.add(j);
    const c = mesh(chatonGeo, gilt);
    c.position.set(x, y, z - 0.008);
    c.name = 'jewel-chaton';
    parent.add(c);
  };
  const addScrew = (parent, x, y, z, rot) => {
    const s = mesh(screwGeo, blueSteel); // §2: blued movement screws
    s.rotation.x = Math.PI / 2;
    s.position.set(x, y, z);
    s.name = 'screw';
    parent.add(s);
    const slot = mesh(slotGeo, steelDark);
    slot.position.set(x, y, z - 0.011);
    slot.rotation.z = rot;
    slot.name = 'screw-slot';
    parent.add(slot);
  };
  // mainplate chaton jewels under the train pivots (calibre carries 10 visible jewels)
  for (const [x, y] of [[0.3, 0.2], [-0.05, -0.08], [0.56, -0.08], [-0.26, -0.33]]) {
    addJewel(plateG, x, y, -0.088);
  }

  bridgeDefs.forEach((b, i) => {
    const g = new THREE.Group();
    bridgesG.add(g);
    // §2: Origin's hand-wound calibre shows gilt bridges; the others rhodium Côtes de Genève.
    const m = mesh(makeBridge(b.len, b.wid), cal.signature === 'hand-wound-gilt' ? gilt : bridge);
    m.position.set(b.c[0], b.c[1], b.z);
    m.rotation.z = -b.dir;
    m.name = i < 3 ? 'bridge' : 'balance-cock';
    g.add(m);
    const dx = Math.sin(b.dir);
    const dy = Math.cos(b.dir);
    for (const f of [-0.47, 0.45]) {
      addScrew(g, b.c[0] + dx * b.len * f, b.c[1] + dy * b.len * f, b.z - 0.026, i * 0.7 + f);
    }
    for (const [jx, jy, jz] of b.jewels) addJewel(g, jx, jy, jz);
    reg(g, [b.slide[0], b.slide[1], -0.62], 'explode-bridges');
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
  const slotAligned = (Math.max(...slotAng) - Math.min(...slotAng)) * (180 / Math.PI) <= 2;
  let rotorAngle = 0, rotorVel = 0;      // §7a rotor inertia (damped, from scroll delta)
  let lastAmp = 0.55, lastExplode = 0, lastRotorAngle = 0;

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
    // §7a: Origin is hand-wound — mechAt's `rotor` winds the ratchet/crown wheel instead
    gears.ratchet.rotation.z = -s * (18 / 24) - (cal.rotor ? 0 : (state.rotor || 0));

    // §32.1 rotor + balance follow the showcase scrub (origin-3 / veil-3)
    // §7a: the rotor answers scroll velocity with inertia and spins down when scrolling stops.
    rotorVel = reduced ? 0 : rotorVel * 0.88 + (cal.rotor ? (state.rotorVel || 0) : 0);
    rotorAngle = reduced || !cal.rotor ? 0 : rotorAngle + rotorVel; // hand-wound has no rotor
    rotorG.visible = cal.rotor && !state.skipExplode; // coda (§28b) drops the rotor; Origin has none
    // §33 ronde 4 (P1-A): the calibre stack rests behind the caseback plane (bridges -0.33, rotor
    // -0.42), so on a closed solid back it drew gear wheels and jewel bridges over the engraving.
    // A screw-down back hides the movement: only the lifted cover (explode) shows it.
    if (solid) {
      const cbOpen = explode > 0.05;
      // §28b: the wrist world keeps the stack (skipExplode) because the Coda calibre callout
      // projects its box from these meshes — an invisible group has no screen box
      moveG.visible = cbOpen || !!state.skipExplode;
      if (cal.rotor) rotorG.visible = cbOpen && !state.skipExplode;
    }
    rotorG.rotation.z = (state.rotor || 0) + rotorAngle;
    lastRotorAngle = rotorG.rotation.z;
    // §7a: amplitude tracks the mainspring — 0.55 at empty to 1.0 at full 42 h reserve.
    const ampFactor = 0.55 + 0.45 * Math.min(1, Math.max(0, (reserve || 0) / 42));
    lastAmp = ampFactor;
    balanceG.rotation.z = reduced
      ? 0
      : Math.sin(TAU * 3 * time + (state.balancePhase || 0)) * (state.balanceAmp ?? 0.85) * ampFactor;

    // explosion
    if (state.skipExplode) return;
    for (const p of parts) {
      p.obj.position.set(
        p.base.x + p.off.x * explode,
        p.base.y + p.off.y * explode,
        p.base.z + p.off.z * explode
      );
    }
    // §31b: the closed caseback now stays on the watch. Solid covers lift with the exploded
    // stack (their registry entries); exhibition backs stay shut over the calibre at all q.
    casebackG.visible = true;
    cbState = solid && explode > 0.05 ? 'open' : 'closed';
    // §8b depth-3: the lifted 300 m cover faces away from the front camera (single-sided disc), so
    // turn it over as it rises — the engraving then reads on the lifted cover in the lume chapter
    if (cal.model === 'depth') coverG.rotation.y = explode > 0.05 ? Math.PI * Math.min(1, (explode - 0.05) / 0.2) : 0;
    lastExplode = explode;
    // Origin's exploded is seen from behind, so its front watch folds away (as §32 did);
    // the other four open from the front and keep case/dial/hands intact (§8b).
    if (cal.model === 'origin') {
      const ex01 = Math.min(1, explode / 0.25);
      const cs = 1 - ex01 * ex01 * (3 - 2 * ex01);
      caseG.scale.setScalar(cs); dialG.scale.setScalar(cs); handsG.scale.setScalar(cs);
      caseG.visible = dialG.visible = handsG.visible = cs > 0.01;
    } else {
      caseG.scale.setScalar(1); dialG.scale.setScalar(1); handsG.scale.setScalar(1);
      caseG.visible = dialG.visible = handsG.visible = true;
    }

    // strap
    strapG.visible = !!showStrap;
    const sc = 0.03 + 0.97 * strapT;
    strapLug12.scale.set(1, sc, sc);
    strapLug6.scale.set(1, sc, sc);
    if (state.strapHex) { leatherA.set(state.strapHex).multiplyScalar(1.08); leatherB.set(state.strapHex); }
    leather.color.lerpColors(leatherA, leatherB, strapT);
  }

  root.add(rotorG); // stays last so case/caseback/dial/hands/movement/strap order holds

  // §8 debug surface: counts live off the scene graph so the gate reads what is rendered.
  function stats() {
    let tris = 0, meshes = 0;
    const texs = new Set();
    const counts = { screws: 0, gears: 0, bridges: 0, jewels: 0 };
    root.traverse((o) => {
      if (!o.isMesh) return;
      meshes++;
      const g = o.geometry;
      if (g) tris += g.index ? g.index.count / 3 : (g.attributes && g.attributes.position ? g.attributes.position.count / 3 : 0);
      if (o.name === 'screw' || o.name === 'caseback-screw') counts.screws++;
      else if (o.name === 'gear') counts.gears++;
      else if (o.name === 'bridge') counts.bridges++;
      else if (o.name === 'jewel') counts.jewels++;
      const m = o.material;
      if (m) for (const k of ['map', 'bumpMap', 'normalMap', 'roughnessMap']) if (m[k] && m[k].isTexture) texs.add(m[k].uuid);
    });
    const ex = lastExplode || 0;
    return {
      model: cal.model,
      tris: Math.round(tris),
      meshes,
      textures: texs.size,
      caseback: cbState,
      casebackType: cal.caseback,
      screws: counts.screws,
      gears: counts.gears,
      bridges: counts.bridges,
      jewels: counts.jewels,
      rotor: cal.rotor,
      living: {
        balanceAmp: +lastAmp.toFixed(4),
        rotorAngle: +lastRotorAngle.toFixed(4),
        screwSlotsAligned: slotAligned,
        crystalAR: !!(mats.sapphire && mats.sapphire.iridescence > 0),
        gasket: !!cbGasket,
        rotorType: cal.rotor ? 'automatic' : 'hand-wound',
        signature: cal.signature,
      },
      finish: {
        smudge: !!(mats.sapphire && mats.sapphire.map),
        edgeWear: !!(mats.steelBrushed && mats.steelBrushed.roughnessMap),
        scratches: true,
        grounding: true,
      },
      explode: {
        active: ex > 0.05,
        q: +ex.toFixed(4),
        kind: EXPLODE_KIND[cal.model] || 'back',
        caseback: cbState,
        parts: parts
          .filter((p) => p.off.lengthSq() > 0 && !p.name.startsWith('front'))
          .map((p) => ({
            name: p.name,
            offset: [+(p.off.x * ex).toFixed(3), +(p.off.y * ex).toFixed(3), +(p.off.z * ex).toFixed(3)],
          })),
      },
    };
  }

  return {
    root,
    update,
    stats,
    reg,   // §31b: model variants re-register shared parts for their own exploded signature
    refs: { caseG, casebackG, dialG, handsG, moveG, strapG, rotorG, plateG, trainG, barrelG, palletG, balanceG, bridgesG, gears, click, bezel, rehaut, cbCover: coverG, cbScrews: cbScrews, cbGasket: cbGasket },
    dispose() {
      cbMat?.dispose();
      root.traverse((o) => {
        if (o.isMesh) {
          if (o.geometry) o.geometry.dispose();
        }
      });
    },
  };
}
