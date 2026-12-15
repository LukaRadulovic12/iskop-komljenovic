import {
  memo,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import "./ServicesAndOffersAnimation.css";
// rig bagera iz foldera MachineryPreview
import {
  EXCAVATOR_URL,
  TRUCK_URL,
  CYCLE,
  samplePose,
  buildRig,
  applyPose,
} from "../MachineryPreview/MachineryRig";

/**
 * PutOdLivade — "Od livade do autoputa".
 * Sekcija 200vh: 100vh animacija + 100vh tekst ispod.
 * Kad animacija stigne do vrha ekrana, skrol pomera korake (15) umesto stranice,
 * a tek kad se dođe do kraja (ili klikne "Izađi") stranica nastavlja na tekst.
 *
 * Upotreba:  <PutOdLivade />
 * Modeli: public/models/excavator.glb i public/models/truck.glb
 */

// Koliko piksela skrola (točkić / prst) treba za jedan korak animacije.
// Veći broj = treba više skrolovati da se prođe kroz animaciju.
const SKROL_PO_KORAKU = 360;

/* PUT-START ------------------------------------------------------------ */
/* Čista logika (bez three.js) — proverena testovima.                     */

const L = 40; //   put ide od x = −L do x = +L
const W = 14; //   širina iskopa (pojas puta)

// mi: true → ovaj korak radi vaša firma (prikazuje se oznaka "Ovo radimo mi")
const KORACI = [
  {
    naslov: "Livada",
    tekst:
      "Sve počinje od livade. Projektant ucrtava trasu, a mi obilazimo teren: pristup, tlo, gde ide višak zemlje i odakle dolazi materijal.",
    masine: "Procena na terenu",
    mi: true,
  },
  {
    naslov: "Geodetsko obeležavanje",
    tekst:
      "Geometar kolcima obeležava osu i ivice puta i upisuje visine do kojih se kopa. Od ovih kolaca zavisi svaki sledeći korak.",
    masine: "Geometar",
    mi: false,
  },
  {
    naslov: "Krčenje trase",
    tekst:
      "Iz pojasa puta se uklanjaju drveće, šiblje i panjevi — zajedno sa korenjem, da ništa ne istrune ispod puta i ne napravi ulegnuće.",
    masine: "Bager",
    mi: true,
  },
  {
    naslov: "Skidanje humusa",
    tekst:
      "Gornjih 20–30 cm zemlje je puno organskih materija i ne može da nosi teret. Skida se i odlaže sa strane — kasnije služi za kosine i zelene površine.",
    masine: "Bager + kamion",
    mi: true,
  },
  {
    naslov: "Iskop do posteljice",
    tekst:
      "Kopa se do projektovane visine. Višak zemlje kamioni odvoze, a dno iskopa — posteljica — postaje temelj na kome leži ceo put.",
    masine: "Bager + kamion",
    mi: true,
  },
  {
    naslov: "Odvodnjavanje",
    tekst:
      "Voda je najveći neprijatelj puta. Uz ivice se kopaju kanali i polažu drenažne cevi, da voda nikad ne stoji ispod kolovoza.",
    masine: "Bager",
    mi: true,
  },
  {
    naslov: "Zbijanje posteljice",
    tekst:
      "Valjak prelazi preko dna iskopa dok tlo ne postigne propisanu nosivost. To se proverava merenjem kružnom pločom.",
    masine: "Valjak",
    mi: true,
  },
  {
    naslov: "Geotekstil",
    tekst:
      "Preko posteljice se razvlači geotekstil — tkanina koja ne da kamenu da utone u zemlju i zemlji da se pomeša sa kamenom.",
    masine: "Ekipa",
    mi: true,
  },
  {
    naslov: "Donji noseći sloj",
    tekst:
      "Krupan drobljeni kamen se dovozi i razastire u slojevima. Ovaj sloj nosi najveći deo težine svakog vozila koje prođe.",
    masine: "Kamion + bager",
    mi: true,
  },
  {
    naslov: "Gornji noseći sloj",
    tekst:
      "Preko ide sitniji tampon koji se fino ravna u blagom padu, da voda uvek otiče ka ivicama puta.",
    masine: "Kamion + bager",
    mi: true,
  },
  {
    naslov: "Zbijanje tampona",
    tekst:
      "Svaki sloj se valja pre sledećeg. Od dobrog zbijanja zavisi da li će se put ulegnuti već posle prve zime.",
    masine: "Valjak",
    mi: true,
  },
  {
    naslov: "Ivičnjaci",
    tekst:
      "Postavljaju se ivičnjaci: drže ivicu kolovoza da se ne kruni i vode kišnicu ka slivnicima.",
    masine: "Ekipa",
    mi: false,
  },
  {
    naslov: "Noseći sloj asfalta",
    tekst:
      "Finišer razastire vreo noseći sloj asfalta, a valjak ga odmah zbija dok je još topao.",
    masine: "Finišer + valjak",
    mi: false,
  },
  {
    naslov: "Habajući sloj",
    tekst:
      "Završni, fini sloj asfalta po kome se vozi — gladak, vodonepropusan i otporan na habanje.",
    masine: "Finišer + valjak",
    mi: false,
  },
  {
    naslov: "Oznake i saobraćaj",
    tekst:
      "Iscrtavaju se linije, postavljaju znakovi i uređuju bankine. Livada je postala autoput!",
    masine: "Gotovo 🚀",
    mi: false,
  },
];
const N = KORACI.length;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (t) => t * t * (3 - 2 * t);
const smoothstep = (a, b, x) => smooth(clamp01((x - a) / (b - a)));

// koliko je korak k gotov (0..1) kada je skrol na s (0..N)
const napredak = (s, k) => clamp01((s - k) / 0.75);
// smer gradnje: parni koraci idu s leva na desno, neparni nazad → mašine nikad ne "skaču"
const smer = (k) => (k % 2 === 0 ? 1 : -1);
const front = (s, k) => {
  const u = napredak(s, k);
  return smer(k) > 0 ? -L + 2 * L * u : L - 2 * L * u;
};

// koliko je mašina prisutna (0..1) ako radi u koracima `koraci`
function prisustvo(s, koraci) {
  let best = 0;
  let korak = koraci[0];
  for (const k of koraci) {
    const w =
      smoothstep(k - 0.3, k + 0.02, s) * (1 - smoothstep(k + 0.98, k + 1.3, s));
    if (w > best) {
      best = w;
      korak = k;
    }
  }
  return [best, korak];
}

// gde je mašina: front koraka + smer (D) koji se glatko okreće u pauzi na kraju koraka,
// pa mašina ne "skače" kad sledeći korak krene u suprotnom smeru
function polozaj(s, koraci) {
  const [p, kp] = prisustvo(s, koraci);
  let k = Math.floor(s);
  let lokalno = s - k;
  if (!koraci.includes(k)) {
    k = kp;
    lokalno = s >= kp ? 1 : 0;
  }
  const F = front(k + Math.min(lokalno, 1), k);
  let D = smer(k);
  let okret = 0;
  if (koraci.includes(k + 1) && lokalno > 0.75) {
    okret = smoothstep(0.75, 1, lokalno);
    D = smer(k) * (1 - 2 * okret);
  }
  return { p, k, F, D, okret };
}

// gornja površina na kojoj mašina stoji, po koraku
const POVRSINA = {
  2: 0.05,
  3: 0.05,
  4: -0.15,
  5: -0.8,
  6: -0.8,
  7: -0.78,
  8: -0.45,
  9: -0.2,
  10: -0.2,
  12: -0.08,
  13: 0,
};

// kamera: [s, pozicija, meta]
const KAMERA = [
  [0, [42, 50, 88], [0, 0, 0]],
  [1.6, [30, 22, 46], [-2, -1, 0]],
  [4.5, [20, 12, 28], [-4, -1, 0]],
  [8, [-4, 13, 30], [2, -1, 0]],
  [11, [-22, 10, 22], [6, -0.6, 0]],
  [13.4, [-34, 7, 14], [12, -0.2, 0]],
  [15, [-44, 4, 5], [26, 0.3, 0]],
];
function kameraZa(s) {
  // kamera blago prati front gradnje (ne u uvodu i ne na kraju)
  const k = Math.min(N - 1, Math.max(0, Math.floor(s)));
  const prati = smoothstep(1.2, 2.2, s) * (1 - smoothstep(13.8, 14.5, s));
  const dx = prati * 0.9 * front(s, k);
  for (let i = 0; i < KAMERA.length - 1; i++) {
    const [s0, p0, t0] = KAMERA[i];
    const [s1, p1, t1] = KAMERA[i + 1];
    if (s <= s1) {
      const u = smoothstep(s0, s1, s);
      const pos = p0.map((v, j) => v + (p1[j] - v) * u);
      const cilj = t0.map((v, j) => v + (t1[j] - v) * u);
      pos[0] += dx;
      cilj[0] += dx;
      return { pos, cilj };
    }
  }
  const z = KAMERA[KAMERA.length - 1];
  return { pos: z[1], cilj: z[2] };
}

// teren: blagi bregovi, ravno oko puta, iskop u pojasu puta
function visinaTerena(x, z) {
  const az = Math.abs(z);
  if (az < W / 2) return -1.0;
  if (az < W / 2 + 0.6) return -1.0 + (az - W / 2) / 0.6;
  const daleko = smoothstep(W / 2 + 3, W / 2 + 16, az);
  const bregovi =
    1.3 * Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.06) +
    0.7 * Math.sin(x * 0.11 + z * 0.08) +
    0.35 * Math.sin(x * 0.27 - z * 0.21);
  const horizont = Math.max(0, az - 45) * 0.22;
  return (bregovi + 1.2) * daleko * 0.9 + horizont;
}

