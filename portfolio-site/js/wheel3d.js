/* 2.1 Project wheel: the machine under the cards, drawn with three.js.

   A turntable seen from slightly above. A brushless outrunner motor drives
   the sun gear of a planetary train; three planets on a fixed carrier turn
   the ring gear, and the machined platter bolted to the ring gear carries
   the project cards. Tooth counts are 18 / 27 / 72, so the motor turns four
   times for each turn of the platter.

   Two canvases share one camera. The lower one draws everything the cards
   stand on (floor, gears, platter, shadows); the upper one draws only the
   motor. A card behind the motor is hidden by it, and a card in front of it
   frosts it. The cards are ordinary links in the page, placed by home.js
   with the same camera maths, so the two line up.

   This file is loaded only when the wheel is near the screen. If WebGL or
   the three.js download is not available, home.js keeps a flat drawing. */

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";

const TAU = Math.PI * 2;
const ZS = 18, ZP = 27, ZR = 72;            // sun, planet, ring (ZR = ZS + 2·ZP)
const MOD = 2 / ZR;                         // module: the ring's pitch radius is the unit of the scene
const RS = (MOD * ZS) / 2, RP = (MOD * ZP) / 2, RC = RS + RP;
// The motor is modelled at 1:1 with the gears, then enlarged a little so it
// reads as the centrepiece; it stays standing on the gear train at y = 0.1.
export const MOTOR_SCALE = 1.22;
const sizeMotor = (g) => { g.scale.setScalar(MOTOR_SCALE); g.position.y = 0.1 * (1 - MOTOR_SCALE); };

/* ---------- textures painted on a canvas ---------- */
function canvasTexture(w, h, paint) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  paint(c.getContext("2d"), w, h);
  return new THREE.CanvasTexture(c);
}
const radial = (stops) => (ctx, s) => {
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
};
// A face turned on a lathe: the highlight stretches across the turning
// marks, so along the radius. This encodes that direction for anisotropyMap.
function radialDirections() {
  return canvasTexture(256, 256, (ctx, s) => {
    const img = ctx.createImageData(s, s), d = img.data;
    for (let py = 0; py < s; py++) for (let px = 0; px < s; px++) {
      const x = ((px + 0.5) / s) * 2 - 1, y = 1 - ((py + 0.5) / s) * 2, r = Math.hypot(x, y) || 1, i = (py * s + px) * 4;
      d[i] = 127.5 + 127.5 * (x / r); d[i + 1] = 127.5 + 127.5 * (y / r); d[i + 2] = 255; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  });
}

/* ---------- geometry ---------- */
// Lathe part from an (r, y) profile. Extra points right next to each corner
// keep the smoothing local, so chamfers read as crisp machined edges.
function lathe(profile, segments = 128) {
  const pts = [];
  for (let i = 0; i < profile.length; i++) {
    const [ax, ay] = profile[i];
    pts.push(new THREE.Vector2(ax, ay));
    if (i === profile.length - 1) break;
    const [bx, by] = profile[i + 1], L = Math.hypot(bx - ax, by - ay), e = 0.0025;
    if (L > 4 * e) {
      pts.push(new THREE.Vector2(ax + ((bx - ax) * e) / L, ay + ((by - ay) * e) / L));
      pts.push(new THREE.Vector2(bx - ((bx - ax) * e) / L, by - ((by - ay) * e) / L));
    }
  }
  return new THREE.LatheGeometry(pts, segments);
}
const circle = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, TAU, true); return p; };

