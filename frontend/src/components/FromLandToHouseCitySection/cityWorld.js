/*
 * FromLandToHouseCitySection — 3D: gradski kvart sa sedam placeva u sedam faza gradnje.
 * Ovaj fajl sadrži 3D svet (three.js) — createWorld().
 * Učitava se dinamički (import()) tek kad je scena potrebna, pa nije u glavnom JS fajlu.
 * Interfejs oko scene je u ../FromLandToHouseShared/LotExplorer.jsx,
 * a tekstovi faza u src/data/fromLandToHouse.js (CITY_PHASES).
 * Modeli: public/models/excavator.glb, truck.glb, dallas.glb (panorama grada)
 */
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};


// src/engine/world.js
import * as THREE9 from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// src/engine/utils.js
import * as THREE from "three";
var rnd = (a, b) => a + Math.random() * (b - a);
var pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
var clamp01 = (t) => Math.max(0, Math.min(1, t));
var smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
var lerp = (a, b, t) => a + (b - a) * t;
var mat = (color, o = {}) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: 0.9,
    metalness: 0,
    envMapIntensity: 0.45,
    ...o,
  });
function shadowAll(o, cast = true, recv = true) {
  o.traverse((c) => {
    if (c.isMesh || c.isInstancedMesh) {
      c.castShadow = cast;
      c.receiveShadow = recv;
    }
  });
  return o;
}
function blob(r, h, detail = 3, seed = 1) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.attributes.position,
    v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n =
      1 +
      0.12 * Math.sin(v.x * 5 + seed) * Math.cos(v.z * 4 - seed) +
      0.06 * Math.sin(v.y * 9 + seed * 2);
    v.multiplyScalar(n);
    v.x *= r;
    v.z *= r;
    v.y = Math.max(0, v.y) * h;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// src/engine/builders.js
var builders_exports = {};
__export(builders_exports, {
  Walker: () => Walker,
  addCones: () => addCones,
  addFlowers: () => addFlowers,
  addTape: () => addTape,
  flapBird: () => flapBird,
  makeBird: () => makeBird,
  makeCabin: () => makeCabin,
  makeCar: () => makeCar,
  makeCloud: () => makeCloud,
  makeFence: () => makeFence,
  makeFlag: () => makeFlag,
  makeLamp: () => makeLamp,
  makeLightTower: () => makeLightTower,
  makeParasolSet: () => makeParasolSet,
  makePerson: () => makePerson,
  makePine: () => makePine,
  makePipes: () => makePipes,
  makePool: () => makePool,
  makeRebar: () => makeRebar,
  makeRoller: () => makeRoller,
  makeSacks: () => makeSacks,
  makeToilet: () => makeToilet,
  makeTree: () => makeTree,
});
import * as THREE3 from "three";

// src/engine/people.js
import * as THREE2 from "three";
var cap = (r, len, rs = 5, cs = 10) =>
  new THREE2.CapsuleGeometry(r, len, rs, cs);
function makePerson({
  shirt = 2976991,
  pants = 2830134,
  vest = true,
  hat = 15902976,
  skin = 14857359,
  hair = 3877406,
  scale = 1.5,
  tool = null,
} = {}) {
  const g = new THREE2.Group();
  const M = {
    shirt: mat(shirt, { roughness: 0.8 }),
    pants: mat(pants, { roughness: 0.85 }),
    skin: mat(skin, { roughness: 0.65 }),
    vest: mat(16738835, { roughness: 0.5 }),
    band: mat(15856106, { roughness: 0.3, metalness: 0.2 }),
    hat: mat(hat ?? 16777215, { roughness: 0.35 }),
    boot: mat(2301981, { roughness: 0.7 }),
    hair: mat(hair, { roughness: 0.9 }),
  };
  const legG = cap(0.1, 0.5);
  legG.translate(0, -0.35, 0);
  const bootG = new THREE2.BoxGeometry(0.19, 0.12, 0.32);
  bootG.translate(0, -0.74, 0.04);
  const mkLeg = (x) => {
    const l = new THREE2.Group();
    l.position.set(x, 0.9, 0);
    l.add(new THREE2.Mesh(legG, M.pants), new THREE2.Mesh(bootG, M.boot));
    return l;
  };
  const legL = mkLeg(-0.12),
    legR = mkLeg(0.12);
  const torso = new THREE2.Mesh(cap(0.2, 0.28), M.shirt);
  torso.position.y = 1.2;
  torso.scale.z = 0.72;
  g.add(legL, legR, torso);
  if (vest) {
    const v = new THREE2.Mesh(cap(0.215, 0.24), M.vest);
    v.position.y = 1.2;
    v.scale.z = 0.78;
    const b1 = new THREE2.Mesh(
        new THREE2.TorusGeometry(0.218, 0.022, 6, 18),
        M.band,
      ),
      b2 = b1.clone();
    [b1, b2].forEach((b, i) => {
      b.rotation.x = Math.PI / 2;
      b.position.y = 1.12 + i * 0.2;
      b.scale.y = 0.78;
    });
    g.add(v, b1, b2);
  }
  const armG = cap(0.065, 0.42);
  armG.translate(0, -0.28, 0);
  const mkArm = (x) => {
    const a = new THREE2.Group();
    a.position.set(x, 1.46, 0);
    a.add(new THREE2.Mesh(armG, M.shirt));
    const h = new THREE2.Mesh(new THREE2.SphereGeometry(0.07, 8, 6), M.skin);
    h.position.y = -0.6;
    a.add(h);
    return a;
  };
  const armL = mkArm(-0.3),
    armR = mkArm(0.3);
  g.add(armL, armR);
  const neck = new THREE2.Mesh(
    new THREE2.CylinderGeometry(0.06, 0.07, 0.1, 8),
    M.skin,
  );
  neck.position.y = 1.58;
  const head = new THREE2.Mesh(new THREE2.SphereGeometry(0.15, 14, 12), M.skin);
  head.position.y = 1.7;
  head.scale.set(1, 1.08, 1.02);
  g.add(neck, head);
  if (hat != null) {
    const cp = new THREE2.Mesh(
      new THREE2.SphereGeometry(0.17, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      M.hat,
    );
    cp.position.y = 1.73;
    const brim = new THREE2.Mesh(
      new THREE2.CylinderGeometry(0.2, 0.2, 0.02, 16, 1, false, -0.9, 1.8),
      M.hat,
    );
    brim.position.set(0, 1.735, 0.06);
    g.add(cp, brim);
  } else {
    const hr = new THREE2.Mesh(
      new THREE2.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      M.hair,
    );
    hr.position.y = 1.72;
    hr.rotation.x = -0.2;
    g.add(hr);
  }
  if (tool === "shovel") {
    const t = new THREE2.Group();
    const st = new THREE2.Mesh(
      new THREE2.CylinderGeometry(0.02, 0.02, 1.2, 6),
      mat(9071172),
    );
    st.position.y = -0.1;
    const bl = new THREE2.Mesh(
      new THREE2.BoxGeometry(0.2, 0.28, 0.025),
      mat(10133670, { metalness: 0.6, roughness: 0.4 }),
    );
    bl.position.y = -0.76;
    t.add(st, bl);
    t.position.set(0.04, -0.6, 0.12);
    armR.add(t);
  }
  if (tool === "rod") {
    const t = new THREE2.Group();
    for (let i = 0; i < 6; i++) {
      const s = new THREE2.Mesh(
        new THREE2.CylinderGeometry(0.022, 0.022, 0.33, 6),
        mat(i % 2 ? 16777215 : 14823963),
      );
      s.position.y = 0.2 + i * 0.33;
      t.add(s);
    }
    t.position.set(0.05, -0.6, 0.1);
    armR.add(t);
  }
  if (tool === "board") {
    const t = new THREE2.Mesh(
      new THREE2.BoxGeometry(0.34, 0.42, 0.02),
      mat(15855592),
    );
    t.position.set(0.02, -0.5, 0.22);
    t.rotation.x = -0.5;
    armL.add(t);
  }
  if (tool === "stop") {
    const t = new THREE2.Group();
    const pole = new THREE2.Mesh(
      new THREE2.CylinderGeometry(0.02, 0.02, 1.9, 6),
      mat(13620184),
    );
    pole.position.y = 0.2;
    const plate = new THREE2.Mesh(
      new THREE2.CylinderGeometry(0.32, 0.32, 0.03, 8),
      mat(14232351),
    );
    plate.rotation.x = Math.PI / 2;
    plate.position.y = 1.15;
    plate.position.z = 0;
    t.add(pole, plate);
    t.position.set(0.08, -0.6, 0.1);
    armR.add(t);
    g.userData.stop = t;
  }
  g.scale.setScalar(scale);
  shadowAll(g);
  return {
    group: g,
    legs: [legL, legR],
    arms: [armL, armR],
    phase: Math.random() * 6,
    head,
  };
}
var Walker = class {
  constructor(
    person,
    pts,
    { speed = 1.6, pause = 0, loop = true, action = null, y = 0 } = {},
  ) {
    Object.assign(this, {
      p: person,
      pts: pts.map((v) => v.clone()),
      i: 0,
      speed,
      pause,
      loop,
      action,
      wait: 0,
      dir: 1,
      y,
      t: Math.random() * 10,
      moving: true,
    });
    person.group.position.copy(this.pts[0]);
    person.group.position.y = y;
  }
  update(dt) {
    const p = this.p,
      g = p.group;
    this.t += dt;
    if (this.wait > 0) {
      this.wait -= dt;
      this.moving = false;
    } else {
      const to = this.pts[this.i],
        dx = to.x - g.position.x,
        dz = to.z - g.position.z,
        d = Math.hypot(dx, dz);
      if (d < 0.15) {
        if (this.loop) this.i = (this.i + 1) % this.pts.length;
        else {
          this.i += this.dir;
          if (this.i >= this.pts.length || this.i < 0) {
            this.dir *= -1;
            this.i += this.dir * 2;
          }
        }
        this.wait = this.pause * (0.6 + Math.random() * 0.8);
        this.moving = false;
      } else {
        const st = Math.min(d, this.speed * dt);
        g.position.x += (dx / d) * st;
        g.position.z += (dz / d) * st;
        let da = Math.atan2(dx, dz) - g.rotation.y;
        while (da > Math.PI) da -= 2 * Math.PI;
        while (da < -Math.PI) da += 2 * Math.PI;
        g.rotation.y += da * Math.min(1, dt * 8);
        this.moving = true;
      }
    }
    const sw = this.moving
      ? Math.sin(this.t * 7.5 * (this.speed / 1.6 + 0.2)) * 0.7
      : 0;
    p.legs[0].rotation.x = sw;
    p.legs[1].rotation.x = -sw;
    p.group.position.y =
      this.y +
      (this.moving
        ? Math.abs(Math.sin(this.t * 7.5 * (this.speed / 1.6 + 0.2))) * 0.04
        : 0);
    if (!this.moving && this.action === "wave") {
      p.arms[1].rotation.set(Math.PI - 0.5 + Math.sin(this.t * 6) * 0.35, 0, 0);
      p.arms[0].rotation.x = 0;
    } else if (!this.moving && this.action === "dig") {
      const k = Math.sin(this.t * 3);
      p.arms[0].rotation.x = p.arms[1].rotation.x = -0.9 + k * 0.5;
      p.group.rotation.x = 0.12 + k * 0.08;
    } else if (!this.moving && this.action === "stop") {
      p.arms[1].rotation.set(Math.PI - 0.9, 0, 0);
      p.arms[0].rotation.x = 0;
      p.group.userData.stop &&
        (p.group.userData.stop.rotation.y = Math.sin(this.t * 1.2) * 0.4);
    } else if (!this.moving && this.action === "look") {
      p.head.rotation.y = Math.sin(this.t * 0.8) * 0.8;
      p.arms[0].rotation.x = p.arms[1].rotation.x = 0;
    } else {
      p.arms[0].rotation.x = -sw * 0.8;
      p.arms[1].rotation.x = sw * 0.8;
      if (this.action !== "dig") p.group.rotation.x = 0;
    }
  }
};

// src/engine/builders.js
function makeCar(color = 13777723, type = "car") {
  const g = new THREE3.Group();
  const paint = mat(color, {
    roughness: 0.25,
    metalness: 0.45,
    envMapIntensity: 1.25,
  });
  const glass = mat(1778990, {
    roughness: 0.06,
    metalness: 0.3,
    envMapIntensity: 1.6,
  });
  const dark = mat(1447962, { roughness: 0.7 }),
    chrome = mat(13093840, {
      roughness: 0.2,
      metalness: 0.9,
      envMapIntensity: 1.4,
    });
  const van = type === "van";
  const L = van ? 4.6 : 4.2;
  const body = new THREE3.Mesh(new THREE3.BoxGeometry(L, 0.62, 1.8), paint);
  body.position.y = 0.68;
  const sill = new THREE3.Mesh(
    new THREE3.BoxGeometry(L - 0.5, 0.18, 1.86),
    dark,
  );
  sill.position.y = 0.42;
  const hood = new THREE3.Mesh(
    new THREE3.BoxGeometry(van ? 1 : 1.15, 0.12, 1.7),
    paint,
  );
  hood.position.set(L / 2 - (van ? 0.55 : 0.62), 1.05, 0);
  hood.rotation.z = -0.08;
  const cab = new THREE3.Mesh(
    new THREE3.BoxGeometry(van ? L * 0.62 : 2.2, van ? 0.95 : 0.6, 1.62),
    paint,
  );
  cab.position.set(van ? -0.7 : -0.3, van ? 1.5 : 1.28, 0);
  const win = new THREE3.Mesh(
    new THREE3.BoxGeometry(
      van ? L * 0.62 + 0.02 : 2.22,
      van ? 0.46 : 0.4,
      1.64,
    ),
    glass,
  );
  win.position.set(
    cab.position.x + (van ? 0.35 : 0.04),
    cab.position.y + 0.05,
    0,
  );
  const roof = new THREE3.Mesh(
    new THREE3.BoxGeometry(van ? L * 0.62 : 1.7, 0.06, 1.5),
    paint,
  );
  roof.position.set(cab.position.x, cab.position.y + (van ? 0.5 : 0.33), 0);
  const bumF = new THREE3.Mesh(new THREE3.BoxGeometry(0.16, 0.2, 1.72), dark);
  bumF.position.set(L / 2 + 0.02, 0.5, 0);
  const bumB = bumF.clone();
  bumB.position.x = -L / 2 - 0.02;
  const grill = new THREE3.Mesh(
    new THREE3.BoxGeometry(0.04, 0.16, 0.8),
    chrome,
  );
  grill.position.set(L / 2 + 0.03, 0.72, 0);
  g.add(body, sill, hood, cab, win, roof, bumF, bumB, grill);
  [-1, 1].forEach((sd) => {
    const m = new THREE3.Mesh(new THREE3.BoxGeometry(0.2, 0.12, 0.12), paint);
    m.position.set(
      cab.position.x + (van ? 1.4 : 0.9),
      cab.position.y - 0.1,
      sd * 0.9,
    );
    g.add(m);
  });
  const wh = new THREE3.CylinderGeometry(0.38, 0.38, 0.28, 18);
  wh.rotateX(Math.PI / 2);
  const rim = new THREE3.CylinderGeometry(0.22, 0.22, 0.3, 10);
  rim.rotateX(Math.PI / 2);
  const arch = new THREE3.CylinderGeometry(0.46, 0.46, 0.04, 14);
  arch.rotateX(Math.PI / 2);
  const wm = mat(1381911, { roughness: 0.85 });
  [
    [L * 0.32, 0.9],
    [L * 0.32, -0.9],
    [-L * 0.32, 0.9],
    [-L * 0.32, -0.9],
  ].forEach(([x, z]) => {
    const w = new THREE3.Mesh(wh, wm);
    w.position.set(x, 0.38, z);
    const r = new THREE3.Mesh(rim, chrome);
    r.position.set(x, 0.38, z);
    const a = new THREE3.Mesh(arch, dark);
    a.position.set(x, 0.44, z * 0.985);
    g.add(a, w, r);
  });
  const hl = mat(16774344, { emissive: 16771488, emissiveIntensity: 0.7 }),
    tl = mat(11145489, { emissive: 16720384, emissiveIntensity: 0.6 });
  [-0.62, 0.62].forEach((z) => {
    const a = new THREE3.Mesh(new THREE3.BoxGeometry(0.08, 0.15, 0.4), hl);
    a.position.set(L / 2, 0.82, z);
    const b = new THREE3.Mesh(new THREE3.BoxGeometry(0.08, 0.15, 0.4), tl);
    b.position.set(-L / 2, 0.82, z);
    g.add(a, b);
  });
  g.scale.setScalar(1.25);
  shadowAll(g);
  return g;
}
function makeRoller() {
  const g = new THREE3.Group();
  const y = mat(15902976, { roughness: 0.4, metalness: 0.1 }),
    d = mat(3816770, { roughness: 0.6 }),
    steel = mat(8357260, { roughness: 0.45, metalness: 0.5 });
  const body = new THREE3.Mesh(new THREE3.BoxGeometry(2.4, 1.1, 1.7), y);
  body.position.set(-0.3, 1.45, 0);
  const hood = new THREE3.Mesh(new THREE3.BoxGeometry(1.1, 0.8, 1.5), y);
  hood.position.set(-1.2, 2.15, 0);
  const drumG = new THREE3.CylinderGeometry(0.85, 0.85, 1.9, 22);
  drumG.rotateX(Math.PI / 2);
  const front = new THREE3.Mesh(drumG, steel);
  front.position.set(1.5, 0.85, 0);
  const rear = new THREE3.Mesh(drumG, steel);
  rear.position.set(-1.6, 0.85, 0);
  const frame = new THREE3.Mesh(new THREE3.BoxGeometry(3.4, 0.22, 0.2), d);
  frame.position.set(0, 0.85, 0.98);
  const frame2 = frame.clone();
  frame2.position.z = -0.98;
  g.add(body, hood, front, rear, frame, frame2);
  [
    [0.2, 0.7],
    [0.2, -0.7],
    [1.2, 0.7],
    [1.2, -0.7],
  ].forEach(([x, z]) => {
    const p = new THREE3.Mesh(new THREE3.BoxGeometry(0.08, 1.4, 0.08), d);
    p.position.set(x, 2.8, z);
    g.add(p);
  });
  const roof = new THREE3.Mesh(new THREE3.BoxGeometry(1.5, 0.1, 1.7), d);
  roof.position.set(0.7, 3.5, 0);
  const seat = new THREE3.Mesh(new THREE3.BoxGeometry(0.5, 0.5, 0.6), d);
  seat.position.set(0.5, 2.25, 0);
  const beacon = new THREE3.Mesh(
    new THREE3.SphereGeometry(0.16, 10, 8),
    new THREE3.MeshStandardMaterial({
      color: 16747008,
      emissive: 16742912,
      emissiveIntensity: 1.5,
    }),
  );
  beacon.position.set(0.7, 3.65, 0);
  g.add(roof, seat, beacon);
  g.scale.setScalar(1.15);
  shadowAll(g);
  return { group: g, drums: [front, rear], beacon };
}
function addCones(parent, pts, s = 1.1) {
  const cg = new THREE3.ConeGeometry(0.24 * s, 0.72 * s, 10);
  cg.translate(0, 0.36 * s + 0.05, 0);
  const bg = new THREE3.BoxGeometry(0.6 * s, 0.06 * s, 0.6 * s);
  bg.translate(0, 0.03 * s, 0);
  const sg = new THREE3.CylinderGeometry(0.17 * s, 0.2 * s, 0.1 * s, 10);
  sg.translate(0, 0.35 * s, 0);
  const cone = new THREE3.InstancedMesh(
    cg,
    mat(16734751, { roughness: 0.5 }),
    pts.length,
  );
  const base = new THREE3.InstancedMesh(bg, mat(2237479), pts.length);
  const band = new THREE3.InstancedMesh(
    sg,
    mat(16118764, { roughness: 0.4 }),
    pts.length,
  );
  const m = new THREE3.Matrix4();
  pts.forEach(([x, z], i) => {
    m.makeTranslation(x, 0.04, z);
    cone.setMatrixAt(i, m);
    base.setMatrixAt(i, m);
    band.setMatrixAt(i, m);
  });
  [cone, base, band].forEach((o) => {
    o.castShadow = true;
    parent.add(o);
  });
}
function addTape(parent, a, b, y = 0.65) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const tex = canvasTexture(128, 16, (g, w, h) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "#f5f3ec" : "#e2321b";
      g.fillRect(i * 16, 0, 16, h);
    }
  });
  tex.wrapS = THREE3.RepeatWrapping;
  tex.repeat.set(len / 1.1, 1);
  const m = new THREE3.Mesh(
    new THREE3.PlaneGeometry(len, 0.12),
    new THREE3.MeshBasicMaterial({ map: tex, side: THREE3.DoubleSide }),
  );
  m.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2);
  m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  parent.add(m);
  return m;
}
function makeCabin(color = 15658734) {
  const g = new THREE3.Group();
  const body = new THREE3.Mesh(
    new THREE3.BoxGeometry(6.2, 2.7, 2.7),
    mat(color, { roughness: 0.6 }),
  );
  body.position.y = 1.55;
  const band = new THREE3.Mesh(
    new THREE3.BoxGeometry(6.24, 0.5, 2.74),
    mat(3108771),
  );
  band.position.y = 0.5;
  const roof = new THREE3.Mesh(
    new THREE3.BoxGeometry(6.4, 0.14, 2.9),
    mat(10133670, { metalness: 0.3 }),
  );
  roof.position.y = 2.95;
  const glass = mat(2371900, {
    roughness: 0.1,
    metalness: 0.2,
    envMapIntensity: 1,
  });
  [[-1.8], [0.4]].forEach(([x]) => {
    const w = new THREE3.Mesh(new THREE3.BoxGeometry(1.3, 0.9, 0.06), glass);
    w.position.set(x, 1.8, 1.36);
    g.add(w);
  });
  const door = new THREE3.Mesh(
    new THREE3.BoxGeometry(0.9, 1.9, 0.06),
    mat(3108771),
  );
  door.position.set(2.2, 1.2, 1.36);
  const ac = new THREE3.Mesh(
    new THREE3.BoxGeometry(0.9, 0.5, 0.7),
    mat(14146269),
  );
  ac.position.set(-2.2, 3.3, 0);
  const steps = new THREE3.Mesh(
    new THREE3.BoxGeometry(1.2, 0.3, 0.8),
    mat(7830658),
  );
  steps.position.set(2.2, 0.15, 1.8);
  g.add(body, band, roof, door, ac, steps);
  shadowAll(g);
  return g;
}
function makeToilet() {
  const g = new THREE3.Group();
  const b = mat(3117014, { roughness: 0.5 });
  const box = new THREE3.Mesh(new THREE3.BoxGeometry(1.25, 2.3, 1.25), b);
  box.position.y = 1.2;
  const roof = new THREE3.Mesh(
    new THREE3.BoxGeometry(1.35, 0.12, 1.35),
    mat(15658734),
  );
  roof.position.y = 2.42;
  const door = new THREE3.Mesh(
    new THREE3.BoxGeometry(0.85, 1.8, 0.05),
    mat(14673644),
  );
  door.position.set(0, 1.1, 0.64);
  g.add(box, roof, door);
  shadowAll(g);
  return g;
}
function makePipes(rows = 3) {
  const g = new THREE3.Group();
  const geo = new THREE3.CylinderGeometry(0.24, 0.24, 5, 12);
  geo.rotateZ(Math.PI / 2);
  const m = mat(14707226, { roughness: 0.5 });
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < rows - r; i++) {
      const p = new THREE3.Mesh(geo, m);
      p.position.set(0, 0.26 + r * 0.43, (i - (rows - r - 1) / 2) * 0.5);
      g.add(p);
    }
  shadowAll(g);
  return g;
}
function makeRebar() {
  const g = new THREE3.Group();
  const geo = new THREE3.CylinderGeometry(0.035, 0.035, 5.4, 6);
  geo.rotateZ(Math.PI / 2);
  const m = mat(9067068, { roughness: 0.6, metalness: 0.4 });
  for (let a = 0; a < 3; a++)
    for (let b = 0; b < 4; b++) {
      const r = new THREE3.Mesh(geo, m);
      r.position.set(0, 0.35 + a * 0.1, (b - 1.5) * 0.12);
      g.add(r);
    }
  const base = new THREE3.Mesh(
    new THREE3.BoxGeometry(5.4, 0.18, 0.9),
    mat(11569754),
  );
  base.position.y = 0.09;
  g.add(base);
  shadowAll(g);
  return g;
}
function makeSacks(n = 12) {
  const g = new THREE3.Group();
  const m = mat(14209732, { roughness: 0.95 });
  const pal = new THREE3.Mesh(
    new THREE3.BoxGeometry(1.4, 0.16, 1.1),
    mat(11569754),
  );
  pal.position.y = 0.08;
  g.add(pal);
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        if (k * 4 + i * 2 + j >= n) continue;
        const s = new THREE3.Mesh(new THREE3.BoxGeometry(0.62, 0.22, 0.5), m);
        s.position.set((i - 0.5) * 0.66, 0.27 + k * 0.23, (j - 0.5) * 0.52);
        s.rotation.y = (k % 2) * 0.12;
        g.add(s);
      }
  shadowAll(g);
  return g;
}
function makeLightTower() {
  const g = new THREE3.Group();
  const d = mat(3816770),
    y = mat(15902976, { roughness: 0.4 });
  const base = new THREE3.Mesh(new THREE3.BoxGeometry(1.6, 0.9, 1.1), y);
  base.position.y = 0.6;
  const mast = new THREE3.Mesh(
    new THREE3.CylinderGeometry(0.07, 0.09, 5.2, 8),
    d,
  );
  mast.position.y = 3.3;
  const bar = new THREE3.Mesh(new THREE3.BoxGeometry(1.6, 0.9, 0.18), d);
  bar.position.y = 5.9;
  const lamp = new THREE3.MeshStandardMaterial({
    color: 16777215,
    emissive: 16773577,
    emissiveIntensity: 0.1,
  });
  for (let i = 0; i < 4; i++) {
    const l = new THREE3.Mesh(new THREE3.BoxGeometry(0.32, 0.32, 0.1), lamp);
    l.position.set(-0.55 + i * 0.37, 5.9, 0.12);
    g.add(l);
  }
  g.add(base, mast, bar);
  shadowAll(g);
  return { group: g, lamp };
}
function makeFence(len, { h = 1.9, post = 3 } = {}) {
  const g = new THREE3.Group();
  const tex = canvasTexture(128, 128, (c, w, h2) => {
    c.clearRect(0, 0, w, h2);
    c.strokeStyle = "rgba(150,158,166,1)";
    c.lineWidth = 3;
    for (let i = -h2; i < w + h2; i += 16) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + h2, h2);
      c.stroke();
      c.beginPath();
      c.moveTo(i, h2);
      c.lineTo(i + h2, 0);
      c.stroke();
    }
  });
  tex.wrapS = tex.wrapT = THREE3.RepeatWrapping;
  tex.repeat.set(len / 1.6, h / 1.6);
  const panel = new THREE3.Mesh(
    new THREE3.PlaneGeometry(len, h),
    new THREE3.MeshBasicMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.4,
      side: THREE3.DoubleSide,
    }),
  );
  panel.position.set(len / 2, h / 2 + 0.05, 0);
  g.add(panel);
  const pg = new THREE3.CylinderGeometry(0.06, 0.06, h + 0.2, 6),
    pm = mat(9278361, { metalness: 0.5, roughness: 0.5 });
  const n = Math.max(2, Math.round(len / post) + 1);
  for (let i = 0; i < n; i++) {
    const p = new THREE3.Mesh(pg, pm);
    p.position.set((i * len) / (n - 1), h / 2 + 0.05, 0);
    g.add(p);
  }
  const top = new THREE3.Mesh(new THREE3.BoxGeometry(len, 0.05, 0.05), pm);
  top.position.set(len / 2, h + 0.1, 0);
  g.add(top);
  return g;
}
function makeLamp(lampMat) {
  const g = new THREE3.Group();
  const d = mat(2829616, { metalness: 0.4 });
  const pole = new THREE3.Mesh(
    new THREE3.CylinderGeometry(0.09, 0.12, 7, 8),
    d,
  );
  pole.position.y = 3.5;
  const arm = new THREE3.Mesh(new THREE3.BoxGeometry(1.6, 0.1, 0.1), d);
  arm.position.set(0.7, 6.95, 0);
  const head = new THREE3.Mesh(
    new THREE3.BoxGeometry(0.9, 0.14, 0.38),
    lampMat,
  );
  head.position.set(1.4, 6.85, 0);
  g.add(pole, arm, head);
  shadowAll(g);
  return g;
}
function makeFlag(color = 15902976) {
  const g = new THREE3.Group();
  const pole = new THREE3.Mesh(
    new THREE3.CylinderGeometry(0.06, 0.08, 7, 8),
    mat(13620184, { metalness: 0.6, roughness: 0.3 }),
  );
  pole.position.y = 3.5;
  const geo = new THREE3.PlaneGeometry(2.4, 1.5, 12, 6);
  geo.translate(1.2, 0, 0);
  const cloth = new THREE3.Mesh(
    geo,
    new THREE3.MeshStandardMaterial({
      color,
      roughness: 0.7,
      side: THREE3.DoubleSide,
    }),
  );
  cloth.position.set(0.05, 6.1, 0);
  const base = geo.attributes.position.array.slice();
  g.add(pole, cloth);
  shadowAll(g);
  return {
    group: g,
    update(t) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = base[i * 3];
        p.setZ(i, Math.sin(x * 2.2 - t * 5) * 0.16 * x);
        p.setY(i, base[i * 3 + 1] + Math.sin(x * 1.5 - t * 4) * 0.05 * x);
      }
      p.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}