// deterministički "slučajni" brojevi (isto drveće pri svakom učitavanju)
function rng(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function napraviDrvece() {
  const r = rng(7);
  const out = [];
  // drveće u pojasu puta (krči se u koraku 3)
  for (let i = 0; i < 18; i++) {
    out.push({
      x: -L + 4 + r() * (2 * L - 8),
      z: (r() - 0.5) * (W - 2),
      s: 0.8 + r() * 0.6,
      put: true,
      t: r(),
    });
  }
  // drveće okolo
  let pokusaji = 0;
  while (out.length < 230 && pokusaji++ < 4000) {
    const x = (r() - 0.5) * 230;
    const z = (r() - 0.5) * 170;
    if (Math.abs(z) < W / 2 + 4) continue;
    // šumarci: gušće na nekim mestima
    const gust = 0.5 + 0.5 * Math.sin(x * 0.05 + 2) * Math.cos(z * 0.07 - 1);
    if (r() > gust * 0.9 + 0.1) continue;
    out.push({ x, z, s: 0.7 + r() * 0.9, put: false, t: r() });
  }
  return out;
}

const kolciX = Array.from(
  { length: Math.floor((2 * L) / 5) + 1 },
  (_, i) => -L + i * 5,
);
const crteX = Array.from(
  { length: Math.floor((2 * L) / 6) },
  (_, i) => -L + 1.5 + i * 6,
);
/* PUT-END -------------------------------------------------------------- */

/* ------------------------------------------------------------------ */
/* Three.js delovi                                                    */
/* ------------------------------------------------------------------ */
const BOJA = {
  trava: ["#ffcc00", "#ffcc00", "#ffcc00", "#ffcc00", "#ffcc00"],
  humus: "#ffcc00",
  zemlja: "#8b3a22",
  posteljica: "#8b3a22",
  posteljicaZbijena: "#8b3a22",
  geotekstil: "#e8e6df",
  tamponKrupan: "#8b8a86",
  tamponSitan: "#aeaca7",
  ivicnjak: "#d1cfc9",
  bns: "#3a3938",
  asfalt: "#2e2e2d",
  linija: "#f4f1ea",
  bankina: "#ffcc00",
  zuta: "#ffcc00",
  tamno: "#222222",
  staklo: "#1e3348",
};

function Teren() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(260, 200, 160, 120);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    const boje = new Float32Array(p.count * 3);
    const c = new THREE.Color();
    const r = rng(3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const y = visinaTerena(x, z);
      p.setY(i, y);
      if (y < -0.05) c.set(BOJA.zemlja).offsetHSL(0, 0, (r() - 0.5) * 0.04);
      else {
        const n =
          0.5 +
          0.5 * Math.sin(x * 0.08 + z * 0.05) * Math.cos(z * 0.11 - x * 0.03);
        c.set(BOJA.trava[Math.floor(r() * BOJA.trava.length)]).lerp(
          new THREE.Color("#ffcc00"),
          n * 0.25,
        );
      }
      boje[i * 3] = c.r;
      boje[i * 3 + 1] = c.g;
      boje[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(boje, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={1} flatShading />
    </mesh>
  );
}

// sloj puta koji raste (ili nestaje) za frontom gradnje
function Sloj({
  S,
  korak,
  y0,
  y1,
  w,
  z = 0,
  boja,
  uklanja = false,
  zbija = null,
}) {
  const ref = useRef(null);
  const mat = useRef(null);
  const b0 = useMemo(() => new THREE.Color(boja), [boja]);
  const b1 = useMemo(() => (zbija ? new THREE.Color(zbija[1]) : null), [zbija]);
  useFrame(() => {
    const s = S.current.s;
    const u = napredak(s, korak);
    const f = uklanja ? 1 - u : u;
    const m = ref.current;
    m.visible = f > 0.002;
    if (!m.visible) return;
    const len = 2 * L * f;
    const d = smer(korak);
    // kod uklanjanja ostaje deo ispred fronta; kod gradnje deo iza fronta
    const odLevo = uklanja ? d < 0 : d > 0;
    m.scale.x = len;
    m.position.x = odLevo ? -L + len / 2 : L - len / 2;
    if (zbija && mat.current)
      mat.current.color.copy(b0).lerp(b1, napredak(s, zbija[0]));
  });
  return (
    <mesh ref={ref} position={[0, (y0 + y1) / 2, z]} castShadow receiveShadow>
      <boxGeometry args={[1, y1 - y0, w]} />
      <meshStandardMaterial
        ref={mat}
        color={boja}
        roughness={0.95}
        flatShading
      />
    </mesh>
  );
}

function Cev({ S, korak, z }) {
  const ref = useRef(null);
  const geo = useMemo(
    () => new THREE.CylinderGeometry(0.28, 0.28, 1, 14).rotateZ(Math.PI / 2),
    [],
  );
  useFrame(() => {
    const u = napredak(S.current.s, korak);
    const m = ref.current;
    m.visible = u > 0.002;
    const len = 2 * L * u;
    m.scale.x = Math.max(len, 0.001);
    m.position.x = smer(korak) > 0 ? -L + len / 2 : L - len / 2;
  });
  return (
    <mesh ref={ref} geometry={geo} position={[0, -0.62, z]} castShadow>
      <meshStandardMaterial color="#ffcc00" roughness={0.6} />
    </mesh>
  );
}

function Drvece({ S }) {
  const drvece = useMemo(() => napraviDrvece(), []);
  const deblo = useRef(null);
  const kruna = useRef(null);
  const kruna2 = useRef(null);
  const tmp = useMemo(
    () => ({
      m: new THREE.Matrix4(),
      q: new THREE.Quaternion(),
      p: new THREE.Vector3(),
      s: new THREE.Vector3(),
      c: new THREE.Color(),
    }),
    [],
  );
  const zadnji = useRef(-1);

  const postavi = (s) => {
    const F = front(s, 2);
    const krcenje = napredak(s, 2);
    drvece.forEach((d, i) => {
      let k = 1;
      if (d.put && krcenje > 0) {
        // korak 3 ide s leva na desno: drvo nestaje kad ga front stigne
        k = 1 - smoothstep(-2, 2, F - d.x);
        if (krcenje >= 1) k = 0;
      }
      const y = d.put ? 0.05 : visinaTerena(d.x, d.z);
      const sc = d.s * k;
      tmp.q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), d.t * 6);
      tmp.m.compose(
        tmp.p.set(d.x, y + 1.1 * sc, d.z),
        tmp.q,
        tmp.s.set(sc, sc, sc),
      );
      deblo.current.setMatrixAt(i, tmp.m);
      tmp.m.compose(
        tmp.p.set(d.x, y + 3.1 * sc, d.z),
        tmp.q,
        tmp.s.set(sc * 1.15, sc * 1.05, sc * 1.15),
      );
      kruna.current.setMatrixAt(i, tmp.m);
      tmp.m.compose(
        tmp.p.set(d.x + 0.3 * sc, y + 4.3 * sc, d.z - 0.2 * sc),
        tmp.q,
        tmp.s.set(sc * 0.75, sc * 0.75, sc * 0.75),
      );
      kruna2.current.setMatrixAt(i, tmp.m);
    });
    deblo.current.instanceMatrix.needsUpdate = true;
    kruna.current.instanceMatrix.needsUpdate = true;
    kruna2.current.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => {
    const zelene = [
      "#ffcc00",
      "#ffcc00",
      "#1e3348",
      "#ffcc00",
      "#ffcc00",
      "#ffcc00",
    ];
    drvece.forEach((d, i) => {
      tmp.c.set(zelene[Math.floor(d.t * zelene.length) % zelene.length]);
      kruna.current.setColorAt(i, tmp.c);
      tmp.c.offsetHSL(0, 0, 0.06);
      kruna2.current.setColorAt(i, tmp.c);
    });
    kruna.current.instanceColor.needsUpdate = true;
    kruna2.current.instanceColor.needsUpdate = true;
    postavi(0);
  }, [drvece, tmp]);

  useFrame(() => {
    const s = S.current.s;
    // drveće u pojasu puta menja se samo tokom krčenja
    const kljuc = Math.round(clamp01((s - 1.7) / 1.6) * 400);
    if (kljuc !== zadnji.current) {
      zadnji.current = kljuc;
      postavi(s);
    }
  });

  const n = drvece.length;
  return (
    <group>
      <instancedMesh ref={deblo} args={[undefined, undefined, n]} castShadow>
        <cylinderGeometry args={[0.18, 0.28, 2.2, 6]} />
        <meshStandardMaterial color="#8b3a22" roughness={1} flatShading />
      </instancedMesh>
      <instancedMesh ref={kruna} args={[undefined, undefined, n]} castShadow>
        <icosahedronGeometry args={[1.7, 0]} />
        <meshStandardMaterial roughness={1} flatShading />
      </instancedMesh>
      <instancedMesh ref={kruna2} args={[undefined, undefined, n]} castShadow>
        <icosahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial roughness={1} flatShading />
      </instancedMesh>
    </group>
  );
}

