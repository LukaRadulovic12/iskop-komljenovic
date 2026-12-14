import * as THREE from 'three';
import { mat, rnd, pick, shadowAll, canvasTexture, blob } from './utils.js';

/* ================= LJUDI ================= */
export function makePerson({ shirt = 0x2d6cdf, pants = 0x2b2f36, vest = true, hat = 0xf2a900, skin = 0xe2b48f, scale = 1.5 } = {}) {
  const g = new THREE.Group();
  const M = { shirt: mat(shirt, { roughness: 0.8 }), pants: mat(pants), skin: mat(skin, { roughness: 0.7 }),
    vest: mat(0xff6a13, { roughness: 0.55 }), stripe: mat(0xeeeeee, { roughness: 0.4 }), hat: mat(hat, { roughness: 0.35 }) };
  const legG = new THREE.BoxGeometry(0.22, 0.9, 0.24); legG.translate(0, -0.45, 0);
  const legL = new THREE.Mesh(legG, M.pants); legL.position.set(-0.13, 0.9, 0);
  const legR = new THREE.Mesh(legG, M.pants); legR.position.set(0.13, 0.9, 0);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.28), M.shirt); torso.position.y = 1.21;
  g.add(legL, legR, torso);
  if (vest) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.5, 0.31), M.vest); v.position.y = 1.2;
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.545, 0.07, 0.325), M.stripe); s.position.y = 1.2;
    g.add(v, s);
  }
  const armG = new THREE.BoxGeometry(0.14, 0.6, 0.16); armG.translate(0, -0.28, 0);
  const armL = new THREE.Mesh(armG, M.shirt); armL.position.set(-0.34, 1.48, 0);
  const armR = new THREE.Mesh(armG, M.shirt); armR.position.set(0.34, 1.48, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), M.skin); head.position.y = 1.7;
  g.add(armL, armR, head);
  if (hat != null) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.185, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.hat); cap.position.y = 1.72;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.025, 14), M.hat); brim.position.y = 1.725;
    g.add(cap, brim);
  }
  g.scale.setScalar(scale);
  shadowAll(g);
  return { group: g, legs: [legL, legR], arms: [armL, armR], phase: Math.random() * 6 };
}

/** Šetač po tačkama; pauze i "radnje" (mahanje) na tačkama. */
export class Walker {
  constructor(person, pts, { speed = 1.6, pause = 0, loop = true, action = null, y = 0 } = {}) {
    Object.assign(this, { p: person, pts: pts.map(v => v.clone()), i: 0, speed, pause, loop, action, wait: 0, dir: 1, y, t: Math.random() * 10, moving: true });
    person.group.position.copy(this.pts[0]); person.group.position.y = y;
  }
  update(dt) {
    const p = this.p, g = p.group; this.t += dt;
    if (this.wait > 0) { this.wait -= dt; this.moving = false; }
    else {
      const to = this.pts[this.i];
      const dx = to.x - g.position.x, dz = to.z - g.position.z, d = Math.hypot(dx, dz);
      if (d < 0.15) {
        if (this.loop) this.i = (this.i + 1) % this.pts.length;
        else { this.i += this.dir; if (this.i >= this.pts.length || this.i < 0) { this.dir *= -1; this.i += this.dir * 2; } }
        this.wait = this.pause * (0.6 + Math.random() * 0.8); this.moving = false;
      } else {
        const st = Math.min(d, this.speed * dt); g.position.x += dx / d * st; g.position.z += dz / d * st;
        let da = Math.atan2(dx, dz) - g.rotation.y; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        g.rotation.y += da * Math.min(1, dt * 8); this.moving = true;
      }
    }
    const k = this.moving ? 1 : 0, sw = Math.sin(this.t * 7.5 * (this.speed / 1.6 + 0.2)) * 0.7 * k;
    p.legs[0].rotation.x = sw; p.legs[1].rotation.x = -sw;
    if (this.action === 'wave' && !this.moving) { p.arms[1].rotation.set(Math.PI - 0.5 + Math.sin(this.t * 6) * 0.35, 0, 0); p.arms[0].rotation.x = 0; }
    else { p.arms[0].rotation.x = -sw * 0.8; p.arms[1].rotation.x = sw * 0.8; }
  }
}