function makePool(w, d) {
  const g = new THREE3.Group();
  const edge = new THREE3.Mesh(
    new THREE3.BoxGeometry(w + 1.4, 0.2, d + 1.4),
    mat(15196888, { roughness: 0.7 }),
  );
  edge.position.y = 0.1;
  edge.receiveShadow = true;
  const waterMat = new THREE3.MeshStandardMaterial({
    color: 3516632,
    roughness: 0.08,
    metalness: 0.1,
    envMapIntensity: 1.6,
    emissive: 876422,
    emissiveIntensity: 0.35,
  });
  const water = new THREE3.Mesh(new THREE3.BoxGeometry(w, 0.1, d), waterMat);
  water.position.y = 0.2;
  water.receiveShadow = true;
  g.add(edge, water);
  return { group: g, waterMat };
}
function makeParasolSet(color = 14240314) {
  const g = new THREE3.Group();
  const t = new THREE3.Mesh(
    new THREE3.CylinderGeometry(0.7, 0.7, 0.07, 18),
    mat(15921129),
  );
  t.position.y = 0.95;
  const leg = new THREE3.Mesh(
    new THREE3.CylinderGeometry(0.06, 0.06, 0.95, 6),
    mat(8949139),
  );
  leg.position.y = 0.47;
  const pole = new THREE3.Mesh(
    new THREE3.CylinderGeometry(0.04, 0.04, 2.6, 6),
    mat(13620184),
  );
  pole.position.y = 1.6;
  const top = new THREE3.Mesh(
    new THREE3.ConeGeometry(1.7, 0.55, 12),
    mat(color, { roughness: 0.7, side: THREE3.DoubleSide }),
  );
  top.position.y = 2.7;
  g.add(t, leg, pole, top);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.4;
    const c = new THREE3.Mesh(
      new THREE3.BoxGeometry(0.5, 0.08, 0.5),
      mat(10185283),
    );
    c.position.set(Math.cos(a) * 1.15, 0.55, Math.sin(a) * 1.15);
    const b = new THREE3.Mesh(
      new THREE3.BoxGeometry(0.5, 0.55, 0.07),
      mat(10185283),
    );
    b.position.set(Math.cos(a) * 1.4, 0.85, Math.sin(a) * 1.4);
    b.rotation.y = -a + Math.PI / 2;
    g.add(c, b);
  }
  shadowAll(g);
  return g;
}
function addFlowers(parent, cx, cz, w, d, n = 60) {
  const cols = [15223407, 15909424, 16777215, 11559392, 16747069];
  const bed = new THREE3.Mesh(new THREE3.BoxGeometry(w, 0.3, d), mat(5979432));
  bed.position.set(cx, 0.15, cz);
  bed.receiveShadow = true;
  parent.add(bed);
  const f = new THREE3.InstancedMesh(
    new THREE3.SphereGeometry(0.2, 6, 5),
    mat(16777215),
    n,
  );
  const c = new THREE3.Color(),
    m = new THREE3.Matrix4();
  for (let i = 0; i < n; i++) {
    m.makeTranslation(
      cx + rnd(-w / 2 + 0.2, w / 2 - 0.2),
      0.45 + rnd(0, 0.2),
      cz + rnd(-d / 2 + 0.2, d / 2 - 0.2),
    );
    f.setMatrixAt(i, m);
    f.setColorAt(i, c.set(cols[i % 5]));
  }
  f.castShadow = true;
  parent.add(f);
}
function makeTree(k = 1, seed = 0, crown = 6130234) {
  const g = new THREE3.Group();
  const bark = mat(6243888, { roughness: 1 });
  const t = new THREE3.Mesh(
    new THREE3.CylinderGeometry(0.16 * k, 0.32 * k, 2.8 * k, 7),
    bark,
  );
  t.position.y = 1.4 * k;
  g.add(t);
  for (let i = 0; i < 3; i++) {
    const br = new THREE3.Mesh(
      new THREE3.CylinderGeometry(0.05 * k, 0.1 * k, 1.3 * k, 5),
      bark,
    );
    const a = i * 2.1 + seed;
    br.position.set(Math.cos(a) * 0.35 * k, 2.6 * k, Math.sin(a) * 0.35 * k);
    br.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
    g.add(br);
  }
  const base = new THREE3.Color(crown);
  [
    [0, 3.6, 0, 2],
    [-1, 3, 0.5, 1.4],
    [1, 3.2, -0.4, 1.5],
    [0.2, 4.5, 0.2, 1.3],
    [0.4, 2.8, 1, 1.2],
  ].forEach(([x, y, z, r], i) => {
    const c = new THREE3.Mesh(
      blob(r * k, r * 0.95 * k, 2, seed + i * 3),
      mat(
        base
          .clone()
          .offsetHSL(
            (((i * 17 + seed) % 7) - 3) * 6e-3,
            0,
            ((i % 3) - 1) * 0.035,
          ),
        { roughness: 0.95 },
      ),
    );
    c.position.set(x * k, y * k - r * 0.45 * k, z * k);
    g.add(c);
  });
  shadowAll(g);
  return g;
}
function makePine(k = 1, seed = 0) {
  const g = new THREE3.Group();
  const t = new THREE3.Mesh(
    new THREE3.CylinderGeometry(0.14 * k, 0.26 * k, 2.2 * k, 6),
    mat(5915440),
  );
  t.position.y = 1.1 * k;
  g.add(t);
  const dk = new THREE3.Color(3498042);
  for (let i = 0; i < 4; i++) {
    const r = (2 - i * 0.36) * k;
    const c = new THREE3.Mesh(
      new THREE3.ConeGeometry(r, 2.2 * k, 9, 1),
      mat(dk.clone().offsetHSL(0, 0, i * 0.018 + (seed % 3) * 0.01), {
        roughness: 0.95,
        flatShading: true,
      }),
    );
    c.position.y = (2 + i * 1.3) * k;
    c.rotation.y = i * 0.6 + seed;
    g.add(c);
  }
  shadowAll(g);
  return g;
}
function makeCloud() {
  const g = new THREE3.Group();
  const m = new THREE3.MeshStandardMaterial({
    color: 16777215,
    roughness: 1,
    emissive: 16777215,
    emissiveIntensity: 0.75,
    fog: false,
    transparent: true,
    opacity: 0.92,
  });
  const n = 5 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    const s = new THREE3.Mesh(new THREE3.SphereGeometry(rnd(5, 9), 10, 8), m);
    s.position.set((i - n / 2) * 6.5 + rnd(-2, 2), rnd(-1, 2), rnd(-3, 3));
    s.scale.y = 0.55;
    g.add(s);
  }
  return g;
}
function makeBird() {
  const g = new THREE3.Group();
  const m = new THREE3.MeshBasicMaterial({
    color: 2764080,
    side: THREE3.DoubleSide,
  });
  const wg = new THREE3.PlaneGeometry(1.4, 0.45);
  wg.translate(0.7, 0, 0);
  const l = new THREE3.Mesh(wg, m),
    r = new THREE3.Mesh(wg, m);
  r.scale.x = -1;
  const b = new THREE3.Mesh(new THREE3.ConeGeometry(0.18, 0.7, 5), m);
  b.rotation.x = Math.PI / 2;
  b.position.z = 0.1;
  g.add(l, r, b);
  g.userData = { l, r };
  return g;
}
function flapBird(b, t) {
  const a = Math.sin(t * 14) * 0.7;
  b.userData.l.rotation.z = a;
  b.userData.r.rotation.z = -a;
}

