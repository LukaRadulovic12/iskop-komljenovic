import * as THREE from "three";

/**
 * excavatorRig.js — zajednički rig bagera za excavator.glb.
 * Koriste ga ExcavatorLoadingTruck.jsx (hero animacija) i MasinePrikaz3D.jsx (upitnik).
 * Osovine, razvrstavanje delova i mehanizam kašike su izmereni i provereni na modelu.
 */

export const EXCAVATOR_URL = "/models/excavator.glb";
export const TRUCK_URL = "/models/truck.glb";

// kamion u sceni: levo od bagera, sanduk ispod kašike
export const TRUCK_SCALE = 2;
export const TRUCK_POS = new THREE.Vector3(-9.2, 0, -4.4);
// sanduk kamiona (u koordinatama kamiona)
export const BED = { x0: -0.35, x1: 4.75, z: 1.2, floor: 1.3, cx: 2.2 };

export const DIRT_COLORS = [
  "#8b3a22",
  "#582719",
  "#8b3a22",
  "#582719",
  "#8b3a22",
];
export const DIRT = DIRT_COLORS[0];

/* RIG-START ---------------------------------------------------------- */
/* Čista matematika riga (bez three.js) — proverena na tvom modelu.     */

// Osovine iz modela, u ravni ruke: [z, y]
const PIN = {
  F: [1.778, 3.663], //   stopa granika (gornji stroj ↔ granik)
  A: [2.841, 2.421], //   donja osovina cilindra granika (na gornjem stroju)
  B: [6.406, 7.601], //   gornja osovina cilindra granika (na graniku)
  C: [5.488, 8.744], //   cilindar strele — košuljica (na graniku)
  S: [9.83, 7.415], //    granik ↔ strela
  D: [10.345, 8.878], //  cilindar strele — klip (na streli)
  E: [10.905, 8.755], //  cilindar kašike — košuljica (na streli)
  L1: [11.255, 4.615], // bočne poluge (na streli)
  K: [11.505, 3.815], //  strela ↔ kašika
  R: [12.205, 3.775], //  klip cilindra kašike + poluge
  L2: [11.848, 2.685], // spojnica (na kašiki)
};

// Telo riga → osovina oko koje se okreće
const BODY_PIN = {
  swing: null,
  boom: "F",
  stick: "S",
  bucket: "K",
  boomCylRod: "A",
  boomCylBarrel: "B",
  stickCylBarrel: "C",
  stickCylRod: "D",
  bktCylBarrel: "E",
  bktCylRod: "R",
  sideLink: "L1",
  bucketLink: "L2",
};

// Delovi modela koje treba iseći na komade (u njima su pomešani cilindri)
const SPLIT_PARTS = ["boom", "stick", "stick_cylinders"];
const WHOLE_PARTS = {
  bucket: "bucket",
  boom_hoses: "boom",
  boom_cyl_a: "boom",
  boom_cyl_b: "boom",
  boom_cyl_c: "boom",
  boom_cyl_d: "boom",
};

const near = (cz, cy, pin, r) =>
  Math.hypot(cz - PIN[pin][0], cy - PIN[pin][1]) < r;

function segDist(cz, cy, a, b) {
  const [az, ay] = PIN[a];
  const [bz, by] = PIN[b];
  const ez = bz - az;
  const ey = by - ay;
  const t = Math.min(
    1,
    Math.max(0, ((cz - az) * ez + (cy - ay) * ey) / (ez * ez + ey * ey)),
  );
  return [Math.hypot(cz - (az + t * ez), cy - (ay + t * ey)), t];
}

