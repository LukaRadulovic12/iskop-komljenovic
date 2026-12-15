import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  useGLTF,
  Environment,
  Lightformer,
  ContactShadows,
} from "@react-three/drei";
import * as THREE from "three";
import "./ExcavatorLoadingTruck.css";

/**
 * ExcavatorLoadsTruck — bager kopa iz velike gomile, okreće se i tovari kamion.
 * Posle 7 kašika kamion je pun i odvozi, a prazan se vraća u rikverc.
 *
 * Bager je riggovan po pravim osovinama iz excavator.glb:
 *  - granik se okreće oko stope, strela oko vrha granika, kašika oko vrha strele
 *  - svaki hidraulični cilindar = košuljica na jednoj osovini + klip na drugoj,
 *    pa se klip uvlači/izvlači i nikad ne izlazi iz košuljice
 *  - kašiku pokreće pravi mehanizam (bočne poluge + spojnica kašike)
 *
 * Modeli:  public/models/excavator.glb  i  public/models/truck.glb
 * Upotreba: <ExcavatorLoadsTruck />
 */

const EXCAVATOR_URL = "/models/excavator.glb";
const TRUCK_URL = "/models/truck.glb";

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

/* ------------------------------------------------------------------ */
/* Raspored scene                                                     */
/* ------------------------------------------------------------------ */
const TRUCK_SCALE = 2; // kamion je modelovan u drugoj razmeri od bagera
const TRUCK_POS = new THREE.Vector3(-9.2, 0, -4.4); // levo od bagera, sanduk ispod kašike
const PILE_POS = new THREE.Vector3(0.135, 0, 16); //   velika gomila ispred bagera
const PILE_R = [8, 3.2, 7.4];
const BITE = new THREE.Vector3(0.135, 0, 11.2); //      gde kašika "grize" gomilu
const CRATER_SIGMA = 1.8;
const CRATER_BASE = 0.6; //  već iskopan zasek, da se kašika vidi dok kopa
const CRATER_STEP = 0.3; //  koliko se gomila ulegne po kašiki
const STATIC_CLODS = 70;

// sanduk kamiona (u koordinatama kamiona)
const BED = { x0: -0.35, x1: 4.75, z: 1.2, floor: 1.3, cx: 2.2 };
const BED_INSET = 0.45; // grudve ciljaju bar ovoliko od ivice sanduka

const DIRT_COLORS = ["#8b3a22", "#582719", "#8b3a22", "#582719", "#8b3a22"];
const DIRT = DIRT_COLORS[0];

const LOADS = 7; //  kašika do punog kamiona
const SWAP = 5.5; // kamion odlazi + dolazi novi
const TOTAL = CYCLE * LOADS + SWAP;
const CLODS_PER_LOAD = 110;

const reduceMotion =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ */
/* Oblici zemlje                                                      */
/* ------------------------------------------------------------------ */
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

const craterAt = (x, z, depth) => {
  const dx = x - BITE.x;
  const dz = z - BITE.z;
  return depth * Math.exp(-(dx * dx + dz * dz) / (2 * CRATER_SIGMA ** 2));
};

// visina gomile u svetu (za grudve koje padnu nazad)
function pileHeight(x, z, crater) {
  const dx = (x - PILE_POS.x) / PILE_R[0];
  const dz = (z - PILE_POS.z) / PILE_R[2];
  const r = 1 - dx * dx - dz * dz;
  const h = r > 0 ? PILE_R[1] * Math.sqrt(r) : 0;
  return Math.max(0, h - craterAt(x, z, crater));
}

// teret u sanduku: gomilica u sredini sanduka
const bedBump = (x, z) =>
  Math.max(0, 1 - ((x - BED.cx) / 2.5) ** 2) *
  Math.max(0, 1 - (z / BED.z) ** 2);
const bedHeight = (x, z, fill) =>
  BED.floor + fill * 1.0 + fill * 0.9 * bedBump(x, z);