// Spur gear outline with straight 20° flanks: close enough to an involute at this size.
// A tooth is centred on angle 0 and every 360/Z after it. For an internal gear the teeth point inward.
function gearPoints(Z, rp, internal = false) {
  const m = (2 * rp) / Z, p = TAU / Z, tanA = Math.tan((20 * Math.PI) / 180), sP = (Math.PI * m) / 2;
  const rTip = internal ? rp - m : rp + m, rRoot = internal ? rp + 1.25 * m : rp - 1.25 * m;
  const hTip = (sP / 2 - m * tanA) / rTip, hRoot = (sP / 2 + 1.25 * m * tanA) / rRoot, hP = sP / 2 / rp;
  const pts = [];
  for (let k = 0; k < Z; k++) {
    const c = k * p;
    for (const [r, a] of [[rRoot, c - p / 2], [rRoot, c - hRoot], [rp, c - hP], [rTip, c - hTip], [rTip, c], [rTip, c + hTip], [rp, c + hP], [rRoot, c + hRoot]])
      pts.push(new THREE.Vector2(r * Math.cos(a), r * Math.sin(a)));
  }
  return pts;
}
// Extrude a flat outline into a part h tall, standing on y = 0, with a small chamfer.
function plate(shape, h, bevel = 0.005, curveSegments = 48) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelOffset: -bevel * 0.8, bevelSegments: 2, curveSegments });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}
const flat = (geo) => { geo.rotateX(-Math.PI / 2); return geo; };

/* ---------- light ---------- */
// A small photo studio for the metal to reflect: one long overhead strip,
// a softbox back left (the same side as the light that casts the shadows),
// a thin strip on the right for a rim, a weak fill from the front.
function studio(renderer) {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(14, 8, 14), new THREE.MeshBasicMaterial({ color: 0x110f0d, side: THREE.BackSide }));
  room.position.y = 2;
  s.add(room);
  const panel = (w, h, power, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power * 0.97, power * 0.92), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0.4, 0); s.add(m);
  };
  panel(7, 1.4, 3.4, 0, 5.6, 0.4);
  panel(3, 4, 5.5, -5, 3, -3);
  panel(1.1, 5, 2.4, 5.6, 2, 1.6);
  panel(5, 1.6, 0.9, 0, 1.4, 6.2);
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(s, 0.03).texture;
  pm.dispose();
  s.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  return env;
}
function lights(scene) {
  scene.add(new THREE.HemisphereLight(0xf3eee6, 0x0e0d0c, 0.55));
  const key = new THREE.DirectionalLight(0xfff3e4, 2.8);
  key.position.set(-2.4, 5.2, -2.2); // behind and to the left: shadows fall forward and to the right, down the screen like the page's own
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  const c = key.shadow.camera;
  c.left = -2.5; c.right = 2.5; c.top = 2.5; c.bottom = -2.5; c.near = 1; c.far = 14;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.012;
  key.shadow.radius = 4;
  scene.add(key, key.target);
}