// žbunje i cveće — samo za lepotu
function Zbunje() {
  const ref = useRef(null);
  const cvece = useRef(null);
  const NZ = 160;
  const NC = 260;
  useLayoutEffect(() => {
    const r = rng(11);
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    for (let i = 0; i < NZ; i++) {
      let x;
      let z;
      do {
        x = (r() - 0.5) * 200;
        z = (r() - 0.5) * 150;
      } while (Math.abs(z) < W / 2 + 2.5);
      const s = 0.5 + r() * 0.8;
      m.makeScale(s * 1.3, s, s * 1.3).setPosition(
        x,
        visinaTerena(x, z) + s * 0.4,
        z,
      );
      ref.current.setMatrixAt(i, m);
      ref.current.setColorAt(
        i,
        c.set(["#ffcc00", "#ffcc00", "#ffcc00"][i % 3]),
      );
    }
    const cv = ["#f4f1ea", "#ffcc00", "#ab715e", "#9ea5a9", "#ffcc00"];
    for (let i = 0; i < NC; i++) {
      let x;
      let z;
      do {
        x = (r() - 0.5) * 160;
        z = (r() - 0.5) * 110;
      } while (Math.abs(z) < W / 2 + 1.5);
      const s = 0.12 + r() * 0.1;
      m.makeScale(s, s, s).setPosition(x, visinaTerena(x, z) + 0.15, z);
      cvece.current.setMatrixAt(i, m);
      cvece.current.setColorAt(i, c.set(cv[i % cv.length]));
    }
    [ref, cvece].forEach((x) => {
      x.current.instanceMatrix.needsUpdate = true;
      x.current.instanceColor.needsUpdate = true;
    });
  }, []);
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, NZ]} castShadow>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial roughness={1} flatShading />
      </instancedMesh>
      <instancedMesh ref={cvece} args={[undefined, undefined, NC]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
    </group>
  );
}