function makeBedLoad() {
  const g = new THREE.PlaneGeometry(5.0, 2.4, 24, 12);
  g.rotateX(-Math.PI / 2);
  g.translate(BED.cx, 0, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    p.setY(
      i,
      bedBump(x, z) * 0.9 + 0.07 * Math.sin(x * 6.3) * Math.cos(z * 7.7),
    );
  }
  g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------------ */
/* Prašina — meke tačke koje rastu i blede                            */
/* ------------------------------------------------------------------ */
const DUST = 180;
function makeDustMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color("#8b3a22") },
      uScale: { value: 500 },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aAlpha;
      varying float vAlpha;
      uniform float uScale;
      void main() {
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uScale / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vAlpha;
        if (a < 0.005) discard;
        gl_FragColor = vec4(uColor, a);
      }`,
    transparent: true,
    depthWrite: false,
  });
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

function useExcavatorRig() {
  const { scene } = useGLTF(EXCAVATOR_URL);
  return useMemo(() => buildRig(scene), [scene]);
}

/* ------------------------------------------------------------------ */
/* Cela scena + animacija                                             */
/* ------------------------------------------------------------------ */
const CLODS = 360;
const FLYING = 1;
const IN_TRUCK = 2;
const ON_GROUND = 3;
const G = 20; // gravitacija (scena je ~2× veća od metara)

function LoadingScene({ statusRef }) {
  const rig = useExcavatorRig();
  const { scene: truckScene } = useGLTF(TRUCK_URL);
  const truckModel = useMemo(() => truckScene.clone(true), [truckScene]);
  const { gl, camera } = useThree();

  const pileGeo = useMemo(() => makeMound(...PILE_R, 72), []);
  const pileBase = useMemo(
    () => Float32Array.from(pileGeo.attributes.position.array),
    [pileGeo],
  );
  const bedGeo = useMemo(() => makeBedLoad(), []);
  const clodGeo = useMemo(() => new THREE.DodecahedronGeometry(0.26, 0), []);
  const dustMat = useMemo(() => makeDustMaterial(), []);
  const dustGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(DUST * 3), 3),
    );
    g.setAttribute(
      "aSize",
      new THREE.BufferAttribute(new Float32Array(DUST), 1),
    );
    g.setAttribute(
      "aAlpha",
      new THREE.BufferAttribute(new Float32Array(DUST), 1),
    );
    return g;
  }, []);

  const truckRef = useRef(null);
  const loadRef = useRef(null);
  const clodsRef = useRef(null);
  const staticClodsRef = useRef(null);

  // stanje animacije (sve u ref-ovima → bez re-rendera)
  const st = useRef({
    clock: 0,
    soil: 0, //        koliko je kašika puna (0–1)
    emitAcc: 0,
    fill: 0, //        koliko je kamion pun (0–1)
    crater: 0,
    lastCrater: -1,
    suspY: 0,
    suspV: 0,
    prevLip: new THREE.Vector3(),
    lipVel: new THREE.Vector3(),
    dustAcc: 0,
    lastStatus: "",
    prevLoad: -1,
  });
  const pose = useMemo(() => [0, 0, 0, 0], []);
  const tmp = useMemo(
    () => ({
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      c: new THREE.Vector3(),
      t: new THREE.Vector3(),
      m: new THREE.Matrix4(),
      inv: new THREE.Matrix4(),
      q: new THREE.Quaternion(),
      s: new THREE.Vector3(),
      e: new THREE.Euler(),
    }),
    [],
  );
  const clods = useMemo(
    () =>
      Array.from({ length: CLODS }, () => ({
        state: 0,
        p: new THREE.Vector3(),
        v: new THREE.Vector3(),
        r: new THREE.Euler(),
        spin: new THREE.Vector3(),
        size: 1,
        bounced: false,
        t: 0,
        counts: false,
      })),
    [],
  );
  const dust = useMemo(
    () =>
      Array.from({ length: DUST }, () => ({
        alive: false,
        p: new THREE.Vector3(),
        v: new THREE.Vector3(),
        age: 0,
        life: 1,
        s0: 1,
      })),
    [],
  );

  // boje grudvi + grudve oko podnožja gomile (statično)
  useLayoutEffect(() => {
    const c = new THREE.Color();
    const inst = clodsRef.current;
    if (inst) {
      for (let i = 0; i < CLODS; i++) {
        inst.setColorAt(i, c.set(DIRT_COLORS[i % DIRT_COLORS.length]));
        tmp.m.makeScale(0, 0, 0);
        inst.setMatrixAt(i, tmp.m);
      }
      inst.instanceColor.needsUpdate = true;
      inst.instanceMatrix.needsUpdate = true;
    }
    const stat = staticClodsRef.current;
    if (stat) {
      for (let i = 0; i < STATIC_CLODS; i++) {
        const ang = (i / STATIC_CLODS) * Math.PI * 2 + Math.sin(i * 12.9) * 0.3;
        const rad = 1.0 + 0.22 * Math.abs(Math.sin(i * 7.3));
        const size = 0.8 + Math.abs(Math.sin(i * 3.7)) * 2.0;
        tmp.a.set(
          PILE_POS.x + Math.cos(ang) * PILE_R[0] * rad,
          size * 0.12,
          PILE_POS.z + Math.sin(ang) * PILE_R[2] * rad,
        );
        // ne stavljaj grudve tamo gde kašika kopa
        if (craterAt(tmp.a.x, tmp.a.z, 1) > 0.2) tmp.a.y = -5;
        tmp.q.setFromEuler(tmp.e.set(i, i * 2.1, i * 0.7));
        tmp.s.setScalar(size);
        tmp.m.compose(tmp.a, tmp.q, tmp.s);
        stat.setMatrixAt(i, tmp.m);
        stat.setColorAt(i, c.set(DIRT_COLORS[(i * 3) % DIRT_COLORS.length]));
      }
      stat.instanceMatrix.needsUpdate = true;
      stat.instanceColor.needsUpdate = true;
    }
  }, [tmp]);

  const spawnClod = (pos, vel, size, counts) => {
    const c = clods.find((x) => x.state === 0);
    if (!c) return;
    c.state = FLYING;
    c.p.copy(pos);
    c.v.copy(vel);
    c.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    c.spin.set(
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 8,
    );
    c.size = size;
    c.bounced = false;
    c.t = 0;
    c.counts = counts;
  };

  const spawnDust = (pos, amount, spread = 0.6, rise = 0.8) => {
    for (let k = 0; k < amount; k++) {
      const d = dust.find((x) => !x.alive);
      if (!d) return;
      d.alive = true;
      d.p.set(
        pos.x + (Math.random() - 0.5) * spread,
        pos.y + Math.random() * 0.3,
        pos.z + (Math.random() - 0.5) * spread,
      );
      d.v.set(
        (Math.random() - 0.5) * 1.6,
        rise * (0.5 + Math.random()),
        (Math.random() - 0.5) * 1.6,
      );
      d.age = 0;
      d.life = 1.4 + Math.random() * 1.4;
      d.s0 = 1.2 + Math.random() * 1.6;
    }
  };

  // brzina kojom grudva sa mesta `from` sleti na nasumično mesto u sanduku
  const aimIntoBed = (from, truck, fill, out) => {
    const u = (Math.random() + Math.random()) / 2; // gušće ka sredini
    const w = (Math.random() + Math.random()) / 2;
    const lx = BED.x0 + BED_INSET + u * (BED.x1 - BED.x0 - 2 * BED_INSET);
    const lz = (w * 2 - 1) * (BED.z - BED_INSET);
    tmp.t.set(lx, bedHeight(lx, lz, fill), lz).applyMatrix4(truck.matrixWorld);
    const vy = -0.4 - Math.random() * 1.2;
    const h = Math.max(0.6, from.y - tmp.t.y);
    const T = (vy + Math.sqrt(vy * vy + 2 * G * h)) / G; // vreme leta
    return out.set((tmp.t.x - from.x) / T, vy, (tmp.t.z - from.z) / T);
  };

  // ulubljenje u gomili (menja se samo kad se promeni dubina)
  const updatePile = (crater) => {
    const p = pileGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const bx = pileBase[i * 3];
      const by = pileBase[i * 3 + 1];
      const bz = pileBase[i * 3 + 2];
      const y = Math.max(
        by > 0.05 ? 0.04 : by,
        by - craterAt(PILE_POS.x + bx, PILE_POS.z + bz, crater),
      );
      p.setY(i, y);
    }
    p.needsUpdate = true;
    pileGeo.computeVertexNormals();
  };

  useFrame((_, dt) => {
    const S = st.current;
    const d = Math.min(dt, 0.05);
    if (d <= 0) return;
    S.clock = (S.clock + (reduceMotion ? 0 : d)) % TOTAL;
    const t = S.clock;

    const swapping = t >= CYCLE * LOADS;
    const loadIdx = swapping ? LOADS : Math.floor(t / CYCLE);
    const tc = swapping ? 0 : t - loadIdx * CYCLE;
    const ts = swapping ? t - CYCLE * LOADS : 0;

    // ---------- 1) poza bagera (svi delovi + cilindri + poluge) ----------
    if (swapping) for (let j = 0; j < 4; j++) pose[j] = READY[j];
    else samplePose(tc, pose);
    const arm = applyPose(rig, pose);
    rig.root.updateMatrixWorld(true);

    // brzina ivice kašike (grudve je nasleđuju)
    const lip = tmp.a.copy(BUCKET_LIP).applyMatrix4(rig.bucket.matrixWorld);
    S.lipVel.copy(lip).sub(S.prevLip).divideScalar(d);
    if (S.lipVel.lengthSq() > 900) S.lipVel.set(0, 0, 0); // posle skoka u petlji
    S.prevLip.copy(lip);

    // ---------- 2) kamion: odlazak / dolazak + amortizeri ----------
    if (loadIdx !== S.prevLoad && loadIdx === 0) S.fill = 0;
    S.prevLoad = loadIdx;
    let truckZ = TRUCK_POS.z;
    if (swapping) {
      if (ts < 2.4) {
        const u = clamp01(ts / 2.4);
        truckZ = TRUCK_POS.z - u * u * 36; // pun odlazi napred
      } else {
        S.fill = 0;
        const u = clamp01((ts - 2.4) / (SWAP - 2.4));
        truckZ = TRUCK_POS.z - 36 * (1 - u) ** 3; // prazan dolazi u rikverc
      }
    }
    S.suspV += (-70 * S.suspY - 9 * S.suspV) * d;
    S.suspY += S.suspV * d;
    const truck = truckRef.current;
    if (truck) {
      truck.position.z = truckZ;
      truck.position.y =
        (reduceMotion ? 0 : Math.sin(t * 11) * 0.012) + S.suspY;
      truck.updateMatrixWorld(true);
      tmp.inv.copy(truck.matrixWorld).invert();
    }

    // ---------- 3) zemlja u kašiki ----------
    let emit = 0;
    if (!swapping) {
      if (tc < 1.0) S.soil = 0;
      else if (tc < 3.2)
        S.soil = Math.max(S.soil, smooth(clamp01((tc - 1.0) / 2.0)));
      if (tc > 6.4) {
        // zemlja klizi tek kad se otvor kašike okrene nadole
        const phi = arm.bucket.phi;
        const openY = OPEN_DIR[1] * Math.cos(phi) - OPEN_DIR[0] * Math.sin(phi);
        const pour = clamp01((0.35 - openY) / 0.95);
        let target = 1 - Math.pow(pour, 0.8);
        if (tc > 7.9) target = 0;
        if (target < S.soil) {
          emit = (S.soil - target) * CLODS_PER_LOAD;
          S.soil = target;
        }
      }
    } else S.soil = 0;
    rig.dirt.visible = S.soil > 0.02;
    rig.dirt.scale.set(
      0.35 + 0.65 * S.soil,
      0.2 + 0.8 * S.soil,
      0.35 + 0.65 * S.soil,
    );

    // istresanje: grudve iz kašike, ciljano u sanduk, prvo krupne pa sitnije
    S.emitAcc += emit;
    while (S.emitAcc >= 1) {
      S.emitAcc -= 1;
      tmp.b.copy(BUCKET_SOIL).lerp(BUCKET_LIP, 0.3 + Math.random() * 0.5);
      tmp.b.x += (Math.random() - 0.5) * 2.0;
      tmp.b.applyMatrix4(rig.bucket.matrixWorld);
      if (truck) aimIntoBed(tmp.b, truck, S.fill, tmp.c);
      else tmp.c.set(0, -1, 0);
      const big = S.soil > 0.6 ? 1.6 : S.soil > 0.25 ? 1.15 : 0.8;
      spawnClod(tmp.b, tmp.c, (0.45 + Math.random() * 0.75) * big, true);
    }

    // kopanje: prašina kod zuba i par grudvi koje odskoče
    if (!swapping && tc > 1.0 && tc < 2.8) {
      S.dustAcc += d * 7;
      while (S.dustAcc >= 1) {
        S.dustAcc -= 1;
        spawnDust(lip, 1, 1.2, 0.6);
      }
      if (tc < 1.25 && Math.random() < d * 18) {
        tmp.c.set(
          (Math.random() - 0.5) * 2,
          2 + Math.random() * 2,
          -1 - Math.random() * 2,
        );
        spawnClod(lip, tmp.c, 0.4 + Math.random() * 0.5, false);
      }
    }
    // podizanje: poneka grudva otpadne sa ivice nazad na gomilu
    if (!swapping && tc > 3.5 && tc < 4.3 && Math.random() < d * 5) {
      tmp.b.copy(BUCKET_LIP);
      tmp.b.x += (Math.random() - 0.5) * 2.2;
      tmp.b.applyMatrix4(rig.bucket.matrixWorld);
      tmp.c.copy(S.lipVel).multiplyScalar(0.6);
      spawnClod(tmp.b, tmp.c, 0.35 + Math.random() * 0.45, false);
    }

    // ---------- 4) ulubljenje u gomili ----------
    const digProgress = swapping ? 0 : clamp01((tc - 1.0) / 2.5);
    S.crater =
      CRATER_BASE +
      (swapping
        ? CRATER_STEP * LOADS * (1 - smooth(clamp01(ts / SWAP)))
        : CRATER_STEP * (loadIdx + digProgress));
    if (Math.abs(S.crater - S.lastCrater) > 0.01) {
      updatePile(S.crater);
      S.lastCrater = S.crater;
    }

    // ---------- 5) grudve: let, odskok, smirivanje ----------
    const inst = clodsRef.current;
    if (inst) {
      for (let i = 0; i < CLODS; i++) {
        const c = clods[i];
        if (c.state === FLYING) {
          c.v.y -= G * d;
          c.p.addScaledVector(c.v, d);
          c.r.x += c.spin.x * d;
          c.r.y += c.spin.y * d;
          c.r.z += c.spin.z * d;

          // gde je površina ispod grudve?
          tmp.b.copy(c.p).applyMatrix4(tmp.inv); // u koordinatama kamiona
          const overBed =
            truck &&
            tmp.b.x > BED.x0 &&
            tmp.b.x < BED.x1 &&
            Math.abs(tmp.b.z) < BED.z;
          const surface = overBed
            ? truck.position.y +
              bedHeight(tmp.b.x, tmp.b.z, S.fill) * TRUCK_SCALE
            : pileHeight(c.p.x, c.p.z, S.crater);

          if (c.v.y < 0 && c.p.y - c.size * 0.18 <= surface) {
            c.p.y = surface + c.size * 0.18;
            const speed = -c.v.y;
            if (!c.bounced && speed > 5) {
              // odskok — u sanduku mali, da grudva ne ispadne preko stranice
              c.bounced = true;
              const keep = overBed ? 0.12 : 0.4;
              const jit = overBed ? 0.5 : 1.6;
              c.v.y = speed * (overBed ? 0.16 : 0.22);
              c.v.x = c.v.x * keep + (Math.random() - 0.5) * jit;
              c.v.z = c.v.z * keep + (Math.random() - 0.5) * jit;
              c.spin.multiplyScalar(0.5);
              if (Math.random() < 0.35) spawnDust(c.p, 1, 0.8, 0.9);
              if (overBed) S.suspV -= 0.02 * c.size; // kamion se ugne
            } else {
              // smiri se: u kamionu ostaje vezana za kamion
              c.t = 0;
              if (overBed) {
                c.state = IN_TRUCK;
                c.p.copy(tmp.b);
                c.p.x = THREE.MathUtils.clamp(
                  c.p.x,
                  BED.x0 + 0.2,
                  BED.x1 - 0.2,
                );
                c.p.z = THREE.MathUtils.clamp(c.p.z, -BED.z + 0.2, BED.z - 0.2);
                c.p.y =
                  bedHeight(c.p.x, c.p.z, S.fill) +
                  (c.size * 0.18) / TRUCK_SCALE;
                if (c.counts)
                  S.fill = Math.min(1, S.fill + 1 / (CLODS_PER_LOAD * LOADS));
              } else c.state = ON_GROUND;
            }
          }
          if (c.p.y < -5) c.state = 0;
        } else if (c.state === IN_TRUCK || c.state === ON_GROUND) {
          c.t += d;
          if (c.t > 2.4) c.state = 0;
        }

        // matrica za crtanje
        if (c.state === 0) {
          tmp.s.setScalar(0);
          tmp.m.compose(tmp.c.set(0, -50, 0), tmp.q.identity(), tmp.s);
        } else {
          const fade =
            c.state === FLYING ? 1 : 1 - smooth(clamp01((c.t - 1.6) / 0.8)); // utopi se u gomilu
          tmp.s.setScalar(c.size * fade);
          tmp.q.setFromEuler(c.r);
          if (c.state === IN_TRUCK && truck)
            tmp.c.copy(c.p).applyMatrix4(truck.matrixWorld);
          else tmp.c.copy(c.p);
          tmp.m.compose(tmp.c, tmp.q, tmp.s);
        }
        inst.setMatrixAt(i, tmp.m);
      }
      inst.instanceMatrix.needsUpdate = true;
    }

    // ---------- 6) teret u sanduku ----------
    const load = loadRef.current;
    if (load) {
      load.visible = S.fill > 0.01;
      load.scale.y = Math.max(S.fill, 0.01);
      load.position.y = BED.floor + S.fill * 1.0;
    }

    // ---------- 7) prašina ----------
    const pos = dustGeo.attributes.position;
    const sz = dustGeo.attributes.aSize;
    const al = dustGeo.attributes.aAlpha;
    for (let i = 0; i < DUST; i++) {
      const p = dust[i];
      if (p.alive) {
        p.age += d;
        if (p.age >= p.life) p.alive = false;
        p.v.multiplyScalar(1 - 1.4 * d);
        p.v.y += 0.4 * d;
        p.p.addScaledVector(p.v, d);
      }
      const k = p.alive ? p.age / p.life : 1;
      pos.setXYZ(i, p.p.x, p.p.y, p.p.z);
      sz.setX(i, p.alive ? p.s0 * (1 + k * 2.2) : 0);
      al.setX(i, p.alive ? 0.32 * Math.min(1, p.age * 6) * (1 - k) ** 1.5 : 0);
    }
    pos.needsUpdate = true;
    sz.needsUpdate = true;
    al.needsUpdate = true;
    dustMat.uniforms.uScale.value =
      gl.domElement.height /
      2 /
      Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

    // ---------- 8) tekst stanja (bez re-rendera) ----------
    const status = swapping
      ? ts < 2.4
        ? "Kamion pun — odvozi"
        : "Stiže prazan kamion"
      : `Utovar: kašika ${loadIdx + 1} od ${LOADS}`;
    if (statusRef.current && status !== S.lastStatus) {
      statusRef.current.textContent = status;
      S.lastStatus = status;
    }
  });

  return (
    <>
      <primitive object={rig.root} />

      <mesh geometry={pileGeo} position={PILE_POS.toArray()}>
        <meshStandardMaterial color={DIRT} roughness={1} flatShading />
      </mesh>
      <instancedMesh
        ref={staticClodsRef}
        args={[clodGeo, undefined, STATIC_CLODS]}
      >
        <meshStandardMaterial roughness={1} flatShading />
      </instancedMesh>

      <group
        ref={truckRef}
        position={TRUCK_POS.toArray()}
        rotation={[0, -Math.PI / 2, 0]}
        scale={TRUCK_SCALE}
      >
        <primitive object={truckModel} />
        <mesh
          ref={loadRef}
          geometry={bedGeo}
          position={[0, BED.floor, 0]}
          visible={false}
        >
          <meshStandardMaterial color={DIRT} roughness={1} flatShading />
        </mesh>
      </group>

      <instancedMesh
        ref={clodsRef}
        args={[clodGeo, undefined, CLODS]}
        frustumCulled={false}
      >
        <meshStandardMaterial roughness={1} flatShading />
      </instancedMesh>

      <points geometry={dustGeo} material={dustMat} frustumCulled={false} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Kamera — prilagođava se širini ekrana                              */
/* ------------------------------------------------------------------ */
function CameraRig() {
  const { camera, size, scene } = useThree();
  const target = useMemo(() => new THREE.Vector3(-3, 3.4, 4.5), []);

  useFrame(({ clock }) => {
    const aspect = size.width / Math.max(1, size.height);
    const fit = aspect < 1.5 ? Math.min(2.6, 1.5 / aspect) : 1; // telefon → kamera dalje
    const dist = 46 * fit;
    const az =
      0.42 + (reduceMotion ? 0 : Math.sin(clock.elapsedTime * 0.12) * 0.12); // lagano njihanje
    const el = 0.36;

    camera.position.set(
      target.x + Math.sin(az) * Math.cos(el) * dist,
      target.y + Math.sin(el) * dist,
      target.z + Math.cos(az) * Math.cos(el) * dist,
    );
    camera.lookAt(target);

    if (scene.fog) {
      scene.fog.near = dist * 0.95;
      scene.fog.far = dist * 1.9;
    }
    if (camera.far < dist * 3) {
      camera.far = dist * 3;
      camera.updateProjectionMatrix();
    }
  });
  return null;
}

/* ------------------------------------------------------------------ */
/* Sekcija                                                            */
/* ------------------------------------------------------------------ */
export default function ExcavatorLoadsTruck() {
  const sectionRef = useRef(null);
  const statusRef = useRef(null);
  const [near, setNear] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);

  // scena se pravi jednom kad se približiš, posle se samo pauzira
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting);
        if (e.isIntersecting) setMounted(true);
      },
      { rootMargin: "50% 0px 50% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="excavator-loads-truck" ref={sectionRef}>
      {mounted && (
        <Canvas
          key={canvasKey}
          className="elt-canvas"
          frameloop={near ? "always" : "never"}
          dpr={[1, 1.5]}
          camera={{ fov: 30, near: 0.5, far: 200, position: [10, 16, 32] }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              setTimeout(() => setCanvasKey((k) => k + 1), 800); // automatski oporavak
            });
          }}
        >
          <color attach="background" args={["#171717"]} />
          <fog attach="fog" args={["#171717", 44, 88]} />

          <ambientLight intensity={0.35} />
          <directionalLight position={[12, 22, 14]} intensity={2.2} />
          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={3}
              position={[0, 12, 0]}
              rotation-x={Math.PI / 2}
              scale={[30, 30, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              position={[-16, 5, 8]}
              rotation-y={Math.PI / 2}
              scale={[14, 6, 1]}
            />
            <Lightformer
              form="ring"
              color="#ffcc00"
              intensity={1.5}
              position={[0, 3, 26]}
              scale={8}
            />
          </Environment>

          {/* tlo */}
          <mesh rotation-x={-Math.PI / 2} position={[-3, -0.01, 0]}>
            <circleGeometry args={[90, 48]} />
            <meshStandardMaterial color="#171717" roughness={1} />
          </mesh>

          <Suspense fallback={null}>
            <LoadingScene statusRef={statusRef} />
          </Suspense>

          <ContactShadows
            position={[-3, 0.01, 4]}
            scale={84}
            blur={2.5}
            far={14}
            opacity={0.6}
            resolution={512}
          />
          <CameraRig />
        </Canvas>
      )}

      <div className="elt-copy">
        <span className="elt-kicker">Iskop + odvoz</span>
        <h2>
          <span>Iskopamo,</span> <span>utovarimo</span>{" "}
          <span className="elt-accent">i odvezemo</span>
        </h2>
        <p>
          Bager i kamion iz iste ruke — bez čekanja i bez dodatnih prevoznika.
        </p>
        <a href="/kontakt/" className="elt-cta">
          Zakaži besplatnu procenu <span aria-hidden="true">→</span>
        </a>
      </div>

      <div className="elt-status" aria-live="off">
        <span className="elt-dot" aria-hidden="true" />
        <span ref={statusRef}>{`Utovar: kašika 1 od ${LOADS}`}</span>
      </div>
    </section>
  );
}

useGLTF.preload(EXCAVATOR_URL);
useGLTF.preload(TRUCK_URL);