// Kom delu pripada komad mreže (mn/mx = granice komada [x,y,z])
function classifyPiece(part, mat, mn, mx) {
  const cz = (mn[2] + mx[2]) / 2;
  const cy = (mn[1] + mx[1]) / 2;
  const ext = Math.max(mx[2] - mn[2], mx[1] - mn[1]);
  if (part === "boom") {
    // sitni vijci: kod vrha granika idu sa crevom strele, kod C ostaju na graniku
    if (mat === "steel" && ext < 0.25 && mn[2] > 8.85) return "stick";
    if (
      mat === "steel" &&
      ext < 0.2 &&
      mn[0] > -0.05 &&
      mx[0] < 0.6 &&
      near(cz, cy, "C", 0.6)
    )
      return "boom";
    let [d, t] = segDist(cz, cy, "A", "B");
    if (mat === "chrome" && d < 0.3 && ext > 2) return "boomCylRod";
    if (near(cz, cy, "A", 0.45) && ext < 0.7) return "boomCylRod";
    if (mat === "steel" && d < 0.45 && t > 0.2) return "boomCylBarrel";
    if (mat === "paint" && near(cz, cy, "B", 0.3)) return "boomCylBarrel";
    if (mat === "paint" && mx[2] < 3.3 && mn[2] > 1.3 && mx[1] < 4.2)
      return "swing"; // uši na gornjem stroju
    [d] = segDist(cz, cy, "C", "D");
    if (mat === "steel" && d < 0.55 && mn[1] > 8.4) return "stickCylBarrel";
    return "boom";
  }
  if (part === "stick") {
    const [d] = segDist(cz, cy, "C", "D");
    if (mat === "chrome" && d < 0.3 && ext > 2) return "stickCylRod";
    if (mn[1] > 8.6 && mx[2] < 10.6 && mn[2] > 9.6) return "stickCylRod";
    return "stick";
  }
  if (part === "stick_cylinders") {
    const [d, t] = segDist(cz, cy, "E", "R");
    if (mat === "chrome" && d < 0.3 && ext > 2) return "bktCylRod";
    if (near(cz, cy, "R", 0.5) && ext < 0.8) return "bktCylRod";
    if (near(cz, cy, "E", 0.35) && ext < 0.7) return "bktCylBarrel";
    if (
      mat === "paint" &&
      mn[2] > 11.0 &&
      mx[2] < 12.45 &&
      mn[1] > 3.55 &&
      mx[1] < 4.85 &&
      ext > 1
    )
      return "sideLink";
    if (
      mat === "paint" &&
      mn[2] > 11.8 &&
      mn[1] > 2.6 &&
      mx[1] < 3.85 &&
      ext > 0.9
    )
      return "bucketLink";
    if (mat === "paint" && ext < 0.5 && segDist(cz, cy, "R", "L2")[0] < 0.25)
      return "bucketLink"; // sitni delovi unutar spojnice
    if (
      mat === "steel" &&
      d < 0.6 &&
      t < 0.75 &&
      mn[2] > 10.6 &&
      mx[1] > 6.0 &&
      ext < 3
    )
      return "bktCylBarrel";
    return "stick";
  }
  return WHOLE_PARTS[part] || "swing";
}

// Podeli mrežu na komade koji se ne dodiruju.
// pos: Float64Array (n*3), index: niz indeksa ili null.
// Vraća niz { verts: number[], tris: number[] } (tris = indeksi temena).
function splitComponents(pos, index, n) {
  const parent = new Int32Array(n);
  for (let i = 0; i < n; i++) parent[i] = i;
  const find = (a) => {
    let r = a;
    while (parent[r] !== r) r = parent[r];
    while (parent[a] !== r) {
      const nx = parent[a];
      parent[a] = r;
      a = nx;
    }
    return r;
  };
  const union = (a, b) => {
    a = find(a);
    b = find(b);
    if (a !== b) parent[b] = a;
  };
  const seen = new Map();
  for (let i = 0; i < n; i++) {
    const k =
      Math.round(pos[i * 3] * 1e4) +
      "," +
      Math.round(pos[i * 3 + 1] * 1e4) +
      "," +
      Math.round(pos[i * 3 + 2] * 1e4);
    const j = seen.get(k);
    if (j === undefined) seen.set(k, i);
    else union(j, i);
  }
  const triCount = index ? index.length / 3 : n / 3;
  const tv = (t, k) => (index ? index[t * 3 + k] : t * 3 + k);
  for (let t = 0; t < triCount; t++) {
    union(tv(t, 0), tv(t, 1));
    union(tv(t, 0), tv(t, 2));
  }
  const byRoot = new Map();
  const get = (r) => {
    let c = byRoot.get(r);
    if (!c) byRoot.set(r, (c = { verts: [], tris: [] }));
    return c;
  };
  for (let i = 0; i < n; i++) get(find(i)).verts.push(i);
  for (let t = 0; t < triCount; t++) {
    const c = get(find(tv(t, 0)));
    c.tris.push(tv(t, 0), tv(t, 1), tv(t, 2));
  }
  return [...byRoot.values()];
}

