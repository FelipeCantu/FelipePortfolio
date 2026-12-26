/* The house key: one WebGL canvas that unlocks the doors on first load and then travels down the page.
   Source for js/key.bundle.js. Rebuild after editing (needs three and esbuild):
   npx esbuild js/key.js --bundle --minify --format=iife --global-name=HRKey --outfile=js/key.bundle.js */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, Path, ExtrudeGeometry, LatheGeometry, TubeGeometry, BoxGeometry,
  PlaneGeometry, ShapeGeometry, RingGeometry, SphereGeometry, CurvePath, LineCurve3, QuadraticBezierCurve3, MeshStandardMaterial, MeshPhysicalMaterial,
  MeshBasicMaterial, ShadowMaterial, DirectionalLight, PMREMGenerator, Color, Vector2, Vector3, Quaternion, Euler, CanvasTexture,
  AdditiveBlending, ACESFilmicToneMapping, SRGBColorSpace, PCFShadowMap, DoubleSide, BackSide
} from 'three';

const INK = 0x0e0e14, LAV = 0x8686e1, WARM = 0xffb648;
const DIST = 10, FOV = 35, FULL = 3.24;              // camera distance, field of view, raw key length
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);

/* ---------- the key: the logo's house as the bow, a turned shank, a cut bit ---------- */
function buildKey(brass) {
  const g = new Group(), s = 1.6 / 91, P = (x, y) => [(x - 45.5) * s, (73 - y) * s];
  const house = new Shape();
  house.moveTo(...P(45.5, -4)); house.lineTo(...P(92, 15.6)); house.quadraticCurveTo(...P(95.5, 17.4), ...P(94, 20.6));
  house.quadraticCurveTo(...P(92.6, 23.6), ...P(89, 22.4)); house.lineTo(...P(84.5, 20.6)); house.lineTo(...P(84.5, 63));
  house.quadraticCurveTo(...P(84.5, 73), ...P(74.5, 73)); house.lineTo(...P(16.5, 73)); house.quadraticCurveTo(...P(6.5, 73), ...P(6.5, 63));
  house.lineTo(...P(6.5, 20.6)); house.lineTo(...P(2, 22.4)); house.quadraticCurveTo(...P(-1.6, 23.6), ...P(-3, 20.6));
  house.quadraticCurveTo(...P(-4.5, 17.4), ...P(-1, 15.6)); house.closePath();
  const hole = new Path();
  hole.moveTo(...P(45.5, 8.5)); hole.lineTo(...P(16.5, 20.6)); hole.lineTo(...P(16.5, 57)); hole.quadraticCurveTo(...P(16.5, 62.5), ...P(22, 62.5));
  hole.lineTo(...P(69, 62.5)); hole.quadraticCurveTo(...P(74.5, 62.5), ...P(74.5, 57)); hole.lineTo(...P(74.5, 20.6)); hole.closePath();
  house.holes.push(hole);
  const bow = new ExtrudeGeometry(house, { depth: .1, bevelEnabled: true, bevelThickness: .045, bevelSize: .04, bevelSegments: 5, curveSegments: 10 });
  bow.translate(0, 0, -.05); g.add(new Mesh(bow, brass));

  const prof = [[0, .03], [.17, .02], [.2, -.03], [.17, -.09], [.105, -.12], [.1, -.17], [.15, -.2], [.165, -.235], [.15, -.27], [.09, -.3], [.082, -.36],
    [.08, -1.24], [.115, -1.27], [.12, -1.3], [.08, -1.33], [.08, -1.78], [.065, -1.83], [0, -1.85]].map(p => new Vector2(p[0], p[1]));
  g.add(new Mesh(new LatheGeometry(prof.reverse(), 40), brass));

  const bit = new Shape([[.05, -1.4], [.46, -1.4], [.46, -1.5], [.3, -1.5], [.3, -1.56], [.46, -1.56], [.46, -1.76], [.36, -1.76], [.36, -1.68], [.25, -1.68], [.25, -1.76], [.05, -1.76]].map(p => new Vector2(p[0], p[1])));
  const bg = new ExtrudeGeometry(bit, { depth: .07, bevelEnabled: true, bevelThickness: .016, bevelSize: .014, bevelSegments: 2 });
  bg.translate(0, 0, -.035); g.add(new Mesh(bg, brass));

  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.position.y = .25 / FULL; g.scale.setScalar(1 / FULL);
  const holder = new Group(); holder.add(g); return holder;       // unit length, centred
}