export function createWheel3D(stage, { yTop = 0.165 } = {}) {
  const dpr = Math.min(1.75, window.devicePixelRatio || 1);
  const makeRenderer = (cls) => {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    r.setPixelRatio(dpr);
    r.setClearColor(0x000000, 0);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.domElement.className = `ring-gl ${cls}`;
    r.domElement.setAttribute("aria-hidden", "true");
    return r;
  };
  let rA, rB;
  try { rA = makeRenderer("gl-base"); rB = makeRenderer("gl-motor"); }
  catch (e) { return null; }

  const sceneA = new THREE.Scene(), sceneB = new THREE.Scene();
  sceneA.environment = studio(rA);
  sceneB.environment = studio(rB);
  lights(sceneA); lights(sceneB);

  /* ---------- materials ---------- */
  const dirs = radialDirections();
  const dirsFor = (R) => { const t = dirs.clone(); t.repeat.set(1 / (2 * R), 1 / (2 * R)); t.offset.set(0.5, 0.5); return t; };
  const wires = canvasTexture(64, 4, (ctx, w, h) => {
    for (let x = 0; x < w; x++) { const v = Math.round(255 * (0.3 + 0.32 * (0.5 - 0.5 * Math.cos((x / w) * TAU)))); ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, 0, 1, h); }
  });
  wires.wrapS = wires.wrapT = THREE.RepeatWrapping;
  wires.repeat.set(1 / 0.011, 1);
  const blob = canvasTexture(128, 128, radial([[0, "#fff"], [0.45, "#999"], [1, "#000"]]));

  const M = {
    // machined aluminium: the turning marks run round the part, so the sheen runs along the profile
    alu: new THREE.MeshPhysicalMaterial({ color: 0xe2e4e7, metalness: 1, roughness: 0.3, anisotropy: 0.75, anisotropyRotation: Math.PI / 2 }),
    aluFace: new THREE.MeshPhysicalMaterial({ color: 0xe2e4e7, metalness: 1, roughness: 0.28, anisotropy: 0.75, anisotropyMap: dirsFor(0.46) }),
    anodised: new THREE.MeshPhysicalMaterial({ color: 0x2b2c2f, metalness: 0.85, roughness: 0.36, anisotropy: 0.5, anisotropyRotation: Math.PI / 2 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xb2b7bd, metalness: 1, roughness: 0.32 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x55585d, metalness: 1, roughness: 0.4 }),
    oxide: new THREE.MeshStandardMaterial({ color: 0x1d1e20, metalness: 0.9, roughness: 0.32 }),
    socket: new THREE.MeshBasicMaterial({ color: 0x060606 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xd08452, metalness: 1, roughness: 0.4, roughnessMap: wires }),
    core: new THREE.MeshStandardMaterial({ color: 0x3a3c40, metalness: 0.85, roughness: 0.45 }),
    shaft: new THREE.MeshStandardMaterial({ color: 0xdde1e5, metalness: 1, roughness: 0.14 }),
    red: new THREE.MeshPhysicalMaterial({ color: 0xe04a2f, metalness: 0.85, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
    carrier: new THREE.MeshStandardMaterial({ color: 0x2c2d30, metalness: 0.7, roughness: 0.5 }),
    engrave: new THREE.MeshStandardMaterial({ color: 0x151515, metalness: 0.2, roughness: 0.7 }),
    floorShade: new THREE.ShadowMaterial({ opacity: 0.55, depthWrite: false }),
    hidden: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }),
    shadow: new THREE.ShadowMaterial({ opacity: 0.66, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
  };
  const blobMat = (opacity) => new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: blob, transparent: true, opacity, depthWrite: false });

  const mesh = (geo, mat, { y = 0, cast = true, receive = true } = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y; m.castShadow = cast; m.receiveShadow = receive;
    return m;
  };
  // cap screws: a black-oxide head with a hex socket
  function screws(parent, at, r, h, y) {
    const heads = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, h, 20), M.oxide, at.length);
    const sockets = new THREE.InstancedMesh(new THREE.CylinderGeometry(r * 0.42, r * 0.42, 0.002, 6), M.socket, at.length);
    const o = new THREE.Object3D();
    at.forEach(([x, z], i) => {
      o.position.set(x, y + h / 2, z); o.updateMatrix(); heads.setMatrixAt(i, o.matrix);
      o.position.y = y + h + 0.0006; o.updateMatrix(); sockets.setMatrixAt(i, o.matrix);
    });
    heads.castShadow = heads.receiveShadow = true;
    parent.add(heads, sockets);
  }
  const ring = (n, r, a0 = 0) => Array.from({ length: n }, (_, k) => { const a = a0 + (k * TAU) / n; return [r * Math.cos(a), -r * Math.sin(a)]; });

  /* ================= LOWER CANVAS: what the cards stand on ================= */
  // The floor only shows shadows; the pool of light round the machine is
  // painted behind the canvas in CSS, so nothing ends at the canvas edge.
  const floor = new THREE.Mesh(flat(new THREE.CircleGeometry(3, 96)), M.floorShade);
  floor.receiveShadow = true; floor.renderOrder = -3;
  const pool = new THREE.Mesh(flat(new THREE.CircleGeometry(1.95, 96)), blobMat(0.62));
  pool.position.y = 0.001; pool.renderOrder = -2;
  sceneA.add(floor, pool);

  // fixed carrier with the three planet pins
  sceneA.add(mesh(lathe([[0.03, 0], [0.94, 0], [0.95, 0.008], [0.95, 0.022], [0.94, 0.028], [0.03, 0.028]], 96), M.carrier));
  const gearH = 0.07, gearY = 0.028;
  const sun = mesh(plate(withHoles(gearPoints(ZS, RS), [circle(0, 0, 0.042)]), gearH), M.steel, { y: gearY });
  sceneA.add(sun);
  const planetShape = withHoles(gearPoints(ZP, RP), [circle(0, 0, 0.046), ...Array.from({ length: 5 }, (_, k) => circle(0.2 * Math.cos((k * TAU) / 5), 0.2 * Math.sin((k * TAU) / 5), 0.05))]);
  const planetGeo = plate(planetShape, gearH);
  const pinGeo = lathe([[0.045, gearY], [0.045, 0.108], [0.062, 0.108], [0.062, 0.116], [0.056, 0.121], [0.0005, 0.121]], 32);
  const planets = [0, 1, 2].map((k) => {
    const phi = (k * TAU) / 3;
    const p = mesh(planetGeo, M.steel, { y: gearY });
    p.position.x = RC * Math.cos(phi); p.position.z = -RC * Math.sin(phi);
    p.userData.phase = phi + Math.PI + Math.PI / ZP; // a space faces the sun's tooth
    const pin = mesh(pinGeo, M.darkSteel);
    pin.position.copy(p.position); pin.position.y = 0;
    sceneA.add(p, pin);
    return p;
  });

  // ring gear + platter + its scale and screws turn together
  const platter = new THREE.Group();
  sceneA.add(platter);
  const ringShape = new THREE.Shape(); ringShape.absarc(0, 0, 1.12, 0, TAU, false);
  ringShape.holes.push(new THREE.Path(gearPoints(ZR, 1, true)));
  const ringGear = mesh(plate(ringShape, 0.1, 0.005, 64), M.darkSteel);
  ringGear.rotation.y = Math.PI / ZR; // a space faces each planet's tooth
  platter.add(ringGear);
  platter.add(mesh(lathe([
    [1.06, 0.1], [1.57, 0.1], [1.58, 0.11], [1.58, 0.155], [1.571, yTop],
    [1.438, yTop], [1.436, yTop - 0.0035], [1.426, yTop - 0.0035], [1.424, yTop],   // groove: edge of the degree scale
    [1.196, yTop], [1.194, yTop - 0.0035], [1.184, yTop - 0.0035], [1.182, yTop],   // groove: inside the card track
    [1.072, yTop], [1.06, yTop - 0.012], [1.06, 0.1]
  ], 220), M.alu));
  {
    // degree scale, engraved: a line every 5°, a long one every 30°
    const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M.engrave, 72);
    const o = new THREE.Object3D();
    for (let k = 0; k < 72; k++) {
      const major = k % 6 === 0, L = major ? 0.085 : 0.04, rc = 1.555 - L / 2, a = (k * TAU) / 72;
      o.position.set(rc * Math.cos(a), yTop + 0.0003, -rc * Math.sin(a));
      o.rotation.set(0, a, 0);
      o.scale.set(L, 0.0012, major ? 0.0065 : 0.0038);
      o.updateMatrix(); ticks.setMatrixAt(k, o.matrix);
    }
    ticks.receiveShadow = true;
    platter.add(ticks);
    screws(platter, ring(12, 1.128, TAU / 24), 0.017, 0.004, yTop - 0.002);
  }
  // shadows show on the platter's face regardless of how the metal is catching the light
  const platterShade = new THREE.Mesh(flat(new THREE.RingGeometry(1.075, 1.57, 200, 1)), M.shadow);
  platterShade.position.y = yTop + 0.0012; platterShade.receiveShadow = true;
  const trainShade = new THREE.Mesh(flat(new THREE.CircleGeometry(0.97, 96)), M.shadow);
  trainShade.position.y = gearY + gearH + 0.0015; trainShade.receiveShadow = true;
  sceneA.add(platterShade, trainShade);

  // the motor's shadow on the lower canvas (the motor itself is drawn on the upper one)
  const caster = new THREE.Group();
  sizeMotor(caster);
  [[new THREE.CylinderGeometry(0.46, 0.46, 0.4, 48), 0.5], [new THREE.CylinderGeometry(0.2, 0.2, 0.03, 32), 0.115], [new THREE.CylinderGeometry(0.15, 0.15, 0.2, 32), 0.23], [new THREE.CylinderGeometry(0.038, 0.038, 0.1, 16), 0.75]]
    .forEach(([g, y]) => caster.add(mesh(g, M.hidden, { y, receive: false })));
  sceneA.add(caster);

  /* ================= UPPER CANVAS: the motor ================= */
  const motor = new THREE.Group();
  sizeMotor(motor);
  sceneB.add(motor);
  // fixed: mount, stator and windings
  motor.add(mesh(lathe([[0.05, 0.1], [0.2, 0.1], [0.2, 0.124], [0.194, 0.13], [0.15, 0.13], [0.15, 0.33], [0.05, 0.33]], 96), M.anodised));
  screws(motor, ring(4, 0.176, TAU / 8), 0.012, 0.01, 0.13);
  motor.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.29, 48), M.core, { y: 0.49 }));
  {
    const s = new THREE.Shape([[0.185, -0.028], [0.385, -0.058], [0.385, 0.058], [0.185, 0.028]].map(([x, y]) => new THREE.Vector2(x, y)));
    const coil = new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.018, bevelSegments: 3 });
    coil.rotateX(-Math.PI / 2); coil.translate(0, 0.365, 0);
    for (let k = 0; k < 12; k++) { const c = mesh(coil, M.copper); c.rotation.y = (k * TAU) / 12; motor.add(c); }
  }
  // turning: bell, cap with its windows, hub, shaft and the red clip
  const bell = new THREE.Group();
  motor.add(bell);
  bell.add(mesh(lathe([
    [0.425, 0.3], [0.452, 0.3], [0.46, 0.308], [0.46, 0.392], [0.455, 0.396], [0.455, 0.404], [0.46, 0.408],
    [0.46, 0.664], [0.452, 0.672], [0.425, 0.672], [0.425, 0.3]
  ], 160), M.alu));
  {
    const cap = new THREE.Shape(); cap.absarc(0, 0, 0.452, 0, TAU, false);
    cap.holes.push(circle(0, 0, 0.044));
    const r1 = 0.17, r2 = 0.365, sw = 0.036;
    for (let k = 0; k < 6; k++) {
      const c = (k * TAU) / 6 + Math.PI / 6, h2 = Math.PI / 6 - Math.asin(sw / r2), h1 = Math.PI / 6 - Math.asin(sw / r1);
      const w = new THREE.Path();
      w.moveTo(r2 * Math.cos(c - h2), r2 * Math.sin(c - h2));
      w.absarc(0, 0, r2, c - h2, c + h2, false);
      w.lineTo(r1 * Math.cos(c + h1), r1 * Math.sin(c + h1));
      w.absarc(0, 0, r1, c + h1, c - h1, true);
      w.closePath();
      cap.holes.push(w);
    }
    bell.add(mesh(plate(cap, 0.028, 0.005, 64), M.aluFace, { y: 0.672 }));
  }
  bell.add(mesh(lathe([[0.13, 0.7], [0.13, 0.712], [0.122, 0.72], [0.05, 0.72], [0.044, 0.714], [0.044, 0.7]], 96), M.alu));
  screws(bell, ring(4, 0.088, TAU / 8), 0.013, 0.01, 0.72);
  screws(bell, ring(6, 0.41), 0.015, 0.003, 0.699);
  bell.add(mesh(lathe([[0.038, 0.6], [0.038, 0.792], [0.031, 0.8], [0.0005, 0.8]], 32), M.shaft));
  {
    const g = 0.5, ro = 0.074, ri = 0.041;
    const clip = new THREE.Shape();
    clip.absarc(0, 0, ro, g, TAU - g, false);
    clip.absarc(0, 0, ri, TAU - g, g, true);
    clip.closePath();
    const rm = (ro + ri) / 2, a = g + 0.3;
    clip.holes.push(circle(rm * Math.cos(a), rm * Math.sin(a), 0.008), circle(rm * Math.cos(-a), rm * Math.sin(-a), 0.008));
    bell.add(mesh(plate(clip, 0.012, 0.003, 32), M.red, { y: 0.745 }));
  }

  /* ---------- the cards' stand-ins: invisible, but they cast shadows ---------- */
  const unit = new THREE.PlaneGeometry(1, 1);
  const proxies = [], blobs = [];
  function setCards(n) {
    while (proxies.length < n) {
      const a = mesh(unit, M.hidden, { receive: false }), b = mesh(unit, M.hidden, { receive: false });
      sceneA.add(a); sceneB.add(b);
      const c = new THREE.Mesh(flat(new THREE.PlaneGeometry(1, 1)), blobMat(0.5));
      c.renderOrder = 2;
      sceneA.add(c);
      proxies.push([a, b]); blobs.push(c);
    }
  }

  /* ---------- cameras ---------- */
  const camA = new THREE.PerspectiveCamera(28, 1, 0.1, 60), camB = camA.clone();
  const canvasA = rA.domElement, canvasB = rB.domElement;
  stage.prepend(canvasA);
  stage.appendChild(canvasB);
  let card = { w: 0.9, h: 0.9 }, cosE = 1;

  function resize(cam, size) {
    card = size;
    cosE = Math.cos(cam.e);
    for (const c of [camA, camB]) {
      c.fov = cam.fov; c.aspect = cam.W / cam.H;
      c.position.set(0, cam.ty + cam.D * Math.sin(cam.e), cam.D * Math.cos(cam.e));
      c.lookAt(0, cam.ty, 0);
    }
    camA.setViewOffset(cam.W, cam.H, 0, -cam.shift, cam.W, cam.H);
    camA.updateProjectionMatrix();
    camA.updateMatrixWorld();
    rA.setSize(cam.W, cam.H, false);
    canvasA.style.cssText = `width:${cam.W}px;height:${cam.H}px`;
    // the upper canvas covers only the motor, so it costs little to draw
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const v = new THREE.Vector3();
    const S = MOTOR_SCALE, y0m = 0.1 * (1 - S);
    for (let k = 0; k < 24; k++) for (const [r, y] of [[0.47, 0.29], [0.47, 0.71], [0.21, 0.1], [0.08, 0.82]]) {
      const a = (k * TAU) / 24;
      v.set(r * S * Math.cos(a), y0m + y * S, r * S * Math.sin(a)).project(camA);
      const px = ((v.x + 1) / 2) * cam.W, py = ((1 - v.y) / 2) * cam.H;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    }
    const m = 8, bx = Math.max(0, Math.floor(x0 - m)), by = Math.max(0, Math.floor(y0 - m));
    const bw = Math.min(cam.W, Math.ceil(x1 + m)) - bx, bh = Math.min(cam.H, Math.ceil(y1 + m)) - by;
    camB.setViewOffset(cam.W, cam.H, bx, by - cam.shift, bw, bh); // aspect stays the full frame's
    camB.updateProjectionMatrix();
    camB.updateMatrixWorld();
    rB.setSize(bw, bh, false);
    canvasB.style.cssText = `left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px`;
    proxies.forEach(([a, b]) => { a.scale.set(card.w, card.h, 1); b.scale.set(card.w, card.h, 1); });
  }

  const Y = new THREE.Vector3(0, 1, 0), qYaw = new THREE.Quaternion();
  let shown = false;
  function frame(angleDeg, list) {
    const t = (angleDeg * Math.PI) / 180;
    platter.rotation.y = t;
    sun.rotation.y = bell.rotation.y = -t * (ZR / ZS);
    planets.forEach((p) => (p.rotation.y = p.userData.phase + t * (ZR / ZP)));
    setCards(list.length);
    list.forEach((c, i) => {
      qYaw.setFromAxisAngle(Y, c.yaw);
      for (const p of proxies[i]) {
        p.position.set(c.x, c.y, c.z);
        p.quaternion.copy(camA.quaternion).multiply(qYaw);
        p.scale.set(card.w, card.h, 1);
      }
      const b = blobs[i];
      b.position.set(c.bx, yTop + 0.0016, c.bz);
      b.rotation.y = Math.atan2(cosE * Math.sin(c.yaw), Math.cos(c.yaw));
      b.scale.set(card.w * 1.15, 1, 0.16);
    });
    rA.render(sceneA, camA);
    rB.render(sceneB, camB);
    if (!shown) { shown = true; requestAnimationFrame(() => stage.classList.add("gl-ready")); }
  }

  return { resize, frame };
}

function withHoles(points, holes) {
  const s = new THREE.Shape(points);
  s.holes.push(...holes);
  return s;
}