// rotacija tačke [z,y] oko c — isto kao three.js rotation.x = phi
function rotZY(p, c, phi) {
  const dz = p[0] - c[0];
  const dy = p[1] - c[1];
  const s = Math.sin(phi);
  const k = Math.cos(phi);
  return [c[0] + dy * s + dz * k, c[1] + dy * k - dz * s];
}
const lineAng = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const dist2 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

const SIDE_LINK = dist2(PIN.L1, PIN.R);
const BUCKET_LINK = dist2(PIN.L2, PIN.R);
const cross3 = (a, b, c) =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const LINK_SIGN = Math.sign(cross3(PIN.L1, PIN.L2, PIN.R));
const REST_ANG = {
  boomCyl: lineAng(PIN.A, PIN.B),
  stickCyl: lineAng(PIN.C, PIN.D),
  bktCyl: lineAng(PIN.E, PIN.R),
  sideLink: lineAng(PIN.L1, PIN.R),
  bucketLink: lineAng(PIN.L2, PIN.R),
};

// mehanizam kašike: gde je osovina R (u koordinatama strele)
function fourBar(L2s) {
  const c1 = PIN.L1;
  const dz = L2s[0] - c1[0];
  const dy = L2s[1] - c1[1];
  const d = Math.hypot(dz, dy);
  if (d > SIDE_LINK + BUCKET_LINK || d < Math.abs(SIDE_LINK - BUCKET_LINK))
    return null;
  const a = (SIDE_LINK ** 2 - BUCKET_LINK ** 2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(SIDE_LINK ** 2 - a * a, 0));
  const mz = c1[0] + (a * dz) / d;
  const my = c1[1] + (a * dy) / d;
  const s1 = [mz - (h * dy) / d, my + (h * dz) / d];
  const s2 = [mz + (h * dy) / d, my - (h * dz) / d];
  return Math.sign(cross3(c1, L2s, s1)) === LINK_SIGN ? s1 : s2;
}

// [okret, granik, strela, kašika] → položaj svakog tela + dužine cilindara
function solveArm(tb, ts, tk) {
  const bo = (p) => rotZY(p, PIN.F, tb);
  const st = (p) => bo(rotZY(p, PIN.S, ts));
  const L2s = rotZY(PIN.L2, PIN.K, tk);
  const Rs = fourBar(L2s) || PIN.R;
  const A = PIN.A;
  const B = bo(PIN.B);
  const C = bo(PIN.C);
  const D = st(PIN.D);
  const E = st(PIN.E);
  const L1 = st(PIN.L1);
  const R = st(Rs);
  const L2 = st(L2s);
  const pBoom = REST_ANG.boomCyl - lineAng(A, B);
  const pStick = REST_ANG.stickCyl - lineAng(C, D);
  const pBkt = REST_ANG.bktCyl - lineAng(E, R);
  return {
    boom: { pin: PIN.F, phi: tb },
    stick: { pin: bo(PIN.S), phi: tb + ts },
    bucket: { pin: st(PIN.K), phi: tb + ts + tk },
    boomCylRod: { pin: A, phi: pBoom },
    boomCylBarrel: { pin: B, phi: pBoom },
    stickCylBarrel: { pin: C, phi: pStick },
    stickCylRod: { pin: D, phi: pStick },
    bktCylBarrel: { pin: E, phi: pBkt },
    bktCylRod: { pin: R, phi: pBkt },
    sideLink: { pin: L1, phi: REST_ANG.sideLink - lineAng(L1, R) },
    bucketLink: { pin: L2, phi: REST_ANG.bucketLink - lineAng(L2, R) },
    len: { boomCyl: dist2(A, B), stickCyl: dist2(C, D), bktCyl: dist2(E, R) },
  };
}

