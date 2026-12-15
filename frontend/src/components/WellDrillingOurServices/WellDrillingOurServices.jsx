import { memo, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PHONE, PHONE_LABEL } from "../../data/contact";
import rigPhotoSet from "../../assets/radovi/busenje-bunara.jpg?w=520;900&format=webp&as=srcset";
import rigPhoto from "../../assets/radovi/busenje-bunara.jpg?w=900&format=webp";
import "./WellDrillingOurServices.css";

/* ------------------------------------------------------------
   NAŠE USLUGE — bušenje bunara (prva sekcija posle hero-a)
   Tri vrste bunara. Za svaku: presek tla u pravoj razmeri
   (lenjir u metrima) i klizač PRE / POSLE.
   TODO: proveri dubine, slojeve i trajanje sa ocem.
   ------------------------------------------------------------ */

const SERVICES = [
  {
    id: "buseni",
    name: "Bušeni",
    depth: "20 – 100 m",
    title: "Bušeni bunar",
    lead:
      "Garnitura buši kroz glinu, pesak i šljunak do vodonosnog sloja. Ugrađujemo PVC cevi i filter, zasipamo ga šljunkom i ispiramo bunar dok voda ne poteče bistra.",
    includes: [
      "Bušenje do vodonosnog sloja",
      "PVC cevi i filter-cev",
      "Šljunčani zasip i zaptivanje odozgo",
      "Ispiranje do bistre vode",
      "Pumpa i cev do kuće, po dogovoru",
    ],
    specs: [
      ["Dubina", "20 – 100 m"],
      ["Trajanje", "1 – 2 dana"],
      ["Najbolje za", "Kuću i vodu za piće"],
    ],
    pre: "Ispod suvog dvorišta, na oko 35 m, nalazi se čista voda.",
    post: "Cev do vodonosnog sloja, pumpa i voda na slavini.",
    max: 50,
    ticks: [0, 10, 20, 30, 40, 50],
    layers: [
      ["humus", 0, 1],
      ["glina", 1, 8],
      ["pesak", 8, 20],
      ["sljunak", 20, 35],
      ["voda", 35, 45],
      ["lapor", 45, 50],
    ],
  },
  {
    id: "kopani",
    name: "Kopani",
    depth: "4 – 15 m",
    title: "Kopani bunar",
    lead:
      "Bagerom kopamo jamu i spuštamo betonske prstenove do vode. Širok bunar drži veliku zalihu vode, a lako se čisti i održava.",
    includes: [
      "Iskop bagerom",
      "Betonski prstenovi Ø 80 – 120 cm",
      "Šljunčani filter na dnu",
      "Glinena brava i betonski poklopac",
    ],
    specs: [
      ["Dubina", "4 – 15 m"],
      ["Trajanje", "1 – 3 dana"],
      ["Najbolje za", "Zalivanje i zalihu vode"],
    ],
    pre: "Voda je plitko — oko 6 m ispod trave.",
    post: "Prstenovi do vode, šljunak na dnu i poklopac odozgo.",
    max: 12,
    ticks: [0, 2, 4, 6, 8, 10, 12],
    layers: [
      ["humus", 0, 0.5],
      ["glina", 0.5, 3],
      ["pesak", 3, 6],
      ["voda", 6, 10],
      ["lapor", 10, 12],
    ],
  },
  {
    id: "upojni",
    name: "Upojni",
    depth: "2 – 4 m",
    title: "Upojni bunar",
    lead:
      "Kišnicu sa oluka odvodimo u jamu sa krupnim šljunkom. Jama prolazi kroz glinu do peska, pa se voda brzo upija — bare oko kuće posle kiše nestaju.",
    includes: [
      "Iskop jame kroz sloj gline",
      "Ispuna od krupnog šljunka",
      "Geotekstil protiv zamuljivanja",
      "Priključak oluka",
    ],
    specs: [
      ["Dubina", "2 – 4 m"],
      ["Trajanje", "Pola dana"],
      ["Najbolje za", "Kišnicu sa krova"],
    ],
    pre: "Glina ne upija vodu, pa kišnica stoji oko kuće.",
    post: "Oluk vodi kišnicu u šljunak, a ona odlazi u pesak.",
    max: 5,
    ticks: [0, 1, 2, 3, 4, 5],
    layers: [
      ["humus", 0, 0.4],
      ["glina", 0.4, 2.5],
      ["pesak", 2.5, 5],
    ],
  },
];

