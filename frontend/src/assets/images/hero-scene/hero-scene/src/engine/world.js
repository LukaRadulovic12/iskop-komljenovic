import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { rnd, pick, clamp01, smooth, lerp, mat, shadowAll, speckle, blob, canvasTexture } from './utils.js';
import * as B from './builders.js';
import { Digger } from './excavator.js';

export const LOT_W = 22, LOT_D = 26, STEP = 25.5;
const HORIZON = 0xe6dcc6;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/**
 * Kreira celu 3D scenu. Sve je izolovano u ovoj funkciji da React komponenta ostane jednostavna.
 * Vraća kontroler: setActive, pick, resize, dispose.
 */
export function createWorld({ canvas, modelUrls, loadModel, onProgress, onReady, onError, onFrame }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(HORIZON, 120, 460);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(34, 1, 1, 1600);

  let touch = false, active = null, W = 1, H = 1, time = 0, ready = false, disposed = false;
  const small = () => touch || W < 700;

  /* ---------- nebo ---------- */
  const SUN = new THREE.Vector3(-0.55, 0.6, 0.45).normalize();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#3f86d4') }, mid: { value: new THREE.Color('#8fc2ee') }, hor: { value: new THREE.Color('#ece3cf') }, sunDir: { value: SUN } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sunDir; varying vec3 vP; void main(){ float h = clamp(vP.y,0.0,1.0); vec3 c = mix(hor, mid, smoothstep(0.0,0.22,h)); c = mix(c, top, smoothstep(0.18,0.85,h)); float s = max(dot(normalize(vP), sunDir),0.0); c += vec3(1.0,0.9,0.7)*(pow(s,500.0)*1.4 + pow(s,10.0)*0.12); gl_FragColor = vec4(c,1.0);}',
  }));
  sky.renderOrder = -10; scene.add(sky);

  /* ---------- svetlo ---------- */
  scene.add(new THREE.HemisphereLight(0xdbe9ff, 0x86704c, 0.5));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.3);
  sun.position.copy(SUN).multiplyScalar(140);
  sun.castShadow = true;
  const smap = typeof matchMedia === 'function' && matchMedia('(max-width:760px)').matches ? 2048 : 4096;
  sun.shadow.mapSize.set(smap, smap);
  Object.assign(sun.shadow.camera, { left: -82, right: 82, top: 52, bottom: -52, near: 20, far: 340 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  /* ---------- teren ---------- */
  const lots = [0, 1, 2, 3, 4].map(i => ({ i, x: (i - 2) * STEP, group: new THREE.Group(), p: 0, hl: null }));
  lots.forEach(l => { l.group.position.x = l.x; scene.add(l.group); });

  const gShape = new THREE.Shape();
  gShape.moveTo(-700, -500); gShape.lineTo(700, -500); gShape.lineTo(700, 300); gShape.lineTo(-700, 300); gShape.lineTo(-700, -500);
  lots.forEach(l => { const h = new THREE.Path(); const x0 = l.x - LOT_W / 2, x1 = l.x + LOT_W / 2; h.moveTo(x0, -LOT_D / 2); h.lineTo(x0, LOT_D / 2); h.lineTo(x1, LOT_D / 2); h.lineTo(x1, -LOT_D / 2); h.lineTo(x0, -LOT_D / 2); gShape.holes.push(h); });
  const groundGeo = new THREE.ShapeGeometry(gShape); groundGeo.rotateX(-Math.PI / 2);
  const grassTex = speckle('#7f9d55', ['#6d8a46', '#93b064', '#5f7c3c', '#a2b96f'], 2600, 256, [0.6, 2.2], 1 / 9);
  const ground = new THREE.Mesh(groundGeo, mat(0xffffff, { map: grassTex })); ground.receiveShadow = true; scene.add(ground);

  const tex = {
    meadow: speckle('#8aa85c', ['#76944a', '#9fbb6c', '#6a8840', '#b5c77f', '#c7b874'], 3000),
    dirt: speckle('#8c6a48', ['#7a5a3a', '#9b7a56', '#6b4c30', '#a88762'], 3400, 256, [0.8, 3]),
    dirtDark: speckle('#6f5236', ['#5f452c', '#7d5e40', '#543c26'], 2400, 256, [0.8, 3]),
    packed: speckle('#a08463', ['#8f7354', '#b2977a', '#7d6246'], 3000),
    gravel: speckle('#bdb7ab', ['#a9a396', '#cfc9bd', '#979084', '#e0dbd0'], 5200, 256, [0.6, 1.8]),
    lawn: speckle('#6f9c49', ['#5f8a3c', '#7fae55', '#557d34', '#8bb860'], 3000),
  };
  const PIT = { x: 2.2, z: 0, w: 8, d: 8 };
  function lotBlock(l, topTex, hole) {
    const s = new THREE.Shape();
    s.moveTo(-LOT_W / 2, -LOT_D / 2); s.lineTo(LOT_W / 2, -LOT_D / 2); s.lineTo(LOT_W / 2, LOT_D / 2); s.lineTo(-LOT_W / 2, LOT_D / 2); s.lineTo(-LOT_W / 2, -LOT_D / 2);
    if (hole) { const h = new THREE.Path(); const { x, z, w, d } = hole; h.moveTo(x - w / 2, -z - d / 2); h.lineTo(x - w / 2, -z + d / 2); h.lineTo(x + w / 2, -z + d / 2); h.lineTo(x + w / 2, -z - d / 2); h.lineTo(x - w / 2, -z - d / 2); s.holes.push(h); }
    const g = new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -2.95, 0);
    const m = new THREE.Mesh(g, [mat(0xffffff, { map: topTex }), mat(0x6a4e34, { map: tex.dirtDark })]); m.receiveShadow = true; l.group.add(m);
    const curb = mat(0xd9d3c7);
    [[0, LOT_D / 2, LOT_W + 0.4, 0.4], [0, -LOT_D / 2, LOT_W + 0.4, 0.4], [LOT_W / 2, 0, 0.4, LOT_D], [-LOT_W / 2, 0, 0.4, LOT_D]].forEach(([x, z, w, d]) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), curb); c.position.set(x, 0.11, z); c.receiveShadow = true; c.castShadow = true; l.group.add(c);
    });
    const hl = new THREE.MeshBasicMaterial({ color: 0xf2a900, transparent: true, opacity: 0, depthWrite: false, fog: false });
    [[0, LOT_D / 2, LOT_W + 0.8, 0.7], [0, -LOT_D / 2, LOT_W + 0.8, 0.7], [LOT_W / 2, 0, 0.7, LOT_D + 0.7], [-LOT_W / 2, 0, 0.7, LOT_D + 0.7]].forEach(([x, z, w, d]) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), hl); c.position.set(x, 0.26, z); l.group.add(c);
    });
    l.hl = hl;
  }
  lotBlock(lots[0], tex.meadow); lotBlock(lots[1], tex.dirt, PIT); lotBlock(lots[2], tex.packed); lotBlock(lots[3], tex.gravel); lotBlock(lots[4], tex.lawn);

  /* ---------- put, trotoar, lampe ---------- */
  const ROAD_Z = 21.5, NEAR = 23.4, FAR = 19.6, WALK_Z = 15.2;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1600, 8.6), mat(0x45484c, { roughness: 0.95 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, ROAD_Z); road.receiveShadow = true; scene.add(road);
  [[WALK_Z, 2.4], [ROAD_Z + 7.2, 2.6]].forEach(([z, d]) => { const w = new THREE.Mesh(new THREE.BoxGeometry(1600, 0.2, d), mat(0xcfc8b9)); w.position.set(0, 0.1, z); w.receiveShadow = true; scene.add(w); });
  const dash = new THREE.InstancedMesh(new THREE.BoxGeometry(3, 0.03, 0.2), new THREE.MeshBasicMaterial({ color: 0xf4f1e8 }), 160);
  { const m = new THREE.Matrix4(); for (let i = 0; i < 160; i++) { m.makeTranslation(-400 + i * 5.2, 0.045, ROAD_Z); dash.setMatrixAt(i, m); } scene.add(dash); }
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff6dc, emissive: 0xffc46b, emissiveIntensity: 0.15 });
  for (let x = -130; x <= 130; x += 25.5) { const l = B.makeLamp(lampMat); l.position.set(x + 12.7, 0, ROAD_Z + 8.4); l.rotation.y = Math.PI / 2; scene.add(l); }
  const driveway = (lot, lx, col = 0xa08463) => { const d = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.2, 4), mat(col)); d.position.set(lot.x + lx, 0.1, 14.8); d.receiveShadow = true; scene.add(d); };
  driveway(lots[2], 7.5); driveway(lots[2], -7.5); driveway(lots[3], 7.5, 0xbab3a6); driveway(lots[4], 7, 0xbab3a6); driveway(lots[1], 7.5); driveway(lots[0], 7.5);

  /* ---------- šuma, brda, kuće u daljini ---------- */
  const trees = { crowns: null, base: [], trunks: null };
  {
    const trunkG = new THREE.CylinderGeometry(0.22, 0.32, 2.4, 6); trunkG.translate(0, 1.2, 0);
    const crownG = new THREE.IcosahedronGeometry(1, 0);
    const pos = [];
    for (let i = 0; i < 230; i++) { const x = rnd(-260, 260), z = rnd(-130, -26); pos.push([x, z, rnd(0.7, 1.35)]); }
    for (let i = 0; i < 90; i++) { pos.push([rnd(-150, 150), rnd(-62, -26), rnd(0.9, 1.5)]); }
    for (let i = 0; i < 60; i++) { const side = Math.random() < 0.5 ? -1 : 1; pos.push([side * rnd(78, 230), rnd(-22, 12), rnd(0.8, 1.4)]); }
    for (let i = 0; i < 50; i++) { const x = rnd(-230, 230); if (Math.abs(x - 0) > 8) pos.push([x, rnd(34, 70), rnd(0.9, 1.6)]); }
    trees.trunks = new THREE.InstancedMesh(trunkG, mat(0x6b4f36), pos.length);
    trees.crowns = new THREE.InstancedMesh(crownG, mat(0xffffff, { flatShading: true }), pos.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    const greens = ['#5e7f3c', '#6c8c45', '#4f7034', '#7b9a4c', '#56783a', '#8aa653'];
    pos.forEach(([x, z, k], i) => {
      m.compose(V(x, 0, z), q.identity(), V(k, k, k)); trees.trunks.setMatrixAt(i, m);
      q.setFromEuler(new THREE.Euler(rnd(0, 1), rnd(0, 6), 0));
      trees.base.push({ p: V(x, 3.6 * k, z), s: V(2.1 * k, 2.6 * k, 2.1 * k), q: q.clone(), ph: rnd(0, 6) });
      trees.crowns.setColorAt(i, c.set(greens[i % greens.length]));
    });
    trees.trunks.castShadow = true; trees.crowns.castShadow = true; trees.crowns.receiveShadow = true; scene.add(trees.trunks, trees.crowns);
    const hillM = mat(0x7f9466, { flatShading: true });
    [[-220, -300, 120, 38], [-60, -340, 150, 46], [100, -320, 130, 34], [260, -290, 120, 42], [-340, -260, 110, 30], [380, -250, 100, 30]].forEach(([x, z, r, h], k) => {
      const hm = new THREE.Mesh(blob(r, h, 2, k + 3), hillM); hm.position.set(x, -1, z); scene.add(hm);
    });
    // kućice u daljini
    const hb = new THREE.BoxGeometry(1, 1, 1), hr = new THREE.ConeGeometry(0.78, 0.6, 4); hr.rotateY(Math.PI / 4); hr.translate(0, 0.8, 0);
    const walls = new THREE.InstancedMesh(hb, mat(0xffffff), 16), roofs = new THREE.InstancedMesh(hr, mat(0xffffff), 16);
    const wc = ['#efe6d2', '#e4d8bf', '#f4efe4', '#dccfb4'], rc = ['#a24a35', '#8a3f30', '#5d5f66', '#b3583c'];
    for (let i = 0; i < 16; i++) {
      const x = (i < 8 ? -1 : 1) * rnd(75, 200), z = rnd(-75, -50), sx = rnd(4, 7), sy = rnd(3, 4), sz = rnd(4, 6);
      m.compose(V(x, sy / 2, z), q.identity(), V(sx, sy, sz)); walls.setMatrixAt(i, m); walls.setColorAt(i, c.set(wc[i % 4]));
      m.compose(V(x, sy, z), q.identity(), V(sx * 1.05, sy * 0.7, sz * 1.05)); roofs.setMatrixAt(i, m); roofs.setColorAt(i, c.set(rc[i % 4]));
    }
    walls.castShadow = roofs.castShadow = true; scene.add(walls, roofs);
  }

  /* ---------- čestice ---------- */
  const CH = 90, chunks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.28, 0), mat(0x6e5034, { flatShading: true }), CH);
  chunks.castShadow = true; chunks.frustumCulled = false; scene.add(chunks);
  const cd = Array.from({ length: CH }, () => ({ life: 0, p: V(0, 0, 0), v: V(0, 0, 0), floor: 0, s: 1 }));
  const DU = 70, dust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xd2bf9f, transparent: true, opacity: 0.3, depthWrite: false, roughness: 1 }), DU);
  dust.frustumCulled = false; scene.add(dust);
  const dd = Array.from({ length: DU }, () => ({ life: 0, p: V(0, 0, 0), v: V(0, 0, 0), s: 1 }));
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < CH; i++) chunks.setMatrixAt(i, ZERO);
  for (let i = 0; i < DU; i++) dust.setMatrixAt(i, ZERO);
  let ci = 0, di = 0;
  const spawnChunks = (pos, floorY, n = 12) => { for (let k = 0; k < n; k++) { const c = cd[ci = (ci + 1) % CH]; c.life = 1.6; c.p.copy(pos).add(V(rnd(-0.6, 0.6), rnd(-0.3, 0.3), rnd(-0.6, 0.6))); c.v.set(rnd(-1, 1), rnd(-0.5, 0.8), rnd(-1, 1)); c.floor = floorY; c.s = rnd(0.6, 1.3); } };
  const spawnDust = (pos, n = 1, spread = 0.8) => { for (let k = 0; k < n; k++) { const d = dd[di = (di + 1) % DU]; d.life = 1.4; d.p.copy(pos).add(V(rnd(-spread, spread), 0, rnd(-spread, spread))); d.v.set(rnd(-0.4, 0.4), rnd(0.6, 1.2), rnd(-0.4, 0.4)); d.s = rnd(0.5, 0.9); } };
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), AX = new THREE.Vector3(1, 0.4, 0.2).normalize();
  function updateParticles(dt) {
    for (let i = 0; i < CH; i++) { const c = cd[i]; if (c.life <= 0) continue; c.life -= dt; c.v.y -= 14 * dt; c.p.addScaledVector(c.v, dt); if (c.p.y < c.floor) { c.p.y = c.floor; c.v.set(0, 0, 0); } const s = c.life <= 0 ? 0 : c.s * Math.min(1, c.life * 2.5); _m.compose(c.p, _q.setFromAxisAngle(AX, c.life * 4), _s.set(s, s, s)); chunks.setMatrixAt(i, _m); }
    chunks.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < DU; i++) { const d = dd[i]; if (d.life <= 0) continue; d.life -= dt; d.p.addScaledVector(d.v, dt); const age = 1 - d.life / 1.4; const s = d.life <= 0 ? 0 : d.s * (0.6 + age * 1.8) * Math.min(1, d.life * 1.5); _m.compose(d.p, _q.identity(), _s.set(s, s * 0.8, s)); dust.setMatrixAt(i, _m); }
    dust.instanceMatrix.needsUpdate = true;
  }

  const walkers = [], flags = [], vehicles = [], rollers = [];
  const addWalker = (parent, opts, pts, wopts) => { const p = B.makePerson(opts); const w = new B.Walker(p, pts, wopts); parent.add(p.group); walkers.push(w); return w; };

  /* =============== PLAC 1: iskolčenje =============== */
  const L1 = { stakes: [], strings: [], falling: [], bushes: [] };
  {
    const g = lots[0].group, Hs = { x: 0, z: -2, w: 11, d: 9 };
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [Hs.x + a * Hs.w / 2, Hs.z + b * Hs.d / 2]);
    const stakeG = new THREE.BoxGeometry(0.16, 1.4, 0.16); stakeG.translate(0, 0.7, 0);
    const tipG = new THREE.BoxGeometry(0.2, 0.2, 0.2); tipG.translate(0, 1.35, 0);
    const wood = mat(0xc8a06a), orange = mat(0xff5a1f, { roughness: 0.6 });
    const sp = []; corners.forEach(([x, z], k) => { const [nx, nz] = corners[(k + 1) % 4]; sp.push([x, z], [(x + nx) / 2, (z + nz) / 2]); });
    sp.forEach(([x, z]) => { const s = new THREE.Group(); s.add(new THREE.Mesh(stakeG, wood), new THREE.Mesh(tipG, orange)); s.position.set(x, 0, z); shadowAll(s); g.add(s); L1.stakes.push(s); });
    corners.forEach(([x, z], k) => { const [nx, nz] = corners[(k + 1) % 4]; const len = Math.hypot(nx - x, nz - z); const geo = new THREE.BoxGeometry(len, 0.05, 0.05); geo.translate(len / 2, 0, 0); const m = new THREE.Mesh(geo, orange); m.position.set(x, 1.1, z); m.rotation.y = -Math.atan2(nz - z, nx - x); g.add(m); L1.strings.push(m); });
    const gg = new THREE.BoxGeometry(Hs.w, 6.4, Hs.d); gg.translate(0, 3.2, 0);
    const ghost = new THREE.Group();
    ghost.add(new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false })));
    ghost.add(new THREE.LineSegments(new THREE.EdgesGeometry(gg), new THREE.LineBasicMaterial({ color: 0xf2a900 })));
    const roofG = new THREE.ConeGeometry(Math.SQRT1_2, 2.6, 4, 1); roofG.rotateY(Math.PI / 4); roofG.scale(Hs.w * 0.98, 1, Hs.d * 0.98); roofG.translate(0, 6.4 + 1.3, 0);
    ghost.add(new THREE.LineSegments(new THREE.EdgesGeometry(roofG), new THREE.LineBasicMaterial({ color: 0xf2a900 })));
    ghost.position.set(Hs.x, 0, Hs.z); ghost.visible = false; g.add(ghost); L1.ghost = ghost;
    const tuftG = new THREE.ConeGeometry(0.3, 1, 4); tuftG.translate(0, 0.5, 0);
    const N = 280; L1.tufts = new THREE.InstancedMesh(tuftG, mat(0xffffff, { flatShading: true }), N); L1.tb = []; const c = new THREE.Color();
    for (let i = 0; i < N; i++) { L1.tb.push([rnd(-10.5, 10.5), rnd(-12.5, 12.5), rnd(0.6, 1.6), rnd(0, 6)]); L1.tufts.setColorAt(i, c.set(['#6f8f3f', '#8fac58', '#a7b765', '#5d7c35'][i % 4])); }
    L1.tufts.castShadow = true; g.add(L1.tufts);
    [[-8, 9, 1.4], [8, -10, 1.7], [-8.5, -9, 1.2], [8.5, 8, 1.1], [3.5, 8.5, 0.9], [-9, 1, 1]].forEach(([x, z, s], k) => { const b = new THREE.Mesh(blob(1.3 * s, 1.3 * s, 1, k), mat(0x5f8038, { flatShading: true })); b.position.set(x, 0, z); shadowAll(b); g.add(b); L1.bushes.push(b); });
    // drveće koje pada
    [[-7.5, -4.5, 1.1, 1], [7.8, 2.5, 1.0, -1], [-6, 5.5, 0.85, 1]].forEach(([x, z, k, dir], n) => {
      const tr = B.makeTree(k, n + 4, 0x587f38); tr.position.set(x, 0, z);
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * k, 0.38 * k, 0.5, 8), mat(0x7c5a3a)); stump.position.set(x, 0.25, z); shadowAll(stump); g.add(stump);
      g.add(tr); L1.falling.push({ tr, dir, k });
    });
    // totalna stanica + stativ
    const tri = new THREE.Group(), leg = new THREE.CylinderGeometry(0.04, 0.04, 1.7, 5); leg.translate(0, 0.85, 0);
    [0, 2.1, 4.2].forEach(a => { const l = new THREE.Mesh(leg, mat(0xd9b84a)); l.rotation.set(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25); tri.add(l); });
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.26), mat(0xf2a900, { roughness: 0.5 })); head.position.y = 1.85; tri.add(head);
    tri.position.set(7.5, 0, 7.5); shadowAll(tri); g.add(tri);
    // tabla
    const sc = canvasTexture(256, 128, (x) => { x.fillStyle = '#f2a900'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#16181b'; x.font = '800 54px sans-serif'; x.textAlign = 'center'; x.fillText('PLAC', 128, 60); x.font = '600 30px sans-serif'; x.fillText('za gradnju', 128, 102); });
    const sign = new THREE.Group(), post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.4, 0.14), wood); post.position.y = 1.2;
    const board = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 0.07), [mat(0xdddddd), mat(0xdddddd), mat(0xdddddd), mat(0xdddddd), mat(0xffffff, { map: sc }), mat(0xdddddd)]); board.position.y = 2.2;
    sign.add(post, board); sign.position.set(-9, 0, 11.6); shadowAll(sign); g.add(sign);
    const van = B.makeCar(0xf2f2f2, 'van'); van.position.set(-3.5, 0, 10.5); van.rotation.y = -0.15; g.add(van);
    B.addCones(g, [[-7, 11.8], [-5.8, 12.3], [1, 12.2], [2.2, 11.9]]);
    addWalker(g, { shirt: 0x2d6cdf }, [V(4, 0, 4.5), V(-4, 0, 5.5), V(-5, 0, -2), V(0, 0, -5), V(5, 0, -4), V(7.5, 0, 5)], { speed: 1.5, pause: 2.2 });
    addWalker(g, { shirt: 0xd8d8d8, hat: 0xffffff }, [V(6.5, 0, 9), V(1, 0, 8), V(-6, 0, 7.5), V(1, 0, 8)], { speed: 1.2, pause: 3 });
  }

  /* =============== PLAC 2: iskop =============== */
  const L2 = {};
  {
    const g = lots[1].group;
    L2.floor = new THREE.Mesh(new THREE.PlaneGeometry(PIT.w, PIT.d), mat(0xffffff, { map: tex.dirtDark }));
    L2.floor.rotation.x = -Math.PI / 2; L2.floor.receiveShadow = true; L2.floor.position.set(PIT.x, -0.6, PIT.z); g.add(L2.floor);
    L2.depth = 0.6;
    const plank = mat(0xb08a5a);
    [[PIT.x, PIT.z + PIT.d / 2 + 0.5, PIT.w + 1.2, 0.3], [PIT.x + PIT.w / 2 + 0.5, PIT.z, 0.3, PIT.d]].forEach(([x, z, w, d]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, d), plank); b.position.set(x, 0.18, z); shadowAll(b); g.add(b); });
    L2.pile = new THREE.Mesh(blob(3.8, 2.6, 3, 2), mat(0x7a5a3c, { flatShading: true, map: tex.dirt })); L2.pile.position.set(-6.5, 0, -7.5); shadowAll(L2.pile); g.add(L2.pile);
    for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(blob(rnd(0.4, 0.8), rnd(0.3, 0.6), 1, k), mat(0x7a5a3c, { flatShading: true })); c.position.set(rnd(-10, -3), 0, rnd(-11, -4)); shadowAll(c); g.add(c); }
    const cab = B.makeCabin(); cab.position.set(6.5, 0, -10.2); g.add(cab);
    const wc = B.makeToilet(); wc.position.set(10, 0, -6.2); wc.rotation.y = -0.15; g.add(wc);
    const pipes = B.makePipes(3); pipes.position.set(7.2, 0, 8.2); g.add(pipes);
    const rebar = B.makeRebar(); rebar.position.set(-6, 0, 9.5); rebar.rotation.y = 0.05; g.add(rebar);
    const sacks = B.makeSacks(14); sacks.position.set(-1.2, 0, 9.3); sacks.rotation.y = 0.3; g.add(sacks);
    const lt = B.makeLightTower(); lt.group.position.set(-9.5, 0, 3.8); lt.group.rotation.y = 0.5; g.add(lt.group); L2.lightLamp = lt.lamp;
    const fence = B.makeFence(LOT_W - 1); fence.position.set(-LOT_W / 2 + 0.5, 0, LOT_D / 2 - 0.6); g.add(fence);
    B.addCones(g, [[PIT.x - 4.6, PIT.z - 4.6], [PIT.x + 4.6, PIT.z - 4.6], [PIT.x - 4.6, PIT.z + 4.6], [PIT.x + 4.6, PIT.z + 4.6]], 1.2);
    B.addTape(g, [PIT.x - 4.6, PIT.z + 4.6], [PIT.x + 4.6, PIT.z + 4.6]); B.addTape(g, [PIT.x - 4.6, PIT.z + 4.6], [PIT.x - 4.6, PIT.z - 4.6]);
    addWalker(g, { shirt: 0x3b8f4a }, [V(6.8, 0, 5.6), V(1, 0, 6.4), V(-2.5, 0, 6.2), V(1, 0, 6.4)], { speed: 1.3, pause: 3.2 });
    addWalker(g, { shirt: 0xd8a02a, hat: 0xff6a13 }, [V(4.6, 0, -6.2), V(6.5, 0, -7.8), V(9, 0, -3), V(4, 0, -5)], { speed: 1.4, pause: 2.5 });
  }

  /* =============== PLAC 3: odvoz =============== */
  const L3 = { fill: 0, state: 'away', away: 3, u: 0 };
  {
    const g = lots[2].group;
    L3.pile = new THREE.Mesh(blob(3.9, 3.3, 3, 7), mat(0x7f5f40, { flatShading: true, map: tex.dirt })); L3.pile.position.set(-4.3, 0, -9); shadowAll(L3.pile); g.add(L3.pile);
    for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(blob(rnd(0.4, 0.9), rnd(0.3, 0.6), 1, k), mat(0x7f5f40, { flatShading: true })); c.position.set(rnd(-10, 2), 0, rnd(-12, -6)); shadowAll(c); g.add(c); }
    const trackM = new THREE.MeshBasicMaterial({ color: 0x5c432b, transparent: true, opacity: 0.35, depthWrite: false });
    [-1, 1].forEach(sd => { const pts = new THREE.CatmullRomCurve3([V(7.5, 0.07, 13), V(7.1, 0.07, 6), V(4.5, 0.07, 1.8), V(0, 0.07, 1.4)]).getPoints(30).map(p => V(p.x + sd * 0.8 * 0, 0.07, p.z + sd * 0.8)); const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.3, 3, false); tg.scale(1, 0.05, 1); g.add(new THREE.Mesh(tg, trackM)); });
    B.addCones(g, [[5.3, 12.6], [9.7, 12.6], [-9.2, 12.6], [-5.8, 12.6], [-2, 6.6], [-2, 3.6]], 1.15);
    const lt = B.makeLightTower(); lt.group.position.set(9.4, 0, -4); lt.group.rotation.y = -0.6; g.add(lt.group);
    // burad, betonske barijere, mala gomila šljunka, rezervoar
    const barrelG = new THREE.CylinderGeometry(0.42, 0.42, 1.1, 14), bm1 = mat(0xe06a1a, { roughness: 0.5 }), bm2 = mat(0x2f6fa3, { roughness: 0.5 });
    [[9.4, -9.6, bm1], [8.4, -9.9, bm1], [9.2, -8.6, bm2], [8.2, -8.9, bm1]].forEach(([x, z, m]) => { const b = new THREE.Mesh(barrelG, m); b.position.set(x, 0.55, z); shadowAll(b); g.add(b); });
    [[-9.5, -11.5, 0], [-6.5, -11.8, 0.1]].forEach(([x, z, r]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 0.55), mat(0xcfcac0, { roughness: 0.8 })); b.position.set(x, 0.45, z); b.rotation.y = r; shadowAll(b); g.add(b); });
    const gravel = new THREE.Mesh(blob(1.8, 1.3, 2, 5), mat(0x9d978b, { flatShading: true, map: tex.gravel })); gravel.position.set(9.2, 0, 3.2); shadowAll(gravel); g.add(gravel);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.6, 16), mat(0x2f6fa3, { metalness: 0.3, roughness: 0.5 })); tank.rotation.z = Math.PI / 2; tank.position.set(8.4, 1.0, -1); shadowAll(tank); g.add(tank);
    const rf = B.makeFlag(0xf2a900); rf.group.position.set(-9.8, 0, 8.6); g.add(rf.group); flags.push(rf);
    L3.waver = addWalker(g, { shirt: 0x3b6fd8 }, [V(5.2, 0, 9.4), V(5.2, 0, 9.4)], { speed: 1, pause: 4, action: 'wave' });
    addWalker(g, { shirt: 0xd8a02a, hat: 0xffffff }, [V(-1, 0, -1.8), V(-6, 0, -2.5), V(-7.5, 0, 3.5), V(-1, 0, 4.8)], { speed: 1.3, pause: 2.8 });
  }

  /* =============== PLAC 4: hala =============== */
  const L4 = { gates: [], roller: null };
  {
    const g = lots[3].group;
    const apron = new THREE.Mesh(new THREE.BoxGeometry(11, 0.12, 5), mat(0xcfcac0, { map: speckle('#cfcac0', ['#c2bdb2', '#dad6cd'], 1600) })); apron.position.set(-3.5, 0.06, 10.5); apron.receiveShadow = true; g.add(apron);
    const lineM = new THREE.MeshBasicMaterial({ color: 0xf6f3ea });
    for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 3.6), lineM); l.position.set(3.2 + k * 2.2, 0.08, 6.5); g.add(l); }
    const crate = mat(0xb88b55);
    [[9.3, -2.2, 2], [9.3, -0.6, 1], [10.2, -1.4, 2]].forEach(([x, z, h]) => { for (let k = 0; k < h; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.0), crate); b.position.set(x, 0.45 + k * 0.92, z); shadowAll(b); g.add(b); } });
    const cont = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.6, 6.1), mat(0x2f6fa3, { roughness: 0.6 })); cont.position.set(9, 1.3, -8); shadowAll(cont); g.add(cont);
    const van = B.makeCar(0x2b6fb3, 'van'); van.position.set(7.2, 0, 10.6); van.rotation.y = Math.PI / 2 + 0.05; g.add(van);
    const car = B.makeCar(0xd9b43a); car.position.set(7.5, 0, 6.8); car.rotation.y = Math.PI / 2 - 0.08; g.add(car);
    const fl = B.makeFlag(0xf2a900); fl.group.position.set(-9.8, 0, 11); g.add(fl.group); flags.push(fl);
    const r = B.makeRoller(); r.group.position.set(5.8, 0, -2); g.add(r.group); L4.roller = r; L4.rz = -2; L4.rdir = 1;
    B.addCones(g, [[3.2, 13], [9.8, 13], [-9, 13], [4.5, 12.2]], 1.1);
    addWalker(g, { shirt: 0x2d6cdf, hat: 0xffffff }, [V(-6.8, 0, 11.4), V(-6.8, 0, 7), V(-9, 0, 4), V(-9, 0, 11)], { speed: 1.4, pause: 2.5 });
  }

  /* =============== PLAC 5: kuća =============== */
  const L5 = { glow: null };
  {
    const g = lots[4].group;
    const drive = new THREE.Mesh(new THREE.BoxGeometry(4, 0.1, 8), mat(0xbab3a6, { map: speckle('#bab3a6', ['#aaa396', '#c9c2b6'], 1600) })); drive.position.set(7, 0.07, 9.2); drive.receiveShadow = true; g.add(drive);
    const pool = B.makePool(5, 8.5); pool.group.position.set(7.2, 0, -4.2); g.add(pool.group); L5.pool = pool;
    const par = B.makeParasolSet(0xd94a3a); par.position.set(8.2, 0.1, 2.6); g.add(par);
    [[-10, 11, 1.2], [-10, -11, 1.4], [10.2, -11.5, 1.1], [-3, 12, 0.8]].forEach(([x, z, k], n) => { const t = B.makeTree(k, n + 11); t.position.set(x, 0, z); g.add(t); });
    const hedgeM = mat(0x4e7a32, { flatShading: true });
    [[-10.5, 0, 0.9, 22], [10.6, 8, 0.9, 8]].forEach(([x, z, w, d]) => { const h = new THREE.Mesh(new THREE.BoxGeometry(w, 1.1, d), hedgeM); h.position.set(x, 0.55, z); shadowAll(h); g.add(h); });
    B.addFlowers(g, -9, 8.2, 2.2, 5, 50); B.addFlowers(g, 1.5, 12, 6, 1.4, 40);
    const car = B.makeCar(0xf2f2f2); car.position.set(7, 0, 9.5); car.rotation.y = Math.PI / 2; g.add(car);
    const sm = mat(0x2b2d30);
    L5.lampMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffc46b, emissiveIntensity: 0 });
    [[4.4, 6.4], [4.4, 12], [9.7, 6.4], [9.7, 12], [-5, 10.5], [-2, 10.5]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.8, 6), sm); p.position.set(x, 0.4, z); const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), L5.lampMat); b.position.set(x, 0.88, z); g.add(p, b); });
    addWalker(g, { shirt: 0xd94a6f, hat: null, vest: false, scale: 1.45, skin: 0xe9c09c }, [V(-6.5, 0, 9), V(-4, 0, 11.3), V(1, 0, 11.3), V(4, 0, 6.8), V(-2, 0, 7)], { speed: 1.1, pause: 2.5 });
    addWalker(g, { shirt: 0x3b8fd6, hat: null, vest: false, scale: 0.95, pants: 0x3a3f60 }, [V(6.2, 0, 0.8), V(6.2, 0, -8), V(9, 0, -8), V(9, 0, 0.5)], { speed: 1.9, pause: 1 });
  }

  /* =============== NEBO, PTICE, SAOBRAĆAJ =============== */
  const clouds = []; for (let i = 0; i < 0; i++) { const c = B.makeCloud(); c.position.set(rnd(-260, 260), rnd(70, 105), rnd(-260, -80)); c.scale.setScalar(rnd(0.9, 1.8)); scene.add(c); clouds.push({ c, sp: rnd(0.8, 2) }); }
  const birds = []; for (let i = 0; i < 9; i++) { const b = B.makeBird(); b.scale.setScalar(1.8); scene.add(b); birds.push({ b, a: rnd(0, 6), r: rnd(60, 130), h: rnd(34, 56), sp: rnd(0.1, 0.18), cx: rnd(-60, 60), cz: rnd(-50, -10), ph: rnd(0, 6) }); }
  const carCols = [0xd23b3b, 0x2b6fb3, 0xf2f2f2, 0x3b3f44, 0xe6c13a, 0x4a9a5a, 0xc7c9cc];
  for (let i = 0; i < 7; i++) { const c = B.makeCar(pick(carCols), i % 4 === 3 ? 'van' : 'car'); c.position.set(-150 + i * 46 + rnd(-10, 10), 0, FAR); scene.add(c); vehicles.push({ g: c, sp: 8.5 }); }
  const walkers2 = [];
  [[-60, 20], [30, 70], [-110, -40], [90, 130]].forEach(([a, b], i) => addWalker(scene, { shirt: [0xd94a6f, 0x3b8fd6, 0x7a4fc9, 0x3b8f4a][i], hat: null, vest: false, scale: 1.45 }, [V(a, 0.2, WALK_Z - 0.4), V(b, 0.2, WALK_Z - 0.4)], { speed: 1.5, pause: 2, loop: false }));
  void walkers2;

  /* =============== MODELI (GLB) =============== */
  const loader = new GLTFLoader();
  const load = loadModel || (url => new Promise((res, rej) => loader.load(url, res, undefined, rej)));
  const progress = {}; const names = Object.keys(modelUrls);
  const track = (n, p) => { progress[n] = p; onProgress && onProgress(names.reduce((a, k) => a + (progress[k] || 0), 0) / names.length); };
  const diggers = []; let truck = null, trafficTruck = null;

  Promise.all(names.map(n => load(modelUrls[n]).then(r => { track(n, 1); return r; }))).then(res => {
    if (disposed) return;
    const M = Object.fromEntries(names.map((n, i) => [n, res[i]]));
    const burst = (v, y, n) => { spawnChunks(v.clone().add(V(0, -0.6, 0)), y, n); spawnDust(v.clone().setY(y), 2, 1); };
    // bager 1 – iskop temelja
    const d1 = new Digger(M.excavator.scene, { pos: V(-6, 0, -0.5), digAt: V(0.6, 0, 0), dumpAt: V(-6.5, 0, -6.5), scale: 0.6, k: 1, up: 0.15, digY: -0.6, dumpY: 1.5, phase: 0.1 });
    d1.onDig = (v) => spawnDust(v.clone().setY(-0.2), 3, 1.2);
    d1.onDump = (v, y) => { burst(v, y, 14); L2.depth = Math.min(1.5, L2.depth + 0.12); L2.pile.scale.setScalar(Math.min(1.2, L2.pile.scale.x + 0.02)); };
    lots[1].group.add(d1.wrap);
    // bager 2 – utovar
    const d2 = new Digger(M.excavator.scene, { pos: V(0.8, 0, -4.5), digAt: V(-2.2, 0, -7.4), dumpAt: V(4.2, 0, 1.5), scale: 0.6, k: 0.6, up: 0.4, digY: 0.5, dumpY: 2, phase: 0.5 });
    d2.onDig = (v) => spawnDust(v.clone().setY(0.4), 3, 1.2);
    d2.onDump = (v, y) => { burst(v, y, 14); if (truck && truck.state === 'loading') { truck.fill = Math.min(1, truck.fill + 0.34); L3.pile.scale.y = Math.max(0.7, L3.pile.scale.y - 0.05); } };
    lots[2].group.add(d2.wrap); diggers.push(d1, d2);

    // kamion (lot 3)
    const wrapTruck = (src) => { const w = new THREE.Group(), tm = src.scene.clone(true); tm.rotation.y = Math.PI / 2; shadowAll(tm, true, false); tm.traverse(o => { if (o.isMesh && o.material) o.material.envMapIntensity = 0.9; }); w.add(tm); return { w, tm }; };
    {
      const { w, tm } = wrapTruck(M.truck);
      const lm = new THREE.Mesh(blob(1, 1, 2, 4), mat(0x7a5a3c, { flatShading: true })); lm.position.set(2.3, 2.0, 0); lm.scale.set(2.2, 0.001, 0.95); lm.visible = false; tm.add(lm);
      const X = lots[2].x;
      const A = new THREE.CatmullRomCurve3([[X + 80, NEAR], [X + 40, NEAR], [X + 16, NEAR], [X + 11.5, NEAR - 0.6], [X + 8.4, 19.4], [X + 7.5, 14.5], [X + 7.3, 7.5], [X + 5.6, 3.6], [X + 2.8, 1.5], [X + 0.6, 1.4]].map(([x, z]) => V(x, 0, z)), false, 'centripetal');
      const Bc = new THREE.CatmullRomCurve3([[X + 0.6, 1.4], [X - 3, 1.6], [X - 6.2, 4.2], [X - 7.6, 9], [X - 7.6, 14.5], [X - 8.2, 19.2], [X - 11, NEAR - 0.4], [X - 16, NEAR], [X - 40, NEAR], [X - 150, NEAR]].map(([x, z]) => V(x, 0, z)), false, 'centripetal');
      truck = { w, lm, A, B: Bc, lenA: A.getLength(), lenB: Bc.getLength(), state: 'away', u: 0, fill: 0, shown: 0, wait: 1 };
      scene.add(w); w.visible = false;
    }
    // kamion u saobraćaju
    { const { w } = wrapTruck(M.truck); w.position.set(-200, 0, FAR); w.rotation.y = Math.PI / 2; scene.add(w); trafficTruck = { w, sp: 7.2, x: -110 }; }

    // hala
    {
      const Hh = M.hall.scene.clone(true), S = 0.55;
      const HM = { wall: mat(0xe3dfd3, { roughness: 0.7, flatShading: true }), roof: mat(0x6a3b34, { roughness: 0.75, flatShading: true }), gate: mat(0xf2a900, { roughness: 0.55, flatShading: true }), dark: mat(0x3a3e44, { flatShading: true }), metal: mat(0x8d9297, { metalness: 0.4, roughness: 0.5, flatShading: true }), light: new THREE.MeshStandardMaterial({ color: 0xeeeeee, emissive: 0xffd28a, emissiveIntensity: 0, flatShading: true }) };
      Hh.traverse(o => {
        if (!o.isMesh) return; o.geometry = o.geometry.clone(); o.geometry.computeVertexNormals(); const n = o.name;
        o.material = n.endsWith('_roof') ? HM.roof : n.endsWith('_wall') ? HM.wall : /Gate/.test(n) ? HM.gate : /WalllLight/.test(n) ? HM.light : /Corners|Numbers|Handle|Hinge/.test(n) ? HM.dark : HM.metal;
        if (/Gate/.test(n)) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, top = b.max.y; o.geometry.translate(-cx, -top, -cz); o.position.set(cx, top, cz); L4.gates.push(o); }
      });
      shadowAll(Hh);
      const hw = new THREE.Group(); hw.add(Hh); Hh.scale.setScalar(S); hw.rotation.y = -Math.PI / 2; hw.position.set(-3.5, 0.05, -1.5);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(37.2, 9.4, 17.3), new THREE.MeshBasicMaterial({ color: 0x3b3328, side: THREE.BackSide })); inner.position.y = 4.75; Hh.add(inner);
      const sgn = canvasTexture(512, 96, (c, w, h) => { c.fillStyle = '#f2a900'; c.fillRect(0, 0, w, h); c.fillStyle = '#16181b'; c.font = '800 54px "Barlow Condensed", Arial Narrow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ISKOP KOMLJENOVIĆ', w / 2, h / 2 + 2); });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 1.6), new THREE.MeshStandardMaterial({ map: sgn, roughness: 0.5 })); sign.position.set(-3.5, 5.6, 8.95); sign.castShadow = true;
      lots[3].group.add(sign);
      lots[3].group.add(hw); L4.inner = inner; L4.lightMat = HM.light;
    }
    // kuća
    {
      const K = M.house.scene.clone(true), KS = 1.65;
      const hm = { wall: mat(0xf2efe9, { flatShading: true, roughness: 0.85 }), roof: mat(0x3b3e42, { flatShading: true }), slab: mat(0xd8d3ca, { flatShading: true }), wood: mat(0x9b6a43, { flatShading: true }), pave: mat(0xb9b2a6, { flatShading: true }), fence: mat(0xe8e3da, { flatShading: true }), glass: new THREE.MeshStandardMaterial({ color: 0x2f3e4a, roughness: 0.15, metalness: 0.2, emissive: 0xffb860, emissiveIntensity: 0, flatShading: true, envMapIntensity: 1.2 }) };
      const map = { '01': 'wood', '02': 'glass', '03': 'slab', '04': 'glass', '05': 'roof', '06': 'wood', '07': 'fence', '08': 'pave', '09': 'wood', '10': 'wall', '11': 'wood' };
      K.traverse(o => { if (!o.isMesh) return; o.geometry = o.geometry.clone(); o.geometry.computeVertexNormals(); const k = (o.name.match(/(\d\d)$/) || [])[1]; o.material = hm[map[k]] || hm.wall; });
      shadowAll(K); K.scale.setScalar(KS); K.rotation.y = Math.PI; K.position.set(-3.6, 0.05, -0.8);
      lots[4].group.add(K); L5.glass = hm.glass;
    }
    ready = true; onReady && onReady();
  }).catch(err => { console.error(err); onError && onError(err); });

  /* =============== KAMERA =============== */
  const cam = { tx: 0, tz: 0, dist: 140, pitch: 0.5, yaw: 0, off: -0.1 }, goalC = { ...cam };
  function goal() {
    const aspect = W / H; camera.fov = aspect < 0.9 ? 46 : 34;
    const vf = THREE.MathUtils.degToRad(camera.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * aspect), fit = w => (w / 2) / Math.tan(hf / 2);
    if (active == null) Object.assign(goalC, { tx: aspect < 0.9 ? lots[2].x : 0, tz: 4, dist: aspect < 0.9 ? Math.max(fit(46), 70) : Math.max(fit(114), 90), pitch: aspect < 0.9 ? 0.6 : 0.66, yaw: 0, off: aspect < 0.9 ? -0.16 : -0.15 });
    else { const l = lots[active]; const w = small() ? 31 : 46; Object.assign(goalC, { tx: l.x, tz: 1, dist: Math.max(fit(w), 38), pitch: small() ? 0.55 : 0.46, yaw: small() ? -0.22 : -0.16 + (active - 2) * 0.04, off: small() ? -0.02 : -0.1 }); }
  }
  function applyCam() {
    const cp = Math.cos(cam.pitch);
    camera.position.set(cam.tx + cam.dist * Math.sin(cam.yaw) * cp, cam.dist * Math.sin(cam.pitch), cam.tz + cam.dist * Math.cos(cam.yaw) * cp);
    camera.lookAt(cam.tx, 0, cam.tz);
    camera.setViewOffset(W, H, 0, cam.off * H, W, H); camera.updateProjectionMatrix();
    sky.position.copy(camera.position);
  }

  /* =============== PIN / PICK =============== */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  function pickLot(cx, cy) {
    const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    for (const y of [4, 0]) { plane.constant = -y; if (!ray.ray.intersectPlane(plane, hit)) continue; const i = Math.round(hit.x / STEP) + 2; if (i >= 0 && i < 5 && Math.abs(hit.x - lots[i].x) < STEP / 2 && hit.z > -LOT_D / 2 - 3 && hit.z < LOT_D / 2 + 2) return i; }
    return null;
  }
  const _p = new THREE.Vector3(), pins = lots.map(() => ({ x: 0, y: 0, vis: false }));

  /* =============== ANIMACIJA =============== */
  const clock = new THREE.Clock(); let raf = 0;
  const treeM = new THREE.Matrix4(), treeQ = new THREE.Quaternion(), treeE = new THREE.Euler();
  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05); time += dt;
    goal(); const k = 1 - Math.exp(-dt * 2.6); for (const key in goalC) cam[key] += (goalC[key] - cam[key]) * k; applyCam();
    scene.fog.near = cam.dist * 0.9; scene.fog.far = cam.dist * 3.4;
    lots.forEach(l => { const on = l.i === active; l.p = clamp01(l.p + (on ? dt / 2.2 : -dt / 1.2)); l.hl.opacity += ((on ? 0.95 : 0) - l.hl.opacity) * Math.min(1, dt * 6); });

    // šuma njiše
    for (let i = 0; i < trees.base.length; i++) { const t = trees.base[i]; const sw = Math.sin(time * 1.3 + t.ph) * 0.04; treeE.set(sw, 0, sw * 0.7); treeQ.setFromEuler(treeE).premultiply(t.q); treeM.compose(t.p, treeQ, t.s); trees.crowns.setMatrixAt(i, treeM); }
    trees.crowns.instanceMatrix.needsUpdate = true;
    clouds.forEach(c => { c.c.position.x += c.sp * dt; if (c.c.position.x > 300) c.c.position.x = -300; });
    birds.forEach(b => { b.a += b.sp * dt; b.b.position.set(b.cx + Math.cos(b.a) * b.r, b.h + Math.sin(b.a * 2 + b.ph) * 3, b.cz + Math.sin(b.a) * b.r * 0.35); b.b.rotation.y = -b.a - Math.PI / 2 + Math.PI; B.flapBird(b.b, time + b.ph); });
    vehicles.forEach(v => { v.g.position.x += v.sp * dt; if (v.g.position.x > 190) v.g.position.x = -190 - rnd(0, 40); });
    if (trafficTruck) { trafficTruck.x += trafficTruck.sp * dt; if (trafficTruck.x > 190) trafficTruck.x = -200; trafficTruck.w.position.set(trafficTruck.x, 0.05, FAR); trafficTruck.w.rotation.y = Math.PI / 2; }
    walkers.forEach(w => w.update(dt));
    flags.forEach(f => f.update(time));

    // plac 1
    { const hp = lots[0].p, ap = 0.25 + 0.75 * hp, p = ap * 2.4;
      L1.stakes.forEach((s, i) => { const f = smooth((p - i * 0.06) / 0.35); s.scale.y = Math.max(0.001, f); s.visible = f > 0.002; });
      L1.strings.forEach((s, i) => { const f = smooth((p - 0.55 - i * 0.16) / 0.4); s.scale.x = Math.max(0.001, f); s.visible = f > 0.002; });
      const gf = smooth((hp * 2.4 - 1.2) / 0.9); L1.ghost.visible = gf > 0.002; L1.ghost.scale.y = Math.max(0.001, gf);
      const cf = smooth(hp * 2.4 / 1.4);
      if (cf !== L1.lastCf) { L1.lastCf = cf; L1.tb.forEach(([x, z, s, r], i) => { const ss = s * (1 - 0.8 * cf); _m.makeRotationY(r).scale(_s.set(ss, ss, ss)).setPosition(x, 0, z); L1.tufts.setMatrixAt(i, _m); }); L1.tufts.instanceMatrix.needsUpdate = true; }
      L1.bushes.forEach((b, i) => { const f = 1 - smooth((hp * 2.4 - 0.2 - i * 0.12) / 0.5); b.scale.setScalar(Math.max(0.001, f)); b.visible = f > 0.01; });
      L1.falling.forEach((f, i) => { const a = smooth((hp * 2.4 - 0.3 - i * 0.35) / 0.5); f.tr.rotation.z = a * f.dir * 1.5; f.tr.rotation.x = a * 0.15; const gone = smooth((hp * 2.4 - 1.1 - i * 0.2) / 0.5); f.tr.scale.setScalar(Math.max(0.001, 1 - gone)); f.tr.visible = gone < 0.98; });
    }
    if (ready) {
      // plac 2 i 3: bageri (uvek rade, hover ubrzava)
      const b2 = 0.75 + 0.9 * lots[1].p, b3 = 0.75 + 0.9 * lots[2].p;
      diggers[0].update(dt, b2, time); L2.floor.position.y = -L2.depth;
      if (L2.pile.scale.x > 1) L2.pile.scale.multiplyScalar(1 - dt * 0.02); L2.depth = Math.max(0.6, L2.depth - dt * 0.012);
      diggers[1].swingK = lerp(diggers[1].swingK, truck && truck.state === 'loading' ? 1 : 0.2, Math.min(1, dt * 2));
      diggers[1].update(dt, b3, time);
      // kamion
      const T = truck;
      if (T) {
        T.shown += (T.fill - T.shown) * Math.min(1, dt * 2.5); T.lm.visible = T.shown > 0.02; T.lm.scale.y = Math.max(0.001, T.shown * 1.0);
        const place = (curve, len, u) => { const pt = curve.getPointAt(clamp01(u)), tg = curve.getTangentAt(clamp01(u)); T.w.position.set(pt.x, 0.05, pt.z); T.w.rotation.y = Math.atan2(tg.x, tg.z); };
        if (T.state === 'away') { T.wait -= dt; if (T.wait <= 0) { T.state = 'in'; T.u = 0; T.fill = 0;  T.shown = 0; T.w.visible = true; L3.pile.scale.y = Math.min(1, L3.pile.scale.y); } }
        else if (T.state === 'in') {
          const remain = 1 - T.u, sp = Math.min(11, 2.2 + remain * T.lenA * 0.5) * (0.8 + 0.2 * Math.min(1, T.u * 20)); T.u = Math.min(1, T.u + sp * dt / T.lenA); place(T.A, T.lenA, T.u);
          if (T.u > 0.55 && Math.random() < 0.3) spawnDust(T.w.position.clone().add(V(0, 0.3, 0)), 1, 0.7);
          if (T.u >= 0.995) { T.state = 'loading'; T.t = 0; }
        } else if (T.state === 'loading') {
          if (T.fill >= 0.99 && T.shown > 0.95) { T.state = 'out'; T.u = 0; }
        } else if (T.state === 'out') {
          const sp = Math.min(12, 2 + T.u * T.lenB * 1.2); T.u = Math.min(1, T.u + sp * dt / T.lenB); place(T.B, T.lenB, T.u);
          if (T.u < 0.5 && Math.random() < 0.3) spawnDust(T.w.position.clone().add(V(0, 0.3, 0)), 1, 0.7);
          if (T.u >= 1) { T.state = 'away'; T.wait = 5 + Math.random() * 4; T.w.visible = false; T.fill = 0; T.shown = 0; }
        }
        if (T.state === 'away' && L3.pile.scale.y < 1) L3.pile.scale.y = Math.min(1, L3.pile.scale.y + dt * 0.03);
        if (L3.waver) L3.waver.moving = false;
      }
      // plac 4
      const p4 = lots[3].p * 2.4;
      L4.gates.forEach((g, i) => { g.scale.y = 1 - 0.85 * smooth((p4 - i * 0.2) / 0.9); });
      L4.lightMat.emissiveIntensity = 2.2 * smooth((p4 - 0.3) / 0.6);
      const ip = smooth(p4 / 1.4); L4.inner.material.color.setRGB(0.23 + 0.55 * ip, 0.2 + 0.42 * ip, 0.16 + 0.22 * ip);
      // valjak
      { const r = L4.roller, sp = 2.4 + 2 * lots[3].p; L4.rz += L4.rdir * sp * dt; if (L4.rz > 9.5) { L4.rz = 9.5; L4.rdir = -1; } if (L4.rz < -10) { L4.rz = -10; L4.rdir = 1; }
        r.group.position.z = L4.rz; r.group.rotation.y = L4.rdir > 0 ? -Math.PI / 2 : Math.PI / 2; r.drums.forEach(d => d.rotation.z -= sp * dt * 1.1); r.beacon.material.emissiveIntensity = 0.3 + 1.7 * Math.max(0, Math.sin(time * 6)); }
      // plac 5
      const p5 = lots[4].p * 2.4;
      L5.glass.emissiveIntensity = 1.6 * smooth(p5 / 1.0); L5.lampMat.emissiveIntensity = 3 * smooth((p5 - 0.4) / 0.6);
      L5.pool.waterMat.emissiveIntensity = 0.35 + 0.15 * Math.sin(time * 2) + 0.5 * smooth(p5 / 1.2); L5.pool.waterMat.color.setHSL(0.55 + 0.01 * Math.sin(time * 1.3), 0.7, 0.52);
    }
    updateParticles(dt);
    renderer.render(scene, camera);
    // pinovi za React
    lots.forEach((l, i) => { l.group.localToWorld(_p.set(0, 10.5, -1)); _p.project(camera); const x = (_p.x * 0.5 + 0.5) * W, y = (-_p.y * 0.5 + 0.5) * H; pins[i].x = x; pins[i].y = y; pins[i].vis = _p.z < 1 && x > -40 && x < W + 40; });
    onFrame && onFrame(pins);
  }

  function resize(w, h, isTouch) {
    W = w; H = h; touch = !!isTouch; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small() ? 1.6 : 2)); renderer.setSize(W, H, false); camera.aspect = W / H;
    goal(); Object.assign(cam, goalC); applyCam();
  }
  raf = requestAnimationFrame(frame);

  return {
    setActive(i) { active = i; },
    pick: pickLot,
    resize,
    get ready() { return ready; },
    dispose() {
      disposed = true; cancelAnimationFrame(raf);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); });
      pmrem.dispose(); renderer.dispose();
    },
  };
}