/* ================= VOZILA ================= */
export function makeCar(color = 0xd23b3b, type = 'car') {
  const g = new THREE.Group();
  const paint = mat(color, { roughness: 0.28, metalness: 0.35, envMapIntensity: 1 });
  const glass = mat(0x1f2a33, { roughness: 0.1, metalness: 0.2, envMapIntensity: 1 });
  const van = type === 'van';
  const L = van ? 4.6 : 4.2;
  const body = new THREE.Mesh(new THREE.BoxGeometry(L, 0.75, 1.8), paint); body.position.y = 0.7;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(van ? L * 0.62 : 2.3, van ? 0.95 : 0.62, 1.66), paint); cab.position.set(van ? -0.7 : -0.25, van ? 1.52 : 1.3, 0);
  const win = new THREE.Mesh(new THREE.BoxGeometry(van ? L * 0.62 + 0.02 : 2.32, van ? 0.46 : 0.42, 1.68), glass); win.position.set(cab.position.x + (van ? 0.35 : 0.05), cab.position.y + 0.05, 0);
  g.add(body, cab, win);
  const wh = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 14); wh.rotateX(Math.PI / 2);
  const wm = mat(0x151617, { roughness: 0.8 });
  [[1.35, 0.9], [1.35, -0.9], [-1.35, 0.9], [-1.35, -0.9]].forEach(([x, z]) => { const w = new THREE.Mesh(wh, wm); w.position.set(x, 0.38, z); g.add(w); });
  const hl = mat(0xfff4c8, { emissive: 0xffe9a0, emissiveIntensity: 0.6 }), tl = mat(0xaa1111, { emissive: 0xff2200, emissiveIntensity: 0.5 });
  [[-0.6], [0.6]].forEach(([z]) => {
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.4), hl); a.position.set(L / 2, 0.8, z);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.4), tl); b.position.set(-L / 2, 0.8, z); g.add(a, b);
  });
  g.scale.setScalar(1.25); shadowAll(g);
  return g;
}

export function makeRoller() {
  const g = new THREE.Group();
  const y = mat(0xf2a900, { roughness: 0.4, metalness: 0.1 }), d = mat(0x3a3d42, { roughness: 0.6 }), steel = mat(0x7f858c, { roughness: 0.45, metalness: 0.5 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.7), y); body.position.set(-0.3, 1.45, 0);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 1.5), y); hood.position.set(-1.2, 2.15, 0);
  const drumG = new THREE.CylinderGeometry(0.85, 0.85, 1.9, 22); drumG.rotateX(Math.PI / 2);
  const front = new THREE.Mesh(drumG, steel); front.position.set(1.5, 0.85, 0);
  const rear = new THREE.Mesh(drumG, steel); rear.position.set(-1.6, 0.85, 0);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 0.2), d); frame.position.set(0, 0.85, 0.98);
  const frame2 = frame.clone(); frame2.position.z = -0.98;
  g.add(body, hood, front, rear, frame, frame2);
  [[0.2, 0.7], [0.2, -0.7], [1.2, 0.7], [1.2, -0.7]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), d); p.position.set(x, 2.8, z); g.add(p); });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 1.7), d); roof.position.set(0.7, 3.5, 0);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.6), d); seat.position.set(0.5, 2.25, 0);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0xff8a00, emissive: 0xff7a00, emissiveIntensity: 1.5 }));
  beacon.position.set(0.7, 3.65, 0);
  g.add(roof, seat, beacon);
  g.scale.setScalar(1.15); shadowAll(g);
  return { group: g, drums: [front, rear], beacon };
}

/* ================= GRADILIŠTE ================= */
export function addCones(parent, pts, s = 1.1) {
  const cg = new THREE.ConeGeometry(0.24 * s, 0.72 * s, 10); cg.translate(0, 0.36 * s + 0.05, 0);
  const bg = new THREE.BoxGeometry(0.6 * s, 0.06 * s, 0.6 * s); bg.translate(0, 0.03 * s, 0);
  const sg = new THREE.CylinderGeometry(0.17 * s, 0.2 * s, 0.1 * s, 10); sg.translate(0, 0.35 * s, 0);
  const cone = new THREE.InstancedMesh(cg, mat(0xff5a1f, { roughness: 0.5 }), pts.length);
  const base = new THREE.InstancedMesh(bg, mat(0x222427), pts.length);
  const band = new THREE.InstancedMesh(sg, mat(0xf5f3ec, { roughness: 0.4 }), pts.length);
  const m = new THREE.Matrix4();
  pts.forEach(([x, z], i) => { m.makeTranslation(x, 0.04, z); cone.setMatrixAt(i, m); base.setMatrixAt(i, m); band.setMatrixAt(i, m); });
  [cone, base, band].forEach(o => { o.castShadow = true; parent.add(o); });
}

/** Crveno-bela traka između dve tačke. */
export function addTape(parent, a, b, y = 0.65) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const tex = canvasTexture(128, 16, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f5f3ec' : '#e2321b'; g.fillRect(i * 16, 0, 16, h); } });
  tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(len / 1.1, 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.12), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  m.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  parent.add(m); return m;
}