/* a small studio for the brass to reflect: lavender walls, warm lamp, white window strips, dark floor */
function studio(renderer) {
  const sc = new Scene(), box = new BoxGeometry(1, 1, 1);
  const add = (c, k, x, y, z, w, h, d) => { const m = new Mesh(box, new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide })); m.position.set(x, y, z); m.scale.set(w, h, d); sc.add(m); };
  const room = new Mesh(box, new MeshBasicMaterial({ color: new Color(0x5c4c48), side: BackSide })); room.scale.setScalar(20); sc.add(room);
  add(0xffdfae, 2.6, -6, 5, 4, .2, 7, 2.2); add(0xffffff, 5, 1.5, 8, 2, 6, .2, 3); add(0xffc070, 7, 7, 1, 3, .2, 5, 3);
  add(LAV, 2.2, -8, -1, -3, .2, 9, 8); add(0x4a3018, 1, 0, -8, 0, 18, .3, 18); add(0xffdca6, 1.1, 0, 1, 9.6, 18, 12, .2); add(0xffd698, 2.6, 3.4, 2, 9, 1.6, 9, .2); add(0xffe6bf, 2.4, -4.6, 3, 9, 2.6, 6, .2); add(0x120c10, 1, -.9, -1, 9, 1.3, 9, .2);
  const pm = new PMREMGenerator(renderer), t = pm.fromScene(sc, .025).texture; pm.dispose(); return t;
}

