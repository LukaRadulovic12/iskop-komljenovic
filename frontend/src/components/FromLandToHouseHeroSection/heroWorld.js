/*
 * FromLandToHouseHeroSection — 3D: pet placeva u pet faza zemljanih radova.
 * Ovaj fajl sadrži 3D svet (three.js) — createWorld().
 * Učitava se dinamički (import()) tek kad je scena potrebna, pa nije u glavnom JS fajlu.
 * Interfejs oko scene je u ../FromLandToHouseShared/LotExplorer.jsx,
 * a tekstovi faza u src/data/fromLandToHouse.js (LOT_PHASES).
 * Modeli: public/models/excavator.glb, truck.glb, hall.glb, house.glb
 */

// src/engine/world.js
import * as THREE7 from "three";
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

// src/engine/excavator.js
import * as THREE4 from "three";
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
      const g = new THREE4.Group();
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
    this.beaconMat = new THREE4.MeshStandardMaterial({
      color: 16747008,
      emissive: 16742912,
      emissiveIntensity: 1,
    });
    const beacon = new THREE4.Mesh(
      new THREE4.SphereGeometry(0.2, 10, 8),
      this.beaconMat,
    );
    beacon.position.set(3.5, 7.2, 2.4);
    this.upper.add(beacon);
    this.exhaust = [
      [-1.58, 7.1, -3.3],
      [0.12, 7.1, -3.3],
    ].map(([x, y, z]) => {
      const o = new THREE4.Object3D();
      o.position.set(x, y, z);
      this.upper.add(o);
      return o;
    });
    root.scale.setScalar(scale);
    this.wrap = new THREE4.Group();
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
    this._v = new THREE4.Vector3();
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