export function makeCabin(color = 0xeeeeee) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.7, 2.7), mat(color, { roughness: 0.6 })); body.position.y = 1.55;
  const band = new THREE.Mesh(new THREE.BoxGeometry(6.24, 0.5, 2.74), mat(0x2f6fa3)); band.position.y = 0.5;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 2.9), mat(0x9aa0a6, { metalness: 0.3 })); roof.position.y = 2.95;
  const glass = mat(0x24313c, { roughness: 0.1, metalness: 0.2, envMapIntensity: 1 });
  [[-1.8], [0.4]].forEach(([x]) => { const w = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.06), glass); w.position.set(x, 1.8, 1.36); g.add(w); });
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.9, 0.06), mat(0x2f6fa3)); door.position.set(2.2, 1.2, 1.36);
  const ac = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.7), mat(0xd7dadd)); ac.position.set(-2.2, 3.3, 0);
  const steps = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 0.8), mat(0x777c82)); steps.position.set(2.2, 0.15, 1.8);
  g.add(body, band, roof, door, ac, steps); shadowAll(g); return g;
}
export function makeToilet() {
  const g = new THREE.Group(); const b = mat(0x2f8fd6, { roughness: 0.5 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.3, 1.25), b); box.position.y = 1.2;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 1.35), mat(0xeeeeee)); roof.position.y = 2.42;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.8, 0.05), mat(0xdfe6ec)); door.position.set(0, 1.1, 0.64);
  g.add(box, roof, door); shadowAll(g); return g;
}
export function makePipes(rows = 3) {
  const g = new THREE.Group(); const geo = new THREE.CylinderGeometry(0.24, 0.24, 5, 12); geo.rotateZ(Math.PI / 2);
  const m = mat(0xe06a1a, { roughness: 0.5 });
  for (let r = 0; r < rows; r++) for (let i = 0; i < rows - r; i++) { const p = new THREE.Mesh(geo, m); p.position.set(0, 0.26 + r * 0.43, (i - (rows - r - 1) / 2) * 0.5); g.add(p); }
  shadowAll(g); return g;
}
export function makeRebar() {
  const g = new THREE.Group(); const geo = new THREE.CylinderGeometry(0.035, 0.035, 5.4, 6); geo.rotateZ(Math.PI / 2); const m = mat(0x8a5a3c, { roughness: 0.6, metalness: 0.4 });
  for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) { const r = new THREE.Mesh(geo, m); r.position.set(0, 0.35 + a * 0.1, (b - 1.5) * 0.12); g.add(r); }
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.18, 0.9), mat(0xb08a5a)); base.position.y = 0.09; g.add(base);
  shadowAll(g); return g;
}
export function makeSacks(n = 12) {
  const g = new THREE.Group(); const m = mat(0xd8d2c4, { roughness: 0.95 });
  const pal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 1.1), mat(0xb08a5a)); pal.position.y = 0.08; g.add(pal);
  for (let k = 0; k < 4; k++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    if (k * 4 + i * 2 + j >= n) continue;
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.5), m); s.position.set((i - 0.5) * 0.66, 0.27 + k * 0.23, (j - 0.5) * 0.52); s.rotation.y = (k % 2) * 0.12; g.add(s);
  }
  shadowAll(g); return g;
}
export function makeLightTower() {
  const g = new THREE.Group(); const d = mat(0x3a3d42), y = mat(0xf2a900, { roughness: 0.4 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 1.1), y); base.position.y = 0.6;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.2, 8), d); mast.position.y = 3.3;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.18), d); bar.position.y = 5.9;
  const lamp = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1c9, emissiveIntensity: 0.1 });
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.1), lamp); l.position.set(-0.55 + i * 0.37, 5.9, 0.12); g.add(l); }
  g.add(base, mast, bar); shadowAll(g); return { group: g, lamp };
}
export function makeFence(len, { h = 1.9, post = 3 } = {}) {
  const g = new THREE.Group();
  const tex = canvasTexture(128, 128, (c, w, h2) => {
    c.clearRect(0, 0, w, h2); c.strokeStyle = 'rgba(150,158,166,1)'; c.lineWidth = 3;
    for (let i = -h2; i < w + h2; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h2, h2); c.stroke(); c.beginPath(); c.moveTo(i, h2); c.lineTo(i + h2, 0); c.stroke(); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(len / 1.6, h / 1.6);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(len, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }));
  panel.position.set(len / 2, h / 2 + 0.05, 0); g.add(panel);
  const pg = new THREE.CylinderGeometry(0.06, 0.06, h + 0.2, 6), pm = mat(0x8d9399, { metalness: 0.5, roughness: 0.5 });
  const n = Math.max(2, Math.round(len / post) + 1);
  for (let i = 0; i < n; i++) { const p = new THREE.Mesh(pg, pm); p.position.set(i * len / (n - 1), h / 2 + 0.05, 0); g.add(p); }
  const top = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.05), pm); top.position.set(len / 2, h + 0.1, 0); g.add(top);
  return g;
}
export function makeLamp(lampMat) {
  const g = new THREE.Group(); const d = mat(0x2b2d30, { metalness: 0.4 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 7, 8), d); pole.position.y = 3.5;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.1), d); arm.position.set(0.7, 6.95, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.38), lampMat); head.position.set(1.4, 6.85, 0);
  g.add(pole, arm, head); shadowAll(g); return g;
}
export function makeFlag(color = 0xf2a900) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 7, 8), mat(0xcfd3d8, { metalness: 0.6, roughness: 0.3 })); pole.position.y = 3.5;
  const geo = new THREE.PlaneGeometry(2.4, 1.5, 12, 6); geo.translate(1.2, 0, 0);
  const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.7, side: THREE.DoubleSide })); cloth.position.set(0.05, 6.1, 0);
  const base = geo.attributes.position.array.slice();
  g.add(pole, cloth); shadowAll(g);
  return { group: g, update(t) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, Math.sin(x * 2.2 - t * 5) * 0.16 * x); p.setY(i, base[i * 3 + 1] + Math.sin(x * 1.5 - t * 4) * 0.05 * x); } p.needsUpdate = true; geo.computeVertexNormals(); } };
}