function glow() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,214,140,1)'); g.addColorStop(.35, 'rgba(255,184,84,.35)'); g.addColorStop(1, 'rgba(255,170,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export function create(canvas) {
  let renderer;
  try { renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  renderer.setClearColor(0, 0); renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(FOV, 1, .05, 60); cam.position.z = DIST;
  scene.environment = studio(renderer);
  const brass = new MeshPhysicalMaterial({ color: 0xe9b45c, metalness: 1, roughness: .19, clearcoat: .5, clearcoatRoughness: .12 });
  const key = buildKey(brass); scene.add(key);

  const sun = new DirectionalLight(0xffe2b4, 1.1); sun.position.set(-3, 5, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0008; scene.add(sun, sun.target);
  const wall = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ color: 0x1a1650, opacity: .22, depthWrite: false })); wall.receiveShadow = true; wall.position.z = -.5; scene.add(wall);
  // hides the part of the key that is inside the lock on the contact card
  const mask = new Mesh(new PlaneGeometry(40, 40), new MeshBasicMaterial({ colorWrite: false })); mask.renderOrder = -1; mask.visible = false; scene.add(mask);

  let vw = 1, vh = 1, H = 1, W = 1, doors = null;
  function size() {
    vw = canvas.clientWidth || innerWidth; vh = canvas.clientHeight || innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, vw < 900 ? 1.75 : 2)); renderer.setSize(vw, vh, false);
    cam.aspect = vw / vh; cam.updateProjectionMatrix(); H = 2 * DIST * Math.tan(FOV * Math.PI / 360); W = H * cam.aspect;
    const r = Math.max(2.2, H * .45); Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: .5, far: 24 }); sun.shadow.camera.updateProjectionMatrix();
  }
  size();

  /* ---------- the page pose: a list of stops along the scroll ---------- */
  let stops = [], swing = 0, swingV = 0, lastY = null, px = 0, py = 0, lx = 0, ly = 0;
  const KEYS = ['x', 'y', 'len', 'rx', 'ry', 'rz', 'z', 'shade', 'hold'], pose = {};
  function poseAt(y) {
    if (!stops.length) return null;
    let i = 0; while (i < stops.length - 1 && y > stops[i + 1].at) i++;
    const a = stops[i], b = stops[Math.min(i + 1, stops.length - 1)], raw = b.at > a.at ? clamp((y - a.at) / (b.at - a.at)) : 0, t = b.lin ? raw : smooth(raw);
    for (const k of KEYS) pose[k] = lerp(a[k] || 0, b[k] || 0, t);
    if (y > b.at) pose.y -= y - b.at; else if (y < a.at) pose.y += a.at - y;
    return pose;
  }
  const P = { p: new Vector3(), q: new Quaternion(), s: 1 }, L = { p: new Vector3(), q: new Quaternion(), s: 1 }, eu = new Euler();
  function pagePose(time, y, dt) {
    const o = poseAt(y); if (!o) return;
    const free = 1 - o.hold;
    if (lastY === null) lastY = y;
    const v = clamp((y - lastY) / vh / Math.max(dt, .008), -4, 4); lastY = y;
    swingV += (-swing * 34 - swingV * 4.2 + v * 5) * dt; swing = clamp(swing + swingV * dt, -.55, .55);
    lx += (px - lx) * .06; ly += (py - ly) * .06;
    const k = H / vh;
    P.p.set((o.x - vw / 2) * k, (vh / 2 - o.y) * k + Math.sin(time * 1.1) * .035 * free, o.z);
    eu.set(o.rx + ly * .25 * free, o.ry + (Math.sin(time * .7) * .16 + lx * .5) * free, o.rz + (swing + Math.sin(time * .9) * .03) * free, 'ZXY');
    P.q.setFromEuler(eu); P.s = Math.max(.001, o.len * k);
    wall.material.opacity = .24 * o.shade; mask.visible = o.hold > .5;
  }

  /* ---------- the doors ---------- */
  // once the key is out of the lock it always stays in front of the swinging doors
  key.traverse(o => { if (o.isMesh) o.renderOrder = 5; });
  let cleared = false; key.children[0].children.forEach(o => { o.onBeforeRender = () => { if (doors && !cleared && st.page > .1) { cleared = true; renderer.clearDepth(); } }; });
  const st = { draw: 0, hole: 0, lit: 0, dist: DIST, yaw: 0, pitch: 0, open: 0, zc: 6, fly: 1, roll: -Math.PI / 2, page: 0, key: 0 };
  function buildDoors() {
    const f = Math.min(1, W * .62 / 2.6), g = new Group(), w = W / 2, h = H * 1.02;
    const d = { g, f, tubes: [], line: [], leaves: [], mats: [] };
    const side = c => { const base = new Color(c), m = new MeshBasicMaterial({ color: base.clone(), toneMapped: false }); d.mats.push([m, base]); return m; };
    [-1, 1].forEach(dir => {
      const hinge = new Group(), leaf = new Group(), face = side(dir < 0 ? 0xffffff : LAV), edge = side(dir < 0 ? 0xc9c9dc : 0x5f5fb4);
      hinge.position.x = dir * w; leaf.position.x = -dir * w; hinge.add(leaf); g.add(hinge); d.leaves.push([hinge, dir]);
      const slab = new Mesh(new BoxGeometry(w, h, .22), [edge, edge, edge, edge, face, edge]); slab.position.set(dir * w / 2, 0, -.11); leaf.add(slab);
      // two quiet panels per door, so the split reads as a pair of doors
      const pm = new MeshBasicMaterial({ color: INK, transparent: true, opacity: 0, toneMapped: false }); d.line.push(pm);
      const m = Math.min(w * .12, .5), pw = w - 2 * m, frame = (cy, ph) => [[0, ph / 2, pw, .008], [0, -ph / 2, pw, .008], [-pw / 2, 0, .008, ph], [pw / 2, 0, .008, ph]].forEach(([x, y, a, b]) => { const q = new Mesh(new PlaneGeometry(a, b), pm); q.position.set(dir * w / 2 + x, cy + y, .002); leaf.add(q); });
      frame(0, h - 2 * m);
      // half of the logo rides on each door
      const s = 2.6 / 91, V = (x, y) => new Vector3(dir * (45.5 - x) * s * f, (42 - y) * s * f, .012), ink = new MeshBasicMaterial({ color: INK, toneMapped: false });
      const roof = new CurvePath(); roof.add(new QuadraticBezierCurve3(V(45.5, 1.5), V(44.7, 1.5), V(43.8, 1.95))); roof.add(new LineCurve3(V(43.8, 1.95), V(1.5, 20.2)));
      const wall2 = new CurvePath(); wall2.add(new LineCurve3(V(45.5, 69.5), V(19.1, 69.5))); wall2.add(new QuadraticBezierCurve3(V(19.1, 69.5), V(10.3, 69.5), V(10.3, 61.9))); wall2.add(new LineCurve3(V(10.3, 61.9), V(10.3, 31.6)));
      [roof, wall2].forEach(c => { const t = new Mesh(new TubeGeometry(c, 90, .036 * f, 8, false), ink); t.userData.n = t.geometry.index.count; leaf.add(t); d.tubes.push(t); });
      d.inks = d.inks || []; d.inks.push(ink);
      // half an escutcheon and half a keyhole
      const lock = new Group(); lock.scale.setScalar(f);
      const ring = new Shape(); const R = .3, top = .04;
      ring.moveTo(0, R + top); ring.absarc(0, top, R, Math.PI / 2, dir > 0 ? 0 : Math.PI, dir > 0); ring.lineTo(dir * R, -.36); ring.absarc(0, -.36, R, dir > 0 ? 0 : Math.PI, dir > 0 ? -Math.PI / 2 : Math.PI * 1.5, dir > 0); ring.closePath();
      const plate = new Mesh(new ExtrudeGeometry(ring, { depth: .012, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 24 }), brass); plate.receiveShadow = true; lock.add(plate);
      const kh = new Shape(); kh.moveTo(0, .15); kh.absarc(0, 0, .15, Math.PI / 2, dir > 0 ? -Math.PI * .32 : Math.PI * 1.32, dir > 0); kh.lineTo(dir * .11, -.5); kh.lineTo(0, -.5); kh.closePath();
      const hole = new Mesh(new ShapeGeometry(kh, 24), new MeshBasicMaterial({ color: 0x08080c, toneMapped: false, side: DoubleSide })); hole.position.z = .026; lock.add(hole);
      leaf.add(lock); (d.locks = d.locks || []).push(lock);
    });
    // the walls around the doorway, for the moments when the view swings to the side
    [-1, 1].forEach(dir => { const m = new Mesh(new PlaneGeometry(W, H * 3), new MeshBasicMaterial({ color: dir < 0 ? 0xffffff : LAV, toneMapped: false })); m.position.set(dir * W, 0, -.001); g.add(m);
      [-1, 1].forEach(v => { const q = new Mesh(new PlaneGeometry(w, H), m.material); q.position.set(dir * w / 2, v * (h / 2 + H / 2), -.001); g.add(q); }); });
    const sh = new Mesh(new PlaneGeometry(W * 1.2, H * 1.2), new ShadowMaterial({ color: 0x1a1650, opacity: .3, depthWrite: false })); sh.receiveShadow = true; sh.position.z = .03; g.add(sh); d.sh = sh;
    const gt = new Mesh(new PlaneGeometry(5 * f, 5 * f), new MeshBasicMaterial({ map: glow(), transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, toneMapped: false })); gt.position.set(0, -.1 * f, .05); g.add(gt); d.glow = gt;
    const seam = new Mesh(new PlaneGeometry(.03, h), new MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0, toneMapped: false })); seam.position.z = .034; g.add(seam); d.seam = seam;
    scene.add(g); return d;
  }
  const inkC = new Color(INK), warmC = new Color(WARM), qa = new Quaternion(), qb = new Quaternion(), qg = new Quaternion(), AX = new Vector3(1, 0, 0), AY = new Vector3(0, 1, 0), AZ = new Vector3(0, 0, 1);
  function drawDoors() {
    const d = doors, { g, f } = d;
    g.position.z = DIST - st.dist; g.rotation.set(st.pitch, st.yaw, 0); g.updateMatrixWorld();
    d.tubes.forEach(t => t.geometry.setDrawRange(0, Math.floor(t.userData.n * clamp(st.draw) / 3) * 3));
    d.inks.forEach(m => m.color.lerpColors(inkC, warmC, st.lit)); d.line.forEach(m => m.opacity = .16 * clamp(st.draw * 1.4 - .3));
    d.locks.forEach(l => { l.visible = st.hole > .001; l.scale.setScalar(f * Math.max(.001, st.hole)); });
    d.glow.material.opacity = st.lit * .85 * (1 - clamp(st.open * 2.5)); d.seam.material.opacity = st.lit * (1 - clamp(st.open * 5)); d.sh.material.opacity = .3 * (1 - clamp(st.open * 6)); d.sh.visible = st.open < .17;
    d.leaves.forEach(([hinge, dir]) => hinge.rotation.y = dir * st.open * 1.92);
    d.mats.forEach(([m, base]) => m.color.copy(base).multiplyScalar(1 - .42 * Math.sin(clamp(st.open) * Math.PI / 2)));
    // key in the lock: tip into the door, bow towards us
    const F = st.fly; L.p.set(F * 2.3 * f, F * -1.5 * f, st.zc * f);
    qa.setFromAxisAngle(AX, Math.PI / 2); qb.setFromAxisAngle(AY, st.roll + F * 2.4); qa.multiply(qb); qb.setFromAxisAngle(AZ, F * -.9); qa.premultiply(qb); qb.setFromAxisAngle(AX, F * -.9); qa.premultiply(qb);
    g.getWorldQuaternion(qg); L.q.copy(qg).multiply(qa); L.p.applyMatrix4(g.matrixWorld); L.s = 2.6 * f;
  }

  /* ---------- one frame ---------- */
  function frame(time, y, dt) {
    pagePose(time, y, Math.min(dt, .05));
    if (doors) {
      drawDoors(); const m = smooth(clamp(st.page));
      key.position.lerpVectors(L.p, P.p, m); key.quaternion.slerpQuaternions(L.q, P.q, m); key.scale.setScalar(lerp(L.s, P.s, m)); key.visible = st.key > 0;
      wall.visible = false;
    } else { key.position.copy(P.p); key.quaternion.copy(P.q); key.scale.setScalar(P.s); key.visible = true; wall.visible = wall.material.opacity > .01; }
    const r = P.s * vh / H, on = doors || (pose.y > -r && pose.y < vh + r);
    if (!on && frame.off) return; frame.off = !on;
    sun.target.position.copy(key.position); sun.position.copy(key.position).add(new Vector3(-2.2, 3.4, 6)); sun.target.updateMatrixWorld();
    cleared = false; renderer.render(scene, cam);
  }

  return {
    canvas, state: st, frame, size,
    setStops(s) { stops = s.sort((a, b) => a.at - b.at); lastY = null; },
    pointer(x, y) { px = x; py = y; },
    openDoors() { doors = buildDoors(); },
    closeDoors() { if (!doors) return; scene.remove(doors.g); doors.g.traverse(o => { o.geometry && o.geometry.dispose(); }); doors = null; },
    lost(fn) { canvas.addEventListener('webglcontextlost', fn); }
  };
}