/* Tajmlajn jedne kašike ------------------------------------------------ */
const CYCLE = 10; // sekundi po jednoj kašiki
const SW = -Math.PI / 2; // okret ka kamionu
// [vreme, okret, granik, strela, kašika] — uglovi u radijanima.
// Pozicije su izračunate za tvoj model: zubi ulaze u gomilu, kašika ne ide
// ispod zemlje, iznad kamiona je visoko, a svi cilindri ostaju u svom hodu.
const KEYS = [
  [0.0, 0, -0.317, -0.093, -1.248], // spreman, zubi nadole iznad gomile
  [1.0, 0, -0.091, -0.115, -1.016], //  zabije zube u gomilu
  [2.3, 0, 0.178, -0.335, -0.134], //   vuče kroz zemlju ka mašini
  [3.0, 0, 0.232, -0.372, 0.518], //    zatvori kašiku
  [3.5, 0, 0.123, -0.299, 0.594], //    izvuče je iz gomile
  [4.6, 0, -0.46, -0.339, 1.323], //    podigne visoko
  [6.1, SW, -0.48, -0.32, 1.3], //      okrene se iznad kamiona
  [6.4, SW, -0.52, -0.28, 1.25], //     smiri se
  [7.3, SW, -0.896, 0.231, -1.429], //  istrese
  [7.45, SW, -0.896, 0.231, -1.3], //   protrese
  [7.6, SW, -0.896, 0.231, -1.45],
  [7.75, SW, -0.896, 0.231, -1.33],
  [7.9, SW, -0.896, 0.231, -1.43],
  [8.6, -1.0, -0.677, -0.008, -0.362], // nazad, visoko preko sanduka
  [9.4, -0.2, -0.337, -0.463, -0.771],
  [10.0, 0, -0.317, -0.093, -1.248], //   opet spreman
];
const READY = KEYS[0].slice(1);

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (t) => t * t * (3 - 2 * t);

function samplePose(tc, out) {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i];
    const b = KEYS[i + 1];
    if (tc <= b[0]) {
      const u = smooth(clamp01((tc - a[0]) / (b[0] - a[0])));
      for (let j = 1; j < 5; j++) out[j - 1] = a[j] + (b[j] - a[j]) * u;
      return out;
    }
  }
  for (let j = 0; j < 4; j++) out[j] = READY[j];
  return out;
}
/* RIG-END ------------------------------------------------------------ */

const SWING_PARTS = [
  "upper_body",
  "cabin",
  "seat",
  "lights_front",
  "lights_cab",
  "cab_handrail",
  "counterweight_rail",
];

// tačke u kašiki (u odnosu na osovinu kašike K, u položaju iz modela)
const BUCKET_LIP = new THREE.Vector3(0.135, -0.511, -2.957); //  zubi
const BUCKET_SOIL = new THREE.Vector3(0.135, -0.815, -1.305); // sredina tereta
// pravac otvora kašike u modelu [z, y] — za "kada zemlja počne da klizi"
const OPEN_DIR = [-0.27, 0.96];

// "kvrgava" polukugla — šum zavisi od pozicije, pa nema pukotina na šavovima
function makeMound(rx, ry, rz, segs = 40) {
  const g = new THREE.SphereGeometry(
    1,
    segs,
    Math.round(segs * 0.45),
    0,
    Math.PI * 2,
    0,
    Math.PI / 2,
  );
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const n =
      1 +
      0.08 * Math.sin(x * 7.1 + z * 3.3) * Math.cos(z * 5.7 - y * 4.1) +
      0.05 * Math.sin(x * 13 - z * 11) +
      0.03 * Math.sin(x * 23 + y * 17 + z * 19);
    p.setXYZ(i, x * rx * n, y * ry * n, z * rz * n);
  }
  g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------------ */