const LAYER = {
  humus: { name: "Humus", fill: "#582719" },
  glina: { name: "Glina", fill: "#8b3a22" },
  pesak: { name: "Pesak", fill: "#8b3a22" },
  sljunak: { name: "Šljunak", fill: "#686765" },
  voda: { name: "Vodonosni sloj", fill: "#1e3348" },
  lapor: { name: "Nepropusni sloj", fill: "#222222" },
};

/* ---------------- geometrija scene ---------------- */
const VB_W = 1200;
const VB_H = 620;
const SURF = 170; // nivo trave
const UNDER = VB_H - SURF - 26;
const MOBILE_VB = { x: 300, w: 600 }; // na telefonu se vidi samo sredina scene

// pseudo-slučajni brojevi sa semenom → tekstura je uvek ista
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildTexture(kind, y0, y1, seed) {
  const r = rng(seed);
  const h = y1 - y0;
  const out = [];
  if (h < 6) return out;
  if (kind === "humus") {
    for (let i = 0; i < 26; i++) {
      const x = r() * VB_W;
      const len = Math.min(h - 4, 10 + r() * 26);
      out.push(<path key={i} d={`M${x} ${y0} q${(r() - 0.5) * 14} ${len / 2} ${(r() - 0.5) * 10} ${len}`} stroke="#582719" strokeWidth="1.6" fill="none" />);
    }
  } else if (kind === "glina") {
    const n = Math.max(2, Math.floor(h / 16));
    for (let i = 0; i < n; i++) {
      const y = y0 + ((i + 0.6) * h) / n;
      out.push(<path key={i} d={`M0 ${y} C300 ${y - 4} 600 ${y + 5} 900 ${y - 2} S1150 ${y + 3} 1200 ${y}`} stroke="#8b3a22" strokeWidth="2" fill="none" opacity="0.7" />);
    }
  } else if (kind === "pesak") {
    const n = Math.round(h * 1.6);
    for (let i = 0; i < n; i++) {
      out.push(<circle key={i} cx={r() * VB_W} cy={y0 + 2 + r() * (h - 4)} r={0.8 + r() * 1.4} fill={r() > 0.5 ? "#a2a19c" : "#8b3a22"} />);
    }
  } else if (kind === "sljunak" || kind === "voda") {
    const n = Math.round(h * 0.8);
    const tones = kind === "voda" ? ["#9ea5a9", "#807e7b", "#1e3348"] : ["#807e7b", "#979591", "#51504f"];
    for (let i = 0; i < n; i++) {
      const rx = 3 + r() * 6;
      out.push(<ellipse key={i} cx={r() * VB_W} cy={y0 + rx + r() * Math.max(1, h - rx * 2)} rx={rx} ry={rx * (0.55 + r() * 0.3)} fill={tones[Math.floor(r() * 3)]} />);
    }
  } else if (kind === "lapor") {
    for (let i = 0; i < 9; i++) {
      const x = r() * VB_W;
      out.push(<path key={i} d={`M${x} ${y0 + 6 + r() * Math.max(1, h - 12)} l${18 + r() * 30} ${(r() - 0.5) * 10} l${14 + r() * 20} ${(r() - 0.5) * 10}`} stroke="#3a3938" strokeWidth="1.6" fill="none" />);
    }
  }
  return out;
}