/* ================= DVORIŠTE ================= */
export function makePool(w, d) {
  const g = new THREE.Group();
  const edge = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.2, d + 1.4), mat(0xe7e2d8, { roughness: 0.7 })); edge.position.y = 0.1; edge.receiveShadow = true;
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x35a8d8, roughness: 0.08, metalness: 0.1, envMapIntensity: 1.6, emissive: 0x0d5f86, emissiveIntensity: 0.35 });
  const water = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), waterMat); water.position.y = 0.2; water.receiveShadow = true;
  g.add(edge, water); return { group: g, waterMat };
}
export function makeParasolSet(color = 0xd94a3a) {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.07, 18), mat(0xf2efe9)); t.position.y = 0.95;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 6), mat(0x888d93)); leg.position.y = 0.47;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), mat(0xcfd3d8)); pole.position.y = 1.6;
  const top = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.55, 12), mat(color, { roughness: 0.7, side: THREE.DoubleSide })); top.position.y = 2.7;
  g.add(t, leg, pole, top);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), mat(0x9b6a43)); c.position.set(Math.cos(a) * 1.15, 0.55, Math.sin(a) * 1.15); const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.07), mat(0x9b6a43)); b.position.set(Math.cos(a) * 1.4, 0.85, Math.sin(a) * 1.4); b.rotation.y = -a + Math.PI / 2; g.add(c, b); }
  shadowAll(g); return g;
}
export function addFlowers(parent, cx, cz, w, d, n = 60) {
  const cols = [0xe84a6f, 0xf2c230, 0xffffff, 0xb061e0, 0xff8a3d];
  const bed = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, d), mat(0x5b3d28)); bed.position.set(cx, 0.15, cz); bed.receiveShadow = true; parent.add(bed);
  const f = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 6, 5), mat(0xffffff), n); const c = new THREE.Color(), m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { m.makeTranslation(cx + rnd(-w / 2 + 0.2, w / 2 - 0.2), 0.45 + rnd(0, 0.2), cz + rnd(-d / 2 + 0.2, d / 2 - 0.2)); f.setMatrixAt(i, m); f.setColorAt(i, c.set(cols[i % 5])); }
  f.castShadow = true; parent.add(f);
}
export function makeTree(k = 1, seed = 0, crown = 0x5d8a3a) {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * k, 0.3 * k, 2.4 * k, 6), mat(0x6b4f36)); t.position.y = 1.2 * k;
  const c = new THREE.Mesh(blob(2.1 * k, 2.6 * k, 1, seed), mat(crown, { flatShading: true })); c.position.y = 1.9 * k; c.scale.y = 1.1;
  g.add(t, c); shadowAll(g); return g;
}

/* ================= NEBO ================= */
export function makeCloud() {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.75, fog: false, transparent: true, opacity: 0.92 });
  const n = 5 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(rnd(5, 9), 10, 8), m); s.position.set((i - n / 2) * 6.5 + rnd(-2, 2), rnd(-1, 2), rnd(-3, 3)); s.scale.y = 0.55; g.add(s); }
  return g;
}
export function makeBird() {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0x2a2d30, side: THREE.DoubleSide });
  const wg = new THREE.PlaneGeometry(1.4, 0.45); wg.translate(0.7, 0, 0);
  const l = new THREE.Mesh(wg, m), r = new THREE.Mesh(wg, m); r.scale.x = -1;
  const b = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.7, 5), m); b.rotation.x = Math.PI / 2; b.position.z = 0.1;
  g.add(l, r, b); g.userData = { l, r }; return g;
}
export function flapBird(b, t) { const a = Math.sin(t * 14) * 0.7; b.userData.l.rotation.z = a; b.userData.r.rotation.z = -a; }