// src/engine/textures.js
import * as THREE4 from "three";
function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
var sstep = (t) => t * t * (3 - 2 * t);
function lattice(n, r) {
  const a = new Float32Array(n * n);
  for (let i = 0; i < a.length; i++) a[i] = r();
  return a;
}
function sample(a, n, x, y) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    fx = sstep(x - xi),
    fy = sstep(y - yi);
  const x0 = ((xi % n) + n) % n,
    x1 = (x0 + 1) % n,
    y0 = ((yi % n) + n) % n,
    y1 = (y0 + 1) % n;
  return (
    (a[y0 * n + x0] * (1 - fx) + a[y0 * n + x1] * fx) * (1 - fy) +
    (a[y1 * n + x0] * (1 - fx) + a[y1 * n + x1] * fx) * fy
  );
}
var hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
var mix = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
function noiseTexture({
  size = 256,
  seed = 1,
  c1,
  c2,
  c3 = null,
  scale = 4,
  octaves = 4,
  gain = 0.55,
  grain = 0.08,
  blotch = 0.5,
  lines = null,
  stripe = 0,
}) {
  const r = rng(seed),
    A = hex(c1),
    Bc = hex(c2),
    C = c3 != null ? hex(c3) : null;
  const L = [],
    L2 = lattice(Math.max(2, scale), r);
  for (let o = 0; o < octaves; o++) L.push(lattice(scale * 2 ** o, r));
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const g = cv.getContext("2d"),
    img = g.createImageData(size, size),
    bv = document.createElement("canvas");
  bv.width = bv.height = size;
  const bg = bv.getContext("2d"),
    bimg = bg.createImageData(size, size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let v = 0,
        amp = 1,
        tot = 0;
      for (let o = 0; o < octaves; o++) {
        const f = scale * 2 ** o;
        v += amp * sample(L[o], f, (x / size) * f, (y / size) * f);
        tot += amp;
        amp *= gain;
      }
      v /= tot;
      v = Math.min(1, Math.max(0, (v - 0.5) * 1.7 + 0.5));
      let c = mix(A, Bc, v);
      if (C) {
        const b = sample(
          L2,
          (L2.length ** 0.5) | 0 || 2,
          (x / size) * Math.sqrt(L2.length),
          (y / size) * Math.sqrt(L2.length),
        );
        const t = Math.min(1, Math.max(0, (b - blotch) * 4));
        c = mix(c, C, t * 0.7);
      }
      const gr = (r() - 0.5) * 2 * grain * 255;
      let st = 0;
      if (stripe) st = Math.sin((y / size) * Math.PI * 2 * stripe) * 7;
      const i = (y * size + x) * 4;
      img.data[i] = Math.max(0, Math.min(255, c[0] + gr + st));
      img.data[i + 1] = Math.max(0, Math.min(255, c[1] + gr + st));
      img.data[i + 2] = Math.max(0, Math.min(255, c[2] + gr + st));
      img.data[i + 3] = 255;
      const bb = Math.max(0, Math.min(255, v * 190 + gr * 0.8 + 40));
      bimg.data[i] = bimg.data[i + 1] = bimg.data[i + 2] = bb;
      bimg.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  bg.putImageData(bimg, 0, 0);
  if (lines) {
    g.strokeStyle = lines.color;
    g.lineWidth = lines.w;
    bg.strokeStyle = "#000";
    bg.lineWidth = lines.w;
    const step = size / lines.n;
    for (let i = 0; i < lines.n; i++)
      for (const c of [g, bg]) {
        c.beginPath();
        c.moveTo(i * step, 0);
        c.lineTo(i * step, size);
        c.stroke();
        c.beginPath();
        c.moveTo(0, i * step);
        c.lineTo(size, i * step);
        c.stroke();
      }
  }
  const map = new THREE4.CanvasTexture(cv),
    bump = new THREE4.CanvasTexture(bv);
  for (const t of [map, bump]) {
    t.wrapS = t.wrapT = THREE4.RepeatWrapping;
    t.anisotropy = 8;
  }
  map.colorSpace = THREE4.SRGBColorSpace;
  return { map, bump };
}
function texMat(
  t,
  repeat,
  { bumpScale = 0.9, roughness = 0.95, ...rest } = {},
) {
  t.map.repeat.set(repeat, repeat);
  t.bump.repeat.set(repeat, repeat);
  return new THREE4.MeshStandardMaterial({
    map: t.map,
    bumpMap: t.bump,
    bumpScale,
    roughness,
    metalness: 0,
    envMapIntensity: 0.35,
    ...rest,
  });
}
function buildTextures() {
  return {
    grass: noiseTexture({
      seed: 11,
      c1: 5999160,
      c2: 9155408,
      c3: 11057242,
      scale: 6,
      grain: 0.1,
    }),
    meadow: noiseTexture({
      seed: 12,
      c1: 8034885,
      c2: 10663006,
      c3: 13286264,
      scale: 5,
      grain: 0.1,
    }),
    lawn: noiseTexture({
      seed: 13,
      c1: 5937726,
      c2: 8239954,
      c3: 9684836,
      scale: 6,
      grain: 0.07,
      stripe: 6,
    }),
    dirt: noiseTexture({
      seed: 14,
      c1: 8017722,
      c2: 10845524,
      c3: 6177580,
      scale: 5,
      grain: 0.13,
    }),
    dirtDark: noiseTexture({
      seed: 15,
      c1: 5980202,
      c2: 8215613,
      c3: 4665887,
      scale: 5,
      grain: 0.12,
    }),
    packed: noiseTexture({
      seed: 16,
      c1: 10125150,
      c2: 12099708,
      c3: 8349258,
      scale: 6,
      grain: 0.1,
    }),
    gravel: noiseTexture({
      seed: 17,
      c1: 11051669,
      c2: 13814975,
      c3: 8025194,
      scale: 8,
      octaves: 5,
      grain: 0.22,
    }),
    asphalt: noiseTexture({
      seed: 18,
      c1: 3619390,
      c2: 5264474,
      scale: 8,
      octaves: 5,
      grain: 0.1,
    }),
    concrete: noiseTexture({
      seed: 19,
      c1: 12433582,
      c2: 14210250,
      c3: 10854291,
      scale: 4,
      grain: 0.05,
      lines: { color: "rgba(120,115,105,0.55)", w: 3, n: 4 },
    }),
    paving: noiseTexture({
      seed: 20,
      c1: 12827822,
      c2: 14341576,
      scale: 4,
      grain: 0.05,
      lines: { color: "rgba(110,104,94,0.6)", w: 3, n: 8 },
    }),
  };
}

// src/engine/city.js
import * as THREE5 from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
function facadeTex({
  bays = 4,
  floors = 4,
  wall = "#ddd7ca",
  glass = ["#1f2d3b", "#6a8aa4"],
  frame = "#f1efe9",
  glassy = false,
  balcony = true,
  lit = 0.55,
  seed = 1,
  band = null,
}) {
  const cw = 112,
    ch = 100,
    W = cw * bays,
    H = ch * floors;
  let s = seed >>> 0;
  const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const cells = [];
  for (let f = 0; f < floors; f++)
    for (let b = 0; b < bays; b++) cells.push({ lit: R() < lit, tint: R() });
  const draw = (c, emissive2) => {
    c.fillStyle = emissive2 ? "#000" : wall;
    c.fillRect(0, 0, W, H);
    if (!emissive2)
      for (let i = 0; i < (W * H) / 140; i++) {
        c.fillStyle = `rgba(${R() < 0.5 ? "0,0,0" : "255,255,255"},${R() * 0.045})`;
        c.fillRect(R() * W, R() * H, 2 + R() * 3, 2 + R() * 3);
      }
    for (let f = 0; f < floors; f++)
      for (let b = 0; b < bays; b++) {
        const x = b * cw,
          y = (floors - 1 - f) * ch,
          cell = cells[f * bays + b];
        const wx = glassy ? x + 3 : x + cw * 0.17,
          ww = glassy ? cw - 6 : cw * 0.66,
          wy = glassy ? y + 5 : y + ch * 0.16,
          wh = glassy ? ch - 12 : ch * 0.58;
        if (emissive2) {
          if (cell.lit) {
            c.fillStyle = `rgb(255,${(190 + cell.tint * 40) | 0},${(120 + cell.tint * 50) | 0})`;
            c.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
          }
          continue;
        }
        const g = c.createLinearGradient(wx, wy, wx + ww, wy + wh);
        g.addColorStop(0, glass[1]);
        g.addColorStop(0.55, glass[0]);
        g.addColorStop(1, glass[1]);
        c.fillStyle = g;
        c.fillRect(wx, wy, ww, wh);
        c.fillStyle = "rgba(255,255,255,0.16)";
        c.beginPath();
        c.moveTo(wx, wy + wh);
        c.lineTo(wx + ww * 0.55, wy);
        c.lineTo(wx + ww * 0.8, wy);
        c.lineTo(wx + ww * 0.25, wy + wh);
        c.fill();
        c.strokeStyle = frame;
        c.lineWidth = glassy ? 2.5 : 5;
        c.strokeRect(wx, wy, ww, wh);
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(wx + ww / 2, wy);
        c.lineTo(wx + ww / 2, wy + wh);
        c.stroke();
        if (!glassy) {
          c.fillStyle = "rgba(0,0,0,0.18)";
          c.fillRect(wx - 4, wy + wh + 5, ww + 8, 5);
          c.fillStyle = frame;
          c.fillRect(wx - 5, wy + wh, ww + 10, 5);
        }
        if (balcony && !glassy) {
          c.fillStyle = "rgba(70,66,60,0.5)";
          c.fillRect(x, y + ch - 9, cw, 9);
          c.fillStyle = "rgba(0,0,0,0.25)";
          c.fillRect(x, y + ch - 1, cw, 1);
        }
        if (glassy) {
          c.fillStyle = "rgba(20,30,40,0.55)";
          c.fillRect(x, y + ch - 8, cw, 8);
        }
      }
    if (band && !emissive2) {
      c.fillStyle = band;
      for (let f = 0; f < floors; f++)
        c.fillRect(0, (floors - 1 - f) * ch + ch - 4, W, 4);
    }
  };
  const map = canvasTexture(W, H, (c) => draw(c, false)),
    emissive = canvasTexture(W, H, (c) => draw(c, true));
  for (const t of [map, emissive]) {
    t.wrapS = t.wrapT = THREE5.RepeatWrapping;
    t.anisotropy = 8;
  }
  return { map, emissive, tileW: bays * 3.5, tileH: floors * 3.2 };
}
function facadeMat(f, { emissive = 0, rough = 0.6 } = {}) {
  return new THREE5.MeshStandardMaterial({
    map: f.map,
    emissiveMap: f.emissive,
    emissive: new THREE5.Color(1, 0.86, 0.6),
    emissiveIntensity: emissive,
    roughness: rough,
    metalness: 0.06,
    envMapIntensity: 0.9,
  });
}
function sidesGeo(w, h, d, f, y0 = 0) {
  const parts = [],
    uS = 1 / f.tileW,
    vS = 1 / f.tileH,
    off = rnd(0, 1);
  [
    [w, 0, 0, d / 2],
    [w, Math.PI, 0, -d / 2],
    [d, Math.PI / 2, w / 2, 0],
    [d, -Math.PI / 2, -w / 2, 0],
  ].forEach(([len, ry, tx, tz]) => {
    const g = new THREE5.PlaneGeometry(len, h);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, uv.getX(i) * len * uS + off, uv.getY(i) * h * vS);
    g.rotateY(ry);
    g.translate(tx, y0 + h / 2, tz);
    parts.push(g);
  });
  return mergeGeometries(parts);
}
function roofGeo(w, d, y, color) {
  const g = new THREE5.PlaneGeometry(w, d);
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  const col = new Float32Array(g.attributes.position.count * 3),
    c = new THREE5.Color(color);
  for (let i = 0; i < col.length; i += 3) {
    col[i] = c.r;
    col[i + 1] = c.g;
    col[i + 2] = c.b;
  }
  g.setAttribute("color", new THREE5.BufferAttribute(col, 3));
  return g;
}
function makeCityBlocks({ xr = 7, zr = 5, STR = 60, W = 8, z0 = -24 } = {}) {
  const G = new THREE5.Group();
  const styles = [
    facadeTex({ wall: "#dcd4c4", seed: 1 }),
    facadeTex({ wall: "#f0eee8", seed: 2, glass: ["#26384a", "#7d9bb3"] }),
    facadeTex({
      wall: "#b7664d",
      seed: 3,
      glass: ["#1c2733", "#5b7287"],
      frame: "#efe3d2",
    }),
    facadeTex({
      glassy: true,
      wall: "#3c4c5d",
      glass: ["#2b4258", "#8fb2cc"],
      seed: 4,
      balcony: false,
    }),
    facadeTex({ wall: "#a9a496", seed: 5, glass: ["#202c38", "#62809a"] }),
    facadeTex({
      glassy: true,
      wall: "#6d7d8b",
      glass: ["#3a5670", "#b0cbe0"],
      seed: 6,
      balcony: false,
    }),
  ];
  const mats = styles.map((f) => facadeMat(f, { rough: 0.5 }));
  const geos = styles.map(() => []),
    roofs = [],
    slabs = [],
    streets = [];
  const roofCols = ["#6f6a63", "#8a867e", "#59544f", "#9b968c"];
  for (let ix = -xr; ix <= xr; ix++)
    for (let iz = 0; iz < zr; iz++) {
      const bx = ix * STR + STR / 2,
        bz = z0 - iz * STR - STR / 2,
        S = STR - W;
      const slab = new THREE5.BoxGeometry(S, 0.3, S);
      slab.translate(bx, 0.15, bz);
      slabs.push(slab);
      const cells = Math.random() < 0.5 ? 2 : 1,
        cs = S / cells;
      for (let a = 0; a < cells; a++)
        for (let b = 0; b < cells; b++) {
          if (Math.random() < 0.18) continue;
          const w = cs - rnd(5, 9),
            d = cs - rnd(5, 9),
            far = iz / zr,
            fl = Math.max(
              2,
              Math.round(
                iz === 0
                  ? rnd(2, 4.4)
                  : rnd(2, 5) +
                      far * rnd(1, 8) +
                      (Math.random() < 0.1 ? rnd(4, 9) : 0),
              ),
            ),
            h = fl * 3.2;
          const si = Math.floor(rnd(0, styles.length)),
            x = bx - S / 2 + cs * (a + 0.5) + rnd(-1.5, 1.5),
            z = bz - S / 2 + cs * (b + 0.5) + rnd(-1.5, 1.5);
          const g = sidesGeo(w, h, d, styles[si], 0.3);
          g.translate(x, 0, z);
          geos[si].push(g);
          const r = roofGeo(w, d, h + 0.3, pick(roofCols));
          r.translate(x, 0, z);
          roofs.push(r);
          if (h > 16 && Math.random() < 0.6) {
            const u = roofGeo(w * 0.3, d * 0.3, h + 0.3 + 1.6, "#aaa");
            u.translate(x + rnd(-w / 4, w / 4), 0, z);
            roofs.push(u);
            const bx2 = new THREE5.BoxGeometry(w * 0.3, 1.6, d * 0.3);
            bx2.translate(x, h + 1.1, z);
            const cc = new Float32Array(bx2.attributes.position.count * 3).fill(
              0.62,
            );
            bx2.setAttribute("color", new THREE5.BufferAttribute(cc, 3));
            roofs.push(bx2);
          }
        }
    }
  geos.forEach((arr, i) => {
    if (!arr.length) return;
    const m = new THREE5.Mesh(mergeGeometries(arr), mats[i]);
    m.castShadow = false;
    m.receiveShadow = false;
    G.add(m);
  });
  const rm = new THREE5.Mesh(
    mergeGeometries(
      roofs.map((r) => {
        if (!r.index) return r;
        return r.toNonIndexed();
      }),
    ),
    new THREE5.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
  );
  G.add(rm);
  const sm = new THREE5.Mesh(
    mergeGeometries(slabs),
    new THREE5.MeshStandardMaterial({ color: 12170408, roughness: 0.95 }),
  );
  sm.receiveShadow = true;
  G.add(sm);
  const stm = new THREE5.MeshStandardMaterial({
    color: 4869458,
    roughness: 0.95,
  });
  for (let ix = -xr; ix <= xr + 1; ix++) {
    const g = new THREE5.PlaneGeometry(W, STR * zr + W);
    g.rotateX(-Math.PI / 2);
    g.translate(ix * STR, 0.06, z0 - (STR * zr) / 2 + W / 2 - W / 2);
    streets.push(g);
  }
  for (let iz = 0; iz <= zr; iz++) {
    const g = new THREE5.PlaneGeometry(STR * (xr * 2 + 2), W);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0.06, z0 - iz * STR + (iz === 0 ? 0 : 0));
    streets.push(g);
  }
  const st = new THREE5.Mesh(mergeGeometries(streets), stm);
  st.receiveShadow = false;
  G.add(st);
  return { group: G, STR, W, z0, xr, zr };
}
function makeTreeField(pts) {
  const jit = (g, a, seed) => {
    const p = g.attributes.position,
      v = new THREE5.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n2 =
        1 +
        a * Math.sin(v.x * 4.1 + seed) * Math.cos(v.z * 3.7 - seed) +
        a * 0.6 * Math.sin(v.y * 6.3 + seed * 2);
      p.setXYZ(i, v.x * n2, v.y * n2, v.z * n2);
    }
    g.computeVertexNormals();
    return g;
  };
  const ball = (x, y, z, r, s) => {
    const g = jit(new THREE5.IcosahedronGeometry(r, 1), 0.14, s);
    g.translate(x, y, z);
    return g;
  };
  const crownG = mergeGeometries([
    ball(0, 4.2, 0, 2, 1),
    ball(-1.25, 3.5, 0.5, 1.45, 2),
    ball(1.2, 3.7, -0.45, 1.5, 3),
    ball(0.2, 5.5, 0.2, 1.4, 4),
  ]);
  const trunkG = new THREE5.CylinderGeometry(0.2, 0.36, 2.8, 6);
  trunkG.translate(0, 1.4, 0);
  const n = pts.length,
    crowns = new THREE5.InstancedMesh(
      crownG,
      mat(16777215, { roughness: 0.95, envMapIntensity: 0.3 }),
      n,
    ),
    trunks = new THREE5.InstancedMesh(trunkG, mat(6243888), n);
  const m = new THREE5.Matrix4(),
    q = new THREE5.Quaternion(),
    c = new THREE5.Color(),
    gr = ["#5e8a3c", "#6f9548", "#4f7a35", "#80a24f", "#5a8238", "#8fae58"];
  pts.forEach(([x, z, k], i) => {
    m.compose(
      new THREE5.Vector3(x, 0, z),
      q.setFromEuler(new THREE5.Euler(0, rnd(0, 6), 0)),
      new THREE5.Vector3(k, k, k),
    );
    crowns.setMatrixAt(i, m);
    trunks.setMatrixAt(i, m);
    crowns.setColorAt(
      i,
      c.set(gr[i % gr.length]).offsetHSL(rnd(-0.01, 0.01), 0, rnd(-0.03, 0.03)),
    );
  });
  crowns.castShadow = trunks.castShadow = true;
  crowns.receiveShadow = true;
  return [crowns, trunks];
}
function makeBus(color = 2781109) {
  const g = new THREE5.Group(),
    body = mat(color, {
      roughness: 0.35,
      metalness: 0.3,
      envMapIntensity: 1.1,
    }),
    glass = mat(1911349, {
      roughness: 0.08,
      metalness: 0.3,
      envMapIntensity: 1.5,
    }),
    white = mat(15921902, { roughness: 0.4 }),
    dark = mat(1447962, { roughness: 0.8 });
  const L = 11.5,
    b = new THREE5.Mesh(new THREE5.BoxGeometry(L, 2.2, 2.55), white);
  b.position.y = 1.55;
  const stripe = new THREE5.Mesh(
    new THREE5.BoxGeometry(L + 0.02, 0.55, 2.57),
    body,
  );
  stripe.position.y = 0.85;
  const win = new THREE5.Mesh(new THREE5.BoxGeometry(L - 1, 0.95, 2.58), glass);
  win.position.set(-0.2, 1.95, 0);
  const wind = new THREE5.Mesh(new THREE5.BoxGeometry(0.05, 1.5, 2.3), glass);
  wind.position.set(L / 2 + 0.01, 1.8, 0);
  const roof = new THREE5.Mesh(
    new THREE5.BoxGeometry(L - 1.5, 0.35, 1.7),
    white,
  );
  roof.position.set(-0.5, 2.85, 0);
  const disp = new THREE5.Mesh(
    new THREE5.BoxGeometry(0.05, 0.3, 1.6),
    mat(16756768, { emissive: 16751104, emissiveIntensity: 0.9 }),
  );
  disp.position.set(L / 2 + 0.02, 2.55, 0);
  g.add(b, stripe, win, wind, roof, disp);
  const wg = new THREE5.CylinderGeometry(0.55, 0.55, 0.32, 16);
  wg.rotateX(Math.PI / 2);
  [
    [3.6, 1.25],
    [3.6, -1.25],
    [-3.4, 1.25],
    [-3.4, -1.25],
    [-4.5, 1.25],
    [-4.5, -1.25],
  ].forEach(([x, z]) => {
    const w = new THREE5.Mesh(wg, dark);
    w.position.set(x, 0.55, z);
    g.add(w);
  });
  shadowAll(g);
  return g;
}
function makeMixerTruck() {
  const g = new THREE5.Group(),
    Y = mat(15921902, { roughness: 0.4 }),
    D = mat(2764081, { roughness: 0.7 }),
    O = mat(15234090, { roughness: 0.45 });
  const chassis = new THREE5.Mesh(new THREE5.BoxGeometry(8.6, 0.5, 2.3), D);
  chassis.position.y = 1.05;
  const cab = new THREE5.Mesh(new THREE5.BoxGeometry(2.3, 2.5, 2.4), Y);
  cab.position.set(3.4, 2.3, 0);
  const cwin = new THREE5.Mesh(
    new THREE5.BoxGeometry(0.05, 1.1, 2.1),
    mat(1911349, { roughness: 0.08, metalness: 0.3, envMapIntensity: 1.5 }),
  );
  cwin.position.set(4.57, 2.6, 0);
  const hood = new THREE5.Mesh(new THREE5.BoxGeometry(1.2, 1.3, 2.3), O);
  hood.position.set(4.6, 1.75, 0);
  g.add(chassis, cab, cwin, hood);
  const wg = new THREE5.CylinderGeometry(0.62, 0.62, 0.4, 16);
  wg.rotateX(Math.PI / 2);
  [
    [3.6, 1.1],
    [3.6, -1.1],
    [-1.2, 1.1],
    [-1.2, -1.1],
    [-2.6, 1.1],
    [-2.6, -1.1],
  ].forEach(([x, z]) => {
    const w = new THREE5.Mesh(wg, D);
    w.position.set(x, 0.62, z);
    g.add(w);
  });
  const tex = canvasTexture(128, 256, (c, w, h) => {
    c.fillStyle = "#e8742a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#f6e8d6";
    for (let i = -2; i < 8; i++) {
      c.beginPath();
      c.moveTo(0, i * 40);
      c.lineTo(w, i * 40 + 30);
      c.lineTo(w, i * 40 + 50);
      c.lineTo(0, i * 40 + 20);
      c.fill();
    }
  });
  tex.wrapS = THREE5.RepeatWrapping;
  const dm = new THREE5.MeshStandardMaterial({
    map: tex,
    roughness: 0.5,
    metalness: 0.15,
  });
  const pivot = new THREE5.Group();
  pivot.position.set(-0.6, 2.35, 0);
  pivot.rotation.z = 0.2;
  g.add(pivot);
  const drum = new THREE5.Group();
  pivot.add(drum);
  const dg = new THREE5.CylinderGeometry(1.15, 1.15, 3.2, 20);
  dg.rotateZ(Math.PI / 2);
  drum.add(new THREE5.Mesh(dg, dm));
  const c1 = new THREE5.Mesh(
    new THREE5.CylinderGeometry(0.3, 1.15, 1.2, 20),
    dm,
  );
  c1.rotation.z = Math.PI / 2;
  c1.position.x = 2.2;
  drum.add(c1);
  const c2 = new THREE5.Mesh(
    new THREE5.CylinderGeometry(1.15, 0.5, 0.6, 20),
    dm,
  );
  c2.rotation.z = Math.PI / 2;
  c2.position.x = -1.9;
  drum.add(c2);
  const chute = new THREE5.Mesh(
    new THREE5.BoxGeometry(2.2, 0.15, 0.5),
    mat(10133670, { metalness: 0.6, roughness: 0.4 }),
  );
  chute.position.set(-4.4, 1.7, 0);
  chute.rotation.z = -0.3;
  g.add(chute);
  shadowAll(g);
  return { group: g, drum };
}
function makeBarrierRow(x0, x1, z, gap = null) {
  const g = new THREE5.Group(),
    geo = new THREE5.BoxGeometry(1.9, 0.85, 0.45),
    n = Math.floor((x1 - x0) / 2);
  const tex = canvasTexture(128, 64, (c, w, h) => {
    c.fillStyle = "#f4f2ec";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#d9372b";
    c.fillRect(0, h * 0.25, w, h * 0.3);
  });
  const m = new THREE5.MeshStandardMaterial({ map: tex, roughness: 0.6 }),
    cnt = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + 1 + i * 2;
    if (gap && x > gap[0] && x < gap[1]) continue;
    cnt.push(x);
  }
  const im = new THREE5.InstancedMesh(geo, m, cnt.length),
    mm = new THREE5.Matrix4();
  cnt.forEach((x, i) => {
    mm.makeTranslation(x, 0.43, z);
    im.setMatrixAt(i, mm);
  });
  im.castShadow = true;
  g.add(im);
  return g;
}
function makeSheetPiles(w, d, depth = 1.6) {
  const g = new THREE5.Group(),
    m = mat(4936537, {
      roughness: 0.55,
      metalness: 0.55,
      envMapIntensity: 0.9,
    });
  const geo = new THREE5.BoxGeometry(0.4, depth + 0.5, 0.16);
  const add = (x, z, ry) => {
    const p = new THREE5.Mesh(geo, m);
    p.position.set(x, 0.25 - depth / 2 + 0.1, z);
    p.rotation.y = ry;
    p.castShadow = true;
    g.add(p);
  };
  for (let x = -w / 2; x <= w / 2; x += 0.42) {
    add(x, -d / 2, 0);
    add(x, d / 2, 0);
  }
  for (let z = -d / 2; z <= d / 2; z += 0.42) {
    add(-w / 2, z, Math.PI / 2);
    add(w / 2, z, Math.PI / 2);
  }
  const beam = new THREE5.Mesh(
    new THREE5.BoxGeometry(w + 0.3, 0.18, 0.2),
    mat(14197279, { roughness: 0.5 }),
  );
  [-d / 2 - 0.12, d / 2 + 0.12].forEach((z) => {
    const b = beam.clone();
    b.position.set(0, 0.35, z);
    g.add(b);
  });
  return g;
}
function makeManholeRings(n = 3) {
  const g = new THREE5.Group(),
    m = mat(12104358, { roughness: 0.9 });
  for (let i = 0; i < n; i++) {
    const r = new THREE5.Mesh(
      new THREE5.CylinderGeometry(0.75, 0.75, 0.6, 18, 1, true),
      new THREE5.MeshStandardMaterial({
        color: 12104358,
        roughness: 0.9,
        side: THREE5.DoubleSide,
      }),
    );
    r.position.set(i * 1.8, 0.3, (i % 2) * 0.5);
    const top = new THREE5.Mesh(new THREE5.TorusGeometry(0.75, 0.07, 6, 18), m);
    top.rotation.x = Math.PI / 2;
    top.position.set(r.position.x, 0.6, r.position.z);
    g.add(r, top);
  }
  shadowAll(g);
  return g;
}
function makeCableDrum() {
  const g = new THREE5.Group(),
    w = mat(10187848, { roughness: 0.85 }),
    cable = mat(1842463, { roughness: 0.7 });
  const f = new THREE5.CylinderGeometry(0.9, 0.9, 0.1, 16);
  f.rotateZ(Math.PI / 2);
  const a = new THREE5.Mesh(f, w);
  a.position.set(-0.45, 0.9, 0);
  const b = new THREE5.Mesh(f, w);
  b.position.set(0.45, 0.9, 0);
  const core = new THREE5.CylinderGeometry(0.55, 0.55, 0.8, 16);
  core.rotateZ(Math.PI / 2);
  const c = new THREE5.Mesh(core, cable);
  c.position.y = 0.9;
  g.add(a, b, c);
  shadowAll(g);
  return g;
}
function makeScaffoldBay(w, h) {
  const parts = [],
    bar = (x, y, z, sx, sy, sz) => {
      const b = new THREE5.BoxGeometry(sx, sy, sz);
      b.translate(x, y, z);
      parts.push(b);
    };
  [-w / 2, w / 2].forEach((x) => {
    bar(x, h / 2, 0, 0.07, h, 0.07);
    bar(x, h / 2, 1.1, 0.07, h, 0.07);
  });
  for (let y = 0.1; y <= h; y += 1.6) {
    bar(0, y, 0.55, w, 0.05, 1.1);
  }
  bar(0, 1, 1.1, w, 0.05, 0.05);
  bar(0, 1.6, 1.1, w, 0.05, 0.05);
  bar(0, h - 0.3, 1.1, w, 0.05, 0.05);
  const d = new THREE5.BoxGeometry(0.04, Math.hypot(w, h), 0.04);
  d.rotateZ(Math.atan2(w, h));
  d.translate(0, h / 2, 1.1);
  parts.push(d);
  return mergeGeometries(parts);
}
function makeTrafficLight() {
  const g = new THREE5.Group(),
    D = mat(2829875, { roughness: 0.6 });
  const p = new THREE5.Mesh(new THREE5.CylinderGeometry(0.07, 0.09, 4.2, 8), D);
  p.position.y = 2.1;
  const box = new THREE5.Mesh(new THREE5.BoxGeometry(0.4, 1.1, 0.3), D);
  box.position.set(0, 4.3, 0);
  const arm = new THREE5.Mesh(new THREE5.BoxGeometry(1.6, 0.08, 0.08), D);
  arm.position.set(-0.8, 4, 0);
  const lens = [16726831, 16756768, 4444538].map((c, i) => {
    const l = new THREE5.Mesh(
      new THREE5.CircleGeometry(0.12, 12),
      new THREE5.MeshBasicMaterial({ color: c }),
    );
    l.position.set(0, 4.6 - i * 0.3, 0.16);
    g.add(l);
    return l;
  });
  g.add(p, box, arm);
  shadowAll(g);
  g.userData.lens = lens;
  return g;
}
function makeBusStop() {
  const g = new THREE5.Group(),
    D = mat(2829875, { roughness: 0.5, metalness: 0.4 }),
    glass = new THREE5.MeshStandardMaterial({
      color: 10470360,
      transparent: true,
      opacity: 0.35,
      roughness: 0.1,
      metalness: 0.2,
    });
  const roof = new THREE5.Mesh(new THREE5.BoxGeometry(4.4, 0.12, 1.7), D);
  roof.position.y = 2.6;
  g.add(roof);
  [-2.1, 2.1].forEach((x) => {
    const p = new THREE5.Mesh(new THREE5.BoxGeometry(0.1, 2.6, 0.1), D);
    p.position.set(x, 1.3, -0.7);
    g.add(p);
  });
  const back = new THREE5.Mesh(new THREE5.BoxGeometry(4.2, 2.1, 0.05), glass);
  back.position.set(0, 1.35, -0.78);
  g.add(back);
  const bench = new THREE5.Mesh(
    new THREE5.BoxGeometry(3.2, 0.1, 0.5),
    mat(9136707),
  );
  bench.position.set(0, 0.55, -0.45);
  g.add(bench);
  const sign = new THREE5.Mesh(
    new THREE5.BoxGeometry(0.5, 0.5, 0.06),
    mat(2781109),
  );
  sign.position.set(2.5, 2.6, -0.2);
  g.add(sign);
  shadowAll(g);
  return g;
}
function makeBench() {
  const g = new THREE5.Group(),
    w = mat(10122312),
    d = mat(2829875, { metalness: 0.4 });
  const s = new THREE5.Mesh(new THREE5.BoxGeometry(1.7, 0.08, 0.5), w);
  s.position.y = 0.5;
  const b = new THREE5.Mesh(new THREE5.BoxGeometry(1.7, 0.4, 0.06), w);
  b.position.set(0, 0.8, -0.22);
  b.rotation.x = -0.15;
  [-0.7, 0.7].forEach((x) => {
    const l = new THREE5.Mesh(new THREE5.BoxGeometry(0.06, 0.5, 0.45), d);
    l.position.set(x, 0.25, 0);
    g.add(l);
  });
  g.add(s, b);
  shadowAll(g);
  return g;
}
var BW = 14;
var BD = 14;
var FH = 3.2;
var GH = 3.8;
function makeBuilding({ floors = 5 } = {}) {
  const g = new THREE5.Group(),
    up = floors - 1,
    H = up * FH;
  const f = facadeTex({
    bays: 4,
    floors: 4,
    wall: "#e9e5da",
    glass: ["#1d2a38", "#6f90ab"],
    seed: 11,
    lit: 0.62,
    band: null,
  });
  const fm = facadeMat(f, { rough: 0.55 });
  g.userData.facadeMat = fm;
  const body = new THREE5.Mesh(sidesGeo(BW, H, BD, f, GH), fm);
  g.add(body);
  const stone = mat(7105126, { roughness: 0.8 }),
    glassM = new THREE5.MeshStandardMaterial({
      color: 2372159,
      roughness: 0.06,
      metalness: 0.35,
      envMapIntensity: 1.8,
      emissive: 16761466,
      emissiveIntensity: 0,
    });
  g.userData.shopGlass = glassM;
  const base = new THREE5.Mesh(
    new THREE5.BoxGeometry(BW + 0.2, GH, BD + 0.2),
    stone,
  );
  base.position.y = GH / 2;
  g.add(base);
  const sf = new THREE5.Mesh(
    new THREE5.BoxGeometry(BW - 2.2, GH - 1, 0.1),
    glassM,
  );
  sf.position.set(0, GH / 2 - 0.1, BD / 2 + 0.16);
  g.add(sf);
  for (let i = -3; i <= 3; i++) {
    const m = new THREE5.Mesh(
      new THREE5.BoxGeometry(0.1, GH - 0.9, 0.14),
      mat(2829875, { metalness: 0.4 }),
    );
    m.position.set(i * 1.6, GH / 2 - 0.1, BD / 2 + 0.2);
    g.add(m);
  }
  const door = new THREE5.Mesh(
    new THREE5.BoxGeometry(2.2, 2.4, 0.2),
    mat(3948356),
  );
  door.position.set(0, 1.2, BD / 2 + 0.2);
  g.add(door);
  const canopy = new THREE5.Mesh(
    new THREE5.BoxGeometry(4.2, 0.18, 1.8),
    mat(15902976, { roughness: 0.45 }),
  );
  canopy.position.set(0, GH + 0.2, BD / 2 + 0.9);
  g.add(canopy);
  const railM = new THREE5.MeshStandardMaterial({
      color: 10473702,
      transparent: true,
      opacity: 0.4,
      roughness: 0.1,
      metalness: 0.3,
    }),
    slabM = mat(13617856, { roughness: 0.7 }),
    metal = mat(3159098, { metalness: 0.5 });
  for (let fl = 0; fl < up; fl++)
    for (const bx of [-5.25, 0, 5.25]) {
      const y = GH + fl * FH + 0.02;
      const s = new THREE5.Mesh(new THREE5.BoxGeometry(3, 0.2, 1.4), slabM);
      s.position.set(bx, y, BD / 2 + 0.7);
      const r = new THREE5.Mesh(new THREE5.BoxGeometry(3, 1, 0.04), railM);
      r.position.set(bx, y + 0.6, BD / 2 + 1.38);
      const t = new THREE5.Mesh(
        new THREE5.BoxGeometry(3.06, 0.05, 0.07),
        metal,
      );
      t.position.set(bx, y + 1.12, BD / 2 + 1.38);
      g.add(s, r, t);
    }
  const top = GH + H;
  g.add(
    Object.assign(
      new THREE5.Mesh(
        roofGeo(BW, BD, top, 7828332),
        new THREE5.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
      ),
    ),
  );
  const par = mat(14209992, { roughness: 0.8 });
  [
    [BW + 0.3, 0.5, 0.25, 0, BD / 2],
    [BW + 0.3, 0.5, 0.25, 0, -BD / 2],
    [0.25, 0.5, BD, BW / 2, 0],
    [0.25, 0.5, BD, -BW / 2, 0],
  ].forEach(([w, h, d, x, z]) => {
    const p = new THREE5.Mesh(new THREE5.BoxGeometry(w, h, d), par);
    p.position.set(x, top + h / 2, z);
    g.add(p);
  });
  const unit = (x, z, w, d, h, c) => {
    const m = new THREE5.Mesh(
      new THREE5.BoxGeometry(w, h, d),
      mat(c, { roughness: 0.6, metalness: 0.2 }),
    );
    m.position.set(x, top + h / 2, z);
    g.add(m);
  };
  unit(-3, -3, 2.6, 2.2, 1.6, 10988979);
  unit(3.5, -4, 3.2, 3, 2.6, 14209992);
  unit(-4, 3, 1.4, 1.4, 1.1, 10988979);
  const sp = mat(1911876, {
    roughness: 0.25,
    metalness: 0.5,
    envMapIntensity: 1.5,
  });
  for (let i = 0; i < 6; i++) {
    const p = new THREE5.Mesh(new THREE5.BoxGeometry(1.5, 0.05, 1), sp);
    p.position.set(
      -4.8 + (i % 3) * 1.8,
      top + 0.6,
      3.2 + Math.floor(i / 3) * 1.3,
    );
    p.rotation.x = -0.4;
    g.add(p);
  }
  const ant = new THREE5.Mesh(
    new THREE5.CylinderGeometry(0.03, 0.03, 3, 5),
    metal,
  );
  ant.position.set(5, top + 1.8, 5);
  g.add(ant);
  shadowAll(g);
  g.userData.top = top;
  return g;
}
function makeFloorFrame(k) {
  const H = k === 0 ? GH : FH,
    y0 = k === 0 ? 0 : GH + (k - 1) * FH;
  const g = new THREE5.Group();
  g.position.y = y0;
  const cols = new THREE5.Group(),
    conc = mat(12170667, { roughness: 0.95 }),
    dark = mat(10262412, { roughness: 0.95 });
  const cg = new THREE5.BoxGeometry(0.5, H - 0.3, 0.5);
  cg.translate(0, (H - 0.3) / 2, 0);
  const pts = [];
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++)
      if (
        i === 0 ||
        i === 4 ||
        j === 0 ||
        j === 4 ||
        (i === 2 && j === 2) ||
        (i === 1 && j === 3)
      )
        pts.push([
          -BW / 2 + 0.25 + (i * (BW - 0.5)) / 4,
          -BD / 2 + 0.25 + (j * (BD - 0.5)) / 4,
        ]);
  const im = new THREE5.InstancedMesh(cg, conc, pts.length),
    mm = new THREE5.Matrix4();
  pts.forEach(([x, z], i) => {
    mm.makeTranslation(x, 0, z);
    im.setMatrixAt(i, mm);
  });
  im.castShadow = true;
  im.receiveShadow = true;
  cols.add(im);
  const core = new THREE5.Mesh(new THREE5.BoxGeometry(3.6, H - 0.3, 4.4), dark);
  core.position.set(3.2, (H - 0.3) / 2, -3.6);
  core.castShadow = true;
  cols.add(core);
  g.add(cols);
  const slab = new THREE5.Mesh(
    new THREE5.BoxGeometry(BW + 0.5, 0.32, BD + 0.5),
    conc,
  );
  slab.position.y = H - 0.16;
  slab.castShadow = true;
  slab.receiveShadow = true;
  g.add(slab);
  g.userData = { cols, slab, H };
  const rg = new THREE5.CylinderGeometry(0.018, 0.018, 1.1, 4);
  rg.translate(0, 0.55, 0);
  const rb = new THREE5.InstancedMesh(
      rg,
      mat(9062954, { roughness: 0.7, metalness: 0.5 }),
      pts.length * 2,
    ),
    jj = new THREE5.Matrix4();
  pts.forEach(([x, z], i) => {
    for (let s = 0; s < 2; s++) {
      jj.makeTranslation(x + (s - 0.5) * 0.2, H, z);
      rb.setMatrixAt(i * 2 + s, jj);
    }
  });
  g.add(rb);
  g.userData.rebar = rb;
  return g;
}