function Oblaci() {
  const ref = useRef(null);
  const oblaci = useMemo(() => {
    const r = rng(21);
    return Array.from({ length: 9 }, () => ({
      x: (r() - 0.5) * 240,
      y: 34 + r() * 14,
      z: -60 + (r() - 0.5) * 60,
      s: 4 + r() * 4,
      v: 0.6 + r() * 0.8,
    }));
  }, []);
  useFrame((_, dt) => {
    ref.current.children.forEach((o, i) => {
      o.position.x += oblaci[i].v * dt;
      if (o.position.x > 140) o.position.x = -140;
    });
  });
  return (
    <group ref={ref}>
      {oblaci.map((o, i) => (
        <group key={i} position={[o.x, o.y, o.z]} scale={o.s}>
          {[
            [0, 0, 0, 1],
            [1.1, -0.2, 0.2, 0.75],
            [-1.1, -0.25, -0.1, 0.7],
            [0.4, 0.45, 0, 0.7],
          ].map(([x, y, z, r], j) => (
            <mesh key={j} position={[x, y, z]} scale={r}>
              <icosahedronGeometry args={[1, 1]} />
              <meshStandardMaterial
                color="#f4f1ea"
                roughness={1}
                flatShading
                transparent
                opacity={0.92}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// kolci geometra (korak 2), skidaju se kad krenu ivičnjaci
function Kolci({ S }) {
  const stub = useRef(null);
  const vrh = useRef(null);
  const n = kolciX.length * 2;
  const tmp = useMemo(() => new THREE.Matrix4(), []);
  useFrame(() => {
    const s = S.current.s;
    const F = front(s, 1); // korak 2 ide zdesna nalevo
    const kraj = 1 - smoothstep(11, 11.6, s);
    let i = 0;
    for (const x of kolciX)
      for (const z of [-(W / 2 + 2.4), W / 2 + 2.4]) {
        const k =
          (napredak(s, 1) >= 1
            ? 1
            : smoothstep(1, -1, F - x) * (napredak(s, 1) > 0 ? 1 : 0)) * kraj;
        tmp.makeScale(1, Math.max(k, 0.0001), 1).setPosition(x, 0.6 * k, z);
        stub.current.setMatrixAt(i, tmp);
        tmp.makeScale(1, Math.max(k, 0.0001), 1).setPosition(x, 1.25 * k, z);
        vrh.current.setMatrixAt(i, tmp);
        i++;
      }
    stub.current.instanceMatrix.needsUpdate = true;
    vrh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={stub} args={[undefined, undefined, n]} castShadow>
        <boxGeometry args={[0.12, 1.2, 0.12]} />
        <meshStandardMaterial color="#bab8b3" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={vrh} args={[undefined, undefined, n]}>
        <boxGeometry args={[0.16, 0.3, 0.16]} />
        <meshStandardMaterial
          color="#ffcc00"
          emissive="#ffcc00"
          emissiveIntensity={0.25}
        />
      </instancedMesh>
    </group>
  );
}

// isprekidana linija (korak 15)
function Crte({ S }) {
  const ref = useRef(null);
  const tmp = useMemo(() => new THREE.Matrix4(), []);
  useFrame(() => {
    const s = S.current.s;
    const F = front(s, 14);
    crteX.forEach((x, i) => {
      const on = napredak(s, 14) > 0 && x + 1.5 < F ? 1 : 0;
      tmp.makeScale(on || 0.0001, 1, 1).setPosition(x + 1.5, 0.012, 0);
      ref.current.setMatrixAt(i, tmp);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, crteX.length]}>
      <boxGeometry args={[3, 0.02, 0.16]} />
      <meshStandardMaterial color={BOJA.linija} roughness={0.5} />
    </instancedMesh>
  );
}

/* ---------- mašine ---------- */
const kut = (d) => (d > 0 ? 0 : Math.PI);

function Bager({ S }) {
  const { scene } = useGLTF(EXCAVATOR_URL);
  const rig = useMemo(() => {
    const r = buildRig(scene);
    r.root.traverse((o) => o.isMesh && (o.castShadow = true));
    return r;
  }, [scene]);
  const grupa = useRef(null);
  const poza = useMemo(() => [0, 0, 0, 0], []);
  const t = useRef(0);
  useFrame((_, dt) => {
    const s = S.current.s;
    const { p, k, F, D, okret } = polozaj(s, [2, 3, 4, 5]);
    const g = grupa.current;
    g.visible = p > 0.01;
    if (!g.visible) return;
    t.current += Math.min(dt, 0.05);
    g.position.set(F + D * 10, POVRSINA[k] ?? 0, (1 - p) * 28);
    g.rotation.y = (smer(k) > 0 ? -Math.PI / 2 : Math.PI / 2) + okret * Math.PI;
    samplePose(t.current % CYCLE, poza);
    applyPose(rig, poza);
    rig.dirt.visible = t.current % CYCLE > 2.2 && t.current % CYCLE < 7.45;
  });
  return (
    <group ref={grupa} scale={0.75}>
      <primitive object={rig.root} />
    </group>
  );
}

function Kamion({ S }) {
  const { scene } = useGLTF(TRUCK_URL);
  const model = useMemo(() => {
    const m = scene.clone(true);
    m.traverse((o) => o.isMesh && (o.castShadow = true));
    return m;
  }, [scene]);
  const grupa = useRef(null);
  const teret = useRef(null);
  useFrame(() => {
    const s = S.current.s;
    const A = polozaj(s, [3, 4]); //  pored bagera, bager ga tovari
    const B = polozaj(s, [8, 9]); //  vozi tampon po trasi
    const g = grupa.current;
    g.visible = Math.max(A.p, B.p) > 0.01;
    if (!g.visible) return;
    if (A.p >= B.p) {
      // sanduk tačno ispod kašike: dohvat bagera 9,2 × 0,75 = 6,9; sredina sanduka 2,2 × 1,5 = 3,3
      g.position.set(
        A.F + A.D * 10 - 3.3,
        POVRSINA[A.k] ?? 0,
        -A.D * 6.9 + (1 - A.p) * 30,
      );
      g.rotation.y = 0;
      teret.current.material.color.set(BOJA.zemlja);
    } else {
      g.position.set(B.F - B.D * 10, POVRSINA[B.k], (1 - B.p) * 30);
      g.rotation.y = kut(-smer(B.k)) + B.okret * Math.PI;
      teret.current.material.color.set(
        B.k === 8 ? BOJA.tamponKrupan : BOJA.tamponSitan,
      );
    }
  });
  return (
    <group ref={grupa} scale={1.5}>
      <primitive object={model} />
      <mesh
        ref={teret}
        position={[2.2, 1.6, 0]}
        scale={[2.2, 0.9, 1]}
        castShadow
      >
        <sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={BOJA.zemlja} roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function Valjak({ S }) {
  const grupa = useRef(null);
  const bubanj = useRef(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    const s = S.current.s;
    const { p, k, F, D, okret } = polozaj(s, [6, 10, 12, 13]);
    const g = grupa.current;
    g.visible = p > 0.01;
    if (!g.visible) return;
    t.current += Math.min(dt, 0.05);
    const iza = k >= 12 ? 11 : 4.5;
    const tam = Math.sin(t.current * 1.3) * 2.2;
    g.position.set(
      F - D * (iza + tam),
      POVRSINA[k] ?? 0,
      (k >= 12 ? 1.5 : 0) + (1 - p) * 26,
    );
    g.rotation.y = kut(smer(k)) + okret * Math.PI;
    bubanj.current.rotation.z = -t.current * 2.2;
  });
  const zuta = (
    <meshStandardMaterial color={BOJA.zuta} roughness={0.5} metalness={0.1} />
  );
  return (
    <group ref={grupa} scale={1.4}>
      <group ref={bubanj} position={[1.4, 0.75, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.75, 0.75, 2.3, 22]} />
          <meshStandardMaterial
            color="#454544"
            roughness={0.4}
            metalness={0.5}
          />
        </mesh>
      </group>
      <mesh position={[1.4, 1.25, 0]} castShadow>
        <boxGeometry args={[1.2, 0.35, 2.5]} />
        {zuta}
      </mesh>
      <mesh position={[-0.6, 1.0, 0]} castShadow>
        <boxGeometry args={[2.4, 1.0, 1.8]} />
        {zuta}
      </mesh>
      <mesh position={[-0.4, 2.15, 0]} castShadow>
        <boxGeometry args={[1.2, 1.2, 1.4]} />
        <meshStandardMaterial
          color={BOJA.staklo}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>
      <mesh position={[-0.4, 2.8, 0]} castShadow>
        <boxGeometry args={[1.5, 0.12, 1.7]} />
        {zuta}
      </mesh>
      {[-0.8, 0.8].map((z) => (
        <mesh
          key={z}
          position={[-1.3, 0.55, z]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.55, 0.55, 0.45, 16]} />
          <meshStandardMaterial color={BOJA.tamno} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Finiser({ S }) {
  const grupa = useRef(null);
  const dim = useRef(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    const s = S.current.s;
    const { p, k, F, D, okret } = polozaj(s, [12, 13]);
    const g = grupa.current;
    g.visible = p > 0.01;
    if (!g.visible) return;
    t.current += dt;
    g.position.set(F + D * 2, k === 12 ? -0.2 : -0.08, (1 - p) * 26);
    g.rotation.y = kut(smer(k)) + okret * Math.PI;
    dim.current.children.forEach((c, i) => {
      const f = (t.current * 0.6 + i / 3) % 1;
      c.position.set(-2.2 - f * 0.8, 1.2 + f * 2.5, (i - 1) * 0.6);
      c.scale.setScalar(0.3 + f * 0.9);
      c.material.opacity = 0.35 * (1 - f);
    });
  });
  const zuta = <meshStandardMaterial color={BOJA.zuta} roughness={0.5} />;
  return (
    <group ref={grupa} scale={1.3}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <boxGeometry args={[3, 1.2, 2.6]} />
        {zuta}
      </mesh>
      <mesh position={[2, 0.85, 0]} castShadow>
        <boxGeometry args={[1.2, 0.9, 3]} />
        {zuta}
      </mesh>
      <mesh position={[-1.9, 0.35, 0]} castShadow>
        <boxGeometry args={[0.6, 0.5, 7.7]} />
        <meshStandardMaterial color="#3a3938" roughness={0.6} />
      </mesh>
      <mesh position={[-0.4, 2.15, 0]} castShadow>
        <boxGeometry args={[1.6, 0.1, 2.2]} />
        {zuta}
      </mesh>
      <mesh position={[-0.4, 1.8, 0.9]}>
        <boxGeometry args={[0.1, 0.8, 0.1]} />
        <meshStandardMaterial color={BOJA.tamno} />
      </mesh>
      <group ref={dim}>
        {[0, 1, 2].map((i) => (
          <mesh key={i}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#d1cfc9"
              transparent
              opacity={0.3}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Auta({ S }) {
  const grupa = useRef(null);
  const auta = useMemo(
    () => [
      { boja: "#8b3a22", traka: 2.6, brzina: 16, pomak: 0 },
      { boja: "#f4f1ea", traka: -2.6, brzina: 14, pomak: 40 },
      { boja: "#9ea5a9", traka: 2.6, brzina: 18, pomak: 70 },
      { boja: "#ffcc00", traka: -2.6, brzina: 15, pomak: 100 },
    ],
    [],
  );
  const t = useRef(0);
  useFrame((_, dt) => {
    const s = S.current.s;
    const p = smoothstep(14.5, 14.95, s);
    const g = grupa.current;
    g.visible = p > 0.01;
    if (!g.visible) return;
    t.current += Math.min(dt, 0.05);
    g.children.forEach((c, i) => {
      const a = auta[i];
      const d = a.traka > 0 ? 1 : -1;
      const raspon = 2 * L;
      const x =
        ((((t.current * a.brzina + a.pomak) % raspon) + raspon) % raspon) - L;
      c.position.set(d > 0 ? x : -x, 0, a.traka);
      c.rotation.y = kut(d);
      c.scale.setScalar(p);
    });
  });
  return (
    <group ref={grupa}>
      {auta.map((a, i) => (
        <group key={i}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[3.6, 0.6, 1.6]} />
            <meshStandardMaterial
              color={a.boja}
              roughness={0.35}
              metalness={0.3}
            />
          </mesh>
          <mesh position={[-0.2, 1.05, 0]} castShadow>
            <boxGeometry args={[1.9, 0.5, 1.4]} />
            <meshStandardMaterial
              color={BOJA.staklo}
              roughness={0.15}
              metalness={0.4}
            />
          </mesh>
          {[
            [-1.1, 0.75],
            [1.1, 0.75],
            [-1.1, -0.75],
            [1.1, -0.75],
          ].map(([x, z], j) => (
            <mesh key={j} position={[x, 0.3, z]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.3, 0.3, 0.25, 12]} />
              <meshStandardMaterial color="#171717" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Znak({ S, x, z }) {
  const ref = useRef(null);
  useFrame(() => {
    const p = smoothstep(14.2, 14.7, S.current.s);
    ref.current.visible = p > 0.01;
    ref.current.scale.set(1, Math.max(p, 0.001), 1);
  });
  return (
    <group ref={ref} position={[x, 0, z]}>
      <mesh position={[0, 2, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 4, 8]} />
        <meshStandardMaterial color="#979591" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 4.2, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[3.2, 1.4, 0.08]} />
        <meshStandardMaterial color="#1e3348" roughness={0.5} />
      </mesh>
      <mesh position={[0.05, 4.2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[2.9, 1.15, 0.02]} />
        <meshStandardMaterial
          color="#1e3348"
          emissive="#f4f1ea"
          emissiveIntensity={0.05}
        />
      </mesh>
    </group>
  );
}

function Kamera({ S }) {
  const { camera, size } = useThree();
  const cilj = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const prvi = useRef(true);
  useFrame((_, dt) => {
    const { pos, cilj: c } = kameraZa(S.current.s);
    const aspect = size.width / Math.max(1, size.height);
    const fit = aspect < 1.3 ? Math.min(1.9, 1.3 / aspect) : 1; // telefon → kamera dalje
    tmp.set(
      c[0] + (pos[0] - c[0]) * fit,
      c[1] + (pos[1] - c[1]) * fit,
      c[2] + (pos[2] - c[2]) * fit,
    );
    const k = prvi.current ? 1 : 1 - Math.exp(-dt * 5);
    prvi.current = false;
    camera.position.lerp(tmp, k);
    cilj.lerp(tmp.set(...c), k);
    camera.lookAt(cilj);
  });
  return null;
}

// skrol → s (glatko)
function Napredak({ S }) {
  useFrame((_, dt) => {
    const st = S.current;
    st.s += (st.cilj - st.s) * (1 - Math.exp(-dt * 6));
    if (Math.abs(st.cilj - st.s) < 0.0005) st.s = st.cilj;
  });
  return null;
}

const Scena = memo(function Scena({ S }) {
  const sloj = (props) => <Sloj S={S} {...props} />;
  return (
    <>
      <hemisphereLight args={["#f4f1ea", "#ffcc00", 0.9]} />
      <directionalLight
        position={[60, 80, 40]}
        intensity={2.4}
        color="#f4f1ea"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-80}
        shadow-camera-right={80}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-camera-far={250}
        shadow-bias={-0.0005}
      />
      <Environment resolution={64}>
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[0, 20, 0]}
          rotation-x={Math.PI / 2}
          scale={[60, 60, 1]}
          color="#f4f1ea"
        />
        <Lightformer
          form="rect"
          intensity={0.8}
          position={[-30, 8, 20]}
          rotation-y={Math.PI / 2}
          scale={[30, 10, 1]}
          color="#f4f1ea"
        />
      </Environment>

      <Napredak S={S} />
      <Kamera S={S} />
      <Teren />
      <Drvece S={S} />
      <Zbunje />
      <Oblaci />
      <Kolci S={S} />

      {/* pojas puta: ono što se uklanja */}
      {sloj({
        korak: 3,
        y0: -0.15,
        y1: 0.05,
        w: W + 3.2,
        boja: BOJA.humus,
        uklanja: true,
      })}
      {sloj({
        korak: 4,
        y0: -0.8,
        y1: -0.15,
        w: W + 3.2,
        boja: BOJA.zemlja,
        uklanja: true,
      })}
      {/* posteljica (uvek tu, tamni se kad se zbije) */}
      <Sloj
        S={S}
        korak={-5}
        y0={-1}
        y1={-0.8}
        w={W}
        boja={BOJA.posteljica}
        zbija={[6, BOJA.posteljicaZbijena]}
      />

      {/* ono što se gradi */}
      <Cev S={S} korak={5} z={-(W / 2 - 0.5)} />
      <Cev S={S} korak={5} z={W / 2 - 0.5} />
      {sloj({
        korak: 7,
        y0: -0.8,
        y1: -0.77,
        w: W - 0.4,
        boja: BOJA.geotekstil,
      })}
      {sloj({
        korak: 8,
        y0: -0.77,
        y1: -0.45,
        w: W - 0.6,
        boja: BOJA.tamponKrupan,
      })}
      {sloj({
        korak: 9,
        y0: -0.45,
        y1: -0.2,
        w: W - 0.8,
        boja: BOJA.tamponSitan,
        zbija: [10, "#979591"],
      })}
      {sloj({
        korak: 11,
        y0: -0.2,
        y1: 0.14,
        w: 0.3,
        z: -5.15,
        boja: BOJA.ivicnjak,
      })}
      {sloj({
        korak: 11,
        y0: -0.2,
        y1: 0.14,
        w: 0.3,
        z: 5.15,
        boja: BOJA.ivicnjak,
      })}
      {sloj({ korak: 12, y0: -0.2, y1: -0.08, w: 10, boja: BOJA.bns })}
      {sloj({ korak: 13, y0: -0.08, y1: 0, w: 10, boja: BOJA.asfalt })}
      {sloj({
        korak: 14,
        y0: -0.2,
        y1: 0.02,
        w: 1.6,
        z: -6.1,
        boja: BOJA.bankina,
      })}
      {sloj({
        korak: 14,
        y0: -0.2,
        y1: 0.02,
        w: 1.6,
        z: 6.1,
        boja: BOJA.bankina,
      })}
      {sloj({
        korak: 14,
        y0: 0,
        y1: 0.012,
        w: 0.16,
        z: -4.6,
        boja: BOJA.linija,
      })}
      {sloj({
        korak: 14,
        y0: 0,
        y1: 0.012,
        w: 0.16,
        z: 4.6,
        boja: BOJA.linija,
      })}
      <Crte S={S} />
      <Znak S={S} x={-L + 14} z={-8.5} />
      <Znak S={S} x={L - 20} z={8.5} />

      <Suspense fallback={null}>
        <Bager S={S} />
        <Kamion S={S} />
      </Suspense>
      <Valjak S={S} />
      <Finiser S={S} />
      <Auta S={S} />
    </>
  );
});

/* ------------------------------------------------------------------ */
/* Sekcija                                                            */
/* ------------------------------------------------------------------ */
export default function PutOdLivade() {
  const blok = useRef(null); //    animacija (100vh)
  const tekstRef = useRef(null); // tekst ispod (100vh)
  const S = useRef({ s: 0, cilj: 0 });
  const napr = useRef(0); //       napredak animacije 0..1
  const zakljucano = useRef(false);
  const [korak, setKorak] = useState(0);
  const [p, setP] = useState(0);
  const [blizu, setBlizu] = useState(false);
  const [montiran, setMontiran] = useState(false);

  useEffect(() => {
    const el = blok.current;
    if (!el) return;
    const ukupno = SKROL_PO_KORAKU * N;
    const vrhBloka = () => el.getBoundingClientRect().top + window.scrollY;
    const postavi = (v) => {
      napr.current = clamp01(v);
      S.current.cilj = napr.current * N;
      setP(napr.current);
      setKorak(Math.min(N - 1, Math.floor(napr.current * N)));
    };
    const zakljucaj = () => {
      zakljucano.current = true;
      window.scrollTo(0, vrhBloka());
    };

    // dok je zaključano: skrol pomera animaciju; na kraju (ili početku) pušta stranicu
    const pomeri = (dy, e) => {
      const top = el.getBoundingClientRect().top;
      if (!zakljucano.current) {
        const ulazNadole =
          dy > 0 &&
          napr.current < 1 &&
          top <= 4 &&
          top > -window.innerHeight * 0.5;
        const ulazNagore =
          dy < 0 &&
          napr.current > 0 &&
          top >= -4 &&
          top < window.innerHeight * 0.5;
        if (!ulazNadole && !ulazNagore) return;
        zakljucaj();
      }
      if ((dy > 0 && napr.current >= 1) || (dy < 0 && napr.current <= 0)) {
        zakljucano.current = false; // kraj animacije → stranica ide dalje
        return;
      }
      if (e && e.cancelable) e.preventDefault();
      postavi(napr.current + dy / ukupno);
    };

    const naTockic = (e) => {
      const dy =
        e.deltaMode === 1
          ? e.deltaY * 16
          : e.deltaMode === 2
            ? e.deltaY * window.innerHeight
            : e.deltaY;
      pomeri(dy, e);
    };
    let dodirY = null;
    const naDodirPocetak = (e) => (dodirY = e.touches[0].clientY);
    const naDodir = (e) => {
      if (dodirY === null) return;
      const y = e.touches[0].clientY;
      pomeri((dodirY - y) * 1.6, e);
      dodirY = y;
    };
    const naTaster = (e) => {
      if (!zakljucano.current) return;
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const dalje = ["ArrowDown", "PageDown", " "].includes(e.key);
      const nazad = ["ArrowUp", "PageUp"].includes(e.key);
      if (dalje || nazad) pomeri((dalje ? 1 : -1) * SKROL_PO_KORAKU, e);
    };

    // skrol stranice: uhvati trenutak kad animacija dođe do vrha ekrana
    let prethodni = el.getBoundingClientRect().top;
    const naSkrol = () => {
      const top = el.getBoundingClientRect().top;
      if (zakljucano.current) {
        if (Math.abs(top) > 1) window.scrollTo(0, vrhBloka());
      } else if (
        (prethodni > 0 && top <= 0 && napr.current < 1) ||
        (prethodni < 0 && top >= 0 && napr.current > 0)
      ) {
        zakljucaj();
      }
      prethodni = el.getBoundingClientRect().top;
    };

    window.addEventListener("wheel", naTockic, { passive: false });
    window.addEventListener("touchstart", naDodirPocetak, { passive: true });
    window.addEventListener("touchmove", naDodir, { passive: false });
    window.addEventListener("keydown", naTaster);
    window.addEventListener("scroll", naSkrol, { passive: true });
    const io = new IntersectionObserver(
      ([e]) => {
        setBlizu(e.isIntersecting);
        if (e.isIntersecting) setMontiran(true);
      },
      { rootMargin: "60% 0px 60% 0px" },
    );
    io.observe(el);
    return () => {
      window.removeEventListener("wheel", naTockic);
      window.removeEventListener("touchstart", naDodirPocetak);
      window.removeEventListener("touchmove", naDodir);
      window.removeEventListener("keydown", naTaster);
      window.removeEventListener("scroll", naSkrol);
      io.disconnect();
    };
  }, []);

  const k = KORACI[korak];

  // "Izađi": pusti ekran i idi na tekst ispod animacije
  const izadji = () => {
    zakljucano.current = false;
    const el = tekstRef.current;
    if (el)
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY,
        behavior: "smooth",
      });
  };

  return (
    <section id="od-livade-do-autoputa" className="pl">
      {/* ================= 100vh: ANIMACIJA ================= */}
      <div ref={blok} className="pl-pin">
        <div className="pl-stage">
          {montiran && (
            <Canvas
              className="pl-canvas"
              shadows
              dpr={[1, 1.5]}
              frameloop={blizu ? "always" : "never"}
              camera={{ fov: 32, near: 0.5, far: 400, position: [42, 50, 88] }}
              gl={{
                antialias: true,
                alpha: true,
                toneMapping: THREE.ACESFilmicToneMapping,
              }}
            >
              <fog attach="fog" args={["#f4f1ea", 80, 230]} />
              <Scena S={S} />
            </Canvas>
          )}
          <h2 className="pl-title">
            Od livade <span>do autoputa</span>
            <span className="pl-title-rocket" aria-hidden="true">
              🚀
            </span>
          </h2>
          <div
            className="pl-hint"
            style={{ opacity: p < 0.02 ? 1 : 0 }}
            aria-hidden="true"
          >
            Skrolujte <span>↓</span>
          </div>
        </div>

        <div className="pl-panel">
          <div className="pl-rail" aria-hidden="true">
            <span className="pl-rail-end">🌱 Livada</span>
            <div className="pl-track">
              <div className="pl-fill" style={{ width: `${p * 100}%` }} />
              {KORACI.map((_, i) => (
                <i
                  key={i}
                  className={i <= korak ? "is-done" : ""}
                  style={{ left: `${((i + 0.5) / N) * 100}%` }}
                />
              ))}
              <span
                className="pl-rocket"
                style={{ left: `${Math.min(p * 100, 96)}%` }}
              >
                <span className="pl-rocket-trail" />
                <span className="pl-rocket-emoji">🚀</span>
              </span>
            </div>
            <span className="pl-rail-end">🛣️ Autoput</span>
          </div>

          <div className="pl-row">
            <div key={korak} className="pl-content" aria-live="polite">
              <span className="pl-step">
                {String(korak + 1).padStart(2, "0")}
                <i>/{N}</i>
              </span>
              <h3>{k.naslov}</h3>
              {k.mi && <span className="pl-mi">Ovo radimo mi</span>}
              <p className="pl-text">{k.tekst}</p>
            </div>
            <button type="button" className="pl-exit" onClick={izadji}>
              {korak === N - 1 ? "Dalje" : "Izađi"}{" "}
              <span aria-hidden="true">↓</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= 100vh: TEKST ================= */}
      <div ref={tekstRef} className="pl-after">
        <header className="pl-after-head">
          <div>
            <span className="pl-kicker">Korak po korak</span>
            <h2>
              Kako nastaje put <span>— i šta radimo mi</span>
            </h2>
          </div>
          <div className="pl-after-side">
            <p>
              Od prve lopate do prvog automobila. Koraci označeni žutim su
              zemljani radovi koje radi naša ekipa sa našim mašinama.
            </p>
            <a className="pl-after-cta" href="/kontakt/">
              Treba vam zemljani deo posla? Javite se{" "}
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </header>
        <ol className="pl-list">
          {KORACI.map((kk, i) => (
            <li key={kk.naslov} className={kk.mi ? "is-mi" : ""}>
              <span className="pl-list-num">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{kk.naslov}</h3>
              <p>{kk.tekst}</p>
              <span className="pl-list-tag">
                {kk.mi ? "Ovo radimo mi" : kk.masine}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

useGLTF.preload(EXCAVATOR_URL);
useGLTF.preload(TRUCK_URL);