/* Bager — rig po pravim osovinama                                    */
/* ------------------------------------------------------------------ */
function buildRig(scene) {
  const root = scene.clone(true);
  const ex = root.getObjectByName("Excavator") || root;
  root.updateMatrixWorld(true);
  const exInv = new THREE.Matrix4().copy(ex.matrixWorld).invert();

  // gornji stroj (okreće se oko vertikalne ose)
  const swing = new THREE.Group();
  swing.name = "swing";
  ex.add(swing);
  SWING_PARTS.forEach((n) => {
    const o = ex.getObjectByName(n);
    if (o) swing.attach(o);
  });

  // jedno telo = grupa sa početkom u svojoj osovini
  const bodies = { swing };
  for (const name of Object.keys(BODY_PIN)) {
    if (name === "swing") continue;
    const g = new THREE.Group();
    g.name = name;
    const [z, y] = PIN[BODY_PIN[name]];
    g.position.set(0, y, z);
    swing.add(g);
    bodies[name] = g;
  }

  // komade mreža razvrstaj po telima i spoji (telo + materijal = 1 mreža)
  const merged = new Map();
  const m = new THREE.Matrix4();
  const nm = new THREE.Matrix3();
  const v = new THREE.Vector3();
  const parts = [...SPLIT_PARTS, ...Object.keys(WHOLE_PARTS)];

  for (const part of parts) {
    const node = ex.getObjectByName(part);
    if (!node) continue;
    node.updateMatrixWorld(true);
    const meshes = [];
    node.traverse((o) => o.isMesh && meshes.push(o));

    for (const mesh of meshes) {
      const geo = mesh.geometry;
      const pa = geo.attributes.position;
      const na = geo.attributes.normal;
      const n = pa.count;
      m.multiplyMatrices(exInv, mesh.matrixWorld);
      nm.getNormalMatrix(m);
      const P = new Float64Array(n * 3);
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(pa, i).applyMatrix4(m);
        P[i * 3] = v.x;
        P[i * 3 + 1] = v.y;
        P[i * 3 + 2] = v.z;
      }
      const N = new Float32Array(n * 3);
      if (na)
        for (let i = 0; i < n; i++) {
          v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize();
          N[i * 3] = v.x;
          N[i * 3 + 1] = v.y;
          N[i * 3 + 2] = v.z;
        }
      const index = geo.index ? geo.index.array : null;
      const material = Array.isArray(mesh.material)
        ? mesh.material[0]
        : mesh.material;

      let comps;
      if (SPLIT_PARTS.includes(part)) comps = splitComponents(P, index, n);
      else {
        const verts = Array.from({ length: n }, (_, i) => i);
        comps = [{ verts, tris: index ? Array.from(index) : verts }];
      }

      for (const c of comps) {
        const mn = [Infinity, Infinity, Infinity];
        const mx = [-Infinity, -Infinity, -Infinity];
        for (const i of c.verts)
          for (let k = 0; k < 3; k++) {
            mn[k] = Math.min(mn[k], P[i * 3 + k]);
            mx[k] = Math.max(mx[k], P[i * 3 + k]);
          }
        const body = classifyPiece(part, material.name, mn, mx);
        const key = body + "|" + material.uuid;
        let acc = merged.get(key);
        if (!acc) {
          acc = { body, material, pos: [], nrm: [], idx: [] };
          merged.set(key, acc);
        }
        const pin = BODY_PIN[body] ? PIN[BODY_PIN[body]] : [0, 0];
        const base = acc.pos.length / 3;
        const remap = new Map();
        c.verts.forEach((i, j) => {
          remap.set(i, base + j);
          acc.pos.push(P[i * 3], P[i * 3 + 1] - pin[1], P[i * 3 + 2] - pin[0]);
          acc.nrm.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]);
        });
        for (const i of c.tris) acc.idx.push(remap.get(i));
      }
    }
    node.parent.remove(node);
  }

  for (const acc of merged.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(acc.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(acc.nrm, 3));
    g.setIndex(acc.idx);
    if (!acc.nrm.some((x) => x !== 0)) g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, acc.material);
    mesh.name = acc.body;
    bodies[acc.body].add(mesh);
  }

  // zemlja u kašiki
  const dirt = new THREE.Mesh(
    makeMound(1.15, 0.85, 1.05),
    new THREE.MeshStandardMaterial({
      color: DIRT,
      roughness: 1,
      flatShading: true,
    }),
  );
  dirt.position.copy(BUCKET_SOIL);
  dirt.rotation.x = -0.27; // poravnaj sa otvorom kašike
  dirt.visible = false;
  bodies.bucket.add(dirt);

  return { root, ex, swing, bodies, bucket: bodies.bucket, dirt };
}

function applyPose(rig, pose) {
  rig.swing.rotation.y = pose[0];
  const s = solveArm(pose[1], pose[2], pose[3]);
  for (const name in s) {
    const b = rig.bodies[name];
    if (!b) continue;
    b.position.y = s[name].pin[1];
    b.position.z = s[name].pin[0];
    b.rotation.x = s[name].phi;
  }
  return s;
}

export {
  PIN,
  KEYS,
  READY,
  CYCLE,
  SW,
  clamp01,
  smooth,
  samplePose,
  solveArm,
  classifyPiece,
  splitComponents,
  BUCKET_LIP,
  BUCKET_SOIL,
  OPEN_DIR,
  makeMound,
  buildRig,
  applyPose,
};