// src/engine/lots.js
import * as THREE8 from "three";

// src/engine/excavator.js
import * as THREE6 from "three";
var KEYS = [
  [0, 0, 0, 0, 0],
  [0.14, 0, 0.42, -0.5, -0.6],
  [0.3, 0, 0.62, 0.25, 0.6],
  [0.42, 0, -0.1, 0.25, 0.8],
  [0.62, 1, -0.12, 0.05, 0.8],
  [0.72, 1, -0.06, -0.25, -0.65],
  [0.9, 0, 0, 0, 0],
  [1, 0, 0, 0, 0],
];
var CYCLE = 4.4;
var Digger = class {
  constructor(
    source,
    {
      pos,
      digAt,
      dumpAt,
      scale = 0.6,
      k = 1,
      up = 0.15,
      digY = 0,
      dumpY = 1.5,
      phase = 0,
    },
  ) {
    const root = source.clone(true);
    const get = (n) => root.getObjectByName(n);
    const base = get("Excavator") || root;
    root.updateMatrixWorld(true);
    const mk = (parent, wx, wy, wz) => {
      const g = new THREE6.Group();
      base.add(g);
      g.position.set(wx, wy, wz);
      root.updateMatrixWorld(true);
      parent.attach(g);
      return g;
    };
    this.upper = mk(base, 0, 0, 0);
    const move = (names, to) =>
      names.forEach((n) => {
        const o = get(n);
        if (o) to.attach(o);
      });
    move(
      [
        "cabin",
        "seat",
        "upper_body",
        "lights_front",
        "lights_cab",
        "cab_handrail",
        "counterweight_rail",
        "boom_cyl_a",
        "boom_cyl_b",
      ],
      this.upper,
    );
    this.boom = mk(this.upper, 0.2, 2.8, 3);
    move(["boom", "boom_hoses", "boom_cyl_c", "boom_cyl_d"], this.boom);
    this.stick = mk(this.boom, 0.13, 9, 10.6);
    move(["stick", "stick_cylinders"], this.stick);
    this.bucket = mk(this.stick, 0.13, 3.6, 11.7);
    move(["bucket"], this.bucket);
    root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.beaconMat = new THREE6.MeshStandardMaterial({
      color: 16747008,
      emissive: 16742912,
      emissiveIntensity: 1,
    });
    const beacon = new THREE6.Mesh(
      new THREE6.SphereGeometry(0.2, 10, 8),
      this.beaconMat,
    );
    beacon.position.set(3.5, 7.2, 2.4);
    this.upper.add(beacon);
    this.exhaust = [
      [-1.58, 7.1, -3.3],
      [0.12, 7.1, -3.3],
    ].map(([x, y, z]) => {
      const o = new THREE6.Object3D();
      o.position.set(x, y, z);
      this.upper.add(o);
      return o;
    });
    root.scale.setScalar(scale);
    this.wrap = new THREE6.Group();
    this.wrap.add(root);
    this.wrap.position.copy(pos);
    const yawDig = Math.atan2(digAt.x - pos.x, digAt.z - pos.z),
      yawDump = Math.atan2(dumpAt.x - pos.x, dumpAt.z - pos.z);
    let sw = yawDump - yawDig;
    while (sw > Math.PI) sw -= 2 * Math.PI;
    while (sw < -Math.PI) sw += 2 * Math.PI;
    this.wrap.rotation.y = yawDig;
    this.swing = sw;
    this.swingK = 1;
    this.k = k;
    this.up = up;
    this.digY = digY;
    this.dumpY = dumpY;
    this.t = phase;
    this.hold = 0;
    this.onDig = null;
    this.onDump = null;
    this._v = new THREE6.Vector3();
    this._life = 0;
  }
  pose(t) {
    let k = 0;
    while (k < KEYS.length - 2 && t > KEYS[k + 1][0]) k++;
    const a = KEYS[k],
      b = KEYS[k + 1],
      f = smooth((t - a[0]) / (b[0] - a[0] || 1)),
      L = (i) => a[i] + (b[i] - a[i]) * f;
    const bm = L(2),
      lift = smooth((t - 0.3) / 0.12) * (1 - smooth((t - 0.76) / 0.14));
    this.upper.rotation.y = L(1) * this.swing * this.swingK;
    this.boom.rotation.x = (bm > 0 ? bm * this.k : bm) - this.up * lift;
    this.stick.rotation.x = L(3);
    this.bucket.rotation.x = L(4);
  }
  update(dt, speed = 1, time = 0) {
    this.beaconMat.emissiveIntensity =
      0.3 + 1.7 * Math.max(0, Math.sin(time * 6));
    if (this.hold > 0) {
      this.hold -= dt;
      this.pose(0);
      return;
    }
    const prev = this.t;
    this.t += (dt * speed) / CYCLE;
    if (prev < 0.3 && this.t >= 0.3 && this.onDig) {
      this.bucket.getWorldPosition(this._v);
      this.onDig(this._v, this.digY);
    }
    if (prev < 0.7 && this.t >= 0.7 && this.onDump) {
      this.bucket.getWorldPosition(this._v);
      this.onDump(this._v, this.dumpY);
    }
    if (this.t >= 1) this.t = 0;
    this.pose(this.t);
  }
};