/* ---------------- delovi scene ---------------- */
function House({ gutter }) {
  return (
    <g>
      <rect x="452" y="44" width="16" height="40" fill="#222222" />
      <polygon points="334,100 430,40 526,100" fill="#582719" stroke="#454544" strokeWidth="3" strokeLinejoin="round" />
      <rect x="350" y="98" width="160" height={SURF - 98} fill="#222222" />
      <rect x="368" y="114" width="30" height="26" rx="2" fill="#ffcc00" opacity="0.9" />
      <rect x="410" y="114" width="30" height="26" rx="2" fill="#ffcc00" opacity="0.75" />
      <rect x="464" y="122" width="26" height={SURF - 122} fill="#582719" />
      {gutter && <path d="M334 101 H520 V160" fill="none" stroke="#c5c3be" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
}

function Scenery() {
  return (
    <g>
      <rect x="146" y="104" width="10" height="68" fill="#582719" />
      <circle cx="150" cy="96" r="34" fill="#1e3348" />
      <circle cx="126" cy="112" r="22" fill="#1e3348" />
      <circle cx="176" cy="110" r="24" fill="#1e3348" />
      <g fill="#582719">
        {[940, 990, 1040, 1090, 1140, 1190].map((x) => (
          <rect key={x} x={x} y="128" width="7" height="44" rx="1.5" />
        ))}
        <rect x="930" y="138" width="270" height="5" />
        <rect x="930" y="156" width="270" height="5" />
      </g>
      <rect x="1060" y="96" width="9" height="76" fill="#582719" />
      <circle cx="1064" cy="86" r="30" fill="#1e3348" />
      <circle cx="1088" cy="100" r="20" fill="#1e3348" />
    </g>
  );
}

const BLADES = (() => {
  const r = rng(11);
  return Array.from({ length: 160 }, () => [r() * VB_W, 4 + r() * 8, (r() - 0.5) * 5]);
})();

function Grass({ dry }) {
  const c = dry ? "#8b3a22" : "#ffcc00";
  return (
    <g>
      <rect x="0" y={SURF - 3} width={VB_W} height="8" fill={c} />
      <g stroke={c} strokeWidth="2" strokeLinecap="round">
        {BLADES.map(([x, h, lean], i) => (
          <line key={i} x1={x} y1={SURF} x2={x + lean} y2={SURF - h * (dry ? 0.6 : 1)} />
        ))}
      </g>
    </g>
  );
}

function Note({ x, y, to, label, i, fs }) {
  return (
    <g className="wdos-note" style={{ "--i": i }}>
      <path d={`M${to} ${y} H${x - 10}`} pathLength="1" className="wdos-note-line" />
      <circle cx={to} cy={y} r="4.5" className="wdos-note-dot" />
      <text x={x} y={y + fs * 0.34} className="wdos-svg-label" style={{ fontSize: fs }}>
        {label}
      </text>
    </g>
  );
}

function PostBuseni({ D, lx, fs }) {
  const top = SURF - 22;
  const slots = Math.floor((D(44.5) - D(36)) / 9);
  return (
    <g>
      {/* cev do baštenske slavine */}
      <path d={`M680 ${D(1.2)} H598 V${SURF}`} fill="none" stroke="#9ea5a9" strokeWidth="6" strokeLinejoin="round" />
      <rect x="592" y="112" width="12" height={SURF - 112} rx="2" fill="#979591" />
      <path d="M598 118 h18 v8" fill="none" stroke="#d1cfc9" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="590" y="104" width="16" height="8" rx="2" fill="#ffcc00" />
      <g className="wdos-drops">
        <circle cx="616" cy="134" r="3.2" />
        <circle cx="616" cy="134" r="3.2" />
        <circle cx="616" cy="134" r="3.2" />
      </g>
      <rect x="674" y={SURF} width="32" height={D(46) - SURF} fill="#582719" />
      <rect x="674" y={D(35)} width="32" height={D(46) - D(35)} fill="#8b8a86" />
      <g fill="#aeaca7">
        {Array.from({ length: 14 }, (_, k) => (
          <circle key={k} cx={678 + (k % 3) * 12} cy={D(35) + 6 + k * ((D(46) - D(35) - 12) / 14)} r="2.6" />
        ))}
      </g>
      <rect x="683" y={top + 8} width="14" height={D(45.5) - top - 8} fill="#f4f1ea" />
      <g stroke="#1e3348" strokeWidth="2">
        {Array.from({ length: slots }, (_, k) => (
          <line key={k} x1="685" x2="695" y1={D(36) + k * 9} y2={D(36) + k * 9} />
        ))}
      </g>
      <rect x="686" y={D(35.5)} width="8" height={D(45) - D(35.5)} fill="#9ea5a9" className="wdos-rise" />
      <rect x="684" y={D(41)} width="12" height="30" rx="3" fill="#ffcc00" />
      <rect x="672" y={top} width="36" height="26" rx="4" fill="#d1cfc9" />
      <rect x="678" y={top - 6} width="24" height="8" rx="2" fill="#aeaca7" />
      <Note x={lx} y={top + 10} to={710} label="Glava bunara" i={0} fs={fs} />
      <Note x={lx} y={D(14)} to={698} label="PVC cev" i={1} fs={fs} />
      <Note x={lx} y={D(38)} to={708} label="Filter" i={2} fs={fs} />
      <Note x={lx} y={D(42.6)} to={697} label="Pumpa" i={3} fs={fs} />
    </g>
  );
}

function PostKopani({ D, lx, fs }) {
  const ringH = D(1) - D(0);
  const rings = [];
  for (let y = SURF - 12; y < D(8) - 1; y += ringH) rings.push(y);
  return (
    <g>
      <rect x="626" y={SURF} width="14" height={D(1.5) - SURF} fill="#582719" />
      <rect x="730" y={SURF} width="14" height={D(1.5) - SURF} fill="#582719" />
      {rings.map((y) => (
        <g key={y}>
          <rect x="640" y={y} width="90" height={Math.min(ringH - 2, D(8) - y)} rx="2" fill="#aeaca7" />
          <rect x="650" y={y} width="70" height={Math.min(ringH - 2, D(8) - y)} fill="#582719" />
        </g>
      ))}
      <rect x="650" y={D(6.6)} width="70" height={D(8) - D(6.6)} fill="#9ea5a9" className="wdos-rise" />
      <rect x="640" y={D(8)} width="90" height={D(8.4) - D(8)} fill="#979591" />
      <rect x="632" y={SURF - 22} width="106" height="12" rx="3" fill="#dddad4" />
      <Note x={lx} y={SURF - 16} to={740} label="Poklopac" i={0} fs={fs} />
      <Note x={lx} y={D(3)} to={732} label="Prstenovi" i={1} fs={fs} />
      <Note x={lx} y={D(7.2)} to={720} label="Voda" i={2} fs={fs} />
      <Note x={lx} y={D(8.25)} to={732} label="Šljunak" i={3} fs={fs} />
    </g>
  );
}

function PostUpojni({ D, lx, fs }) {
  const rows = 6;
  return (
    <g>
      <path d={`M520 160 V${D(0.6)} H620`} fill="none" stroke="#c5c3be" strokeWidth="6" strokeLinejoin="round" />
      <rect x="620" y={D(0.4)} width="110" height={D(3) - D(0.4)} fill="#8b8a86" />
      <g fill="#aeaca7">
        {Array.from({ length: rows * 6 }, (_, k) => (
          <ellipse key={k} cx={630 + (k % 6) * 18} cy={D(0.4) + 12 + Math.floor(k / 6) * ((D(3) - D(0.4) - 24) / (rows - 1))} rx="6" ry="4" />
        ))}
      </g>
      <rect x="620" y={D(0.4)} width="110" height={D(3) - D(0.4)} fill="none" stroke="#dddad4" strokeWidth="2.5" strokeDasharray="8 6" />
      <g className="wdos-seep" stroke="#9ea5a9" strokeWidth="3.5" strokeLinecap="round" fill="none">
        <path d={`M640 ${D(3) + 8} l-12 40`} pathLength="1" />
        <path d={`M675 ${D(3) + 8} v46`} pathLength="1" />
        <path d={`M710 ${D(3) + 8} l12 40`} pathLength="1" />
      </g>
      <Note x={lx} y={D(0.6)} to={622} label="Od oluka" i={0} fs={fs} />
      <Note x={lx} y={D(1.5)} to={732} label="Šljunak" i={1} fs={fs} />
      <Note x={lx} y={D(2.6)} to={732} label="Geotekstil" i={2} fs={fs} />
      <Note x={lx} y={D(3.7)} to={722} label="U pesak" i={3} fs={fs} />
    </g>
  );
}

// Scena se iscrtava samo kad se promeni bunar ili veličina ekrana.
// Klizač pomera samo dva pravougaonika (preClip / postClip) direktno, bez React-a.
const Scene = memo(function Scene({ service, mobile, preClip, postClip }) {
  const uid = useId().replace(/:/g, "");
  const vx = mobile ? MOBILE_VB.x : 0;
  const vw = mobile ? MOBILE_VB.w : VB_W;
  const cut = vx + vw;
  const fs = mobile ? 25 : 21;
  const D = (d) => SURF + (d / service.max) * UNDER;
  const rulerX = vx + (mobile ? 50 : 64);
  const lx = { buseni: 736, kopani: 768, upojni: 756 }[service.id];

  const layers = useMemo(
    () =>
      service.layers.map(([kind, a, b], i) => {
        const y0 = SURF + (a / service.max) * UNDER;
        const y1 = SURF + (b / service.max) * UNDER;
        return { kind, y0, y1, tex: buildTexture(kind, y0, y1, 31 + i * 17 + service.max) };
      }),
    [service],
  );
  const water = layers.find((l) => l.kind === "voda");
  const rain = service.id === "upojni";

  return (
    <svg viewBox={`${vx} 0 ${vw} ${VB_H}`} className="wdos-svg" role="img" aria-label={`Presek tla. Pre: ${service.pre} Posle: ${service.post}`}>
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#15212d" />
          <stop offset="1" stopColor="#1e3348" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="0.82" cy="1" r="0.6">
          <stop offset="0" stopColor="#ffcc00" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffcc00" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${uid}-pre`}>
          <rect ref={preClip} x={vx} y="0" width={vw} height={VB_H} />
        </clipPath>
        <clipPath id={`${uid}-post`}>
          <rect ref={postClip} x={cut} y="0" width="0" height={VB_H} />
        </clipPath>
        {water && (
          <clipPath id={`${uid}-aq`}>
            <rect x="0" y={water.y0} width={VB_W} height={water.y1 - water.y0} />
          </clipPath>
        )}
      </defs>

      <rect width={VB_W} height={SURF} fill={`url(#${uid}-sky)`} />
      <rect width={VB_W} height={SURF} fill={`url(#${uid}-glow)`} />
      {rain && (
        <g className="wdos-rain">
          {Array.from({ length: 34 }, (_, k) => (
            <line key={k} x1={20 + k * 35} y1={-20 - (k % 4) * 30} x2={14 + k * 35} y2={-4 - (k % 4) * 30} style={{ animationDelay: `${(k % 5) * 0.17}s` }} />
          ))}
        </g>
      )}
      <Scenery />
      <House gutter={rain} />

      {layers.map((l) => (
        <g key={l.kind}>
          <rect x="0" y={l.y0} width={VB_W} height={l.y1 - l.y0} fill={LAYER[l.kind].fill} />
          {l.tex}
        </g>
      ))}
      {water && (
        <g clipPath={`url(#${uid}-aq)`}>
          <g className="wdos-flow">
            {[0, 1].map((rep) =>
              Array.from({ length: 70 }, (_, k) => (
                <circle
                  key={`${rep}-${k}`}
                  cx={rep * VB_W + ((k * 97) % VB_W)}
                  cy={water.y0 + 8 + ((k * 53) % Math.max(10, water.y1 - water.y0 - 16))}
                  r={1.6 + (k % 3)}
                />
              )),
            )}
          </g>
        </g>
      )}

      {/* PRE */}
      <g clipPath={`url(#${uid}-pre)`}>
        <g className="wdos-pre-dim">
          <rect x="0" y="0" width={VB_W} height={VB_H} fill="#0b0b0c" opacity="0.22" />
        </g>
        <Grass dry />
        {rain && <ellipse cx="560" cy={SURF + 1} rx="120" ry="7" fill="#9ea5a9" opacity="0.6" />}
        {layers.map(
          (l) =>
            l.y1 - l.y0 >= fs + 10 && (
              <text key={l.kind} x={rulerX + 26} y={l.y0 + Math.min((l.y1 - l.y0) / 2, 44) + fs * 0.34} className="wdos-svg-label wdos-svg-label--soft" style={{ fontSize: fs }}>
                {LAYER[l.kind].name}
              </text>
            ),
        )}
        {water && <line x1={vx} x2={vx + vw} y1={water.y0} y2={water.y0} stroke="#9ea5a9" strokeWidth="2" strokeDasharray="10 8" />}
      </g>

      {/* POSLE */}
      <g clipPath={`url(#${uid}-post)`}>
        <Grass />
        {service.id === "buseni" && <PostBuseni D={D} lx={lx} fs={fs} />}
        {service.id === "kopani" && <PostKopani D={D} lx={lx} fs={fs} />}
        {service.id === "upojni" && <PostUpojni D={D} lx={lx} fs={fs} />}
      </g>

      {/* lenjir u metrima */}
      <g className="wdos-ruler">
        <line x1={rulerX} x2={rulerX} y1={SURF} y2={VB_H - 8} />
        {service.ticks.map((t) => (
          <g key={t}>
            <line x1={rulerX - 8} x2={rulerX} y1={D(t)} y2={D(t)} />
            <text x={rulerX - 14} y={D(t) + fs * 0.3} textAnchor="end" style={{ fontSize: fs * 0.82 }}>
              {t}
            </text>
          </g>
        ))}
        <text x={rulerX - 14} y={SURF - 14} textAnchor="end" style={{ fontSize: fs * 0.82 }}>
          m
        </text>
      </g>
    </svg>
  );
});

/* ---------------- klizač ---------------- */
const MOBILE_Q = "(max-width: 720px)";

function useMobile() {
  const [m, setM] = useState(() => typeof window !== "undefined" && window.matchMedia(MOBILE_Q).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_Q);
    const on = () => setM(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return m;
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const REST = 46; // gde ručka staje posle otkrivanja (u %)

function Stage({ service }) {
  const mobile = useMobile();
  const wrap = useRef(null);
  const range = useRef(null);
  const preClip = useRef(null);
  const postClip = useRef(null);
  const mobileRef = useRef(mobile);
  const pos = useRef(100); // gde je ručka sada (100 = ceo ekran „pre“)
  const target = useRef(100); // gde ručka ide
  const vel = useRef(0);
  const raf = useRef(0);
  const dragging = useRef(false);
  const seen = useRef(false);
  const [hint, setHint] = useState(true);

  // pomeri rez i ručku direktno u DOM-u (bez ponovnog iscrtavanja scene)
  function apply() {
    const el = wrap.current;
    if (!el) return;
    const x = pos.current;
    const vx = mobileRef.current ? MOBILE_VB.x : 0;
    const vw = mobileRef.current ? MOBILE_VB.w : VB_W;
    const cut = vx + (x / 100) * vw;
    el.style.setProperty("--pos", `${x}%`);
    el.dataset.edge = x < 16 ? "l" : x > 84 ? "r" : "";
    preClip.current?.setAttribute("width", Math.max(0, cut - vx));
    postClip.current?.setAttribute("x", cut);
    postClip.current?.setAttribute("width", Math.max(0, vx + vw - cut));
    if (range.current) {
      range.current.value = String(Math.round(x));
      range.current.setAttribute("aria-valuetext", `${Math.round(100 - x)}% posle radova`);
    }
  }

  // opruga: dok se vuče — brzo prati prst, inače klizne mekše, sa malim zaletom
  function tick() {
    const d = target.current - pos.current;
    const k = dragging.current ? 0.3 : 0.085;
    const damp = dragging.current ? 0.55 : 0.74;
    vel.current = vel.current * damp + d * k;
    pos.current = Math.min(100, Math.max(0, pos.current + vel.current));
    apply();
    if (Math.abs(d) > 0.04 || Math.abs(vel.current) > 0.04) {
      raf.current = requestAnimationFrame(tick);
    } else {
      pos.current = target.current;
      vel.current = 0;
      apply();
      raf.current = 0;
    }
  }

  function goTo(v, instant = false) {
    target.current = Math.min(100, Math.max(0, v));
    if (instant || reducedMotion()) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      pos.current = target.current;
      vel.current = 0;
      apply();
      return;
    }
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  }

  function interacted() {
    if (hint) setHint(false);
  }

  // nova scena (drugi bunar ili druga veličina ekrana) → postavi rez odmah,
  // pa ponovo otkrij bunar ako je sekcija već viđena
  useLayoutEffect(() => {
    mobileRef.current = mobile;
    apply();
    if (seen.current && !reducedMotion()) {
      pos.current = Math.max(pos.current, 94);
      apply();
      goTo(REST);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service.id, mobile]);

  // prvi put kad scena dođe na ekran: zavesa „pre“ se povuče i otkrije bunar
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        seen.current = true;
        setTimeout(() => goTo(REST), 250);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    const rafId = raf;
    return () => {
      io.disconnect();
      cancelAnimationFrame(rafId.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fromEvent = (e) => {
    const r = wrap.current.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * 100;
  };

  return (
    <>
      <div
        ref={wrap}
        className="wdos-stage"
        style={{ "--pos": "100%", aspectRatio: mobile ? `${MOBILE_VB.w} / ${VB_H}` : `${VB_W} / ${VB_H}` }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          dragging.current = true;
          wrap.current.setPointerCapture(e.pointerId);
          wrap.current.dataset.drag = "1";
          interacted();
          goTo(fromEvent(e));
        }}
        onPointerMove={(e) => dragging.current && goTo(fromEvent(e))}
        onPointerUp={() => {
          dragging.current = false;
          delete wrap.current.dataset.drag;
        }}
        onPointerCancel={() => {
          dragging.current = false;
          delete wrap.current.dataset.drag;
        }}
      >
        <div className="wdos-stage-scene" key={service.id}>
          <Scene service={service} mobile={mobile} preClip={preClip} postClip={postClip} />
        </div>
        <span className="wdos-divider" aria-hidden="true" />
        <span className={`wdos-handle${hint ? " is-hint" : ""}`} aria-hidden="true">
          <span className="wdos-handle-tag wdos-handle-tag--l">Pre</span>
          <span className="wdos-handle-knob">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
            </svg>
          </span>
          <span className="wdos-handle-tag wdos-handle-tag--r">Posle</span>
        </span>
        <input
          ref={range}
          className="wdos-range"
          type="range"
          min="0"
          max="100"
          step="1"
          defaultValue="100"
          onKeyDown={(e) => {
            const step = e.shiftKey ? 20 : 5;
            const map = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step };
            if (e.key in map) goTo(target.current + map[e.key]);
            else if (e.key === "Home") goTo(0);
            else if (e.key === "End") goTo(100);
            else return;
            e.preventDefault();
            interacted();
          }}
          onChange={(e) => goTo(Number(e.target.value))}
          aria-label={`${service.title}: pomerite da uporedite dvorište pre i posle radova`}
        />
      </div>

      <div className="wdos-legend">
        <button type="button" onClick={() => (interacted(), goTo(100))}>
          <strong>Pre</strong>
          <span>{service.pre}</span>
        </button>
        <button type="button" onClick={() => (interacted(), goTo(0))}>
          <strong>Posle</strong>
          <span>{service.post}</span>
        </button>
      </div>
    </>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function WellDrillingOurServices() {
  const [active, setActive] = useState(SERVICES[0].id);
  const tabs = useRef([]);
  const service = SERVICES.find((s) => s.id === active);
  const index = SERVICES.indexOf(service);

  const onKey = (e, i) => {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + SERVICES.length) % SERVICES.length;
    setActive(SERVICES[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <section className="wdos" aria-labelledby="wdos-title">
      <header className="wdos-head">
        <div className="wdos-head-copy">
          <h2 id="wdos-title">
            Naše usluge: <span>od suve zemlje do čiste vode.</span>
          </h2>
          <p>
            Bušimo, kopamo i pravimo upojne bunare. Izaberite bunar i pomerite klizač — videćete šta se tačno menja ispod
            vašeg dvorišta, u pravoj dubini.
          </p>
        </div>
        <figure className="wdos-photo">
          <img src={rigPhoto} srcSet={rigPhotoSet} sizes="(max-width: 720px) 92vw, 280px" alt="Naša garnitura za bušenje bunara u dvorištu" loading="lazy" decoding="async" />
          <figcaption>Naša garnitura na terenu</figcaption>
        </figure>
      </header>

      <div className="wdos-switch" role="tablist" aria-label="Vrsta bunara" style={{ "--n": SERVICES.length, "--i": index }}>
        <span className="wdos-switch-pill" aria-hidden="true" />
        {SERVICES.map((s, i) => (
          <button
            key={s.id}
            ref={(el) => (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={`wdos-tab-${s.id}`}
            aria-selected={active === s.id}
            aria-controls="wdos-panel"
            tabIndex={active === s.id ? 0 : -1}
            className="wdos-switch-btn"
            onClick={() => setActive(s.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className="wdos-switch-name">
              {s.name}
              <span className="wdos-switch-word"> bunar</span>
            </span>
            <span className="wdos-switch-depth">{s.depth}</span>
          </button>
        ))}
      </div>

      <Stage service={service} />

      <div className="wdos-detail" id="wdos-panel" role="tabpanel" aria-labelledby={`wdos-tab-${service.id}`} key={service.id}>
        <div className="wdos-detail-lead">
          <h3>{service.title}</h3>
          <p>{service.lead}</p>
        </div>
        <ul className="wdos-includes" aria-label="Šta je uključeno">
          {service.includes.map((t) => (
            <li key={t}>
              <CheckIcon />
              {t}
            </li>
          ))}
        </ul>
        <dl className="wdos-specs">
          {service.specs.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="wdos-cta">
        <p>
          Ne znate koji bunar vam treba? Dođemo, pogledamo teren i kažemo vam šta ima smisla za vaš plac.{" "}
          <strong>Obilazak je besplatan.</strong>
        </p>
        <div className="wdos-cta-actions">
          <a className="wdos-btn wdos-btn--y" href={`tel:${PHONE}`}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
            </svg>
            Pozovite {PHONE_LABEL}
          </a>
          <Link className="wdos-btn wdos-btn--line" to="/kontakt/">
            Pošaljite upit
          </Link>
        </div>
      </div>
    </section>
  );
}

export default WellDrillingOurServices;