// src/engine/textures.js
import * as THREE5 from "three";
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
  const map = new THREE5.CanvasTexture(cv),
    bump = new THREE5.CanvasTexture(bv);
  for (const t of [map, bump]) {
    t.wrapS = t.wrapT = THREE5.RepeatWrapping;
    t.anisotropy = 8;
  }
  map.colorSpace = THREE5.SRGBColorSpace;
  return { map, bump };
}
function texMat(
  t,
  repeat,
  { bumpScale = 0.9, roughness = 0.95, ...rest } = {},
) {
  t.map.repeat.set(repeat, repeat);
  t.bump.repeat.set(repeat, repeat);
  return new THREE5.MeshStandardMaterial({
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

// src/engine/machines.js
import * as THREE6 from "three";
var UP = new THREE6.Vector3(0, 1, 0);
function lattice2(segs, r, material) {
  const g = new THREE6.CylinderGeometry(1, 1, 1, 5);
  const im = new THREE6.InstancedMesh(g, material, segs.length);
  const m = new THREE6.Matrix4(),
    q = new THREE6.Quaternion(),
    a = new THREE6.Vector3(),
    b = new THREE6.Vector3(),
    mid = new THREE6.Vector3(),
    dir = new THREE6.Vector3();
  segs.forEach(([p, s], i) => {
    a.set(...p);
    b.set(...s);
    dir.subVectors(b, a);
    const len = dir.length();
    mid.addVectors(a, b).multiplyScalar(0.5);
    q.setFromUnitVectors(UP, dir.normalize());
    m.compose(mid, q, new THREE6.Vector3(r, len, r));
    im.setMatrixAt(i, m);
  });
  im.castShadow = true;
  return im;
}
function makeCrane() {
  const g = new THREE6.Group(),
    Y = mat(15902976, { roughness: 0.45, metalness: 0.2 }),
    D = mat(3816770, { roughness: 0.6 }),
    W = mat(13617856, { roughness: 0.9 });
  const H = 26,
    SEC = 2,
    N = H / SEC,
    w = 0.7;
  const base = new THREE6.Mesh(new THREE6.BoxGeometry(4.2, 0.8, 4.2), W);
  base.position.y = 0.4;
  g.add(base);
  [
    [-1.6, -1.6],
    [1.6, -1.6],
    [-1.6, 1.6],
    [1.6, 1.6],
  ].forEach(([x, z]) => {
    const b = new THREE6.Mesh(new THREE6.BoxGeometry(1.1, 0.7, 1.1), W);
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
  const top = new THREE6.Group();
  top.position.y = 0.8 + H;
  g.add(top);
  const slew = new THREE6.Mesh(
    new THREE6.CylinderGeometry(1.1, 1.2, 0.5, 14),
    D,
  );
  slew.position.y = 0.25;
  top.add(slew);
  const cab = new THREE6.Mesh(new THREE6.BoxGeometry(1.6, 1.5, 1.4), Y);
  cab.position.set(1.3, 1.3, 1.05);
  top.add(cab);
  const win = new THREE6.Mesh(
    new THREE6.BoxGeometry(0.05, 0.8, 1),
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
    const b = new THREE6.Mesh(new THREE6.BoxGeometry(1, 1.4, 1.5), D);
    b.position.set(-3.2 - i * 1.05, 1.4, 0);
    top.add(b);
  }
  const tie = new THREE6.MeshStandardMaterial({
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
  const beacon = new THREE6.MeshStandardMaterial({
    color: 16720384,
    emissive: 16720384,
    emissiveIntensity: 1,
  });
  const bl = new THREE6.Mesh(new THREE6.SphereGeometry(0.22, 8, 6), beacon);
  bl.position.set(0, 6.8, 0);
  top.add(bl);
  const trolley = new THREE6.Group();
  trolley.position.y = 0.2;
  top.add(trolley);
  trolley.add(new THREE6.Mesh(new THREE6.BoxGeometry(1.2, 0.35, 1.2), D));
  const cable = new THREE6.Mesh(
    new THREE6.CylinderGeometry(0.035, 0.035, 1, 5),
    tie,
  );
  trolley.add(cable);
  const hook = new THREE6.Group();
  trolley.add(hook);
  hook.add(new THREE6.Mesh(new THREE6.BoxGeometry(0.5, 0.45, 0.5), Y));
  const load = new THREE6.Group();
  hook.add(load);
  const crate = new THREE6.Mesh(
    new THREE6.BoxGeometry(2.2, 1, 1.2),
    mat(12094293, { roughness: 0.8 }),
  );
  crate.position.y = -1.7;
  load.add(crate);
  const blocks = new THREE6.Mesh(
    new THREE6.BoxGeometry(1.9, 0.7, 1),
    mat(10130570, { roughness: 0.9 }),
  );
  blocks.position.y = -1;
  load.add(blocks);
  const slingG = new THREE6.CylinderGeometry(0.02, 0.02, 1.4, 4);
  [
    [-0.9, -0.4],
    [0.9, -0.4],
    [-0.9, 0.4],
    [0.9, 0.4],
  ].forEach(([x, z]) => {
    const s = new THREE6.Mesh(slingG, tie);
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
  const g = new THREE6.Group(),
    wood = mat(11569754);
  const base = new THREE6.Mesh(new THREE6.BoxGeometry(1.2, 0.14, 1), wood);
  base.position.y = 0.07;
  g.add(base);
  for (let k = 0; k < h; k++)
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 3; j++) {
        const c = new THREE6.Mesh(
          new THREE6.BoxGeometry(0.56, 0.42, 0.31),
          mat((i + j + k) % 2 ? 13214570 : 14136962),
        );
        c.position.set((i - 0.5) * 0.58, 0.35 + k * 0.43, (j - 1) * 0.32);
        g.add(c);
      }
  const wrap = new THREE6.Mesh(
    new THREE6.BoxGeometry(1.2, 0.2 + h * 0.43, 1),
    new THREE6.MeshStandardMaterial({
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
var Forklift = class {
  constructor({ ax, bx, z }) {
    const g = new THREE6.Group(),
      Y = mat(15902976, { roughness: 0.4 }),
      D = mat(3422011, { roughness: 0.6 });
    const body = new THREE6.Mesh(new THREE6.BoxGeometry(1.5, 0.9, 2.3), Y);
    body.position.set(0, 0.85, -0.3);
    const cw = new THREE6.Mesh(new THREE6.BoxGeometry(1.5, 0.8, 0.8), D);
    cw.position.set(0, 0.9, -1.5);
    const hood = new THREE6.Mesh(new THREE6.BoxGeometry(1.3, 0.35, 0.9), Y);
    hood.position.set(0, 1.45, -0.9);
    g.add(body, cw, hood);
    [
      [-0.62, 0.4],
      [0.62, 0.4],
      [-0.62, -1.1],
      [0.62, -1.1],
    ].forEach(([x, zz], i) => {
      const w = new THREE6.Mesh(
        new THREE6.CylinderGeometry(
          i < 2 ? 0.42 : 0.36,
          i < 2 ? 0.42 : 0.36,
          0.3,
          14,
        ),
        D,
      );
      w.rotation.z = Math.PI / 2;
      w.position.set(x, i < 2 ? 0.42 : 0.36, zz);
      g.add(w);
    });
    [
      [-0.6, 0.55],
      [0.6, 0.55],
      [-0.6, -0.8],
      [0.6, -0.8],
    ].forEach(([x, zz]) => {
      const p = new THREE6.Mesh(new THREE6.BoxGeometry(0.07, 1.4, 0.07), D);
      p.position.set(x, 2, zz);
      g.add(p);
    });
    const roof = new THREE6.Mesh(new THREE6.BoxGeometry(1.35, 0.07, 1.5), D);
    roof.position.set(0, 2.72, -0.12);
    g.add(roof);
    const seat = new THREE6.Mesh(new THREE6.BoxGeometry(0.6, 0.25, 0.55), D);
    seat.position.set(0, 1.4, -0.35);
    g.add(seat);
    const mast = new THREE6.Group();
    mast.position.set(0, 0, 1);
    g.add(mast);
    [-0.45, 0.45].forEach((x) => {
      const m = new THREE6.Mesh(new THREE6.BoxGeometry(0.12, 2.6, 0.14), D);
      m.position.set(x, 1.3, 0);
      mast.add(m);
    });
    this.carriage = new THREE6.Group();
    this.carriage.position.y = 0.15;
    mast.add(this.carriage);
    [-0.35, 0.35].forEach((x) => {
      const f = new THREE6.Mesh(new THREE6.BoxGeometry(0.16, 0.07, 1.4), D);
      f.position.set(x, 0.05, 0.65);
      this.carriage.add(f);
    });
    const back = new THREE6.Mesh(new THREE6.BoxGeometry(1.1, 0.8, 0.07), D);
    back.position.set(0, 0.45, 0.02);
    this.carriage.add(back);
    this.pallet = makePallet(2);
    this.pallet.position.set(0, 0.2, 0.75);
    this.carriage.add(this.pallet);
    this.pallet.visible = false;
    const dr = makePerson({ shirt: 2976991, scale: 1 });
    dr.group.position.set(0, 1.28, -0.35);
    dr.legs.forEach((l) => (l.rotation.x = -1.35));
    dr.arms.forEach((a) => (a.rotation.x = -0.9));
    g.add(dr.group);
    shadowAll(g);
    g.scale.setScalar(1.2);
    Object.assign(this, { group: g, ax, bx, z, t: 0 });
    g.position.set(ax, 0.05, z);
    this.src = makePallet(2);
    this.src.position.set(bx + 2.25, 0.05, z);
    this.src.rotation.y = Math.PI / 2;
    this.dst = makePallet(1);
    this.dst.position.set(ax - 2.25, 0.05, z);
    this.dst.rotation.y = Math.PI / 2;
    this.extras = [this.src, this.dst];
  }
  update(dt, speed = 1) {
    this.t = (this.t + dt * speed) % 13.2;
    const t = this.t,
      { ax, bx, z } = this,
      g = this.group;
    const ph = [4, 1.4, 1, 4, 1.4, 1.4];
    let k = 0,
      a = t;
    while (a > ph[k]) {
      a -= ph[k];
      k++;
    }
    const u = smooth(a / ph[k]);
    const PI2 = Math.PI / 2;
    let yaw,
      x,
      fork = 0.15,
      carry = false;
    if (k === 0) {
      x = ax + (bx - ax) * u;
      yaw = PI2;
    } else if (k === 1) {
      x = bx;
      yaw = PI2;
      fork = 0.15 + 0.75 * u;
      carry = u > 0.5;
    } else if (k === 2) {
      x = bx;
      yaw = PI2 + Math.PI * u;
      fork = 0.9;
      carry = true;
    } else if (k === 3) {
      x = bx + (ax - bx) * u;
      yaw = -PI2;
      fork = 0.9;
      carry = true;
    } else if (k === 4) {
      x = ax;
      yaw = -PI2;
      fork = 0.9 - 0.75 * u;
      carry = u < 0.5;
    } else {
      x = ax;
      yaw = -PI2 + Math.PI * u;
    }
    g.position.x = x;
    g.rotation.y = yaw;
    this.carriage.position.y = fork;
    this.pallet.visible = carry;
    this.src.visible =
      !(k === 1 && u > 0.5) && k !== 2 && k !== 3 && !(k === 4);
    this.dst.visible = (k === 4 && u > 0.5) || k === 5 || k === 0 || k === 1;
  }
};
function makeMixer() {
  const g = new THREE6.Group(),
    O = mat(14707226, { roughness: 0.45 }),
    D = mat(3422011, { roughness: 0.6 });
  const frame = new THREE6.Mesh(new THREE6.BoxGeometry(2.4, 0.2, 1.1), D);
  frame.position.y = 0.75;
  g.add(frame);
  [-0.65, 0.65].forEach((z) => {
    const w = new THREE6.Mesh(
      new THREE6.CylinderGeometry(0.4, 0.4, 0.18, 14),
      D,
    );
    w.rotation.x = Math.PI / 2;
    w.position.set(-0.2, 0.4, z);
    g.add(w);
  });
  const leg = new THREE6.Mesh(new THREE6.BoxGeometry(0.1, 0.7, 0.1), D);
  leg.position.set(1.15, 0.4, 0);
  g.add(leg);
  const stand = new THREE6.Mesh(new THREE6.BoxGeometry(0.35, 1.4, 0.2), D);
  stand.position.set(0, 1.45, 0);
  g.add(stand);
  const tilt = new THREE6.Group();
  tilt.position.set(0, 1.9, 0);
  tilt.rotation.z = 0.6;
  g.add(tilt);
  const drum = new THREE6.Group();
  tilt.add(drum);
  const cyl = new THREE6.Mesh(
    new THREE6.CylinderGeometry(0.75, 0.62, 0.8, 18),
    O,
  );
  cyl.position.y = 0.3;
  drum.add(cyl);
  const cone = new THREE6.Mesh(
    new THREE6.CylinderGeometry(0.3, 0.75, 0.55, 18),
    O,
  );
  cone.position.y = 0.97;
  drum.add(cone);
  const band = new THREE6.Mesh(
    new THREE6.CylinderGeometry(0.78, 0.78, 0.1, 18),
    D,
  );
  band.position.y = 0.3;
  drum.add(band);
  const vane = new THREE6.Mesh(new THREE6.BoxGeometry(0.06, 0.5, 0.5), D);
  vane.position.y = 0.15;
  vane.rotation.y = 0.5;
  drum.add(vane);
  shadowAll(g);
  return { group: g, drum };
}
var Sprinkler = class {
  constructor(x, z, base = 0) {
    this.x = x;
    this.z = z;
    this.base = base;
    this.N = 46;
    const d = new THREE6.SphereGeometry(0.07, 5, 4);
    this.mesh = new THREE6.InstancedMesh(
      d,
      new THREE6.MeshStandardMaterial({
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
    this.group = new THREE6.Group();
    this.group.add(this.mesh);
    const h = new THREE6.Mesh(
      new THREE6.CylinderGeometry(0.08, 0.1, 0.3, 8),
      mat(2829616),
    );
    h.position.set(x, 0.15, z);
    this.group.add(h);
    this._m = new THREE6.Matrix4();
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
      this._m.scale(new THREE6.Vector3(s, s, s));
      this.mesh.setMatrixAt(i, this._m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
};
var Butterfly = class {
  constructor(cx, cz, color = 16753994) {
    this.g = new THREE6.Group();
    const m = new THREE6.MeshBasicMaterial({ color, side: THREE6.DoubleSide });
    const wg = new THREE6.CircleGeometry(0.22, 8);
    wg.translate(0.2, 0, 0);
    this.l = new THREE6.Mesh(wg, m);
    this.r = new THREE6.Mesh(wg, m);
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
  const g = new THREE6.Group(),
    wood = mat(10978138);
  const top = new THREE6.Mesh(new THREE6.BoxGeometry(2.2, 0.08, 1.3), wood);
  top.position.y = 1;
  g.add(top);
  [
    [-1, -0.55],
    [1, -0.55],
    [-1, 0.55],
    [1, 0.55],
  ].forEach(([x, z]) => {
    const l = new THREE6.Mesh(new THREE6.BoxGeometry(0.08, 1, 0.08), wood);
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
  const bp = new THREE6.Mesh(
    new THREE6.PlaneGeometry(1.9, 1.1),
    new THREE6.MeshStandardMaterial({ map: tex, roughness: 0.8 }),
  );
  bp.rotation.x = -Math.PI / 2;
  bp.position.y = 1.05;
  g.add(bp);
  shadowAll(g);
  return g;
}
function makeRoadSign(text = "RADOVI") {
  const g = new THREE6.Group();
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
  const sign = new THREE6.Mesh(
    new THREE6.PlaneGeometry(1.9, 1.9),
    new THREE6.MeshBasicMaterial({
      map: tex,
      transparent: true,
      side: THREE6.DoubleSide,
    }),
  );
  sign.position.y = 2.7;
  const pole = new THREE6.Mesh(
    new THREE6.CylinderGeometry(0.05, 0.05, 2.7, 6),
    mat(9278361, { metalness: 0.5 }),
  );
  pole.position.y = 1.35;
  const foot = new THREE6.Mesh(
    new THREE6.BoxGeometry(1, 0.12, 0.5),
    mat(2829616),
  );
  foot.position.y = 0.06;
  g.add(sign, pole, foot);
  sign.castShadow = true;
  pole.castShadow = true;
  return g;
}
function makeBBQ() {
  const g = new THREE6.Group(),
    D = mat(2434858, { roughness: 0.5 });
  const b = new THREE6.Mesh(
    new THREE6.SphereGeometry(0.45, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    D,
  );
  b.position.y = 0.95;
  const leg = new THREE6.Mesh(
    new THREE6.CylinderGeometry(0.04, 0.04, 0.95, 6),
    D,
  );
  leg.position.y = 0.48;
  g.add(b, leg);
  shadowAll(g);
  return g;
}

// src/engine/world.js
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
var LOT_W = 22;
var LOT_D = 26;
var STEP = 25.5;
var HORIZON = 15129798;
var V = (x, y, z) => new THREE7.Vector3(x, y, z);
function createWorld({
  canvas,
  modelUrls,
  loadModel,
  onProgress,
  onReady,
  onError,
  onFrame,
}) {
  const renderer = new THREE7.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE7.SRGBColorSpace;
  renderer.toneMapping = THREE7.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE7.PCFSoftShadowMap;
  const scene = new THREE7.Scene();
  scene.fog = new THREE7.Fog(HORIZON, 120, 460);
  const pmrem = new THREE7.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE7.PerspectiveCamera(34, 1, 8, 1800);
  let touch = false,
    active = null,
    W = 1,
    H = 1,
    time = 0,
    ready = false,
    disposed = false;
  const small = () => touch || W < 700;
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
  const SUN = new THREE7.Vector3(-0.55, 0.6, 0.45).normalize();
  const sky = new THREE7.Mesh(
    new THREE7.SphereGeometry(900, 24, 16),
    new THREE7.ShaderMaterial({
      side: THREE7.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        top: { value: new THREE7.Color("#3f86d4") },
        mid: { value: new THREE7.Color("#8fc2ee") },
        hor: { value: new THREE7.Color("#ece3cf") },
        sunDir: { value: SUN },
      },
      vertexShader:
        "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:
        "uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sunDir; varying vec3 vP; void main(){ float h = clamp(vP.y,0.0,1.0); vec3 c = mix(hor, mid, smoothstep(0.0,0.22,h)); c = mix(c, top, smoothstep(0.18,0.85,h)); float s = max(dot(normalize(vP), sunDir),0.0); c += vec3(1.0,0.9,0.7)*(pow(s,500.0)*1.4 + pow(s,10.0)*0.12); gl_FragColor = vec4(c,1.0);}",
    }),
  );
  sky.renderOrder = -10;
  scene.add(sky);
  scene.add(new THREE7.HemisphereLight(14412287, 8810572, 0.5));
  const sun = new THREE7.DirectionalLight(16773336, 2.3);
  sun.position.copy(SUN).multiplyScalar(140);
  sun.castShadow = true;
  const smap =
    typeof matchMedia === "function" && matchMedia("(max-width:760px)").matches
      ? 2048
      : 4096;
  sun.shadow.mapSize.set(smap, smap);
  Object.assign(sun.shadow.camera, {
    left: -82,
    right: 82,
    top: 52,
    bottom: -52,
    near: 20,
    far: 340,
  });
  sun.shadow.bias = -4e-4;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);
  const fill = new THREE7.DirectionalLight(12375039, 0.55);
  fill.position.set(70, 38, 95);
  scene.add(fill);
  const rim = new THREE7.DirectionalLight(16769200, 0.5);
  rim.position.set(-40, 30, -90);
  scene.add(rim);
  const lots = [0, 1, 2, 3, 4].map((i) => ({
    i,
    x: (i - 2) * STEP,
    group: new THREE7.Group(),
    p: 0,
    hl: null,
  }));
  lots.forEach((l) => {
    l.group.position.x = l.x;
    scene.add(l.group);
  });
  const gShape = new THREE7.Shape();
  gShape.moveTo(-700, -500);
  gShape.lineTo(700, -500);
  gShape.lineTo(700, 300);
  gShape.lineTo(-700, 300);
  gShape.lineTo(-700, -500);
  lots.forEach((l) => {
    const h = new THREE7.Path();
    const x0 = l.x - LOT_W / 2,
      x1 = l.x + LOT_W / 2;
    h.moveTo(x0, -LOT_D / 2);
    h.lineTo(x0, LOT_D / 2);
    h.lineTo(x1, LOT_D / 2);
    h.lineTo(x1, -LOT_D / 2);
    h.lineTo(x0, -LOT_D / 2);
    gShape.holes.push(h);
  });
  const groundGeo = new THREE7.ShapeGeometry(gShape);
  groundGeo.rotateX(-Math.PI / 2);
  const TX = buildTextures();
  const variant = (t) => {
    const m = t.map.clone(),
      b = t.bump.clone();
    m.needsUpdate = b.needsUpdate = true;
    return { map: m, bump: b };
  };
  const tm = (t, rep, o) => texMat(variant(t), rep, o);
  const ground = new THREE7.Mesh(
    groundGeo,
    tm(TX.grass, 1 / 8, { bumpScale: 1.6 }),
  );
  ground.receiveShadow = true;
  scene.add(ground);
  const tex = {
    meadow: TX.meadow,
    dirt: TX.dirt,
    dirtDark: TX.dirtDark,
    packed: TX.packed,
    gravel: TX.gravel,
    lawn: TX.lawn,
  };
  const PIT = { x: 2.2, z: 0, w: 8, d: 8 };
  function lotBlock(l, topTex, hole) {
    const s = new THREE7.Shape();
    s.moveTo(-LOT_W / 2, -LOT_D / 2);
    s.lineTo(LOT_W / 2, -LOT_D / 2);
    s.lineTo(LOT_W / 2, LOT_D / 2);
    s.lineTo(-LOT_W / 2, LOT_D / 2);
    s.lineTo(-LOT_W / 2, -LOT_D / 2);
    if (hole) {
      const h = new THREE7.Path();
      const { x, z, w, d } = hole;
      h.moveTo(x - w / 2, -z - d / 2);
      h.lineTo(x - w / 2, -z + d / 2);
      h.lineTo(x + w / 2, -z + d / 2);
      h.lineTo(x + w / 2, -z - d / 2);
      h.lineTo(x - w / 2, -z - d / 2);
      s.holes.push(h);
    }
    const g = new THREE7.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -2.95, 0);
    const m = new THREE7.Mesh(g, [
      tm(topTex, 1 / 5.5, { bumpScale: 1.8 }),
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
      const c = new THREE7.Mesh(new THREE7.BoxGeometry(w, 0.22, d), curb);
      c.position.set(x, 0.11, z);
      c.receiveShadow = true;
      c.castShadow = true;
      l.group.add(c);
    });
    const hl = new THREE7.MeshBasicMaterial({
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
      const c = new THREE7.Mesh(new THREE7.BoxGeometry(w, 0.06, d), hl);
      c.position.set(x, 0.26, z);
      l.group.add(c);
    });
    l.hl = hl;
  }
  lotBlock(lots[0], tex.meadow);
  lotBlock(lots[1], tex.dirt, PIT);
  lotBlock(lots[2], tex.packed);
  lotBlock(lots[3], tex.gravel);
  lotBlock(lots[4], tex.lawn);
  const ROAD_Z = 21.5,
    NEAR = 23.4,
    FAR = 19.6,
    WALK_Z = 15.2;
  const roadMat = tm(TX.asphalt, 1, { roughness: 0.92, bumpScale: 0.6 });
  [roadMat.map, roadMat.bumpMap].forEach((t) =>
    t.repeat.set(1600 / 5, 8.6 / 5),
  );
  const road = new THREE7.Mesh(new THREE7.PlaneGeometry(1600, 8.6), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, ROAD_Z);
  road.receiveShadow = true;
  scene.add(road);
  [
    [WALK_Z, 2.4],
    [ROAD_Z + 7.2, 2.6],
  ].forEach(([z, d]) => {
    const pm = tm(TX.paving, 1, { roughness: 0.85, bumpScale: 0.5 });
    [pm.map, pm.bumpMap].forEach((t) => t.repeat.set(1600 / 2.6, d / 2.6));
    const w = new THREE7.Mesh(new THREE7.BoxGeometry(1600, 0.2, d), pm);
    w.position.set(0, 0.1, z);
    w.receiveShadow = true;
    scene.add(w);
  });
  [-3.9, 3.9].forEach((dz) => {
    const e = new THREE7.Mesh(
      new THREE7.PlaneGeometry(1600, 0.14),
      new THREE7.MeshBasicMaterial({
        color: 15328730,
        transparent: true,
        opacity: 0.8,
      }),
    );
    e.rotation.x = -Math.PI / 2;
    e.position.set(0, 0.055, ROAD_Z + dz);
    scene.add(e);
  });
  const dash = new THREE7.InstancedMesh(
    new THREE7.BoxGeometry(3, 0.03, 0.2),
    new THREE7.MeshBasicMaterial({ color: 16052712 }),
    160,
  );
  {
    const m = new THREE7.Matrix4();
    for (let i = 0; i < 160; i++) {
      m.makeTranslation(-400 + i * 5.2, 0.06, ROAD_Z);
      dash.setMatrixAt(i, m);
    }
    scene.add(dash);
  }
  const lampMat = new THREE7.MeshStandardMaterial({
    color: 16774876,
    emissive: 16761963,
    emissiveIntensity: 0.15,
  });
  for (let x = -130; x <= 130; x += 25.5) {
    const l = makeLamp(lampMat);
    l.position.set(x + 12.7, 0, ROAD_Z + 8.4);
    l.rotation.y = Math.PI / 2;
    scene.add(l);
  }
  const driveway = (lot, lx, col = 10519651) => {
    const d = new THREE7.Mesh(new THREE7.BoxGeometry(4.2, 0.232, 4), mat(col));
    d.position.set(lot.x + lx, 0.116, 14.8);
    d.receiveShadow = true;
    scene.add(d);
  };
  driveway(lots[2], 7.5);
  driveway(lots[2], -7.5);
  driveway(lots[3], 7.5, 12235686);
  driveway(lots[4], 7, 12235686);
  driveway(lots[1], 7.5);
  driveway(lots[0], 7.5);
  const trees = { crowns: null, base: [], trunks: null, pines: null };
  {
    const jitter = (g, a, seed) => {
      const p = g.attributes.position,
        v = new THREE7.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const n =
          1 +
          a * Math.sin(v.x * 4.1 + seed) * Math.cos(v.z * 3.7 - seed) +
          a * 0.6 * Math.sin(v.y * 6.3 + seed * 2);
        p.setXYZ(i, v.x * n, v.y * n, v.z * n);
      }
      g.computeVertexNormals();
      return g;
    };
    const ball = (x, y, z, r, seed) => {
      const g = jitter(new THREE7.IcosahedronGeometry(r, 2), 0.14, seed);
      g.translate(x, y, z);
      return g;
    };
    const trunkG = new THREE7.CylinderGeometry(0.2, 0.36, 2.8, 6);
    trunkG.translate(0, 1.4, 0);
    const crownG = mergeGeometries([
      ball(0, 4.2, 0, 2, 1),
      ball(-1.25, 3.5, 0.5, 1.45, 2),
      ball(1.2, 3.7, -0.45, 1.5, 3),
      ball(0.2, 5.5, 0.2, 1.4, 4),
      ball(0.5, 3.3, 1.1, 1.25, 5),
    ]);
    const pineG = (() => {
      const parts = [];
      for (let i = 0; i < 4; i++) {
        const c2 = new THREE7.ConeGeometry(2 - i * 0.38, 2.4, 9, 1);
        c2.translate(0, 2.4 + i * 1.45, 0);
        parts.push(c2);
      }
      return mergeGeometries(parts);
    })();
    const pos = [],
      pines = [];
    const add = (x, z, k, pineP = 0) => {
      (Math.random() < pineP ? pines : pos).push([x, z, k]);
    };
    for (let i = 0; i < 240; i++)
      add(rnd(-260, 260), rnd(-130, -26), rnd(0.7, 1.35), 0.32);
    for (let i = 0; i < 100; i++)
      add(rnd(-150, 150), rnd(-62, -26), rnd(0.9, 1.5), 0.28);
    for (let i = 0; i < 60; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      add(side * rnd(78, 230), rnd(-22, 12), rnd(0.8, 1.4), 0.3);
    }
    for (let i = 0; i < 50; i++) {
      const x = rnd(-230, 230);
      if (Math.abs(x) > 8) add(x, rnd(34, 70), rnd(0.9, 1.6), 0.15);
    }
    trees.trunks = new THREE7.InstancedMesh(
      trunkG,
      mat(6243888),
      pos.length + pines.length,
    );
    trees.crowns = new THREE7.InstancedMesh(
      crownG,
      mat(16777215, { roughness: 0.95, envMapIntensity: 0.3 }),
      pos.length,
    );
    trees.pines = new THREE7.InstancedMesh(
      pineG,
      mat(16777215, {
        roughness: 0.95,
        flatShading: true,
        envMapIntensity: 0.3,
      }),
      pines.length,
    );
    const m = new THREE7.Matrix4(),
      q = new THREE7.Quaternion(),
      c = new THREE7.Color();
    const greens = [
        "#5e8a3c",
        "#6f9548",
        "#4f7a35",
        "#80a24f",
        "#5a8238",
        "#8fae58",
        "#6a8f3e",
      ],
      pgreens = ["#2f5a36", "#3a6840", "#27502f", "#42713f"];
    pos.forEach(([x, z, k], i) => {
      m.compose(V(x, 0, z), q.identity(), V(k, k, k));
      trees.trunks.setMatrixAt(i, m);
      q.setFromEuler(new THREE7.Euler(0, rnd(0, 6), 0));
      trees.base.push({
        p: V(x, 0, z),
        s: V(k, k, k),
        q: q.clone(),
        ph: rnd(0, 6),
      });
      trees.crowns.setColorAt(
        i,
        c
          .set(greens[i % greens.length])
          .offsetHSL(rnd(-0.01, 0.01), 0, rnd(-0.03, 0.03)),
      );
    });
    pines.forEach(([x, z, k], i) => {
      const j = pos.length + i;
      const kk = k * 1.05;
      m.compose(V(x, 0, z), q.identity(), V(kk * 0.6, kk * 0.7, kk * 0.6));
      trees.trunks.setMatrixAt(j, m);
      m.compose(
        V(x, 0, z),
        q.setFromEuler(new THREE7.Euler(0, rnd(0, 6), 0)),
        V(kk, kk * rnd(0.95, 1.25), kk),
      );
      trees.pines.setMatrixAt(i, m);
      trees.pines.setColorAt(
        i,
        c.set(pgreens[i % pgreens.length]).offsetHSL(0, 0, rnd(-0.02, 0.03)),
      );
    });
    trees.trunks.castShadow =
      trees.crowns.castShadow =
      trees.pines.castShadow =
        true;
    trees.crowns.receiveShadow = trees.pines.receiveShadow = true;
    scene.add(trees.trunks, trees.crowns, trees.pines);
    {
      const blade = (h, r, rot) => {
        const g = new THREE7.ConeGeometry(r, h, 3);
        g.translate(0, h / 2, 0);
        g.rotateZ(rot);
        return g;
      };
      const tuft = mergeGeometries([
        blade(0.9, 0.09, 0.15),
        blade(1.15, 0.1, -0.12),
        blade(0.7, 0.08, 0.35),
        blade(0.95, 0.09, -0.3),
        blade(0.6, 0.07, 0.1),
      ]);
      const N = smap < 4096 ? 900 : 1900;
      const gt = new THREE7.InstancedMesh(
        tuft,
        new THREE7.MeshStandardMaterial({
          color: 16777215,
          roughness: 1,
          side: THREE7.DoubleSide,
        }),
        N,
      );
      const tc = [
        "#6f9a3f",
        "#86ad4b",
        "#9bbb58",
        "#a9b45a",
        "#5f8a38",
        "#c1b86a",
      ];
      for (let i = 0; i < N; i++) {
        let x = rnd(-120, 120),
          z = rnd(-42, 29);
        const inLot =
          Math.abs(z) < LOT_D / 2 + 0.4 &&
          lots.some((l) => Math.abs(x - l.x) < LOT_W / 2 + 0.7);
        const onRoad = z > 14 && z < 28;
        if (inLot || onRoad) {
          i--;
          continue;
        }
        const sc = rnd(0.6, 1.6);
        m.compose(
          V(x, 0, z),
          q.setFromEuler(new THREE7.Euler(0, rnd(0, 6), 0)),
          V(sc, sc * rnd(0.8, 1.4), sc),
        );
        gt.setMatrixAt(i, m);
        gt.setColorAt(i, c.set(tc[i % tc.length]));
      }
      gt.castShadow = false;
      gt.receiveShadow = true;
      scene.add(gt);
      const rg = new THREE7.DodecahedronGeometry(1, 0),
        RN = 150,
        rocks = new THREE7.InstancedMesh(
          rg,
          mat(16777215, { flatShading: true, roughness: 0.95 }),
          RN,
        );
      for (let i = 0; i < RN; i++) {
        let x = rnd(-130, 130),
          z = rnd(-50, 28);
        if (
          Math.abs(z) < LOT_D / 2 + 1 &&
          lots.some((l) => Math.abs(x - l.x) < LOT_W / 2 + 1)
        ) {
          i--;
          continue;
        }
        if (z > 13.5 && z < 29) {
          i--;
          continue;
        }
        const s0 = rnd(0.25, 0.9);
        m.compose(
          V(x, s0 * 0.35, z),
          q.setFromEuler(new THREE7.Euler(rnd(0, 3), rnd(0, 3), rnd(0, 3))),
          V(s0 * rnd(1, 1.5), s0 * 0.7, s0),
        );
        rocks.setMatrixAt(i, m);
        rocks.setColorAt(
          i,
          c.set(["#8d8a82", "#a29d92", "#77746d", "#b3ad9f"][i % 4]),
        );
      }
      rocks.castShadow = true;
      rocks.receiveShadow = true;
      scene.add(rocks);
      const FN = 260,
        fl = new THREE7.InstancedMesh(
          new THREE7.IcosahedronGeometry(0.16, 0),
          new THREE7.MeshStandardMaterial({ roughness: 0.6 }),
          FN,
        );
      for (let i = 0; i < FN; i++) {
        let x = rnd(-110, 110),
          z = rnd(-40, -15);
        if (
          lots.some(
            (l) =>
              Math.abs(x - l.x) < LOT_W / 2 + 1 && Math.abs(z) < LOT_D / 2 + 1,
          )
        ) {
          i--;
          continue;
        }
        m.compose(V(x, 0.7, z), q.identity(), V(1, 1, 1));
        fl.setMatrixAt(i, m);
        fl.setColorAt(
          i,
          c.set(["#f4e04d", "#ffffff", "#e86a92", "#b690e8", "#f08a3c"][i % 5]),
        );
      }
      scene.add(fl);
    }
    const hillM = mat(8361062, { flatShading: true });
    [
      [-220, -300, 120, 38],
      [-60, -340, 150, 46],
      [100, -320, 130, 34],
      [260, -290, 120, 42],
      [-340, -260, 110, 30],
      [380, -250, 100, 30],
    ].forEach(([x, z, r, h], k) => {
      const hm = new THREE7.Mesh(blob(r, h, 2, k + 3), hillM);
      hm.position.set(x, -1, z);
      scene.add(hm);
    });
    const hb = new THREE7.BoxGeometry(1, 1, 1),
      hr = new THREE7.ConeGeometry(0.78, 0.6, 4);
    hr.rotateY(Math.PI / 4);
    hr.translate(0, 0.8, 0);
    const walls = new THREE7.InstancedMesh(hb, mat(16777215), 16),
      roofs = new THREE7.InstancedMesh(hr, mat(16777215), 16);
    const wc = ["#efe6d2", "#e4d8bf", "#f4efe4", "#dccfb4"],
      rc = ["#a24a35", "#8a3f30", "#5d5f66", "#b3583c"];
    for (let i = 0; i < 16; i++) {
      const x = (i < 8 ? -1 : 1) * rnd(75, 200),
        z = rnd(-75, -50),
        sx = rnd(4, 7),
        sy = rnd(3, 4),
        sz = rnd(4, 6);
      m.compose(V(x, sy / 2, z), q.identity(), V(sx, sy, sz));
      walls.setMatrixAt(i, m);
      walls.setColorAt(i, c.set(wc[i % 4]));
      m.compose(V(x, sy, z), q.identity(), V(sx * 1.05, sy * 0.7, sz * 1.05));
      roofs.setMatrixAt(i, m);
      roofs.setColorAt(i, c.set(rc[i % 4]));
    }
    walls.castShadow = roofs.castShadow = true;
    scene.add(walls, roofs);
  }
  const CH = 90,
    chunks = new THREE7.InstancedMesh(
      new THREE7.IcosahedronGeometry(0.28, 0),
      mat(7229492, { flatShading: true }),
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
  const DU = 70,
    dust = new THREE7.InstancedMesh(
      new THREE7.IcosahedronGeometry(1, 1),
      new THREE7.MeshStandardMaterial({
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
  const SM = 90,
    smoke = new THREE7.InstancedMesh(
      new THREE7.IcosahedronGeometry(1, 1),
      new THREE7.MeshStandardMaterial({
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
  const ZERO = new THREE7.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < SM; i++) {
    smoke.setMatrixAt(i, new THREE7.Matrix4().makeScale(0, 0, 0));
    smoke.setColorAt(i, new THREE7.Color(5592405));
  }
  let si = 0;
  const _sc = new THREE7.Color();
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
    smoke.setColorAt(si, _sc.set(col));
    smoke.instanceColor.needsUpdate = true;
  };
  for (let i = 0; i < CH; i++) chunks.setMatrixAt(i, ZERO);
  for (let i = 0; i < DU; i++) dust.setMatrixAt(i, ZERO);
  let ci = 0,
    di = 0;
  const spawnChunks = (pos, floorY, n = 12) => {
    for (let k = 0; k < n; k++) {
      const c = cd[(ci = (ci + 1) % CH)];
      c.life = 1.6;
      c.p.copy(pos).add(V(rnd(-0.6, 0.6), rnd(-0.3, 0.3), rnd(-0.6, 0.6)));
      c.v.set(rnd(-1, 1), rnd(-0.5, 0.8), rnd(-1, 1));
      c.floor = floorY;
      c.s = rnd(0.6, 1.3);
    }
  };
  const spawnDust = (pos, n = 1, spread = 0.8) => {
    for (let k = 0; k < n; k++) {
      const d = dd[(di = (di + 1) % DU)];
      d.life = 1.4;
      d.p.copy(pos).add(V(rnd(-spread, spread), 0, rnd(-spread, spread)));
      d.v.set(rnd(-0.4, 0.4), rnd(0.6, 1.2), rnd(-0.4, 0.4));
      d.s = rnd(0.5, 0.9);
    }
  };
  const _m = new THREE7.Matrix4(),
    _q = new THREE7.Quaternion(),
    _s = new THREE7.Vector3(),
    AX = new THREE7.Vector3(1, 0.4, 0.2).normalize();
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
    rollers = [],
    EX = { sprinklers: [], butterflies: [], smokers: [] };
  const addWalker = (parent, opts, pts, wopts) => {
    const p = makePerson(opts);
    const w = new Walker(p, pts, wopts);
    parent.add(p.group);
    walkers.push(w);
    return w;
  };
  const L1 = { stakes: [], strings: [], falling: [], bushes: [] };
  {
    const g = lots[0].group,
      Hs = { x: 0, z: -2, w: 11, d: 9 };
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) => [Hs.x + (a * Hs.w) / 2, Hs.z + (b * Hs.d) / 2]);
    const stakeG = new THREE7.BoxGeometry(0.16, 1.4, 0.16);
    stakeG.translate(0, 0.7, 0);
    const tipG = new THREE7.BoxGeometry(0.2, 0.2, 0.2);
    tipG.translate(0, 1.35, 0);
    const wood = mat(13148266),
      orange = mat(16734751, { roughness: 0.6 });
    const sp = [];
    corners.forEach(([x, z], k) => {
      const [nx, nz] = corners[(k + 1) % 4];
      sp.push([x, z], [(x + nx) / 2, (z + nz) / 2]);
    });
    sp.forEach(([x, z]) => {
      const s = new THREE7.Group();
      s.add(new THREE7.Mesh(stakeG, wood), new THREE7.Mesh(tipG, orange));
      s.position.set(x, 0, z);
      shadowAll(s);
      g.add(s);
      L1.stakes.push(s);
    });
    corners.forEach(([x, z], k) => {
      const [nx, nz] = corners[(k + 1) % 4];
      const len = Math.hypot(nx - x, nz - z);
      const geo = new THREE7.BoxGeometry(len, 0.05, 0.05);
      geo.translate(len / 2, 0, 0);
      const m = new THREE7.Mesh(geo, orange);
      m.position.set(x, 1.1, z);
      m.rotation.y = -Math.atan2(nz - z, nx - x);
      g.add(m);
      L1.strings.push(m);
    });
    const gg = new THREE7.BoxGeometry(Hs.w, 6.4, Hs.d);
    gg.translate(0, 3.2, 0);
    const ghost = new THREE7.Group();
    ghost.add(
      new THREE7.Mesh(
        gg,
        new THREE7.MeshStandardMaterial({
          color: 16777215,
          transparent: true,
          opacity: 0.2,
          depthWrite: false,
        }),
      ),
    );
    ghost.add(
      new THREE7.LineSegments(
        new THREE7.EdgesGeometry(gg),
        new THREE7.LineBasicMaterial({ color: 15902976 }),
      ),
    );
    const roofG = new THREE7.ConeGeometry(Math.SQRT1_2, 2.6, 4, 1);
    roofG.rotateY(Math.PI / 4);
    roofG.scale(Hs.w * 0.98, 1, Hs.d * 0.98);
    roofG.translate(0, 6.4 + 1.3, 0);
    ghost.add(
      new THREE7.LineSegments(
        new THREE7.EdgesGeometry(roofG),
        new THREE7.LineBasicMaterial({ color: 15902976 }),
      ),
    );
    ghost.position.set(Hs.x, 0, Hs.z);
    ghost.visible = false;
    g.add(ghost);
    L1.ghost = ghost;
    const tuftG = new THREE7.ConeGeometry(0.3, 1, 4);
    tuftG.translate(0, 0.5, 0);
    const N = 280;
    L1.tufts = new THREE7.InstancedMesh(
      tuftG,
      mat(16777215, { flatShading: true }),
      N,
    );
    L1.tb = [];
    const c = new THREE7.Color();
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
      [8, -10, 1.7],
      [-8.5, -9, 1.2],
      [8.5, 8, 1.1],
      [3.5, 8.5, 0.9],
      [-9, 1, 1],
    ].forEach(([x, z, s], k) => {
      const b = new THREE7.Mesh(
        blob(1.3 * s, 1.3 * s, 1, k),
        mat(6258744, { flatShading: true }),
      );
      b.position.set(x, 0, z);
      shadowAll(b);
      g.add(b);
      L1.bushes.push(b);
    });
    [
      [-7.5, -4.5, 1.1, 1],
      [7.8, 2.5, 1, -1],
      [-6, 5.5, 0.85, 1],
    ].forEach(([x, z, k, dir], n) => {
      const tr = makeTree(k, n + 4, 5799736);
      tr.position.set(x, 0, z);
      const stump = new THREE7.Mesh(
        new THREE7.CylinderGeometry(0.3 * k, 0.38 * k, 0.5, 8),
        mat(8149562),
      );
      stump.position.set(x, 0.25, z);
      shadowAll(stump);
      g.add(stump);
      g.add(tr);
      L1.falling.push({ tr, dir, k });
    });
    const tri = new THREE7.Group(),
      leg = new THREE7.CylinderGeometry(0.04, 0.04, 1.7, 5);
    leg.translate(0, 0.85, 0);
    [0, 2.1, 4.2].forEach((a) => {
      const l = new THREE7.Mesh(leg, mat(14268490));
      l.rotation.set(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25);
      tri.add(l);
    });
    const head = new THREE7.Mesh(
      new THREE7.BoxGeometry(0.34, 0.4, 0.26),
      mat(15902976, { roughness: 0.5 }),
    );
    head.position.y = 1.85;
    tri.add(head);
    tri.position.set(7.5, 0, 7.5);
    shadowAll(tri);
    g.add(tri);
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
    const sign = new THREE7.Group(),
      post = new THREE7.Mesh(new THREE7.BoxGeometry(0.14, 2.4, 0.14), wood);
    post.position.y = 1.2;
    const board = new THREE7.Mesh(new THREE7.BoxGeometry(2, 1, 0.07), [
      mat(14540253),
      mat(14540253),
      mat(14540253),
      mat(14540253),
      mat(16777215, { map: sc }),
      mat(14540253),
    ]);
    board.position.y = 2.2;
    sign.add(post, board);
    sign.position.set(-9, 0, 11.6);
    shadowAll(sign);
    g.add(sign);
    const van = makeCar(15921906, "van");
    van.position.set(-3.5, 0, 10.5);
    van.rotation.y = -0.15;
    g.add(van);
    addCones(g, [
      [-7, 11.8],
      [-5.8, 12.3],
      [1, 12.2],
      [2.2, 11.9],
    ]);
    addWalker(
      g,
      { shirt: 2976991 },
      [
        V(4, 0, 4.5),
        V(-4, 0, 5.5),
        V(-5, 0, -2),
        V(0, 0, -5),
        V(5, 0, -4),
        V(7.5, 0, 5),
      ],
      { speed: 1.5, pause: 2.2 },
    );
    addWalker(
      g,
      { shirt: 14211288, hat: 16777215, tool: "board" },
      [V(6.5, 0, 9), V(1, 0, 8), V(-6, 0, 7.5), V(1, 0, 8)],
      { speed: 1.2, pause: 3, action: "look" },
    );
    addWalker(
      g,
      { shirt: 14832684, tool: "rod" },
      [V(4.2, 0, 5.4), V(2.2, 0, 3.4)],
      { speed: 1, pause: 3.6, action: "look" },
    );
    const bt = makeBlueprintTable();
    bt.position.set(-8.2, 0, 4.2);
    bt.rotation.y = 0.5;
    g.add(bt);
    [
      [4, 2, 16753994],
      [-5, 6, 16052432],
      [7, -6, 16765498],
      [-7, -8, 12034288],
    ].forEach(([x, z, c2]) => {
      const bf = new Butterfly(x, z, c2);
      g.add(bf.g);
      EX.butterflies.push(bf);
    });
    [
      [-3, -9],
      [5, -9.5],
      [-9, 5],
      [9.5, 8],
    ].forEach(([x, z], k) => {
      const r = new THREE7.Mesh(
        new THREE7.DodecahedronGeometry(0.55 + k * 0.08, 0),
        mat(9078397, { flatShading: true }),
      );
      r.position.set(x, 0.25, z);
      r.rotation.set(k, k * 2, 0);
      r.scale.y = 0.7;
      shadowAll(r);
      g.add(r);
    });
  }
  const L2 = {};
  {
    const g = lots[1].group;
    L2.floor = new THREE7.Mesh(
      new THREE7.PlaneGeometry(PIT.w, PIT.d),
      tm(TX.dirtDark, 3, { bumpScale: 2 }),
    );
    L2.floor.rotation.x = -Math.PI / 2;
    L2.floor.receiveShadow = true;
    L2.floor.position.set(PIT.x, -0.6, PIT.z);
    g.add(L2.floor);
    L2.depth = 0.6;
    const plank = mat(11569754);
    [
      [PIT.x, PIT.z + PIT.d / 2 + 0.5, PIT.w + 1.2, 0.3],
      [PIT.x + PIT.w / 2 + 0.5, PIT.z, 0.3, PIT.d],
    ].forEach(([x, z, w, d]) => {
      const b = new THREE7.Mesh(new THREE7.BoxGeometry(w, 0.25, d), plank);
      b.position.set(x, 0.18, z);
      shadowAll(b);
      g.add(b);
    });
    L2.pile = new THREE7.Mesh(
      blob(3.8, 2.6, 3, 2),
      tm(TX.dirt, 3, { flatShading: true, bumpScale: 2.5 }),
    );
    L2.pile.position.set(-6.5, 0, -7.5);
    shadowAll(L2.pile);
    g.add(L2.pile);
    for (let k = 0; k < 6; k++) {
      const c = new THREE7.Mesh(
        blob(rnd(0.4, 0.8), rnd(0.3, 0.6), 1, k),
        mat(8018492, { flatShading: true }),
      );
      c.position.set(rnd(-10, -3), 0, rnd(-11, -4));
      shadowAll(c);
      g.add(c);
    }
    const cab = makeCabin();
    cab.position.set(6.5, 0, -10.2);
    g.add(cab);
    const wc = makeToilet();
    wc.position.set(10, 0, -6.2);
    wc.rotation.y = -0.15;
    g.add(wc);
    const pipes = makePipes(3);
    pipes.position.set(7.2, 0, 8.2);
    g.add(pipes);
    const rebar = makeRebar();
    rebar.position.set(-6, 0, 9.5);
    rebar.rotation.y = 0.05;
    g.add(rebar);
    const sacks = makeSacks(14);
    sacks.position.set(-1.2, 0, 9.3);
    sacks.rotation.y = 0.3;
    g.add(sacks);
    const lt = makeLightTower();
    lt.group.position.set(-9.5, 0, 3.8);
    lt.group.rotation.y = 0.5;
    g.add(lt.group);
    L2.lightLamp = lt.lamp;
    const fence = makeFence(LOT_W - 1);
    fence.position.set(-LOT_W / 2 + 0.5, 0, LOT_D / 2 - 0.6);
    g.add(fence);
    addCones(
      g,
      [
        [PIT.x - 4.6, PIT.z - 4.6],
        [PIT.x + 4.6, PIT.z - 4.6],
        [PIT.x - 4.6, PIT.z + 4.6],
        [PIT.x + 4.6, PIT.z + 4.6],
      ],
      1.2,
    );
    addTape(g, [PIT.x - 4.6, PIT.z + 4.6], [PIT.x + 4.6, PIT.z + 4.6]);
    addTape(g, [PIT.x - 4.6, PIT.z + 4.6], [PIT.x - 4.6, PIT.z - 4.6]);
    addWalker(
      g,
      { shirt: 3903306, tool: "board" },
      [V(6.8, 0, 5.6), V(1, 0, 6.4), V(-2.5, 0, 6.2), V(1, 0, 6.4)],
      { speed: 1.3, pause: 3.2, action: "look" },
    );
    const crane = makeCrane();
    crane.group.scale.setScalar(0.72);
    crane.group.position.set(-1.5, 0, -12);
    g.add(crane.group);
    EX.crane = crane;
    const mixer = makeMixer();
    mixer.group.position.set(9.2, 0, 2.2);
    mixer.group.rotation.y = -1.9;
    g.add(mixer.group);
    EX.mixer = mixer;
    const rs = makeRoadSign("RADOVI");
    rs.position.set(-9, 0, 13.9);
    rs.rotation.y = 0.15;
    g.add(rs);
    const dg = addWalker(
      g,
      { shirt: 14196778, hat: 16738835, tool: "shovel" },
      [V(-2.7, 0, 2.6), V(-2.7, 0, 2.6)],
      { speed: 1, pause: 99, action: "dig" },
    );
    dg.p.group.rotation.y = -Math.PI / 2;
    addWalker(
      g,
      { shirt: 14196778, hat: 16738835 },
      [V(4.6, 0, -6.4), V(6.5, 0, -7.8), V(9.2, 0, -5.4), V(4.2, 0, -6.6)],
      { speed: 1.4, pause: 2.5 },
    );
  }
  const L3 = { fill: 0, state: "away", away: 3, u: 0 };
  {
    const g = lots[2].group;
    L3.pile = new THREE7.Mesh(
      blob(3.9, 3.3, 3, 7),
      tm(TX.dirt, 3, { flatShading: true, bumpScale: 2.5 }),
    );
    L3.pile.position.set(-4.3, 0, -9);
    shadowAll(L3.pile);
    g.add(L3.pile);
    for (let k = 0; k < 6; k++) {
      const c = new THREE7.Mesh(
        blob(rnd(0.4, 0.9), rnd(0.3, 0.6), 1, k),
        mat(8347456, { flatShading: true }),
      );
      c.position.set(rnd(-10, 2), 0, rnd(-12, -6));
      shadowAll(c);
      g.add(c);
    }
    const trackM = new THREE7.MeshBasicMaterial({
      color: 6046507,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    [-1, 1].forEach((sd2) => {
      const pts = new THREE7.CatmullRomCurve3([
        V(7.5, 0.07, 13),
        V(7.1, 0.07, 6),
        V(4.5, 0.07, 1.8),
        V(0, 0.07, 1.4),
      ])
        .getPoints(30)
        .map((p) => V(p.x + sd2 * 0.8 * 0, 0.07, p.z + sd2 * 0.8));
      const tg = new THREE7.TubeGeometry(
        new THREE7.CatmullRomCurve3(pts),
        40,
        0.3,
        3,
        false,
      );
      tg.scale(1, 0.05, 1);
      g.add(new THREE7.Mesh(tg, trackM));
    });
    addCones(
      g,
      [
        [5.3, 12.6],
        [9.7, 12.6],
        [-9.2, 12.6],
        [-5.8, 12.6],
        [-2, 6.6],
        [-2, 3.6],
      ],
      1.15,
    );
    const lt = makeLightTower();
    lt.group.position.set(9.4, 0, -4);
    lt.group.rotation.y = -0.6;
    g.add(lt.group);
    const barrelG = new THREE7.CylinderGeometry(0.42, 0.42, 1.1, 14),
      bm1 = mat(14707226, { roughness: 0.5 }),
      bm2 = mat(3108771, { roughness: 0.5 });
    [
      [9.4, -9.6, bm1],
      [8.4, -9.9, bm1],
      [9.2, -8.6, bm2],
      [8.2, -8.9, bm1],
    ].forEach(([x, z, m]) => {
      const b = new THREE7.Mesh(barrelG, m);
      b.position.set(x, 0.55, z);
      shadowAll(b);
      g.add(b);
    });
    [
      [-9.5, -11.5, 0],
      [-6.5, -11.8, 0.1],
    ].forEach(([x, z, r]) => {
      const b = new THREE7.Mesh(
        new THREE7.BoxGeometry(2.6, 0.9, 0.55),
        mat(13617856, { roughness: 0.8 }),
      );
      b.position.set(x, 0.45, z);
      b.rotation.y = r;
      shadowAll(b);
      g.add(b);
    });
    const gravel = new THREE7.Mesh(
      blob(1.8, 1.3, 2, 5),
      tm(TX.gravel, 3, { flatShading: true, bumpScale: 3 }),
    );
    gravel.position.set(9.2, 0, 3.2);
    shadowAll(gravel);
    g.add(gravel);
    const tank = new THREE7.Mesh(
      new THREE7.CylinderGeometry(0.9, 0.9, 2.6, 16),
      mat(3108771, { metalness: 0.3, roughness: 0.5 }),
    );
    tank.rotation.z = Math.PI / 2;
    tank.position.set(8.4, 1, -1);
    shadowAll(tank);
    g.add(tank);
    const rf = makeFlag(15902976);
    rf.group.position.set(-9.8, 0, 8.6);
    g.add(rf.group);
    flags.push(rf);
    L3.waver = addWalker(
      g,
      { shirt: 3895256 },
      [V(5.2, 0, 9.4), V(5.2, 0, 9.4)],
      { speed: 1, pause: 4, action: "wave" },
    );
    addWalker(
      g,
      { shirt: 14196778, hat: 16777215 },
      [V(-10, 0, 6.5), V(-10, 0, -1), V(-10, 0, 6.5)],
      { speed: 1.3, pause: 2.8, loop: false },
    );
    L3.guard = addWalker(
      g,
      { shirt: 16747034, hat: 16777215, tool: "stop", scale: 1.5 },
      [V(10.3, 0, 13.2), V(10.3, 0, 13.2)],
      { speed: 1, pause: 99, action: "stop" },
    );
    L3.guard.p.group.rotation.y = 0.2;
    const rs3 = makeRoadSign("RADOVI");
    rs3.position.set(-10.3, 0, 14);
    rs3.rotation.y = -0.1;
    g.add(rs3);
    for (let k = 0; k < 3; k++) {
      const r = new THREE7.Mesh(
        new THREE7.DodecahedronGeometry(0.5 + k * 0.1, 0),
        mat(9078397, { flatShading: true }),
      );
      r.position.set(-9.4 + k * 0.9, 0.25, -5.4 + k * 1.1);
      r.scale.y = 0.7;
      shadowAll(r);
      g.add(r);
    }
  }
  const L4 = { gates: [], roller: null };
  {
    const g = lots[3].group;
    const apron = new THREE7.Mesh(
      new THREE7.BoxGeometry(13, 0.12, 5),
      tm(TX.concrete, 2.2, { roughness: 0.85, bumpScale: 0.5 }),
    );
    apron.position.set(-3, 0.06, 10.5);
    apron.receiveShadow = true;
    g.add(apron);
    const lineM = new THREE7.MeshBasicMaterial({ color: 16184298 });
    for (let k = 0; k < 4; k++) {
      const l = new THREE7.Mesh(new THREE7.BoxGeometry(0.14, 0.02, 3.6), lineM);
      l.position.set(3.2 + k * 2.2, 0.08, 6.5);
      g.add(l);
    }
    const crate = mat(12094293);
    [
      [9.3, -2.2, 2],
      [9.3, -0.6, 1],
      [10.2, -1.4, 2],
    ].forEach(([x, z, h]) => {
      for (let k = 0; k < h; k++) {
        const b = new THREE7.Mesh(new THREE7.BoxGeometry(1.2, 0.9, 1), crate);
        b.position.set(x, 0.45 + k * 0.92, z);
        shadowAll(b);
        g.add(b);
      }
    });
    const cont = new THREE7.Mesh(
      new THREE7.BoxGeometry(2.5, 2.6, 6.1),
      mat(3108771, { roughness: 0.6 }),
    );
    cont.position.set(9, 1.3, -8);
    shadowAll(cont);
    g.add(cont);
    const van = makeCar(2846643, "van");
    van.position.set(7.2, 0, 10.6);
    van.rotation.y = Math.PI / 2 + 0.05;
    g.add(van);
    const car = makeCar(14267450);
    car.position.set(7.5, 0, 6.8);
    car.rotation.y = Math.PI / 2 - 0.08;
    g.add(car);
    const fl = makeFlag(15902976);
    fl.group.position.set(-10.2, 0, 12.4);
    fl.group.rotation.y = Math.PI;
    g.add(fl.group);
    flags.push(fl);
    const r = makeRoller();
    r.group.position.set(5.8, 0, -2);
    g.add(r.group);
    L4.roller = r;
    L4.rz = -2;
    L4.rdir = 1;
    addCones(
      g,
      [
        [3.2, 13],
        [9.8, 13],
        [-9, 13],
        [4.5, 12.2],
      ],
      1.1,
    );
    addWalker(
      g,
      { shirt: 2976991, hat: 16777215, tool: "board" },
      [V(-10.2, 0, 12.2), V(-10.2, 0, 2.5), V(-9.6, 0, -6), V(-10.2, 0, 2.5)],
      { speed: 1.4, pause: 2.5, action: "look" },
    );
    const fk = new Forklift({ ax: -6.5, bx: 0.2, z: 10.3 });
    g.add(fk.group, ...fk.extras);
    EX.fork = fk;
  }
  const L5 = { glow: null };
  {
    const g = lots[4].group;
    const drive = new THREE7.Mesh(
      new THREE7.BoxGeometry(4, 0.1, 8),
      tm(TX.paving, 1.4, { roughness: 0.85, bumpScale: 0.5 }),
    );
    drive.position.set(7, 0.07, 9.2);
    drive.receiveShadow = true;
    g.add(drive);
    const pool = makePool(5, 8.5);
    pool.group.position.set(7.2, 0, -4.2);
    g.add(pool.group);
    L5.pool = pool;
    const par2 = makeParasolSet(14240314);
    par2.position.set(8.2, 0.1, 2.6);
    g.add(par2);
    [
      [-10.2, 12, 0.95],
      [-10, -11, 1.2],
      [10.2, -11.5, 1],
    ].forEach(([x, z, k], n) => {
      const t = makeTree(k, n + 11);
      t.position.set(x, 0, z);
      g.add(t);
    });
    const hedgeM = mat(5143090, { flatShading: true });
    [
      [-10.5, 0, 0.9, 22],
      [10.6, 8, 0.9, 8],
    ].forEach(([x, z, w, d]) => {
      const h = new THREE7.Mesh(new THREE7.BoxGeometry(w, 1.1, d), hedgeM);
      h.position.set(x, 0.55, z);
      shadowAll(h);
      g.add(h);
    });
    addFlowers(g, -9, 8.2, 2.2, 5, 50);
    addFlowers(g, 1.5, 12, 6, 1.4, 40);
    const car = makeCar(15921906);
    car.position.set(7, 0, 9.5);
    car.rotation.y = Math.PI / 2;
    g.add(car);
    const sm = mat(2829616);
    L5.lampMat = new THREE7.MeshStandardMaterial({
      color: 16774102,
      emissive: 16761963,
      emissiveIntensity: 0,
    });
    [
      [4.4, 6.4],
      [4.4, 12],
      [9.7, 6.4],
      [9.7, 12],
      [-5, 10.5],
      [-2, 10.5],
    ].forEach(([x, z]) => {
      const p = new THREE7.Mesh(
        new THREE7.CylinderGeometry(0.05, 0.06, 0.8, 6),
        sm,
      );
      p.position.set(x, 0.4, z);
      const b = new THREE7.Mesh(
        new THREE7.SphereGeometry(0.17, 10, 8),
        L5.lampMat,
      );
      b.position.set(x, 0.88, z);
      g.add(p, b);
    });
    addWalker(
      g,
      { shirt: 14240367, hat: null, vest: false, scale: 1.45, skin: 15319196 },
      [V(-6.5, 0, 9), V(-4, 0, 11.3), V(1, 0, 11.3), V(4, 0, 6.8), V(-2, 0, 7)],
      { speed: 1.1, pause: 2.5, action: "look" },
    );
    [
      [-7.2, 7.6, 0.4],
      [0.6, 8.8, 2.4],
    ].forEach(([x, z, b]) => {
      const sp = new Sprinkler(x, z, b);
      g.add(sp.group);
      EX.sprinklers.push(sp);
    });
    const bbq = makeBBQ();
    bbq.position.set(5.2, 0, 1.4);
    bbq.rotation.y = 0.5;
    g.add(bbq);
    EX.smokers.push({ obj: bbq, y: 1.1, col: 14540253, every: 0.22, acc: 0 });
    addWalker(
      g,
      { shirt: 3108771, hat: null, vest: false, scale: 1.45, pants: 9080726 },
      [V(5.4, 0, 3.4), V(5.4, 0, 3.4)],
      { speed: 1, pause: 99, action: "look" },
    );
    [
      [-6, 4, 16753994],
      [3, 8, 16052432],
      [-8, 10.5, 16743080],
    ].forEach(([x, z, c]) => {
      const bf = new Butterfly(x, z, c);
      g.add(bf.g);
      EX.butterflies.push(bf);
    });
    addWalker(
      g,
      { shirt: 3903446, hat: null, vest: false, scale: 0.95, pants: 3817312 },
      [V(3.2, 0, 1.8), V(3.2, 0, -9.6)],
      { speed: 1.9, pause: 1, loop: false },
    );
  }
  const clouds = [];
  for (let i = 0; i < 0; i++) {
    const c = makeCloud();
    c.position.set(rnd(-260, 260), rnd(70, 105), rnd(-260, -80));
    c.scale.setScalar(rnd(0.9, 1.8));
    scene.add(c);
    clouds.push({ c, sp: rnd(0.8, 2) });
  }
  const birds = [];
  for (let i = 0; i < 9; i++) {
    const b = makeBird();
    b.scale.setScalar(1.8);
    scene.add(b);
    birds.push({
      b,
      a: rnd(0, 6),
      r: rnd(60, 130),
      h: rnd(34, 56),
      sp: rnd(0.1, 0.18),
      cx: rnd(-60, 60),
      cz: rnd(-50, -10),
      ph: rnd(0, 6),
    });
  }
  const carCols = [
    13777723, 2846643, 15921906, 3882820, 15122746, 4889178, 13093324,
  ];
  for (let i = 0; i < 7; i++) {
    const c = makeCar(pick(carCols), i % 4 === 3 ? "van" : "car");
    c.position.set(-150 + i * 46 + rnd(-10, 10), 0, FAR);
    scene.add(c);
    vehicles.push({ g: c, sp: 8.5 });
  }
  const walkers2 = [];
  [
    [-60, 20],
    [30, 70],
    [-110, -40],
    [90, 130],
  ].forEach(([a, b], i) =>
    addWalker(
      scene,
      {
        shirt: [14240367, 3903446, 8015817, 3903306][i],
        hat: null,
        vest: false,
        scale: 1.45,
      },
      [V(a, 0, WALK_Z - 0.4), V(b, 0, WALK_Z - 0.4)],
      { speed: 1.5, pause: 2, loop: false, y: 0.2 },
    ),
  );
  void walkers2;
  const diggers = [];
  let truck = null,
    trafficTruck = null;
  modelsP
    .then((res) => {
      if (disposed) return;
      const M = Object.fromEntries(names.map((n, i) => [n, res[i]]));
      const burst = (v, y, n) => {
        spawnChunks(v.clone().add(V(0, -0.6, 0)), y, n);
        spawnDust(v.clone().setY(y), 2, 1);
      };
      const d1 = new Digger(M.excavator.scene, {
        pos: V(-6, 0, -0.5),
        digAt: V(0.6, 0, 0),
        dumpAt: V(-6.5, 0, -6.5),
        scale: 0.6,
        k: 1,
        up: 0.15,
        digY: -0.6,
        dumpY: 1.5,
        phase: 0.1,
      });
      d1.onDig = (v) => spawnDust(v.clone().setY(-0.2), 3, 1.2);
      d1.onDump = (v, y) => {
        burst(v, y, 14);
        L2.depth = Math.min(1.5, L2.depth + 0.12);
        L2.pile.scale.setScalar(Math.min(1.2, L2.pile.scale.x + 0.02));
      };
      lots[1].group.add(d1.wrap);
      const d2 = new Digger(M.excavator.scene, {
        pos: V(0.8, 0, -4.5),
        digAt: V(-2.2, 0, -7.4),
        dumpAt: V(4.2, 0, 1.5),
        scale: 0.6,
        k: 0.6,
        up: 0.4,
        digY: 0.5,
        dumpY: 2,
        phase: 0.5,
      });
      d2.onDig = (v) => spawnDust(v.clone().setY(0.4), 3, 1.2);
      d2.onDump = (v, y) => {
        burst(v, y, 14);
        if (truck && truck.state === "loading") {
          truck.fill = Math.min(1, truck.fill + 0.34);
          L3.pile.scale.y = Math.max(0.7, L3.pile.scale.y - 0.05);
        }
      };
      lots[2].group.add(d2.wrap);
      diggers.push(d1, d2);
      const wrapTruck = (src) => {
        const w = new THREE7.Group(),
          tm2 = src.scene.clone(true);
        tm2.rotation.y = Math.PI / 2;
        shadowAll(tm2, true, false);
        tm2.traverse((o) => {
          if (o.isMesh && o.material) o.material.envMapIntensity = 0.9;
        });
        w.add(tm2);
        return { w, tm: tm2 };
      };
      {
        const { w, tm: tm2 } = wrapTruck(M.truck);
        const lm = new THREE7.Mesh(
          blob(1, 1, 2, 4),
          mat(8018492, { flatShading: true }),
        );
        lm.position.set(2.3, 2, 0);
        lm.scale.set(2.2, 1e-3, 0.95);
        lm.visible = false;
        tm2.add(lm);
        const X = lots[2].x;
        const A = new THREE7.CatmullRomCurve3(
          [
            [X + 80, NEAR],
            [X + 40, NEAR],
            [X + 16, NEAR],
            [X + 11.5, NEAR - 0.6],
            [X + 8.4, 19.4],
            [X + 7.5, 14.5],
            [X + 7.3, 7.5],
            [X + 5.6, 3.6],
            [X + 2.8, 1.5],
            [X + 0.6, 1.4],
          ].map(([x, z]) => V(x, 0, z)),
          false,
          "centripetal",
        );
        const Bc = new THREE7.CatmullRomCurve3(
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
            [X - 150, NEAR],
          ].map(([x, z]) => V(x, 0, z)),
          false,
          "centripetal",
        );
        truck = {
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
          wait: 1,
        };
        scene.add(w);
        w.visible = false;
      }
      {
        const { w } = wrapTruck(M.truck);
        w.position.set(-200, 0, FAR);
        w.rotation.y = Math.PI / 2;
        scene.add(w);
        trafficTruck = { w, sp: 7.2, x: -110 };
      }
      {
        const Hh = M.hall.scene.clone(true),
          S = 0.55;
        const HM = {
          wall: mat(14933971, { roughness: 0.7, flatShading: true }),
          roof: mat(6961972, { roughness: 0.75, flatShading: true }),
          gate: mat(15902976, { roughness: 0.55, flatShading: true }),
          dark: mat(3817028, { flatShading: true }),
          metal: mat(9278103, {
            metalness: 0.4,
            roughness: 0.5,
            flatShading: true,
          }),
          light: new THREE7.MeshStandardMaterial({
            color: 15658734,
            emissive: 16765578,
            emissiveIntensity: 0,
            flatShading: true,
          }),
        };
        Hh.traverse((o) => {
          if (!o.isMesh) return;
          o.geometry = o.geometry.clone();
          o.geometry.computeVertexNormals();
          const n = o.name;
          o.material = n.endsWith("_roof")
            ? HM.roof
            : n.endsWith("_wall")
              ? HM.wall
              : /Gate/.test(n)
                ? HM.gate
                : /WalllLight/.test(n)
                  ? HM.light
                  : /Corners|Numbers|Handle|Hinge/.test(n)
                    ? HM.dark
                    : HM.metal;
          if (/Gate/.test(n)) {
            o.geometry.computeBoundingBox();
            const b = o.geometry.boundingBox,
              cx = (b.min.x + b.max.x) / 2,
              cz = (b.min.z + b.max.z) / 2,
              top = b.max.y;
            o.geometry.translate(-cx, -top, -cz);
            o.position.set(cx, top, cz);
            L4.gates.push(o);
          }
        });
        shadowAll(Hh);
        const hw = new THREE7.Group();
        hw.add(Hh);
        Hh.scale.setScalar(S);
        hw.rotation.y = -Math.PI / 2;
        hw.position.set(-3.5, 0.05, -1.5);
        const inner = new THREE7.Mesh(
          new THREE7.BoxGeometry(37.2, 9.4, 17.3),
          new THREE7.MeshBasicMaterial({
            color: 3879720,
            side: THREE7.BackSide,
          }),
        );
        inner.position.y = 4.75;
        Hh.add(inner);
        const sgn = canvasTexture(512, 96, (c, w, h) => {
          c.fillStyle = "#f2a900";
          c.fillRect(0, 0, w, h);
          c.fillStyle = "#16181b";
          c.font = '800 54px "Barlow Condensed", Arial Narrow, sans-serif';
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText("ISKOP KOMLJENOVI\u0106", w / 2, h / 2 + 2);
        });
        const sign = new THREE7.Mesh(
          new THREE7.PlaneGeometry(8.5, 1.6),
          new THREE7.MeshStandardMaterial({ map: sgn, roughness: 0.5 }),
        );
        sign.position.set(-3.5, 5.6, 8.95);
        sign.castShadow = true;
        lots[3].group.add(sign);
        lots[3].group.add(hw);
        L4.inner = inner;
        L4.lightMat = HM.light;
      }
      {
        const K = M.house.scene.clone(true),
          KS = 1.65;
        const hm = {
          wall: mat(15921129, { flatShading: true, roughness: 0.85 }),
          roof: mat(3882562, { flatShading: true }),
          slab: mat(14209994, { flatShading: true }),
          wood: mat(10185283, { flatShading: true }),
          pave: mat(12169894, { flatShading: true }),
          fence: mat(15262682, { flatShading: true }),
          glass: new THREE7.MeshStandardMaterial({
            color: 3096138,
            roughness: 0.15,
            metalness: 0.2,
            emissive: 16758880,
            emissiveIntensity: 0,
            flatShading: true,
            envMapIntensity: 1.2,
          }),
        };
        const map = {
          "01": "wood",
          "02": "glass",
          "03": "slab",
          "04": "glass",
          "05": "roof",
          "06": "wood",
          "07": "fence",
          "08": "pave",
          "09": "wood",
          10: "wall",
          11: "wood",
        };
        K.traverse((o) => {
          if (!o.isMesh) return;
          o.geometry = o.geometry.clone();
          o.geometry.computeVertexNormals();
          const k = (o.name.match(/(\d\d)$/) || [])[1];
          o.material = hm[map[k]] || hm.wall;
        });
        shadowAll(K);
        K.scale.setScalar(KS);
        K.rotation.y = Math.PI;
        K.position.set(-3.6, 0.05, -0.8);
        lots[4].group.add(K);
        L5.glass = hm.glass;
      }
      ready = true;
      onReady && onReady();
    })
    .catch((err) => {
      console.error(err);
      onError && onError(err);
    });
  const cam = { tx: 0, tz: 0, dist: 140, pitch: 0.5, yaw: 0, off: -0.1 },
    goalC = { ...cam },
    par = { x: 0, y: 0, tx: 0, ty: 0 };
  let intro = 0;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  function goal() {
    const aspect = W / H;
    camera.fov = aspect < 0.9 ? 46 : 34;
    const vf = THREE7.MathUtils.degToRad(camera.fov),
      hf = 2 * Math.atan(Math.tan(vf / 2) * aspect),
      fit = (w) => w / 2 / Math.tan(hf / 2);
    if (active == null)
      Object.assign(goalC, {
        tx: aspect < 0.9 ? lots[2].x : 0,
        tz: 4,
        dist: aspect < 0.9 ? Math.max(fit(46), 70) : Math.max(fit(114), 90),
        pitch: aspect < 0.9 ? 0.6 : 0.66,
        yaw: 0,
        off: aspect < 0.9 ? -0.16 : -0.15,
      });
    else {
      const l = lots[active];
      const w = small() ? 31 : 46;
      Object.assign(goalC, {
        tx: l.x,
        tz: 1,
        dist: Math.max(fit(w), 38),
        pitch: small() ? 0.55 : 0.46,
        yaw: small() ? -0.22 : -0.16 + (active - 2) * 0.04,
        off: small() ? -0.02 : -0.1,
      });
    }
  }
  function applyCam() {
    const io = 1 - ease(intro),
      yaw = cam.yaw + par.x * 0.04 + io * 0.35,
      pitch = cam.pitch + par.y * 0.022 + io * 0.18,
      dist = cam.dist * (1 + io * 0.38);
    const cp = Math.cos(pitch);
    camera.position.set(
      cam.tx + dist * Math.sin(yaw) * cp,
      dist * Math.sin(pitch),
      cam.tz + dist * Math.cos(yaw) * cp,
    );
    camera.lookAt(cam.tx, 0, cam.tz);
    camera.setViewOffset(W, H, 0, cam.off * H, W, H);
    camera.updateProjectionMatrix();
    sky.position.copy(camera.position);
  }
  const ray = new THREE7.Raycaster(),
    ndc = new THREE7.Vector2(),
    plane = new THREE7.Plane(new THREE7.Vector3(0, 1, 0), 0),
    hit = new THREE7.Vector3();
  function pickLot(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set(
      ((cx - r.left) / r.width) * 2 - 1,
      -((cy - r.top) / r.height) * 2 + 1,
    );
    ray.setFromCamera(ndc, camera);
    for (const y of [4, 0]) {
      plane.constant = -y;
      if (!ray.ray.intersectPlane(plane, hit)) continue;
      const i = Math.round(hit.x / STEP) + 2;
      if (
        i >= 0 &&
        i < 5 &&
        Math.abs(hit.x - lots[i].x) < STEP / 2 &&
        hit.z > -LOT_D / 2 - 3 &&
        hit.z < LOT_D / 2 + 2
      )
        return i;
    }
    return null;
  }
  const _p = new THREE7.Vector3(),
    pins = lots.map(() => ({ x: 0, y: 0, vis: false }));
  const clock = new THREE7.Clock();
  let raf = 0,
    smokeAcc = 0;
  const treeM = new THREE7.Matrix4(),
    treeQ = new THREE7.Quaternion(),
    treeE = new THREE7.Euler();
  let paused = false;
  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    time += dt;
    if (ready) intro = Math.min(1, intro + dt / 3.4);
    par.x += (par.tx - par.x) * Math.min(1, dt * 3);
    par.y += (par.ty - par.y) * Math.min(1, dt * 3);
    goal();
    const k = 1 - Math.exp(-dt * 2.6);
    for (const key in goalC) cam[key] += (goalC[key] - cam[key]) * k;
    applyCam();
    scene.fog.near = cam.dist * 0.9;
    scene.fog.far = cam.dist * 3.4;
    lots.forEach((l) => {
      const on = l.i === active;
      l.p = clamp01(l.p + (on ? dt / 2.2 : -dt / 1.2));
      l.hl.opacity += ((on ? 0.95 : 0) - l.hl.opacity) * Math.min(1, dt * 6);
    });
    for (let i = 0; i < trees.base.length; i++) {
      const t = trees.base[i];
      const sw = Math.sin(time * 1.3 + t.ph) * 0.04;
      treeE.set(sw, 0, sw * 0.7);
      treeQ.setFromEuler(treeE).premultiply(t.q);
      treeM.compose(t.p, treeQ, t.s);
      trees.crowns.setMatrixAt(i, treeM);
    }
    trees.crowns.instanceMatrix.needsUpdate = true;
    clouds.forEach((c) => {
      c.c.position.x += c.sp * dt;
      if (c.c.position.x > 300) c.c.position.x = -300;
    });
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
    vehicles.forEach((v) => {
      v.g.position.x += v.sp * dt;
      if (v.g.position.x > 190) v.g.position.x = -190 - rnd(0, 40);
    });
    if (trafficTruck) {
      trafficTruck.x += trafficTruck.sp * dt;
      if (trafficTruck.x > 190) trafficTruck.x = -200;
      trafficTruck.w.position.set(trafficTruck.x, 0.05, FAR);
      trafficTruck.w.rotation.y = Math.PI / 2;
    }
    walkers.forEach((w) => w.update(dt));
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
    flags.forEach((f) => f.update(time));
    {
      const hp = lots[0].p,
        ap = 0.25 + 0.75 * hp,
        p = ap * 2.4;
      L1.stakes.forEach((s, i) => {
        const f = smooth((p - i * 0.06) / 0.35);
        s.scale.y = Math.max(1e-3, f);
        s.visible = f > 2e-3;
      });
      L1.strings.forEach((s, i) => {
        const f = smooth((p - 0.55 - i * 0.16) / 0.4);
        s.scale.x = Math.max(1e-3, f);
        s.visible = f > 2e-3;
      });
      const gf = smooth((hp * 2.4 - 1.2) / 0.9);
      L1.ghost.visible = gf > 2e-3;
      L1.ghost.scale.y = Math.max(1e-3, gf);
      const cf = smooth((hp * 2.4) / 1.4);
      if (cf !== L1.lastCf) {
        L1.lastCf = cf;
        L1.tb.forEach(([x, z, s, r], i) => {
          const ss = s * (1 - 0.8 * cf);
          _m.makeRotationY(r)
            .scale(_s.set(ss, ss, ss))
            .setPosition(x, 0, z);
          L1.tufts.setMatrixAt(i, _m);
        });
        L1.tufts.instanceMatrix.needsUpdate = true;
      }
      L1.bushes.forEach((b, i) => {
        const f = 1 - smooth((hp * 2.4 - 0.2 - i * 0.12) / 0.5);
        b.scale.setScalar(Math.max(1e-3, f));
        b.visible = f > 0.01;
      });
      L1.falling.forEach((f, i) => {
        const a = smooth((hp * 2.4 - 0.3 - i * 0.35) / 0.5);
        f.tr.rotation.z = a * f.dir * 1.5;
        f.tr.rotation.x = a * 0.15;
        const gone = smooth((hp * 2.4 - 1.1 - i * 0.2) / 0.5);
        f.tr.scale.setScalar(Math.max(1e-3, 1 - gone));
        f.tr.visible = gone < 0.98;
      });
    }
    if (ready) {
      const b2 = 0.75 + 0.9 * lots[1].p,
        b3 = 0.75 + 0.9 * lots[2].p;
      diggers[0].update(dt, b2, time);
      L2.floor.position.y = -L2.depth;
      smokeAcc += dt;
      if (smokeAcc > 0.1) {
        smokeAcc = 0;
        diggers.forEach((d) =>
          d.exhaust.forEach((e, k2) => {
            if (k2 === 0 || Math.random() < 0.4) {
              e.getWorldPosition(_p);
              spawnSmoke(_p, 3881787, 0.14, 1.6, 1.9);
            }
          }),
        );
      }
      if (EX.crane) EX.crane.update(time, lots[1].p);
      if (EX.mixer) EX.mixer.drum.rotation.y += dt * (1.6 + lots[1].p);
      if (EX.fork) EX.fork.update(dt, 0.8 + 0.8 * lots[3].p);
      if (L3.guard) L3.guard.moving = false;
      if (L2.pile.scale.x > 1) L2.pile.scale.multiplyScalar(1 - dt * 0.02);
      L2.depth = Math.max(0.6, L2.depth - dt * 0.012);
      diggers[1].swingK = lerp(
        diggers[1].swingK,
        truck && truck.state === "loading" ? 1 : 0.2,
        Math.min(1, dt * 2),
      );
      diggers[1].update(dt, b3, time);
      const T = truck;
      if (T) {
        T.shown += (T.fill - T.shown) * Math.min(1, dt * 2.5);
        T.lm.visible = T.shown > 0.02;
        T.lm.scale.y = Math.max(1e-3, T.shown * 1);
        const place = (curve, len, u) => {
          const pt = curve.getPointAt(clamp01(u)),
            tg = curve.getTangentAt(clamp01(u));
          T.w.position.set(pt.x, 0.05, pt.z);
          T.w.rotation.y = Math.atan2(tg.x, tg.z);
        };
        if (T.state === "away") {
          T.wait -= dt;
          if (T.wait <= 0) {
            T.state = "in";
            T.u = 0;
            T.fill = 0;
            T.shown = 0;
            T.w.visible = true;
            L3.pile.scale.y = Math.min(1, L3.pile.scale.y);
          }
        } else if (T.state === "in") {
          const remain = 1 - T.u,
            sp =
              Math.min(11, 2.2 + remain * T.lenA * 0.5) *
              (0.8 + 0.2 * Math.min(1, T.u * 20));
          T.u = Math.min(1, T.u + (sp * dt) / T.lenA);
          place(T.A, T.lenA, T.u);
          if (T.u > 0.55 && Math.random() < 0.3)
            spawnDust(T.w.position.clone().add(V(0, 0.3, 0)), 1, 0.7);
          if (T.u >= 0.995) {
            T.state = "loading";
            T.t = 0;
          }
        } else if (T.state === "loading") {
          if (T.fill >= 0.99 && T.shown > 0.95) {
            T.state = "out";
            T.u = 0;
          }
        } else if (T.state === "out") {
          const sp = Math.min(12, 2 + T.u * T.lenB * 1.2);
          T.u = Math.min(1, T.u + (sp * dt) / T.lenB);
          place(T.B, T.lenB, T.u);
          if (T.u < 0.5 && Math.random() < 0.3)
            spawnDust(T.w.position.clone().add(V(0, 0.3, 0)), 1, 0.7);
          if (T.u >= 1) {
            T.state = "away";
            T.wait = 5 + Math.random() * 4;
            T.w.visible = false;
            T.fill = 0;
            T.shown = 0;
          }
        }
        if (T.state === "away" && L3.pile.scale.y < 1)
          L3.pile.scale.y = Math.min(1, L3.pile.scale.y + dt * 0.03);
        if (L3.waver) L3.waver.moving = false;
      }
      const p4 = lots[3].p * 2.4;
      L4.gates.forEach((g, i) => {
        g.scale.y = 1 - 0.85 * smooth((p4 - i * 0.2) / 0.9);
      });
      L4.lightMat.emissiveIntensity = 2.2 * smooth((p4 - 0.3) / 0.6);
      const ip = smooth(p4 / 1.4);
      L4.inner.material.color.setRGB(
        0.23 + 0.55 * ip,
        0.2 + 0.42 * ip,
        0.16 + 0.22 * ip,
      );
      {
        const r = L4.roller,
          sp = 2.4 + 2 * lots[3].p;
        L4.rz += L4.rdir * sp * dt;
        if (L4.rz > 9.5) {
          L4.rz = 9.5;
          L4.rdir = -1;
        }
        if (L4.rz < -10) {
          L4.rz = -10;
          L4.rdir = 1;
        }
        r.group.position.z = L4.rz;
        r.group.rotation.y = L4.rdir > 0 ? -Math.PI / 2 : Math.PI / 2;
        r.drums.forEach((d) => (d.rotation.z -= sp * dt * 1.1));
        r.beacon.material.emissiveIntensity =
          0.3 + 1.7 * Math.max(0, Math.sin(time * 6));
        if (Math.random() < 0.18) {
          r.group.getWorldPosition(_p);
          spawnDust(_p.setY(0.2), 1, 1.2);
        }
      }
      const p5 = lots[4].p * 2.4;
      L5.glass.emissiveIntensity = 1.6 * smooth(p5 / 1);
      L5.lampMat.emissiveIntensity = 3 * smooth((p5 - 0.4) / 0.6);
      L5.pool.waterMat.emissiveIntensity =
        0.35 + 0.15 * Math.sin(time * 2) + 0.5 * smooth(p5 / 1.2);
      L5.pool.waterMat.color.setHSL(
        0.55 + 0.01 * Math.sin(time * 1.3),
        0.7,
        0.52,
      );
    }
    updateParticles(dt);
    renderer.render(scene, camera);
    lots.forEach((l, i) => {
      l.group.localToWorld(_p.set(0, 10.5, -1));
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