// src/engine/machines.js
import * as THREE7 from "three";
var UP = new THREE7.Vector3(0, 1, 0);
function lattice2(segs, r, material) {
  const g = new THREE7.CylinderGeometry(1, 1, 1, 5);
  const im = new THREE7.InstancedMesh(g, material, segs.length);
  const m = new THREE7.Matrix4(),
    q = new THREE7.Quaternion(),
    a = new THREE7.Vector3(),
    b = new THREE7.Vector3(),
    mid = new THREE7.Vector3(),
    dir = new THREE7.Vector3();
  segs.forEach(([p, s], i) => {
    a.set(...p);
    b.set(...s);
    dir.subVectors(b, a);
    const len = dir.length();
    mid.addVectors(a, b).multiplyScalar(0.5);
    q.setFromUnitVectors(UP, dir.normalize());
    m.compose(mid, q, new THREE7.Vector3(r, len, r));
    im.setMatrixAt(i, m);
  });
  im.castShadow = true;
  return im;
}
function makeCrane() {
  const g = new THREE7.Group(),
    Y = mat(15902976, { roughness: 0.45, metalness: 0.2 }),
    D = mat(3816770, { roughness: 0.6 }),
    W = mat(13617856, { roughness: 0.9 });
  const H = 26,
    SEC = 2,
    N = H / SEC,
    w = 0.7;
  const base = new THREE7.Mesh(new THREE7.BoxGeometry(4.2, 0.8, 4.2), W);
  base.position.y = 0.4;
  g.add(base);
  [
    [-1.6, -1.6],
    [1.6, -1.6],
    [-1.6, 1.6],
    [1.6, 1.6],
  ].forEach(([x, z]) => {
    const b = new THREE7.Mesh(new THREE7.BoxGeometry(1.1, 0.7, 1.1), W);
    b.position.set(x, 1.15, z);
    g.add(b);
  });
  const segs = [];
  for (let k = 0; k < N; k++) {
    const y0 = 0.8 + k * SEC,
      y1 = y0 + SEC,
      c = [
        [-w, -w],
        [w, -w],
        [w, w],
        [-w, w],
      ];
    c.forEach(([x, z]) =>
      segs.push([
        [x, y0, z],
        [x, y1, z],
      ]),
    );
    c.forEach(([x, z], i) => {
      const [x2, z2] = c[(i + 1) % 4];
      segs.push([
        [x, y1, z],
        [x2, y1, z2],
      ]);
      segs.push(
        k % 2
          ? [
              [x, y0, z],
              [x2, y1, z2],
            ]
          : [
              [x2, y0, z2],
              [x, y1, z],
            ],
      );
    });
  }
  g.add(lattice2(segs, 0.07, Y));
  const top = new THREE7.Group();
  top.position.y = 0.8 + H;
  g.add(top);
  const slew = new THREE7.Mesh(
    new THREE7.CylinderGeometry(1.1, 1.2, 0.5, 14),
    D,
  );
  slew.position.y = 0.25;
  top.add(slew);
  const cab = new THREE7.Mesh(new THREE7.BoxGeometry(1.6, 1.5, 1.4), Y);
  cab.position.set(1.3, 1.3, 1.05);
  top.add(cab);
  const win = new THREE7.Mesh(
    new THREE7.BoxGeometry(0.05, 0.8, 1),
    mat(2240828, { roughness: 0.1, metalness: 0.2, envMapIntensity: 1 }),
  );
  win.position.set(2.12, 1.45, 1.05);
  top.add(win);
  const peak = [0, 6.5, 0];
  const ps = [
    [[-0.6, 0.5, -0.5], peak],
    [[0.6, 0.5, -0.5], peak],
    [[-0.6, 0.5, 0.5], peak],
    [[0.6, 0.5, 0.5], peak],
  ];
  top.add(lattice2(ps, 0.07, Y));
  const JL = 21,
    n = 14,
    step = JL / n,
    js = [];
  for (let k = 0; k <= n; k++) {
    const x = 0.8 + k * step,
      hgt = 1 - 0.4 * (k / n);
    js.push(
      [
        [x, 0.5, -0.5],
        [x, 0.5, 0.5],
      ],
      [
        [x, 0.5, -0.5],
        [x, 0.5 + hgt, 0],
      ],
      [
        [x, 0.5, 0.5],
        [x, 0.5 + hgt, 0],
      ],
    );
    if (k < n) {
      const x2 = x + step,
        h2 = 1 - 0.4 * ((k + 1) / n);
      js.push(
        [
          [x, 0.5, -0.5],
          [x2, 0.5, -0.5],
        ],
        [
          [x, 0.5, 0.5],
          [x2, 0.5, 0.5],
        ],
        [
          [x, 0.5 + hgt, 0],
          [x2, 0.5 + h2, 0],
        ],
        k % 2
          ? [
              [x, 0.5 + hgt, 0],
              [x2, 0.5, -0.5],
            ]
          : [
              [x, 0.5 + hgt, 0],
              [x2, 0.5, 0.5],
            ],
      );
    }
  }
  top.add(lattice2(js, 0.06, Y));
  const cs = [];
  for (let k = 0; k <= 5; k++) {
    const x = -0.8 - k * 1.3;
    cs.push(
      [
        [x, 0.5, -0.5],
        [x, 0.5, 0.5],
      ],
      [
        [x, 0.5, -0.5],
        [x, 1.3, 0],
      ],
      [
        [x, 0.5, 0.5],
        [x, 1.3, 0],
      ],
    );
    if (k < 5)
      cs.push(
        [
          [x, 0.5, -0.5],
          [x - 1.3, 0.5, -0.5],
        ],
        [
          [x, 0.5, 0.5],
          [x - 1.3, 0.5, 0.5],
        ],
        [
          [x, 1.3, 0],
          [x - 1.3, 1.3, 0],
        ],
      );
  }
  top.add(lattice2(cs, 0.06, Y));
  for (let i = 0; i < 4; i++) {
    const b = new THREE7.Mesh(new THREE7.BoxGeometry(1, 1.4, 1.5), D);
    b.position.set(-3.2 - i * 1.05, 1.4, 0);
    top.add(b);
  }
  const tie = new THREE7.MeshStandardMaterial({
    color: 2236962,
    roughness: 0.6,
  });
  top.add(
    lattice2(
      [
        [peak, [0.8 + JL * 0.55, 1.45, 0]],
        [peak, [0.8 + JL, 0.5 + 0.6, 0]],
        [peak, [-6.8, 1.3, 0]],
      ].map(([a, b]) => [[a[0], a[1], a[2]], b]),
      0.03,
      tie,
    ),
  );
  const beacon = new THREE7.MeshStandardMaterial({
    color: 16720384,
    emissive: 16720384,
    emissiveIntensity: 1,
  });
  const bl = new THREE7.Mesh(new THREE7.SphereGeometry(0.22, 8, 6), beacon);
  bl.position.set(0, 6.8, 0);
  top.add(bl);
  const trolley = new THREE7.Group();
  trolley.position.y = 0.2;
  top.add(trolley);
  trolley.add(new THREE7.Mesh(new THREE7.BoxGeometry(1.2, 0.35, 1.2), D));
  const cable = new THREE7.Mesh(
    new THREE7.CylinderGeometry(0.035, 0.035, 1, 5),
    tie,
  );
  trolley.add(cable);
  const hook = new THREE7.Group();
  trolley.add(hook);
  hook.add(new THREE7.Mesh(new THREE7.BoxGeometry(0.5, 0.45, 0.5), Y));
  const load = new THREE7.Group();
  hook.add(load);
  const crate = new THREE7.Mesh(
    new THREE7.BoxGeometry(2.2, 1, 1.2),
    mat(12094293, { roughness: 0.8 }),
  );
  crate.position.y = -1.7;
  load.add(crate);
  const blocks = new THREE7.Mesh(
    new THREE7.BoxGeometry(1.9, 0.7, 1),
    mat(10130570, { roughness: 0.9 }),
  );
  blocks.position.y = -1;
  load.add(blocks);
  const slingG = new THREE7.CylinderGeometry(0.02, 0.02, 1.4, 4);
  [
    [-0.9, -0.4],
    [0.9, -0.4],
    [-0.9, 0.4],
    [0.9, 0.4],
  ].forEach(([x, z]) => {
    const s = new THREE7.Mesh(slingG, tie);
    s.position.set(x / 2, -0.8, z / 2);
    s.rotation.z = -x * 0.45;
    s.rotation.x = z * 0.45;
    load.add(s);
  });
  shadowAll(g);
  return {
    group: g,
    top,
    JL,
    update(t, boost = 1) {
      const T = t * (0.55 + 0.45 * boost);
      top.rotation.y = Math.sin(T * 0.22) * 1.25 + 0.4;
      const tx = 8.5 + Math.sin(T * 0.37 + 1) * 5.5;
      trolley.position.x = tx;
      const len = 5.5 + (Math.sin(T * 0.5) * 0.5 + 0.5) * 11;
      cable.scale.y = len;
      cable.position.y = -len / 2;
      hook.position.y = -len - 0.2;
      load.rotation.z = Math.sin(T * 1.3) * 0.07;
      load.rotation.x = Math.cos(T * 1.1) * 0.05;
      beacon.emissiveIntensity = 0.2 + 1.8 * Math.max(0, Math.sin(t * 3.2));
    },
  };
}
function makePallet(h = 2) {
  const g = new THREE7.Group(),
    wood = mat(11569754);
  const base = new THREE7.Mesh(new THREE7.BoxGeometry(1.2, 0.14, 1), wood);
  base.position.y = 0.07;
  g.add(base);
  for (let k = 0; k < h; k++)
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 3; j++) {
        const c = new THREE7.Mesh(
          new THREE7.BoxGeometry(0.56, 0.42, 0.31),
          mat((i + j + k) % 2 ? 13214570 : 14136962),
        );
        c.position.set((i - 0.5) * 0.58, 0.35 + k * 0.43, (j - 1) * 0.32);
        g.add(c);
      }
  const wrap = new THREE7.Mesh(
    new THREE7.BoxGeometry(1.2, 0.2 + h * 0.43, 1),
    new THREE7.MeshStandardMaterial({
      color: 15266295,
      transparent: true,
      opacity: 0.18,
      roughness: 0.2,
    }),
  );
  wrap.position.y = 0.14 + (0.2 + h * 0.43) / 2;
  g.add(wrap);
  shadowAll(g);
  return g;
}
var Sprinkler = class {
  constructor(x, z, base = 0) {
    this.x = x;
    this.z = z;
    this.base = base;
    this.N = 46;
    const d = new THREE7.SphereGeometry(0.07, 5, 4);
    this.mesh = new THREE7.InstancedMesh(
      d,
      new THREE7.MeshStandardMaterial({
        color: 13363711,
        emissive: 7321832,
        emissiveIntensity: 0.5,
        roughness: 0.2,
        transparent: true,
        opacity: 0.85,
      }),
      this.N,
    );
    this.mesh.frustumCulled = false;
    this.group = new THREE7.Group();
    this.group.add(this.mesh);
    const h = new THREE7.Mesh(
      new THREE7.CylinderGeometry(0.08, 0.1, 0.3, 8),
      mat(2829616),
    );
    h.position.set(x, 0.15, z);
    this.group.add(h);
    this._m = new THREE7.Matrix4();
  }
  update(t) {
    const tf = 0.85,
      v = 6.2,
      el = 0.85;
    for (let i = 0; i < this.N; i++) {
      const u = (t * 1.1 + i / this.N) % 1,
        age = u * tf,
        tl = t - age;
      const th =
        this.base + Math.sin(tl * 0.7) * 1.1 + Math.sin(i * 12.9) * 0.05;
      const h = v * Math.cos(el) * age,
        y = 0.3 + v * Math.sin(el) * age - 0.5 * 9 * age * age;
      this._m.makeTranslation(
        this.x + Math.cos(th) * h,
        Math.max(0.12, y),
        this.z + Math.sin(th) * h,
      );
      const s = y < 0.12 ? 1e-3 : 1;
      this._m.scale(new THREE7.Vector3(s, s, s));
      this.mesh.setMatrixAt(i, this._m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
};
var Butterfly = class {
  constructor(cx, cz, color = 16753994) {
    this.g = new THREE7.Group();
    const m = new THREE7.MeshBasicMaterial({ color, side: THREE7.DoubleSide });
    const wg = new THREE7.CircleGeometry(0.22, 8);
    wg.translate(0.2, 0, 0);
    this.l = new THREE7.Mesh(wg, m);
    this.r = new THREE7.Mesh(wg, m);
    this.r.scale.x = -1;
    this.g.add(this.l, this.r);
    Object.assign(this, {
      cx,
      cz,
      ph: rnd(0, 6),
      rad: rnd(1.5, 3.5),
      h: rnd(1.1, 2),
    });
  }
  update(t) {
    const a = t * 0.6 + this.ph;
    this.g.position.set(
      this.cx + Math.cos(a) * this.rad,
      this.h + Math.sin(t * 2 + this.ph) * 0.3,
      this.cz + Math.sin(a * 1.3) * this.rad,
    );
    this.g.rotation.y = -a + Math.PI / 2;
    const f = Math.sin(t * 22 + this.ph) * 0.9;
    this.l.rotation.z = f;
    this.r.rotation.z = -f;
  }
};
function makeBlueprintTable() {
  const g = new THREE7.Group(),
    wood = mat(10978138);
  const top = new THREE7.Mesh(new THREE7.BoxGeometry(2.2, 0.08, 1.3), wood);
  top.position.y = 1;
  g.add(top);
  [
    [-1, -0.55],
    [1, -0.55],
    [-1, 0.55],
    [1, 0.55],
  ].forEach(([x, z]) => {
    const l = new THREE7.Mesh(new THREE7.BoxGeometry(0.08, 1, 0.08), wood);
    l.position.set(x, 0.5, z);
    g.add(l);
  });
  const tex = canvasTexture(256, 160, (c, w, h) => {
    c.fillStyle = "#2d6fb0";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,.25)";
    c.lineWidth = 1;
    for (let i = 0; i < w; i += 16) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, h);
      c.stroke();
    }
    for (let i = 0; i < h; i += 16) {
      c.beginPath();
      c.moveTo(0, i);
      c.lineTo(w, i);
      c.stroke();
    }
    c.strokeStyle = "#fff";
    c.lineWidth = 3;
    c.strokeRect(60, 36, 130, 80);
    c.beginPath();
    c.moveTo(60, 76);
    c.lineTo(190, 76);
    c.moveTo(125, 36);
    c.lineTo(125, 116);
    c.stroke();
  });
  const bp = new THREE7.Mesh(
    new THREE7.PlaneGeometry(1.9, 1.1),
    new THREE7.MeshStandardMaterial({ map: tex, roughness: 0.8 }),
  );
  bp.rotation.x = -Math.PI / 2;
  bp.position.y = 1.05;
  g.add(bp);
  shadowAll(g);
  return g;
}
function makeRoadSign(text = "RADOVI") {
  const g = new THREE7.Group();
  const tex = canvasTexture(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const tri = (s, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(w / 2, 14 + s);
      c.lineTo(w - 12 - s, h - 34 - s * 0.6);
      c.lineTo(12 + s, h - 34 - s * 0.6);
      c.closePath();
      c.fill();
    };
    tri(0, "#d92b1f");
    tri(22, "#ffffff");
    c.fillStyle = "#16181b";
    c.beginPath();
    c.arc(w / 2 - 14, 120, 12, 0, 7);
    c.fill();
    c.fillRect(w / 2 - 24, 134, 20, 34);
    c.save();
    c.translate(w / 2 + 16, 128);
    c.rotate(0.5);
    c.fillRect(-4, -24, 8, 60);
    c.fillRect(-14, 34, 28, 10);
    c.restore();
    c.font = "800 24px sans-serif";
    c.textAlign = "center";
    c.fillText(text, w / 2, h - 12);
  });
  const sign = new THREE7.Mesh(
    new THREE7.PlaneGeometry(1.9, 1.9),
    new THREE7.MeshBasicMaterial({
      map: tex,
      transparent: true,
      side: THREE7.DoubleSide,
    }),
  );
  sign.position.y = 2.7;
  const pole = new THREE7.Mesh(
    new THREE7.CylinderGeometry(0.05, 0.05, 2.7, 6),
    mat(9278361, { metalness: 0.5 }),
  );
  pole.position.y = 1.35;
  const foot = new THREE7.Mesh(
    new THREE7.BoxGeometry(1, 0.12, 0.5),
    mat(2829616),
  );
  foot.position.y = 0.06;
  g.add(sign, pole, foot);
  sign.castShadow = true;
  pole.castShadow = true;
  return g;
}

// src/engine/lots.js
function buildLots(ctx) {
  const {
    scene,
    lots,
    TX,
    tm,
    B,
    addWalker,
    flags,
    spawnChunks,
    spawnDust,
    spawnSmoke,
    EX,
    PIT,
    TRENCH,
    V: V2,
    NEAR,
    FAR,
    LOT_W: LOT_W2,
    LOT_D: LOT_D2,
  } = ctx;
  const G = (i) => lots[i].group,
    S = {};
  const put = (g, o, x, y, z, ry = 0) => {
    o.position.set(x, y, z);
    o.rotation.y = ry;
    g.add(o);
    return o;
  };
  const wood = mat(13148266),
    orange = mat(16734751, { roughness: 0.6 });
  const front = (g, gap = [5.4, 9.6]) =>
    g.add(makeBarrierRow(-10.6, 10.6, 12.6, gap));
  const BZ = -3.8;
  {
    const g = G(0),
      L1 = (S.l1 = { stakes: [], strings: [], falling: [], bushes: [] });
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) => [(a * BW) / 2, BZ + (b * BD) / 2]);
    const stakeG = new THREE8.BoxGeometry(0.16, 1.4, 0.16);
    stakeG.translate(0, 0.7, 0);
    const tipG = new THREE8.BoxGeometry(0.2, 0.2, 0.2);
    tipG.translate(0, 1.35, 0);
    const sp = [];
    corners.forEach(([x, z], k) => {
      const [nx, nz] = corners[(k + 1) % 4];
      sp.push([x, z], [(x + nx) / 2, (z + nz) / 2]);
    });
    sp.forEach(([x, z]) => {
      const s = new THREE8.Group();
      s.add(new THREE8.Mesh(stakeG, wood), new THREE8.Mesh(tipG, orange));
      s.position.set(x, 0, z);
      shadowAll(s);
      g.add(s);
      L1.stakes.push(s);
    });
    corners.forEach(([x, z], k) => {
      const [nx, nz] = corners[(k + 1) % 4];
      const len = Math.hypot(nx - x, nz - z);
      const geo = new THREE8.BoxGeometry(len, 0.05, 0.05);
      geo.translate(len / 2, 0, 0);
      const m = new THREE8.Mesh(geo, orange);
      m.position.set(x, 1.1, z);
      m.rotation.y = -Math.atan2(nz - z, nx - x);
      g.add(m);
      L1.strings.push(m);
    });
    const hh = GH + 4 * FH,
      gg = new THREE8.BoxGeometry(BW, hh, BD);
    gg.translate(0, hh / 2, 0);
    const ghost = new THREE8.Group();
    ghost.add(
      new THREE8.Mesh(
        gg,
        new THREE8.MeshStandardMaterial({
          color: 16777215,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        }),
      ),
      new THREE8.LineSegments(
        new THREE8.EdgesGeometry(gg),
        new THREE8.LineBasicMaterial({ color: 15902976 }),
      ),
    );
    for (let k = 1; k < 5; k++) {
      const fl = new THREE8.Mesh(
        new THREE8.PlaneGeometry(BW, BD),
        new THREE8.MeshBasicMaterial({
          color: 15902976,
          transparent: true,
          opacity: 0.08,
          side: THREE8.DoubleSide,
          depthWrite: false,
        }),
      );
      fl.rotation.x = -Math.PI / 2;
      fl.position.y = GH + (k - 1) * FH;
      ghost.add(fl);
    }
    ghost.position.set(0, 0, BZ);
    ghost.visible = false;
    g.add(ghost);
    L1.ghost = ghost;
    const tuftG = new THREE8.ConeGeometry(0.3, 1, 4);
    tuftG.translate(0, 0.5, 0);
    const N = 340;
    L1.tufts = new THREE8.InstancedMesh(
      tuftG,
      mat(16777215, { flatShading: true }),
      N,
    );
    L1.tb = [];
    const c = new THREE8.Color();
    for (let i = 0; i < N; i++) {
      L1.tb.push([
        rnd(-10.5, 10.5),
        rnd(-12.5, 12.5),
        rnd(0.6, 1.6),
        rnd(0, 6),
      ]);
      L1.tufts.setColorAt(
        i,
        c.set(["#6f8f3f", "#8fac58", "#a7b765", "#5d7c35"][i % 4]),
      );
    }
    L1.tufts.castShadow = true;
    g.add(L1.tufts);
    [
      [-8, 9, 1.4],
      [8.5, -10, 1.7],
      [-8.5, -10, 1.2],
      [8.5, 7.5, 1.1],
      [3.5, 8.5, 0.9],
      [-9.2, 1, 1],
    ].forEach(([x, z, s], k) => {
      const b = new THREE8.Mesh(
        blob(1.3 * s, 1.3 * s, 1, k),
        mat(6258744, { flatShading: true }),
      );
      b.position.set(x, 0, z);
      shadowAll(b);
      g.add(b);
      L1.bushes.push(b);
    });
    [
      [-8.6, -6.5, 1, 1],
      [9, 1.5, 0.95, -1],
      [-8.8, 5, 0.85, 1],
    ].forEach(([x, z, k, dir], n) => {
      const tr = B.makeTree(k, n + 4, 5799736);
      tr.position.set(x, 0, z);
      const stump = new THREE8.Mesh(
        new THREE8.CylinderGeometry(0.3 * k, 0.38 * k, 0.5, 8),
        mat(8149562),
      );
      stump.position.set(x, 0.25, z);
      shadowAll(stump);
      g.add(stump);
      g.add(tr);
      L1.falling.push({ tr, dir, k });
    });
    const tri = new THREE8.Group(),
      leg = new THREE8.CylinderGeometry(0.04, 0.04, 1.7, 5);
    leg.translate(0, 0.85, 0);
    [0, 2.1, 4.2].forEach((a) => {
      const l = new THREE8.Mesh(leg, mat(14268490));
      l.rotation.set(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25);
      tri.add(l);
    });
    const head = new THREE8.Mesh(
      new THREE8.BoxGeometry(0.34, 0.4, 0.26),
      mat(15902976, { roughness: 0.5 }),
    );
    head.position.y = 1.85;
    tri.add(head);
    put(g, tri, 8, 0, 6.5);
    shadowAll(tri);
    const sc = canvasTexture(256, 128, (x) => {
      x.fillStyle = "#f2a900";
      x.fillRect(0, 0, 256, 128);
      x.fillStyle = "#16181b";
      x.font = "800 54px sans-serif";
      x.textAlign = "center";
      x.fillText("PLAC", 128, 60);
      x.font = "600 30px sans-serif";
      x.fillText("za gradnju", 128, 102);
    });
    const sign = new THREE8.Group(),
      post = new THREE8.Mesh(new THREE8.BoxGeometry(0.14, 2.4, 0.14), wood);
    post.position.y = 1.2;
    const board = new THREE8.Mesh(new THREE8.BoxGeometry(2, 1, 0.07), [
      mat(14540253),
      mat(14540253),
      mat(14540253),
      mat(14540253),
      mat(16777215, { map: sc }),
      mat(14540253),
    ]);
    board.position.y = 2.2;
    sign.add(post, board);
    put(g, sign, -9.6, 0, 11.4);
    shadowAll(sign);
    put(g, B.makeCar(15921906, "van"), -3.5, 0, 9.6, -0.15);
    B.addCones(g, [
      [-7, 11.6],
      [-5.8, 12.1],
      [1, 12],
      [2.2, 11.7],
    ]);
    front(g);
    put(g, makeBlueprintTable(), -7.2, 0, 3.4, 0.5);
    addWalker(
      g,
      { shirt: 2976991, tool: "board" },
      [
        V2(4, 0, 4.5),
        V2(-4, 0, 5.5),
        V2(-5, 0, -2),
        V2(0, 0, -5),
        V2(5, 0, -4),
        V2(7.5, 0, 5),
      ],
      { speed: 1.5, pause: 2.2, action: "look" },
    );
    addWalker(
      g,
      { shirt: 14832684, tool: "rod" },
      [V2(4.2, 0, 7.4), V2(2.2, 0, 5.4)],
      { speed: 1, pause: 3.6, action: "look" },
    );
    addWalker(
      g,
      { shirt: 14211288, hat: 16777215 },
      [V2(6.5, 0, 9), V2(1, 0, 8), V2(-6, 0, 7.5), V2(1, 0, 8)],
      { speed: 1.2, pause: 3 },
    );
    [
      [4, 2, 16753994],
      [-5, 6, 16052432],
      [7, -6, 16765498],
    ].forEach(([x, z, c2]) => {
      const bf = new Butterfly(x, z, c2);
      g.add(bf.g);
      EX.butterflies.push(bf);
    });
    [
      [-3, -9],
      [5, -9.5],
      [-9, 5],
    ].forEach(([x, z], k) => {
      const r = new THREE8.Mesh(
        new THREE8.DodecahedronGeometry(0.55 + k * 0.08, 0),
        mat(9078397, { flatShading: true }),
      );
      r.position.set(x, 0.25, z);
      r.scale.y = 0.7;
      shadowAll(r);
      g.add(r);
    });
  }
  {
    const g = G(1),
      L2 = (S.l2 = { depth: 0.6 });
    L2.floor = new THREE8.Mesh(
      new THREE8.PlaneGeometry(PIT.w, PIT.d),
      tm(TX.dirtDark, 3, { bumpScale: 2 }),
    );
    L2.floor.rotation.x = -Math.PI / 2;
    L2.floor.receiveShadow = true;
    L2.floor.position.set(PIT.x, -0.6, PIT.z);
    g.add(L2.floor);
    put(g, makeSheetPiles(PIT.w, PIT.d), PIT.x, 0, PIT.z);
    L2.pile = new THREE8.Mesh(
      blob(3.8, 2.6, 3, 2),
      tm(TX.dirt, 3, { flatShading: true, bumpScale: 2.5 }),
    );
    put(g, L2.pile, -7.2, 0, -7.5);
    shadowAll(L2.pile);
    for (let k = 0; k < 6; k++) {
      const c = new THREE8.Mesh(
        blob(rnd(0.4, 0.8), rnd(0.3, 0.6), 1, k),
        mat(8018492, { flatShading: true }),
      );
      c.position.set(rnd(-10, -3), 0, rnd(-11, -4));
      shadowAll(c);
      g.add(c);
    }
    put(g, B.makeCabin(), 6.8, 0, -10.2);
    put(g, B.makeToilet(), 10, 0, -6.2, -0.15);
    const lt = B.makeLightTower();
    put(g, lt.group, -9.5, 0, 4.2, 0.5);
    B.addCones(
      g,
      [
        [PIT.x - 5.2, PIT.z - 5.2],
        [PIT.x + 5.2, PIT.z - 5.2],
        [PIT.x - 5.2, PIT.z + 5.2],
        [PIT.x + 5.2, PIT.z + 5.2],
      ],
      1.2,
    );
    B.addTape(g, [PIT.x - 5.2, PIT.z + 5.2], [PIT.x + 5.2, PIT.z + 5.2]);
    B.addTape(g, [PIT.x - 5.2, PIT.z + 5.2], [PIT.x - 5.2, PIT.z - 5.2]);
    front(g);
    put(g, makeRoadSign("RADOVI"), -9, 0, 13.8, 0.15);
    addWalker(
      g,
      { shirt: 3903306, tool: "board" },
      [V2(7.2, 0, 6.6), V2(1, 0, 7.4), V2(-2.5, 0, 7.2), V2(1, 0, 7.4)],
      { speed: 1.3, pause: 3.2, action: "look" },
    );
    addWalker(
      g,
      { shirt: 14196778, hat: 16738835 },
      [V2(4.6, 0, -6.8), V2(6.5, 0, -8.2), V2(9.2, 0, -5.4), V2(4.2, 0, -6.9)],
      { speed: 1.4, pause: 2.5 },
    );
    const dg = addWalker(
      g,
      { shirt: 14196778, hat: 16738835, tool: "shovel" },
      [V2(-3.4, 0, 2.6), V2(-3.4, 0, 2.6)],
      { speed: 1, pause: 99, action: "dig" },
    );
    dg.p.group.rotation.y = -Math.PI / 2;
  }
  const L3 = (S.l3 = { guard: null });
  {
    const g = G(2);
    L3.pile = new THREE8.Mesh(
      blob(3.9, 3.3, 3, 7),
      tm(TX.dirt, 3, { flatShading: true, bumpScale: 2.5 }),
    );
    put(g, L3.pile, -4.3, 0, -9);
    shadowAll(L3.pile);
    for (let k = 0; k < 6; k++) {
      const c = new THREE8.Mesh(
        blob(rnd(0.4, 0.9), rnd(0.3, 0.6), 1, k),
        mat(8347456, { flatShading: true }),
      );
      c.position.set(rnd(-10, 2), 0, rnd(-12, -6));
      shadowAll(c);
      g.add(c);
    }
    const trackM = new THREE8.MeshBasicMaterial({
      color: 6046507,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    [-1, 1].forEach((sd) => {
      const pts = new THREE8.CatmullRomCurve3([
        V2(7.5, 0.07, 13),
        V2(7.1, 0.07, 6),
        V2(4.5, 0.07, 1.8),
        V2(0, 0.07, 1.4),
      ])
        .getPoints(30)
        .map((p) => V2(p.x, 0.07, p.z + sd * 0.8));
      const tg = new THREE8.TubeGeometry(
        new THREE8.CatmullRomCurve3(pts),
        40,
        0.3,
        3,
        false,
      );
      tg.scale(1, 0.05, 1);
      g.add(new THREE8.Mesh(tg, trackM));
    });
    B.addCones(
      g,
      [
        [5.3, 12.8],
        [9.7, 12.8],
        [-9.2, 12.8],
        [-5.8, 12.8],
        [-2, 6.6],
        [-2, 3.6],
      ],
      1.15,
    );
    const lt = B.makeLightTower();
    put(g, lt.group, 9.4, 0, -4, -0.6);
    const barrelG = new THREE8.CylinderGeometry(0.42, 0.42, 1.1, 14),
      bm1 = mat(14707226, { roughness: 0.5 }),
      bm2 = mat(3108771, { roughness: 0.5 });
    [
      [9.4, -9.6, bm1],
      [8.4, -9.9, bm1],
      [9.2, -8.6, bm2],
      [8.2, -8.9, bm1],
    ].forEach(([x, z, m]) => {
      const b = new THREE8.Mesh(barrelG, m);
      b.position.set(x, 0.55, z);
      shadowAll(b);
      g.add(b);
    });
    [
      [-9.5, -11.5, 0],
      [-6.5, -11.8, 0.1],
    ].forEach(([x, z, r]) => {
      const b = new THREE8.Mesh(
        new THREE8.BoxGeometry(2.6, 0.9, 0.55),
        mat(13617856, { roughness: 0.8 }),
      );
      b.position.set(x, 0.45, z);
      b.rotation.y = r;
      shadowAll(b);
      g.add(b);
    });
    const gravel = new THREE8.Mesh(
      blob(1.8, 1.3, 2, 5),
      tm(TX.gravel, 3, { flatShading: true, bumpScale: 3 }),
    );
    put(g, gravel, 9.2, 0, 3.2);
    shadowAll(gravel);
    const rf = B.makeFlag(15902976);
    put(g, rf.group, -9.8, 0, 8.6);
    flags.push(rf);
    front(g, [5.4, 9.6]);
    L3.waver = addWalker(
      g,
      { shirt: 3895256 },
      [V2(5.2, 0, 9.4), V2(5.2, 0, 9.4)],
      { speed: 1, pause: 4, action: "wave" },
    );
    addWalker(
      g,
      { shirt: 14196778, hat: 16777215 },
      [V2(-10, 0, 6.5), V2(-10, 0, -1), V2(-10, 0, 6.5)],
      { speed: 1.3, pause: 2.8, loop: false },
    );
    L3.guard = addWalker(
      g,
      { shirt: 16747034, hat: 16777215, tool: "stop", scale: 1.5 },
      [V2(10.3, 0, 13.4), V2(10.3, 0, 13.4)],
      { speed: 1, pause: 99, action: "stop" },
    );
    L3.guard.p.group.rotation.y = 0.2;
    put(g, makeRoadSign("RADOVI"), -10.3, 0, 14, -0.1);
  }
  const L4 = (S.l4 = { rz: -9, lane: 0, dir: 1, pause: 0, paint: 0, fade: 1 });
  {
    const g = G(3);
    L4.pile = new THREE8.Mesh(
      blob(3.4, 2.6, 3, 9),
      tm(TX.gravel, 3, { flatShading: true, bumpScale: 3 }),
    );
    put(g, L4.pile, -8, 0, -8.6);
    shadowAll(L4.pile);
    const pile2 = new THREE8.Mesh(
      blob(2.2, 1.6, 2, 3),
      tm(TX.gravel, 3, { flatShading: true, bumpScale: 3 }),
    );
    put(g, pile2, 9, 0, 8);
    shadowAll(pile2);
    const cw = 256,
      ch = 300;
    L4.cv = document.createElement("canvas");
    L4.cv.width = cw;
    L4.cv.height = ch;
    L4.cx = L4.cv.getContext("2d");
    L4.tex = new THREE8.CanvasTexture(L4.cv);
    const comp = new THREE8.Mesh(
      new THREE8.PlaneGeometry(18.5, 22),
      new THREE8.MeshBasicMaterial({
        map: L4.tex,
        transparent: true,
        opacity: 1,
        depthWrite: false,
      }),
    );
    comp.rotation.x = -Math.PI / 2;
    comp.position.set(0, 0.075, 1);
    g.add(comp);
    L4.comp = comp;
    const r = B.makeRoller();
    put(g, r.group, -7.6, 0, -9);
    L4.roller = r;
    const lt = B.makeLightTower();
    put(g, lt.group, 9.4, 0, -9, -0.6);
    B.addCones(
      g,
      [
        [-9.5, 12.8],
        [-5, 12.8],
        [5.3, 12.8],
        [9.7, 12.8],
        [9.3, 2],
        [9.3, -3],
      ],
      1.1,
    );
    front(g);
    const rollG = new THREE8.CylinderGeometry(0.4, 0.4, 3.2, 14);
    rollG.rotateZ(Math.PI / 2);
    const roll = new THREE8.Mesh(rollG, mat(15263454, { roughness: 0.9 }));
    put(g, roll, 6, 0.4, 10.2, 0.3);
    shadowAll(roll);
    const sheet = new THREE8.Mesh(
      new THREE8.PlaneGeometry(3.2, 3),
      mat(15263454, { roughness: 0.95, side: THREE8.DoubleSide }),
    );
    sheet.rotation.x = -Math.PI / 2;
    sheet.position.set(6.6, 0.08, 8.5);
    sheet.receiveShadow = true;
    g.add(sheet);
    const tri = new THREE8.Group(),
      leg = new THREE8.CylinderGeometry(0.04, 0.04, 1.5, 5);
    leg.translate(0, 0.75, 0);
    [0, 2.1, 4.2].forEach((a) => {
      const l = new THREE8.Mesh(leg, mat(3355443));
      l.rotation.set(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25);
      tri.add(l);
    });
    const laser = new THREE8.Mesh(
      new THREE8.CylinderGeometry(0.16, 0.16, 0.3, 10),
      mat(14823963),
    );
    laser.position.y = 1.62;
    tri.add(laser);
    put(g, tri, -9, 0, 5);
    shadowAll(tri);
    const lm = new THREE8.Mesh(
      new THREE8.CylinderGeometry(0.03, 0.03, 0.5, 4),
      new THREE8.MeshBasicMaterial({ color: 16722458 }),
    );
    lm.position.set(-9, 1.6, 5);
    void lm;
    const pal = makePallet(2);
    put(g, pal, 9.4, 0.05, 5.6, 0.4);
    addWalker(
      g,
      { shirt: 14832684, tool: "rod" },
      [V2(-3, 0, 7.6), V2(2, 0, 7.6)],
      { speed: 0.9, pause: 3.4, action: "look" },
    );
    addWalker(
      g,
      { shirt: 2976991, tool: "board" },
      [V2(8, 0, 11), V2(2, 0, 11), V2(-8, 0, 11)],
      { speed: 1.2, pause: 2.4, action: "look" },
    );
    const rs = makeRoadSign("RADOVI");
    put(g, rs, -10.3, 0, 14, 0.1);
  }
  const L5 = (S.l5 = { t: 0, segs: [] });
  {
    const g = G(4);
    L5.floor = new THREE8.Mesh(
      new THREE8.PlaneGeometry(TRENCH.w, TRENCH.d),
      tm(TX.dirtDark, 2, { bumpScale: 2 }),
    );
    L5.floor.rotation.x = -Math.PI / 2;
    L5.floor.position.set(TRENCH.x, -1.3, TRENCH.z);
    g.add(L5.floor);
    [-1, 1].forEach((sd) => {
      const w = new THREE8.Mesh(
        new THREE8.BoxGeometry(TRENCH.w, 1.3, 0.08),
        mat(5915436, { roughness: 1 }),
      );
      w.position.set(TRENCH.x, -0.65, TRENCH.z + sd * (TRENCH.d / 2));
      g.add(w);
    });
    const pm = mat(15234090, { roughness: 0.55 }),
      pg = new THREE8.CylinderGeometry(0.42, 0.42, 3, 16);
    pg.rotateZ(Math.PI / 2);
    const bed = new THREE8.Mesh(
      new THREE8.BoxGeometry(TRENCH.w - 0.4, 0.25, 1.4),
      mat(13615772, { roughness: 1 }),
    );
    bed.position.set(TRENCH.x, -1.1, TRENCH.z);
    g.add(bed);
    for (let i = 0; i < 6; i++) {
      const s = new THREE8.Group();
      const p = new THREE8.Mesh(pg, pm);
      p.castShadow = true;
      const ring = new THREE8.Mesh(
        new THREE8.TorusGeometry(0.43, 0.04, 6, 16),
        mat(2829616),
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.x = 1.5;
      s.add(p, ring);
      s.position.set(TRENCH.x - TRENCH.w / 2 + 1.7 + i * 3, -0.78, TRENCH.z);
      s.scale.x = 1e-3;
      g.add(s);
      L5.segs.push(s);
    }
    L5.cover = new THREE8.Mesh(
      new THREE8.BoxGeometry(TRENCH.w + 0.2, 1.4, TRENCH.d - 0.1),
      tm(TX.dirt, 2, { bumpScale: 2 }),
    );
    L5.cover.position.set(TRENCH.x, -0.55, TRENCH.z);
    L5.cover.scale.x = 1e-3;
    L5.cover.receiveShadow = true;
    g.add(L5.cover);
    L5.pile = new THREE8.Mesh(
      blob(2.8, 1.9, 3, 12),
      tm(TX.dirt, 3, { flatShading: true, bumpScale: 2.5 }),
    );
    put(g, L5.pile, -8.2, 0, 8.6);
    shadowAll(L5.pile);
    const pp = B.makePipes(3);
    put(g, pp, 6.5, 0, -8.2);
    const rings = makeManholeRings(3);
    put(g, rings, 3, 0, -9);
    const dr = makeCableDrum();
    put(g, dr, -8, 0, -2, 0.4);
    put(g, makeCableDrum(), -8.5, 0, -4.2, -0.3);
    const lt = B.makeLightTower();
    put(g, lt.group, -9.5, 0, -9, 0.4);
    B.addCones(
      g,
      [
        [-9.8, 2.6],
        [9.8, 2.6],
        [-9.8, 6.8],
        [9.8, 6.8],
      ],
      1.15,
    );
    B.addTape(g, [-9.8, 2.6], [9.8, 2.6]);
    B.addTape(g, [-9.8, 6.8], [9.8, 6.8]);
    front(g);
    put(g, makeRoadSign("RADOVI"), 9.4, 0, 14, -0.2);
    const sacks = B.makeSacks(12);
    put(g, sacks, 7.5, 0, -2, 0.2);
    const sandM = new THREE8.Mesh(
      blob(1.5, 1, 2, 4),
      mat(14205066, { flatShading: true }),
    );
    put(g, sandM, 3, 0, -4.5);
    shadowAll(sandM);
    addWalker(
      g,
      { shirt: 14196778, hat: 16777215, tool: "board" },
      [V2(-3, 0, 3.2), V2(3, 0, 3.2), V2(8, 0, 3.4), V2(3, 0, 3.2)],
      { speed: 1, pause: 3.4, action: "look" },
    );
    addWalker(
      g,
      { shirt: 16747034, hat: 16777215, tool: "rod" },
      [V2(-4, 0, 6.8), V2(4, 0, 6.8)],
      { speed: 0.9, pause: 3, action: "look" },
    );
  }
  const L6 = (S.l6 = { t: 0, floors: [] });
  {
    const g = G(5);
    const slab0 = new THREE8.Mesh(
      new THREE8.BoxGeometry(BW + 1.6, 0.25, BD + 1.6),
      mat(11118236, { roughness: 0.95 }),
    );
    put(g, slab0, 0, 0.12, BZ);
    slab0.receiveShadow = true;
    const bld = new THREE8.Group();
    bld.position.set(0, 0.25, BZ);
    g.add(bld);
    const scaf = makeScaffoldBay(3.5, 3.2),
      scafM = new THREE8.MeshStandardMaterial({
        color: 10134443,
        roughness: 0.5,
        metalness: 0.6,
      });
    for (let k = 0; k < 5; k++) {
      const f = makeFloorFrame(k);
      bld.add(f);
      const H = f.userData.H;
      for (let i = 0; i < 4; i++) {
        const sm2 = new THREE8.Mesh(scaf, scafM);
        sm2.position.set(-5.25 + i * 3.5, 0, BD / 2 + 0.15);
        sm2.scale.y = H / 3.2;
        sm2.castShadow = true;
        f.add(sm2);
      }
      f.userData.scaf = f.children.filter((c) => c.geometry === scaf);
      L6.floors.push(f);
    }
    L6.crane = makeCrane();
    L6.crane.group.scale.setScalar(0.82);
    put(g, L6.crane.group, -9, 0, -11.6);
    const mx = makeMixerTruck();
    put(g, mx.group, -2, 0, 10, 0.02);
    L6.mixer = mx;
    put(g, B.makeCabin(), 8.6, 0, -10.6, 0.3);
    put(g, B.makeToilet(), 9.6, 0, -7.2, -0.2);
    const rb = B.makeRebar();
    put(g, rb, 8.4, 0, 5.2, 0.4);
    const rb2 = B.makeRebar();
    put(g, rb2, -9, 0, 3.4, 1.2);
    const pal = makePallet(2);
    put(g, pal, 6.8, 0.05, 9.8, 0.2);
    put(g, makePallet(2), 8.2, 0.05, 9.4, -0.1);
    const lt = B.makeLightTower();
    put(g, lt.group, 5.4, 0, 12, 0.1);
    B.addCones(
      g,
      [
        [-5, 12.8],
        [0, 12.8],
        [4, 12.8],
        [9.7, 12.8],
      ],
      1.1,
    );
    front(g);
    addWalker(
      g,
      { shirt: 14196778, hat: 16738835, tool: "board" },
      [V2(-6, 0, 6.8), V2(2, 0, 6.8), V2(7, 0, 5.8)],
      { speed: 1.2, pause: 3.2, action: "look" },
    );
    addWalker(
      g,
      { shirt: 3903306, hat: 16777215 },
      [V2(9.6, 0, 10), V2(9.6, 0, 3), V2(9.6, 0, -5), V2(9.6, 0, 3)],
      { speed: 1.3, pause: 2 },
    );
    addWalker(
      g,
      { shirt: 14832684, hat: 16777215, tool: "rod" },
      [V2(-9.6, 0, 8), V2(-9.6, 0, 0)],
      { speed: 1, pause: 3, action: "look" },
    );
  }
  const L7 = (S.l7 = {});
  {
    const g = G(6),
      b = makeBuilding({ floors: 5 });
    put(g, b, 0, 0.1, BZ);
    L7.b = b;
    const walk = new THREE8.Mesh(
      new THREE8.BoxGeometry(4, 0.1, 9.6),
      tm(TX.paving, 1.6, { roughness: 0.8 }),
    );
    put(g, walk, 0, 0.1, BZ + BD / 2 + 5);
    walk.receiveShadow = true;
    const lawn = (x, z, w, d) => {
      const l = new THREE8.Mesh(
        new THREE8.PlaneGeometry(w, d),
        tm(TX.lawn, 0.5, { bumpScale: 1 }),
      );
      l.rotation.x = -Math.PI / 2;
      l.position.set(x, 0.07, z);
      l.receiveShadow = true;
      g.add(l);
    };
    lawn(-6.4, 9, 7, 8);
    lawn(6.2, 9.8, 5, 6);
    lawn(-9, -3.8, 4, 15);
    lawn(9.2, -9.6, 3, 4);
    [
      [-9.3, 1.5, 0.95],
      [9.3, 2, 0.9],
      [-9.4, -10.5, 1.15],
      [9.6, -11, 1],
    ].forEach(([x, z, k], n) => {
      const t = B.makeTree(k, n + 21, 5935168);
      t.position.set(x, 0, z);
      g.add(t);
    });
    const hedge = mat(5143090, { flatShading: true });
    [
      [-3.2, 8.2, 5, 0.9],
      [3.2, 8.2, 5, 0.9],
    ].forEach(([x, z, w, d]) => {
      const h = new THREE8.Mesh(new THREE8.BoxGeometry(w, 0.9, d), hedge);
      h.position.set(x, 0.5, z);
      shadowAll(h);
      g.add(h);
    });
    B.addFlowers(g, -7, 11.5, 4, 1.4, 40);
    B.addFlowers(g, 6, 11.8, 3.6, 1.4, 34);
    const car = B.makeCar(14277081);
    put(g, car, 9.2, 0, 5.4, Math.PI / 2);
    put(g, B.makeCar(2846643), 9.2, 0, -1.6, Math.PI / 2 + 0.05);
    L7.lampMat = new THREE8.MeshStandardMaterial({
      color: 16774102,
      emissive: 16761963,
      emissiveIntensity: 0,
    });
    [
      [-2.6, 8.8],
      [2.6, 8.8],
      [-2.6, 12],
      [2.6, 12],
      [-6.8, 3],
      [-6.8, -2],
    ].forEach(([x, z]) => {
      const p = new THREE8.Mesh(
        new THREE8.CylinderGeometry(0.05, 0.06, 0.9, 6),
        mat(2829616),
      );
      p.position.set(x, 0.45, z);
      const bl = new THREE8.Mesh(
        new THREE8.SphereGeometry(0.17, 10, 8),
        L7.lampMat,
      );
      bl.position.set(x, 0.98, z);
      g.add(p, bl);
    });
    put(g, makeBench(), 6.4, 0.1, 9.2, Math.PI);
    put(g, makeBench(), -6.4, 0.1, 9.2, Math.PI);
    const bike = new THREE8.Mesh(
      new THREE8.TorusGeometry(0.33, 0.03, 6, 14),
      mat(2829616),
    );
    bike.position.set(-5.3, 0.4, 5.6);
    g.add(bike);
    const fl = B.makeFlag(15902976);
    put(g, fl.group, 5.2, 0, 3.4);
    flags.push(fl);
    const sp = new Sprinkler(-6, 10.5, 0.4);
    g.add(sp.group);
    EX.sprinklers.push(sp);
    addWalker(
      g,
      { shirt: 14240367, hat: null, vest: false, scale: 1.45, skin: 15319196 },
      [V2(0, 0.1, 13), V2(0, 0.1, 6), V2(1.6, 0.1, 5.4), V2(0, 0.1, 13)],
      { speed: 1, pause: 2.6, action: "look" },
    );
    addWalker(
      g,
      { shirt: 3903446, hat: null, vest: false, scale: 0.95, pants: 3817312 },
      [V2(-1.2, 0.1, 6.4), V2(1.2, 0.1, 12), V2(-4, 0.1, 10.2)],
      { speed: 1.7, pause: 1 },
    );
    addWalker(
      g,
      { shirt: 8015817, hat: null, vest: false, scale: 1.45, pants: 5593696 },
      [V2(8.6, 0.1, 9.4), V2(8.6, 0.1, 9.4)],
      { speed: 1, pause: 99, action: "look" },
    );
    [
      [-5.5, 6.5, 16753994],
      [4, 10, 16052432],
      [-8, 11, 16743080],
    ].forEach(([x, z, c]) => {
      const bf = new Butterfly(x, z, c);
      g.add(bf.g);
      EX.butterflies.push(bf);
    });
    EX.smokers.push({
      obj: b,
      y: b.userData.top + 2.2,
      col: 15263976,
      every: 0.7,
      acc: 0,
    });
  }
  const diggers = [],
    trucks = [];
  const bay = { busy: false };
  function onModels(M) {
    const dust = (v, y, n = 3, sp = 1.2) => spawnDust(v.clone().setY(y), n, sp);
    const d1 = new Digger(M.excavator.scene, {
      pos: V2(-7.2, 0, -0.5),
      digAt: V2(0.4, 0, 0),
      dumpAt: V2(-7, 0, -6.8),
      scale: 0.6,
      k: 1,
      up: 0.15,
      digY: -0.6,
      dumpY: 1.5,
      phase: 0.1,
    });
    d1.onDig = (v) => dust(v, -0.2);
    d1.onDump = (v, y) => {
      spawnChunks(v.clone().add(V2(0, -0.6, 0)), y, 14);
      dust(v, y, 2, 1);
      S.l2.depth = Math.min(1.5, S.l2.depth + 0.12);
      S.l2.pile.scale.setScalar(Math.min(1.2, S.l2.pile.scale.x + 0.02));
    };
    G(1).add(d1.wrap);
    const d2 = new Digger(M.excavator.scene, {
      pos: V2(0.8, 0, -4.5),
      digAt: V2(-2.2, 0, -7.4),
      dumpAt: V2(4.2, 0, 1.5),
      scale: 0.6,
      k: 0.6,
      up: 0.4,
      digY: 0.5,
      dumpY: 2,
      phase: 0.5,
    });
    d2.onDig = (v) => dust(v, 0.4);
    d2.onDump = (v, y) => {
      spawnChunks(v.clone().add(V2(0, -0.6, 0)), y, 14);
      dust(v, y, 2, 1);
      const t = trucks.find((t2) => t2.state === "loading");
      if (t) {
        t.fill = Math.min(1, t.fill + 0.34);
        L3.pile.scale.y = Math.max(0.7, L3.pile.scale.y - 0.05);
      }
    };
    G(2).add(d2.wrap);
    const d3 = new Digger(M.excavator.scene, {
      pos: V2(-3.2, 0, -4.4),
      digAt: V2(-7.4, 0, -7.4),
      dumpAt: V2(3.4, 0, -1.4),
      scale: 0.6,
      k: 0.7,
      up: 0.3,
      digY: 0.4,
      dumpY: 1.6,
      phase: 0.3,
    });
    d3.onDig = (v) => dust(v, 0.3);
    d3.onDump = (v, y) => {
      spawnChunks(v.clone().add(V2(0, -0.6, 0)), y, 14, 11051669);
      dust(v, y, 2, 1);
    };
    G(3).add(d3.wrap);
    const d4 = new Digger(M.excavator.scene, {
      pos: V2(-5.4, 0, 9.6),
      digAt: V2(-3.2, 0, 4.6),
      dumpAt: V2(-8, 0, 8.4),
      scale: 0.6,
      k: 0.9,
      up: 0.2,
      digY: -1,
      dumpY: 1.4,
      phase: 0.6,
    });
    d4.onDig = (v) => dust(v, -0.8, 3);
    d4.onDump = (v, y) => {
      spawnChunks(v.clone().add(V2(0, -0.6, 0)), y, 12);
      dust(v, y, 2, 1);
    };
    G(4).add(d4.wrap);
    diggers.push(d1, d2, d3, d4);
    const X = lots[2].x;
    const A = new THREE8.CatmullRomCurve3(
      [
        [X + 90, NEAR],
        [X + 40, NEAR],
        [X + 16, NEAR],
        [X + 11.5, NEAR - 0.6],
        [X + 8.4, 19.4],
        [X + 7.5, 14.5],
        [X + 7.3, 7.5],
        [X + 5.6, 3.6],
        [X + 2.8, 1.5],
        [X + 0.6, 1.4],
      ].map(([x, z]) => V2(x, 0, z)),
      false,
      "centripetal",
    );
    const Bc = new THREE8.CatmullRomCurve3(
      [
        [X + 0.6, 1.4],
        [X - 3, 1.6],
        [X - 6.2, 4.2],
        [X - 7.6, 9],
        [X - 7.6, 14.5],
        [X - 8.2, 19.2],
        [X - 11, NEAR - 0.4],
        [X - 16, NEAR],
        [X - 40, NEAR],
        [X - 160, NEAR],
      ].map(([x, z]) => V2(x, 0, z)),
      false,
      "centripetal",
    );
    [0, 1].forEach((n) => {
      const w = new THREE8.Group(),
        tmod = M.truck.scene.clone(true);
      tmod.rotation.y = Math.PI / 2;
      shadowAll(tmod, true, false);
      tmod.traverse((o) => {
        if (o.isMesh && o.material) o.material.envMapIntensity = 0.9;
      });
      w.add(tmod);
      const lm = new THREE8.Mesh(
        blob(1, 1, 2, 4),
        mat(8018492, { flatShading: true }),
      );
      lm.position.set(2.3, 2, 0);
      lm.scale.set(2.2, 1e-3, 0.95);
      lm.visible = false;
      tmod.add(lm);
      scene.add(w);
      w.visible = false;
      trucks.push({
        w,
        lm,
        A,
        B: Bc,
        lenA: A.getLength(),
        lenB: Bc.getLength(),
        state: "away",
        u: 0,
        fill: 0,
        shown: 0,
        wait: 1 + n * 7,
      });
    });
    ctx.trucks = trucks;
  }
  const sm = (t) => smooth(t);
  function update(dt, time, P, ready) {
    {
      const hp = P[0],
        ap = 0.25 + 0.75 * hp,
        p = ap * 2.4,
        L1 = S.l1;
      L1.stakes.forEach((s, i) => {
        const f = sm((p - i * 0.06) / 0.35);
        s.scale.y = Math.max(1e-3, f);
        s.visible = f > 2e-3;
      });
      L1.strings.forEach((s, i) => {
        const f = sm((p - 0.55 - i * 0.16) / 0.4);
        s.scale.x = Math.max(1e-3, f);
        s.visible = f > 2e-3;
      });
      const gf = sm((hp * 2.4 - 1.2) / 0.9);
      L1.ghost.visible = gf > 2e-3;
      L1.ghost.scale.y = Math.max(1e-3, gf);
      const cf = sm((hp * 2.4) / 1.4);
      if (cf !== L1.lastCf) {
        L1.lastCf = cf;
        const m4 = new THREE8.Matrix4(),
          s3 = new THREE8.Vector3();
        L1.tb.forEach(([x, z, s, r], i) => {
          const ss = s * (1 - 0.8 * cf);
          m4.makeRotationY(r)
            .scale(s3.set(ss, ss, ss))
            .setPosition(x, 0, z);
          L1.tufts.setMatrixAt(i, m4);
        });
        L1.tufts.instanceMatrix.needsUpdate = true;
      }
      L1.bushes.forEach((b, i) => {
        const f = 1 - sm((hp * 2.4 - 0.2 - i * 0.12) / 0.5);
        b.scale.setScalar(Math.max(1e-3, f));
        b.visible = f > 0.01;
      });
      L1.falling.forEach((f, i) => {
        const a = sm((hp * 2.4 - 0.3 - i * 0.35) / 0.5);
        f.tr.rotation.z = a * f.dir * 1.5;
        f.tr.rotation.x = a * 0.15;
        const gone = sm((hp * 2.4 - 1.1 - i * 0.2) / 0.5);
        f.tr.scale.setScalar(Math.max(1e-3, 1 - gone));
        f.tr.visible = gone < 0.98;
      });
    }
    {
      const L = S.l5;
      L.t = (L.t + dt * (0.8 + 0.9 * P[4])) % 30;
      const t = L.t;
      L.segs.forEach((s, i) => {
        const f = sm((t - 2 - i * 2.2) / 1.6);
        s.scale.x = Math.max(1e-3, f);
        s.visible = f > 2e-3;
      });
      const cf = sm((t - 17.5) / 7.5),
        rs = 1 - sm((t - 28.5) / 1.2);
      L.cover.scale.x = Math.max(1e-3, cf * rs * (t < 28.5 ? 1 : 1));
      L.cover.position.x =
        TRENCH.x - (TRENCH.w * (1 - Math.max(1e-3, cf * rs))) / 2;
      L.segs.forEach((s) => {
        if (t > 28.5) s.visible = false;
      });
    }
    {
      const L = S.l6;
      L.t = (L.t + dt * (0.8 + 1.4 * P[5])) % 32;
      const u = L.t,
        fall = 1 - sm((u - 29.5) / 2);
      let top = -1;
      L.floors.forEach((f, k) => {
        const st = 1.2 + k * 5.2,
          s = sm((u - st) / 3.4) * fall,
          sl = sm((u - st - 3) / 1) * fall;
        f.userData.cols.scale.y = Math.max(1e-3, s);
        f.userData.cols.visible = s > 3e-3;
        f.userData.slab.scale.y = Math.max(1e-3, sl);
        f.userData.slab.visible = sl > 3e-3;
        f.userData.scaf.forEach((m) => {
          m.visible = s > 3e-3;
          m.scale.y = Math.max(1e-3, s) * (f.userData.H / 3.2);
        });
        f.userData.rebar.visible = false;
        if (sl > 0.99) top = k;
      });
      if (top >= 0 && u < 29.5) L.floors[top].userData.rebar.visible = true;
      L.crane.update(time, P[5]);
      L.mixer.drum.rotation.x += dt * (1.4 + P[5]);
      if (Math.random() < 0.03) {
        L.mixer.group.getWorldPosition(_v);
        spawnSmoke(_v.setY(1.8), 8947848, 0.14, 1, 1.6);
      }
    }
    {
      const L = S.l4,
        r = L.roller,
        sp = 2.5 + 2 * P[3];
      const lanes = 7,
        laneX0 = -7.2,
        laneDX = 2.4;
      if (L.pause > 0) {
        L.pause -= dt;
        if (L.pause <= 0) {
          L.dir *= -1;
          L.lane++;
          if (L.lane >= lanes) {
            L.lane = 0;
            L.fade = 0;
          }
        }
      } else {
        L.rz += L.dir * sp * dt;
        if (L.rz > 9 || L.rz < -10) {
          L.rz = clamp(L.rz, -10, 9);
          L.pause = 0.5;
        }
      }
      const tx = laneX0 + L.lane * laneDX;
      r.group.position.x += (tx - r.group.position.x) * Math.min(1, dt * 3);
      r.group.position.z = L.rz;
      r.group.rotation.y = L.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
      r.drums.forEach((d) => (d.rotation.z -= sp * dt * 1.1));
      r.beacon.material.emissiveIntensity =
        0.3 + 1.7 * Math.max(0, Math.sin(time * 6));
      L.paint += dt;
      if (L.paint > 0.05 && L.pause <= 0) {
        L.paint = 0;
        const cx = L.cx,
          px = ((r.group.position.x + 9.25) / 18.5) * 256,
          py = ((L.rz - 1 + 11) / 22) * 300;
        cx.fillStyle = "rgba(58,52,44,0.22)";
        cx.fillRect(px - 17, py - 9, 34, 18);
        L.tex.needsUpdate = true;
      }
      if (L.fade < 1 && L.lane === 0) {
        L.fade = Math.min(1, L.fade + dt / 2);
        L.comp.material.opacity = 1 - (1 - L.fade) * 0;
      }
      if (L.lane === 0 && L.fade === 0) {
        L.cx.clearRect(0, 0, 256, 300);
        L.tex.needsUpdate = true;
        L.fade = 1e-3;
      }
      if (Math.random() < 0.16) {
        r.group.getWorldPosition(_v);
        spawnDust(_v.setY(0.25), 1, 1.2);
      }
    }
    if (ready) {
      smokeAcc += dt;
      diggers[0].update(dt, 0.75 + 0.9 * P[1], time);
      S.l2.floor.position.y = -S.l2.depth;
      if (S.l2.pile.scale.x > 1) S.l2.pile.scale.multiplyScalar(1 - dt * 0.02);
      S.l2.depth = Math.max(0.6, S.l2.depth - dt * 0.012);
      const loading = trucks.some((t) => t.state === "loading");
      diggers[1].swingK = lerp(
        diggers[1].swingK,
        loading ? 1 : 0.2,
        Math.min(1, dt * 2),
      );
      diggers[1].update(dt, 0.75 + 0.9 * P[2], time);
      diggers[2].update(dt, 0.75 + 0.9 * P[3], time);
      diggers[3].update(dt, 0.75 + 0.9 * P[4], time);
      if (smokeAcc > 0.1) {
        smokeAcc = 0;
        diggers.forEach((d) =>
          d.exhaust.forEach((e, k) => {
            if (k === 0 || Math.random() < 0.4) {
              e.getWorldPosition(_v);
              spawnSmoke(_v, 3881787, 0.14, 1.6, 1.9);
            }
          }),
        );
      }
      if (L3.guard) L3.guard.moving = false;
      if (L3.waver) L3.waver.moving = false;
      trucks.forEach((T) => {
        T.shown += (T.fill - T.shown) * Math.min(1, dt * 2.5);
        T.lm.visible = T.shown > 0.02;
        T.lm.scale.y = Math.max(1e-3, T.shown);
        const place = (curve, u) => {
          const pt = curve.getPointAt(clamp01(u)),
            tg = curve.getTangentAt(clamp01(u));
          T.w.position.set(pt.x, 0.05, pt.z);
          T.w.rotation.y = Math.atan2(tg.x, tg.z);
        };
        if (T.state === "away") {
          T.wait -= dt;
          if (T.wait <= 0 && !bay.busy) {
            T.state = "in";
            bay.busy = true;
            T.u = 0;
            T.fill = 0;
            T.shown = 0;
            T.w.visible = true;
          }
        } else if (T.state === "in") {
          const remain = 1 - T.u,
            sp =
              Math.min(11, 2.2 + remain * T.lenA * 0.5) *
              (0.8 + 0.2 * Math.min(1, T.u * 20));
          T.u = Math.min(1, T.u + (sp * dt) / T.lenA);
          place(T.A, T.u);
          if (T.u > 0.55 && Math.random() < 0.3)
            spawnDust(T.w.position.clone().add(V2(0, 0.3, 0)), 1, 0.7);
          if (T.u >= 0.995) T.state = "loading";
        } else if (T.state === "loading") {
          if (T.fill >= 0.99 && T.shown > 0.95) {
            T.state = "out";
            T.u = 0;
          }
        } else if (T.state === "out") {
          const sp = Math.min(12, 2 + T.u * T.lenB * 1.2);
          T.u = Math.min(1, T.u + (sp * dt) / T.lenB);
          place(T.B, T.u);
          if (T.u > 0.3) bay.busy = false;
          if (T.u < 0.5 && Math.random() < 0.3)
            spawnDust(T.w.position.clone().add(V2(0, 0.3, 0)), 1, 0.7);
          if (T.u >= 1) {
            T.state = "away";
            T.wait = 3 + Math.random() * 3;
            T.w.visible = false;
            T.fill = 0;
            T.shown = 0;
          }
        }
      });
      if (!trucks.some((t) => t.state !== "away") && L3.pile.scale.y < 1)
        L3.pile.scale.y = Math.min(1, L3.pile.scale.y + dt * 0.03);
    }
    {
      const p = sm((P[6] * 2.4) / 1.2),
        L = S.l7;
      L.b.userData.facadeMat.emissiveIntensity = 0.15 + 1.5 * p;
      L.b.userData.shopGlass.emissiveIntensity = 0.1 + 1.4 * p;
      L.lampMat.emissiveIntensity = 3 * sm((P[6] * 2.4 - 0.4) / 0.6);
    }
  }
  const _v = new THREE8.Vector3();
  let smokeAcc = 0;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  return { onModels, update };
}

// src/engine/world.js
var LOT_W = 22;
var LOT_D = 26;
var STEP = 25.5;
var NLOT = 7;
var HAZE = 13884904;
var V = (x, y, z) => new THREE9.Vector3(x, y, z);
function createWorld({
  canvas,
  modelUrls,
  cityUrl,
  loadModel,
  onProgress,
  onReady,
  onError,
  onFrame,
}) {
  const renderer = new THREE9.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE9.SRGBColorSpace;
  renderer.toneMapping = THREE9.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE9.PCFSoftShadowMap;
  const scene = new THREE9.Scene();
  scene.fog = new THREE9.Fog(HAZE, 200, 1400);
  const pmrem = new THREE9.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE9.PerspectiveCamera(34, 1, 8, 2600);
  let touch = false,
    active = null,
    W = 1,
    H = 1,
    time = 0,
    ready = false,
    disposed = false;
  const small = () => touch || W < 700;
  const mobileMQ =
    typeof matchMedia === "function" && matchMedia("(max-width:760px)").matches;
  const loader = new GLTFLoader();
  // kompresovani modeli (gltf-transform meshopt) se dekodiraju ovde
  loader.setMeshoptDecoder(MeshoptDecoder);
  const load =
    loadModel ||
    ((url) => new Promise((res, rej) => loader.load(url, res, void 0, rej)));
  const progress = {};
  const names = Object.keys(modelUrls);
  const track = (n, p) => {
    progress[n] = p;
    onProgress &&
      onProgress(
        names.reduce((a, k) => a + (progress[k] || 0), 0) / names.length,
      );
  };
  const modelsP = Promise.all(
    names.map((n) =>
      load(modelUrls[n]).then((r) => {
        track(n, 1);
        return r;
      }),
    ),
  );
  const cityP = cityUrl
    ? load(cityUrl).catch((e) => {
        console.warn("city", e);
        return null;
      })
    : Promise.resolve(null);
  const SUN = V(-0.5, 0.62, 0.42).normalize();
  const skyU = {
    top: { value: new THREE9.Color("#3f86d4") },
    mid: { value: new THREE9.Color("#9cc6ea") },
    hor: { value: new THREE9.Color("#e2e8ee") },
    sunDir: { value: SUN },
    t: { value: 0 },
  };
  const sky = new THREE9.Mesh(
    new THREE9.SphereGeometry(1800, 32, 20),
    new THREE9.ShaderMaterial({
      side: THREE9.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: skyU,
      vertexShader:
        "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sunDir; uniform float t; varying vec3 vP;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return v; }
      void main(){
        vec3 d = normalize(vP); float h = clamp(d.y,0.0,1.0);
        vec3 c = mix(hor, mid, smoothstep(0.0,0.2,h)); c = mix(c, top, smoothstep(0.15,0.8,h));
        vec2 uv = d.xz/(d.y+0.22)*0.9 + vec2(t*0.006, t*0.002);
        float n = fbm(uv*1.4); float n2 = fbm(uv*3.1+4.0);
        float cl = smoothstep(0.46,0.78,n) * smoothstep(0.015,0.2,h);
        vec3 cc = mix(vec3(0.62,0.67,0.75), vec3(1.0,1.0,0.99), smoothstep(0.35,0.9,n2+n*0.4));
        c = mix(c, cc, cl*0.9);
        float s = max(dot(d, sunDir),0.0); c += vec3(1.0,0.92,0.75)*(pow(s,600.0)*1.5 + pow(s,8.0)*0.1)*(1.0-cl*0.8);
        gl_FragColor = vec4(c,1.0); }`,
    }),
  );
  sky.renderOrder = -10;
  scene.add(sky);
  scene.add(new THREE9.HemisphereLight(14412287, 9075292, 0.55));
  const sun = new THREE9.DirectionalLight(16773336, 2.4);
  sun.position.copy(SUN).multiplyScalar(160);
  sun.castShadow = true;
  const smap = mobileMQ ? 2048 : 4096;
  sun.shadow.mapSize.set(smap, smap);
  Object.assign(sun.shadow.camera, {
    left: -108,
    right: 108,
    top: 62,
    bottom: -62,
    near: 20,
    far: 420,
  });
  sun.shadow.bias = -4e-4;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);
  const fill = new THREE9.DirectionalLight(12375039, 0.55);
  fill.position.set(80, 40, 110);
  scene.add(fill);
  const rim = new THREE9.DirectionalLight(16769200, 0.45);
  rim.position.set(-50, 30, -100);
  scene.add(rim);
  const lots = Array.from({ length: NLOT }, (_, i) => ({
    i,
    x: (i - 3) * STEP,
    group: new THREE9.Group(),
    p: 0,
    hl: null,
  }));
  lots.forEach((l) => {
    l.group.position.x = l.x;
    scene.add(l.group);
  });
  const TX = buildTextures();
  const variant = (t) => {
    const m = t.map.clone(),
      b = t.bump.clone();
    m.needsUpdate = b.needsUpdate = true;
    return { map: m, bump: b };
  };
  const tm = (t, rep, o) => texMat(variant(t), rep, o);
  const holeShape = (x0, x1, z0, z1) => {
    const s = new THREE9.Shape();
    s.moveTo(x0, -z0);
    s.lineTo(x1, -z0);
    s.lineTo(x1, -z1);
    s.lineTo(x0, -z1);
    s.lineTo(x0, -z0);
    lots.forEach((l) => {
      const h = new THREE9.Path(),
        a = l.x - LOT_W / 2,
        b = l.x + LOT_W / 2;
      h.moveTo(a, LOT_D / 2);
      h.lineTo(a, -LOT_D / 2);
      h.lineTo(b, -LOT_D / 2);
      h.lineTo(b, LOT_D / 2);
      h.lineTo(a, LOT_D / 2);
      s.holes.push(h);
    });
    return s;
  };
  const plane = (x0, x1, z0, z1, mt, y) => {
    const g = new THREE9.ShapeGeometry(holeShape(x0, x1, z0, z1));
    g.rotateX(-Math.PI / 2);
    const m = new THREE9.Mesh(g, mt);
    m.position.y = y;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  plane(-1600, 1600, -900, 400, tm(TX.grass, 1 / 9, { bumpScale: 1.4 }), -0.04);
  plane(
    -900,
    900,
    -24,
    15,
    tm(TX.paving, 1 / 3, { bumpScale: 0.5, roughness: 0.85 }),
    0.01,
  );
  const PIT = { x: 2.2, z: 0, w: 9, d: 9 };
  function lotBlock(l, topTex, holes = [], repeat = 1 / 5.5) {
    const s = new THREE9.Shape();
    s.moveTo(-LOT_W / 2, -LOT_D / 2);
    s.lineTo(LOT_W / 2, -LOT_D / 2);
    s.lineTo(LOT_W / 2, LOT_D / 2);
    s.lineTo(-LOT_W / 2, LOT_D / 2);
    s.lineTo(-LOT_W / 2, -LOT_D / 2);
    holes.forEach(({ x, z, w, d }) => {
      const h = new THREE9.Path();
      h.moveTo(x - w / 2, -z - d / 2);
      h.lineTo(x - w / 2, -z + d / 2);
      h.lineTo(x + w / 2, -z + d / 2);
      h.lineTo(x + w / 2, -z - d / 2);
      h.lineTo(x - w / 2, -z - d / 2);
      s.holes.push(h);
    });
    const g = new THREE9.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -2.95, 0);
    const m = new THREE9.Mesh(g, [
      tm(topTex, repeat, { bumpScale: 1.8 }),
      tm(TX.dirtDark, 1 / 4, { bumpScale: 2 }),
    ]);
    m.receiveShadow = true;
    l.group.add(m);
    const curb = mat(14275527);
    [
      [0, LOT_D / 2, LOT_W + 0.4, 0.4],
      [0, -LOT_D / 2, LOT_W + 0.4, 0.4],
      [LOT_W / 2, 0, 0.4, LOT_D],
      [-LOT_W / 2, 0, 0.4, LOT_D],
    ].forEach(([x, z, w, d]) => {
      const c = new THREE9.Mesh(new THREE9.BoxGeometry(w, 0.22, d), curb);
      c.position.set(x, 0.11, z);
      c.receiveShadow = c.castShadow = true;
      l.group.add(c);
    });
    const hl = new THREE9.MeshBasicMaterial({
      color: 15902976,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
    });
    [
      [0, LOT_D / 2, LOT_W + 0.8, 0.7],
      [0, -LOT_D / 2, LOT_W + 0.8, 0.7],
      [LOT_W / 2, 0, 0.7, LOT_D + 0.7],
      [-LOT_W / 2, 0, 0.7, LOT_D + 0.7],
    ].forEach(([x, z, w, d]) => {
      const c = new THREE9.Mesh(new THREE9.BoxGeometry(w, 0.06, d), hl);
      c.position.set(x, 0.26, z);
      l.group.add(c);
    });
    l.hl = hl;
  }
  const TRENCH = { x: 0, z: 4.6, w: 19, d: 3 };
  lotBlock(lots[0], TX.meadow);
  lotBlock(lots[1], TX.dirt, [PIT]);
  lotBlock(lots[2], TX.packed);
  lotBlock(lots[3], TX.gravel, [], 1 / 4);
  lotBlock(lots[4], TX.dirtDark, [TRENCH]);
  lotBlock(lots[5], TX.concrete, [], 1 / 5);
  lotBlock(lots[6], TX.paving, [], 1 / 3);
  const ROAD_Z = 21.5,
    NEAR = 23.4,
    FAR = 19.6,
    WALK_Z = 15.2;
  const roadMat = tm(TX.asphalt, 1, { roughness: 0.92, bumpScale: 0.6 });
  [roadMat.map, roadMat.bumpMap].forEach((t) =>
    t.repeat.set(1800 / 5, 8.6 / 5),
  );
  const road = new THREE9.Mesh(new THREE9.PlaneGeometry(1800, 8.6), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, ROAD_Z);
  road.receiveShadow = true;
  scene.add(road);
  [
    [WALK_Z, 2.4],
    [ROAD_Z + 7.2, 2.6],
  ].forEach(([z, d]) => {
    const pm = tm(TX.paving, 1, { roughness: 0.85, bumpScale: 0.5 });
    [pm.map, pm.bumpMap].forEach((t) => t.repeat.set(1800 / 2.6, d / 2.6));
    const w = new THREE9.Mesh(new THREE9.BoxGeometry(1800, 0.2, d), pm);
    w.position.set(0, 0.1, z);
    w.receiveShadow = true;
    scene.add(w);
  });
  [-3.9, 3.9].forEach((dz) => {
    const e = new THREE9.Mesh(
      new THREE9.PlaneGeometry(1800, 0.14),
      new THREE9.MeshBasicMaterial({
        color: 15328730,
        transparent: true,
        opacity: 0.8,
      }),
    );
    e.rotation.x = -Math.PI / 2;
    e.position.set(0, 0.055, ROAD_Z + dz);
    scene.add(e);
  });
  const dash = new THREE9.InstancedMesh(
    new THREE9.BoxGeometry(3, 0.03, 0.2),
    new THREE9.MeshBasicMaterial({ color: 16052712 }),
    220,
  );
  {
    const m = new THREE9.Matrix4();
    for (let i = 0; i < 220; i++) {
      m.makeTranslation(-570 + i * 5.2, 0.06, ROAD_Z);
      dash.setMatrixAt(i, m);
    }
    scene.add(dash);
  }
  {
    const zb = new THREE9.InstancedMesh(
        new THREE9.BoxGeometry(0.5, 0.03, 8),
        new THREE9.MeshBasicMaterial({ color: 16052712 }),
        9,
      ),
      m = new THREE9.Matrix4();
    const cx = (6 * STEP) / 2 - 12.75 + 12.75;
    for (let i = 0; i < 9; i++) {
      m.makeTranslation(-1.5 * STEP - 12.75 + 6 + (i - 4) * 1, 0.06, ROAD_Z);
      zb.setMatrixAt(i, m);
    }
    void cx;
    scene.add(zb);
  }
  const lampMat = new THREE9.MeshStandardMaterial({
    color: 16774876,
    emissive: 16761963,
    emissiveIntensity: 0.15,
  });
  for (let x = -230; x <= 230; x += 25.5) {
    const l = makeLamp(lampMat);
    l.position.set(x + 12.7, 0, ROAD_Z + 8.4);
    l.rotation.y = Math.PI / 2;
    scene.add(l);
  }
  const driveway = (lot, lx, col = 10519651) => {
    const d = new THREE9.Mesh(new THREE9.BoxGeometry(4.2, 0.232, 4), mat(col));
    d.position.set(lot.x + lx, 0.116, 14.8);
    d.receiveShadow = true;
    scene.add(d);
  };
  lots.forEach((l, i) => driveway(l, 7.5, i < 4 ? 10519651 : 12235686));
  const tl = makeTrafficLight();
  tl.position.set(-1.5 * STEP - 12.75 + 6 - 5.2, 0.2, WALK_Z + 1.3);
  tl.rotation.y = -Math.PI / 2;
  scene.add(tl);
  const bs = makeBusStop();
  bs.position.set(2 * STEP + 3, 0.2, WALK_Z + 0.3);
  bs.rotation.y = 0;
  scene.add(bs);
  [
    [-2 * STEP - 2, 0.3],
    [STEP * 1.5, 0.3],
  ].forEach(([x]) => {
    const b = makeBench();
    b.position.set(x, 0.2, WALK_Z + 0.6);
    scene.add(b);
  });
  const city = makeCityBlocks({ zr: 4 });
  city.group.name = "blocks";
  scene.add(city.group);
  {
    const pts = [],
      { STR, W: SW, z0, xr, zr } = city;
    for (let ix = -xr; ix <= xr; ix++)
      for (let iz = 0; iz < zr; iz++) {
        const bx = ix * STR + STR / 2,
          bz = z0 - iz * STR - STR / 2,
          S = STR - SW;
        for (let k = 0; k < 6; k++) {
          if (Math.random() < 0.45) continue;
          const t = ((k + 0.5) / 6) * S - S / 2;
          const e = pick([
            [t, -S / 2 + 1.2],
            [t, S / 2 - 1.2],
            [-S / 2 + 1.2, t],
            [S / 2 - 1.2, t],
          ]);
          pts.push([bx + e[0], bz + e[1], rnd(0.7, 1.15)]);
        }
      }
    for (let i = 0; i < 46; i++)
      pts.push([rnd(-460, 460), rnd(34, 150), rnd(0.9, 1.5)]);
    for (let i = -4; i <= 3; i++) {
      pts.push([(i + 0.5) * STEP, 14.4, 0.7], [(i + 0.5) * STEP, -17, 0.9]);
    }
    for (let x = -430; x <= 430; x += 14) pts.push([x, -18.4, rnd(0.8, 1.1)]);
    {
      const [cr, tr] = makeTreeField(
        pts.filter(
          ([x, z]) =>
            !(
              z > -14 &&
              z < 14 &&
              lots.some((l) => Math.abs(x - l.x) < LOT_W / 2 + 0.5)
            ),
        ),
      );
      cr.name = "trees";
      tr.name = "trees";
      scene.add(cr, tr);
    }
  }
  {
    const cg = new THREE9.Mesh(
      new THREE9.PlaneGeometry(4e3, 1100),
      mat(10328463, { roughness: 1 }),
    );
    cg.rotation.x = -Math.PI / 2;
    cg.position.set(0, 0, -24 - 550);
    scene.add(cg);
  }
  {
    const bm = new THREE9.Mesh(
      new THREE9.PlaneGeometry(1800, 8),
      mat(4869458, { roughness: 0.95 }),
    );
    bm.rotation.x = -Math.PI / 2;
    bm.position.set(0, 0.04, -20.2);
    scene.add(bm);
  }
  const CH = 110,
    chunks = new THREE9.InstancedMesh(
      new THREE9.IcosahedronGeometry(0.28, 0),
      mat(16777215, { flatShading: true }),
      CH,
    );
  chunks.castShadow = true;
  chunks.frustumCulled = false;
  scene.add(chunks);
  const cd = Array.from({ length: CH }, () => ({
    life: 0,
    p: V(0, 0, 0),
    v: V(0, 0, 0),
    floor: 0,
    s: 1,
  }));
  const DU = 80,
    dust = new THREE9.InstancedMesh(
      new THREE9.IcosahedronGeometry(1, 1),
      new THREE9.MeshStandardMaterial({
        color: 13811615,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        roughness: 1,
      }),
      DU,
    );
  dust.frustumCulled = false;
  scene.add(dust);
  const dd = Array.from({ length: DU }, () => ({
    life: 0,
    p: V(0, 0, 0),
    v: V(0, 0, 0),
    s: 1,
  }));
  const SM = 110,
    smoke = new THREE9.InstancedMesh(
      new THREE9.IcosahedronGeometry(1, 1),
      new THREE9.MeshStandardMaterial({
        color: 16777215,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        roughness: 1,
      }),
      SM,
    );
  smoke.frustumCulled = false;
  scene.add(smoke);
  const sd = Array.from({ length: SM }, () => ({
    life: 0,
    max: 2,
    p: V(0, 0, 0),
    v: V(0, 0, 0),
    s: 1,
  }));
  const ZERO = new THREE9.Matrix4().makeScale(0, 0, 0),
    _c0 = new THREE9.Color(7229492);
  for (let i = 0; i < CH; i++) {
    chunks.setMatrixAt(i, ZERO);
    chunks.setColorAt(i, _c0);
  }
  for (let i = 0; i < DU; i++) dust.setMatrixAt(i, ZERO);
  for (let i = 0; i < SM; i++) {
    smoke.setMatrixAt(i, ZERO);
    smoke.setColorAt(i, _c0);
  }
  let ci = 0,
    di = 0,
    si = 0;
  const _col = new THREE9.Color();
  const spawnChunks = (pos, floorY, n = 12, color = 7229492) => {
    for (let k = 0; k < n; k++) {
      const c = cd[(ci = (ci + 1) % CH)];
      c.life = 1.6;
      c.p.copy(pos).add(V(rnd(-0.6, 0.6), rnd(-0.3, 0.3), rnd(-0.6, 0.6)));
      c.v.set(rnd(-1, 1), rnd(-0.5, 0.8), rnd(-1, 1));
      c.floor = floorY;
      c.s = rnd(0.6, 1.3);
      chunks.setColorAt(ci, _col.set(color).offsetHSL(0, 0, rnd(-0.05, 0.05)));
    }
    chunks.instanceColor.needsUpdate = true;
  };
  const spawnDust = (pos, n = 1, spread = 0.8, color = null) => {
    for (let k = 0; k < n; k++) {
      const d = dd[(di = (di + 1) % DU)];
      d.life = 1.4;
      d.p.copy(pos).add(V(rnd(-spread, spread), 0, rnd(-spread, spread)));
      d.v.set(rnd(-0.4, 0.4), rnd(0.6, 1.2), rnd(-0.4, 0.4));
      d.s = rnd(0.5, 0.9);
    }
  };
  const spawnSmoke = (
    pos,
    col = 5066061,
    s0 = 0.25,
    rise = 1.7,
    life = 2.2,
  ) => {
    const d = sd[(si = (si + 1) % SM)];
    d.life = d.max = life * rnd(0.8, 1.2);
    d.p.copy(pos).add(V(rnd(-0.05, 0.05), 0, rnd(-0.05, 0.05)));
    d.v.set(rnd(0.3, 0.7), rise * rnd(0.8, 1.2), rnd(-0.15, 0.15));
    d.s = s0;
    smoke.setColorAt(si, _col.set(col));
    smoke.instanceColor.needsUpdate = true;
  };
  const _m = new THREE9.Matrix4(),
    _q = new THREE9.Quaternion(),
    _s = new THREE9.Vector3(),
    AX = new THREE9.Vector3(1, 0.4, 0.2).normalize();
  function updateParticles(dt) {
    for (let i = 0; i < CH; i++) {
      const c = cd[i];
      if (c.life <= 0) continue;
      c.life -= dt;
      c.v.y -= 14 * dt;
      c.p.addScaledVector(c.v, dt);
      if (c.p.y < c.floor) {
        c.p.y = c.floor;
        c.v.set(0, 0, 0);
      }
      const s = c.life <= 0 ? 0 : c.s * Math.min(1, c.life * 2.5);
      _m.compose(c.p, _q.setFromAxisAngle(AX, c.life * 4), _s.set(s, s, s));
      chunks.setMatrixAt(i, _m);
    }
    chunks.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < DU; i++) {
      const d = dd[i];
      if (d.life <= 0) continue;
      d.life -= dt;
      d.p.addScaledVector(d.v, dt);
      const age = 1 - d.life / 1.4;
      const s =
        d.life <= 0 ? 0 : d.s * (0.6 + age * 1.8) * Math.min(1, d.life * 1.5);
      _m.compose(d.p, _q.identity(), _s.set(s, s * 0.8, s));
      dust.setMatrixAt(i, _m);
    }
    dust.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < SM; i++) {
      const d = sd[i];
      if (d.life <= 0) continue;
      d.life -= dt;
      d.p.addScaledVector(d.v, dt);
      d.v.x += dt * 0.3;
      const age = 1 - d.life / d.max;
      const sc =
        d.life <= 0 ? 0 : d.s * (1 + age * 4.2) * Math.min(1, d.life * 2.2);
      _m.compose(d.p, _q.identity(), _s.set(sc, sc * 0.9, sc));
      smoke.setMatrixAt(i, _m);
    }
    smoke.instanceMatrix.needsUpdate = true;
  }
  const walkers = [],
    flags = [],
    vehicles = [],
    EX = { sprinklers: [], butterflies: [], smokers: [], lights: [] };
  const addWalker = (parent, opts, pts, wopts) => {
    const p = makePerson(opts);
    const w = new Walker(p, pts, wopts);
    parent.add(p.group);
    walkers.push(w);
    return w;
  };
  const carCols = [
    13777723, 2846643, 15921906, 3882820, 15122746, 4889178, 13093324, 9259972,
  ];
  const traffic = [];
  for (let i = 0; i < 9; i++) {
    const k =
      i % 5 === 3
        ? makeBus(pick([2781109, 14170411]))
        : makeCar(pick(carCols), i % 4 === 2 ? "van" : "car");
    k.position.set(-300 + i * 70 + rnd(-12, 12), 0, FAR);
    scene.add(k);
    traffic.push({ g: k, dir: 1, sp: 8.5 });
  }
  for (let i = 0; i < 8; i++) {
    const k =
      i % 6 === 4
        ? makeBus(15921902)
        : makeCar(pick(carCols), i % 4 === 1 ? "van" : "car");
    k.rotation.y = Math.PI;
    k.position.set(280 - i * 75 + rnd(-12, 12), 0, NEAR);
    scene.add(k);
    traffic.push({ g: k, dir: -1, sp: 7.5 });
  }
  const birds = [];
  for (let i = 0; i < 7; i++) {
    const b = makeBird();
    b.scale.setScalar(0.9);
    scene.add(b);
    birds.push({
      b,
      a: rnd(0, 6),
      r: rnd(60, 140),
      h: rnd(40, 80),
      sp: rnd(0.1, 0.18),
      cx: rnd(-60, 60),
      cz: rnd(-80, -10),
      ph: rnd(0, 6),
    });
  }
  [
    [-110, -30],
    [20, 90],
    [-170, -60],
    [140, 200],
    [60, 10],
  ].forEach(([a, b], i) =>
    addWalker(
      scene,
      {
        shirt: [14240367, 3903446, 8015817, 3903306, 14721072][i],
        hat: null,
        vest: false,
        scale: 1.45,
      },
      [V(a, 0, WALK_Z - 0.4), V(b, 0, WALK_Z - 0.4)],
      { speed: 1.5, pause: 2, loop: false, y: 0.2 },
    ),
  );
  [
    [-90, -140],
    [40, 120],
  ].forEach(([a, b], i) =>
    addWalker(
      scene,
      { shirt: [3108771, 14240367][i], hat: null, vest: false, scale: 1.45 },
      [V(a, 0, ROAD_Z + 7.4), V(b, 0, ROAD_Z + 7.4)],
      { speed: 1.3, pause: 1.5, loop: false, y: 0.2 },
    ),
  );
  const ctx = {
    THREE: THREE9,
    scene,
    lots,
    TX,
    tm,
    variant,
    B: builders_exports,
    walkers,
    addWalker,
    flags,
    spawnChunks,
    spawnDust,
    spawnSmoke,
    EX,
    PIT,
    TRENCH,
    V,
    NEAR,
    FAR,
    ROAD_Z,
    WALK_Z,
    STEP,
    LOT_W,
    LOT_D,
  };
  const L = buildLots(ctx);
  modelsP
    .then((res) => {
      if (disposed) return;
      const M = Object.fromEntries(names.map((n, i) => [n, res[i]]));
      L.onModels(M);
      ready = true;
      onReady && onReady();
    })
    .catch((err) => {
      console.error(err);
      onError && onError(err);
    });
  let dallas = null;
  cityP.then((g) => {
    if (!g || disposed) return;
    const root = new THREE9.Group(),
      S = 0.62;
    root.add(g.scene);
    root.scale.setScalar(S);
    root.position.set(-30, -5, -300);
    const mats = [];
    g.scene.traverse((o) => {
      if (o.isMesh) {
        o.frustumCulled = true;
        o.castShadow = o.receiveShadow = false;
        const m = o.material;
        m.transparent = true;
        m.opacity = 0;
        m.fog = true;
        m.toneMapped = true;
        mats.push(m);
      }
    });
    scene.add(root);
    dallas = { root, mats, t: 0 };
  });
  const cam = { tx: 0, ty: 0, tz: 0, dist: 260, pitch: 0.5, yaw: 0, off: -0.1 },
    goalC = { ...cam },
    par = { x: 0, y: 0, tx: 0, ty: 0 };
  let intro = 0;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  function goal() {
    const aspect = W / H;
    camera.fov = aspect < 0.9 ? 46 : 32;
    const vf = THREE9.MathUtils.degToRad(camera.fov),
      hf = 2 * Math.atan(Math.tan(vf / 2) * aspect),
      fit = (w) => w / 2 / Math.tan(hf / 2);
    if (active == null)
      Object.assign(
        goalC,
        aspect < 0.9
          ? {
              tx: lots[3].x,
              ty: 6,
              tz: 4,
              dist: Math.max(fit(52), 76),
              pitch: 0.4,
              yaw: 0,
              off: -0.15,
            }
          : {
              tx: 0,
              ty: 16,
              tz: -2,
              dist: Math.max(fit(190), 120),
              pitch: 0.25,
              yaw: 0,
              off: -0.13,
            },
      );
    else {
      const l = lots[active];
      const w = small() ? 31 : 46;
      Object.assign(goalC, {
        tx: l.x,
        ty: 0,
        tz: 1,
        dist: Math.max(fit(w), 38),
        pitch: small() ? 0.55 : 0.44,
        yaw: small() ? -0.2 : -0.16 + (active - 3) * 0.035,
        off: small() ? -0.02 : -0.1,
      });
    }
  }
  function applyCam() {
    const io = 1 - ease(intro),
      yaw = cam.yaw + par.x * 0.04 + io * 0.3,
      pitch = cam.pitch + par.y * 0.02 + io * 0.2,
      dist = cam.dist * (1 + io * 0.35),
      cp = Math.cos(pitch);
    camera.position.set(
      cam.tx + dist * Math.sin(yaw) * cp,
      dist * Math.sin(pitch),
      cam.tz + dist * Math.cos(yaw) * cp,
    );
    camera.lookAt(cam.tx, cam.ty, cam.tz);
    camera.setViewOffset(W, H, 0, cam.off * H, W, H);
    camera.updateProjectionMatrix();
    sky.position.copy(camera.position);
  }
  const ray = new THREE9.Raycaster(),
    ndc = new THREE9.Vector2(),
    plane0 = new THREE9.Plane(new THREE9.Vector3(0, 1, 0), 0),
    hit = new THREE9.Vector3();
  function pickLot(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set(
      ((cx - r.left) / r.width) * 2 - 1,
      -((cy - r.top) / r.height) * 2 + 1,
    );
    ray.setFromCamera(ndc, camera);
    for (const y of [6, 0]) {
      plane0.constant = -y;
      if (!ray.ray.intersectPlane(plane0, hit)) continue;
      const i = Math.round(hit.x / STEP) + 3;
      if (
        i >= 0 &&
        i < NLOT &&
        Math.abs(hit.x - lots[i].x) < STEP / 2 &&
        hit.z > -LOT_D / 2 - 3 &&
        hit.z < LOT_D / 2 + 2
      )
        return i;
    }
    return null;
  }
  const _p = new THREE9.Vector3(),
    pins = lots.map(() => ({ x: 0, y: 0, vis: false })),
    PIN_Y = [8, 9, 9, 9, 9, 21, 21];
  const clock = new THREE9.Clock();
  let raf = 0,
    smokeAcc = 0;
  let paused = false;
  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    time += dt;
    skyU.t.value = time;
    if (ready) intro = Math.min(1, intro + dt / 3.6);
    par.x += (par.tx - par.x) * Math.min(1, dt * 3);
    par.y += (par.ty - par.y) * Math.min(1, dt * 3);
    goal();
    const k = 1 - Math.exp(-dt * 2.6);
    for (const key in goalC) cam[key] += (goalC[key] - cam[key]) * k;
    applyCam();
    scene.fog.near = cam.dist * 1.5;
    scene.fog.far = cam.dist * 7.5;
    lots.forEach((l) => {
      const on = l.i === active;
      l.p = clamp01(l.p + (on ? dt / 2.2 : -dt / 1.2));
      l.hl.opacity += ((on ? 0.95 : 0) - l.hl.opacity) * Math.min(1, dt * 6);
    });
    if (dallas && dallas.t < 1) {
      dallas.t = Math.min(1, dallas.t + dt / 1.8);
      dallas.mats.forEach((m) => {
        m.opacity = dallas.t;
        if (dallas.t >= 1) m.transparent = false;
      });
    }
    birds.forEach((b) => {
      b.a += b.sp * dt;
      b.b.position.set(
        b.cx + Math.cos(b.a) * b.r,
        b.h + Math.sin(b.a * 2 + b.ph) * 3,
        b.cz + Math.sin(b.a) * b.r * 0.35,
      );
      b.b.rotation.y = -b.a - Math.PI / 2 + Math.PI;
      flapBird(b.b, time + b.ph);
    });
    traffic.forEach((v) => {
      v.g.position.x += v.dir * v.sp * dt;
      if (v.dir > 0 && v.g.position.x > 330) v.g.position.x = -330 - rnd(0, 40);
      if (v.dir < 0 && v.g.position.x < -330) v.g.position.x = 330 + rnd(0, 40);
    });
    walkers.forEach((w) => w.update(dt));
    flags.forEach((f) => f.update(time));
    EX.butterflies.forEach((b) => b.update(time));
    EX.sprinklers.forEach((sp) => sp.update(time));
    EX.smokers.forEach((sm) => {
      sm.acc += dt;
      if (sm.acc > sm.every) {
        sm.acc = 0;
        sm.obj.getWorldPosition(_p);
        _p.y += sm.y;
        spawnSmoke(_p, sm.col, 0.16, 1.1, 2.4);
      }
    });
    L.update(
      dt,
      time,
      lots.map((l) => l.p),
      ready,
    );
    updateParticles(dt);
    renderer.render(scene, camera);
    lots.forEach((l, i) => {
      l.group.localToWorld(_p.set(0, PIN_Y[i], -1));
      _p.project(camera);
      const x = (_p.x * 0.5 + 0.5) * W,
        y = (-_p.y * 0.5 + 0.5) * H;
      pins[i].x = x;
      pins[i].y = y;
      pins[i].vis = _p.z < 1 && x > -40 && x < W + 40;
    });
    onFrame && onFrame(pins);
  }
  function resize(w, h, isTouch) {
    W = w;
    H = h;
    touch = !!isTouch;
    renderer.setPixelRatio(
      // retina 2x sa antialiasom i senkama = 4x piksela; 1.5x je vizuelno skoro isto
      Math.min(window.devicePixelRatio || 1, small() ? 1.25 : 1.5),
    );
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    goal();
    Object.assign(cam, goalC);
    applyCam();
  }
  raf = requestAnimationFrame(frame);
  return {
    setActive(i) {
      active = i;
    },
    setPointer(nx, ny) {
      par.tx = nx;
      par.ty = ny;
    },
    pick: pickLot,
    resize,
    setPaused(v) {
      v = !!v;
      if (v === paused || disposed) return;
      paused = v;
      if (paused) cancelAnimationFrame(raf);
      else {
        clock.getDelta();
        raf = requestAnimationFrame(frame);
      }
    },
    get ready() {
      return ready;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material)
          (Array.isArray(o.material) ? o.material : [o.material]).forEach(
            (m) => {
              if (m.map) m.map.dispose();
              m.dispose();
            },
          );
      });
      pmrem.dispose();
      renderer.dispose();
    },
  };
}

// src/data/phases.js

export { createWorld };
