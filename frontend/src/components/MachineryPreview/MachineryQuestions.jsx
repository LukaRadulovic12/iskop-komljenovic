import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./MachineryQuestions.css";
import {
  PHONE,
  PHONE_LABEL,
  PHONE_INTL,
  WEB3FORMS_KEY,
} from "../../data/contact";

// 3D se učitava tek kad posetilac stigne do preporuke (stranica ostaje brza).
// Radi i ako 3D fajl ima "export default" i ako ima "export function MasinePrikaz3D".
const MasinePrikaz3D = lazy(() =>
  import("./MachineryPreview").then((mod) => {
    const C = mod.default ?? mod.MasinePrikaz3D;
    if (typeof C !== "function")
      throw new Error(
        'MachineryPreview.jsx ne izvozi 3D komponentu. U njemu treba da bude sadržaj fajla MasinePrikaz3D.jsx (sa "export default function MasinePrikaz3D").',
      );
    return { default: C };
  }),
);

// Ako 3D ne uspe da se učita, upitnik i forma i dalje rade.
class Granica3D extends Component {
  state = { greska: null };
  static getDerivedStateFromError(greska) {
    return { greska };
  }
  componentDidCatch(greska) {
    console.error(
      "[Upitnik] 3D prikaz nije učitan:",
      greska?.message ?? greska,
    );
  }
  render() {
    if (this.state.greska)
      return (
        <div className="up-stage-loading">3D prikaz trenutno nije dostupan</div>
      );
    return this.props.children;
  }
}

/**
 * UpitnikMasina — upitnik na stranici Kontakt (visina 100vh).
 * Posetilac odgovori na pitanja, a na kraju vidi 3D bager i/ili kamion,
 * veličinu bagera (3,5 t ili 5 t), procenu tura kamiona i šalje upit.
 *
 * Upotreba:  <UpitnikMasina />
 * Potrebni fajlovi pored ovog: MasinePrikaz3D.jsx, excavatorRig.js,
 * i modeli public/models/excavator.glb i public/models/truck.glb
 *
 * ŠTA DA PROVERIŠ SA TATOM (sve je ovde na vrhu):
 *  - KONTAKT: pravi telefon, Viber i mejl
 *  - MASINE: tačne širine i dubine kopanja, i koliko kubika staje u kamion
 *  - FORM_ENDPOINT: adresa za slanje forme (npr. Formspree). Ako je prazno,
 *    dugme "Pošalji upit" otvara mejl sa već popunjenim tekstom.
 */

const KONTAKT = {
  telefon: PHONE_LABEL, // telefon se menja u src/data/contact.js
  viber: PHONE_INTL,
  email: "info@iskopkomljenovic.com", // ← pravi mejl
};
const FORM_ENDPOINT = "https://api.web3forms.com/submit"; // ključ je u src/data/contact.js

const MASINE = {
  b35: {
    naziv: "Mini bager",
    tezina: "3,5 t",
    sirina: 1.75,
    dubina: "do ~3 m",
  },
  b5: { naziv: "Mini bager", tezina: "5 t", sirina: 1.95, dubina: "do ~3,5 m" },
  kamion: { naziv: "Kiper kamion", sirina: 2.55, kubika: 10 }, // ← koliko m³ staje u jednu turu
};

const m = (x) => x.toFixed(2).replace(/0$/, "").replace(".", ",");

/* ------------------------------------------------------------------ */
/* Poslovi — bager: 0 = ne treba, 35 = dovoljan manji, 5 = bolje veći  */
/* kamion: "da" | "mozda" | "ne",  kopa: pitamo za dubinu i tlo        */
/* teren: pitamo za površinu                                           */
/* ------------------------------------------------------------------ */
const POSLOVI = [
  {
    grupa: "Iskopi",
    id: "temelj",
    naziv: "Iskop temelja kuće",
    bager: 5,
    kamion: "mozda",
    kopa: true,
  },
  {
    grupa: "Iskopi",
    id: "podrum",
    naziv: "Iskop podruma",
    bager: 5,
    kamion: "da",
    kopa: true,
  },
  {
    grupa: "Iskopi",
    id: "garaza",
    naziv: "Temelj garaže ili pomoćnog objekta",
    bager: 35,
    kamion: "mozda",
    kopa: true,
  },
  {
    grupa: "Iskopi",
    id: "septicka",
    naziv: "Septička jama",
    bager: 5,
    kamion: "mozda",
    kopa: true,
  },
  {
    grupa: "Iskopi",
    id: "bazen",
    naziv: "Iskop za bazen",
    bager: 5,
    kamion: "da",
    kopa: true,
  },
  {
    grupa: "Iskopi",
    id: "cisterna",
    naziv: "Cisterna ili rezervoar",
    bager: 5,
    kamion: "mozda",
    kopa: true,
  },
  {
    grupa: "Iskopi",
    id: "saht",
    naziv: "Šaht ili revizioni otvor",
    bager: 35,
    kamion: "ne",
    kopa: true,
  },

  {
    grupa: "Kanali i priključci",
    id: "vodovod",
    naziv: "Kanal za vodovod",
    bager: 35,
    kamion: "ne",
    kopa: true,
  },
  {
    grupa: "Kanali i priključci",
    id: "kanalizacija",
    naziv: "Kanalizacioni priključak",
    bager: 35,
    kamion: "ne",
    kopa: true,
  },
  {
    grupa: "Kanali i priključci",
    id: "struja",
    naziv: "Kanal za struju ili optiku",
    bager: 35,
    kamion: "ne",
    kopa: true,
  },
  {
    grupa: "Kanali i priključci",
    id: "drenaza",
    naziv: "Drenaža oko kuće",
    bager: 35,
    kamion: "mozda",
    kopa: true,
  },
  {
    grupa: "Kanali i priključci",
    id: "stubovi",
    naziv: "Rupe za stubove ograde",
    bager: 35,
    kamion: "ne",
    kopa: true,
  },

  {
    grupa: "Teren i dvorište",
    id: "ravnanje",
    naziv: "Planiranje i ravnanje terena",
    bager: 5,
    kamion: "ne",
    teren: true,
  },
  {
    grupa: "Teren i dvorište",
    id: "humus",
    naziv: "Skidanje humusa",
    bager: 5,
    kamion: "da",
    teren: true,
  },
  {
    grupa: "Teren i dvorište",
    id: "dvoriste",
    naziv: "Priprema dvorišta za travu",
    bager: 35,
    kamion: "mozda",
    teren: true,
  },
  {
    grupa: "Teren i dvorište",
    id: "prilaz",
    naziv: "Podloga za stazu, prilaz ili parking",
    bager: 35,
    kamion: "da",
    teren: true,
  },
  {
    grupa: "Teren i dvorište",
    id: "tampon",
    naziv: "Nasipanje i razastiranje tampona",
    bager: 35,
    kamion: "da",
    teren: true,
  },

  {
    grupa: "Rušenje i čišćenje",
    id: "rusenje",
    naziv: "Rušenje manjeg objekta",
    bager: 5,
    kamion: "da",
  },
  {
    grupa: "Rušenje i čišćenje",
    id: "beton",
    naziv: "Vađenje stare betonske staze ili ploče",
    bager: 5,
    kamion: "da",
  },
  {
    grupa: "Rušenje i čišćenje",
    id: "panjevi",
    naziv: "Vađenje panjeva i korenja",
    bager: 5,
    kamion: "mozda",
  },

  {
    grupa: "Prevoz",
    id: "odvoz",
    naziv: "Odvoz zemlje ili šuta",
    bager: 35,
    kamion: "da",
  },
  {
    grupa: "Prevoz",
    id: "dovoz",
    naziv: "Dovoz peska, šljunka ili tampona",
    bager: 0,
    kamion: "da",
  },
];
const POSAO = Object.fromEntries(POSLOVI.map((p) => [p.id, p]));
const GRUPE = [...new Set(POSLOVI.map((p) => p.grupa))];

const MATERIJALI = {
  pesak: { t: "Pesak", boja: "#a2a19c" },
  sljunak: { t: "Šljunak", boja: "#979591" },
  tampon: { t: "Tampon (drobljeni kamen)", boja: "#807e7b" },
  humus: { t: "Humus", boja: "#582719" },
  zemlja: { t: "Zemlja za nasipanje", boja: "#8b3a22" },
};

const ima = (o, f) => (o.poslovi || []).some((id) => f(POSAO[id]));

/* ------------------------------------------------------------------ */
/* Pitanja. tip: "jedan" (jedan odgovor), "vise" (više), "poslovi".     */
/* `prikazi` sakriva pitanje kad nema smisla za izabrane poslove.        */
/* ------------------------------------------------------------------ */
const KORACI = [
  {
    id: "sirina",
    kratko: "Ulaz",
    pitanje: "Kolika je širina ulaza do mesta rada?",
    pomoc:
      "Izmerite najuži deo puta: kapiju, prolaz pored kuće ili između objekata.",
    opcije: [
      {
        v: "uska",
        t: `Uže od ${m(MASINE.b35.sirina + 0.05)} m`,
        d: "Vrlo uzak prolaz",
      },
      {
        v: "srednja",
        t: `${m(MASINE.b35.sirina + 0.05)} – ${m(MASINE.b5.sirina + 0.15)} m`,
        d: "Obična kapija",
      },
      {
        v: "siroka",
        t: `${m(MASINE.b5.sirina + 0.15)} – ${m(MASINE.kamion.sirina + 0.05)} m`,
        d: "Široka kapija",
      },
      {
        v: "kamion",
        t: `Šire od ${m(MASINE.kamion.sirina + 0.05)} m`,
        d: "Može da uđe i kamion",
      },
      { v: "neznam", t: "Ne znam", d: "Proverićemo na terenu" },
    ],
  },
  {
    id: "prilaz",
    kratko: "Prilaz",
    pitanje: "Kakav je put do mesta rada?",
    pomoc: "Preko čega mašina prelazi od ulice do mesta gde se radi.",
    opcije: [
      { v: "asfalt", t: "Asfalt ili beton", d: "" },
      { v: "ploce", t: "Behaton ili ploče", d: "Popločano dvorište" },
      { v: "trava", t: "Trava ili zemlja", d: "" },
      { v: "blato", t: "Blato ili neuređeno", d: "Raskvašen ili strm teren" },
    ],
  },
  {
    id: "prostor",
    kratko: "Prostor",
    pitanje: "Koliko ima mesta za rad?",
    pomoc: "Bageru treba prostor da se okrene i da odloži zemlju.",
    opcije: [
      { v: "skuceno", t: "Skučeno", d: "Između kuće, ograde ili drveća" },
      { v: "srednje", t: "Dvorište", d: "Ima mesta, ali ne previše" },
      { v: "otvoreno", t: "Otvoren plac", d: "Njiva, prazan plac, gradilište" },
    ],
  },
  {
    id: "poslovi",
    tip: "poslovi",
    kratko: "Posao",
    pitanje: "Šta treba da se uradi?",
    pomoc: "Možete izabrati više poslova.",
  },
  {
    id: "dubina",
    kratko: "Dubina",
    pitanje: "Koliko duboko se kopa?",
    pomoc: "Otprilike je dovoljno — tačno merimo na terenu.",
    prikazi: (o) => ima(o, (p) => p.kopa),
    opcije: [
      { v: "1", t: "Do 1 m", d: "Kanali, stubovi, drenaža" },
      { v: "2", t: "1 – 2 m", d: "Temelji, septičke jame" },
      { v: "3", t: "2 – 3 m", d: "Podrumi, bazeni" },
      { v: "3+", t: "Dublje od 3 m", d: "Javite se za procenu" },
      { v: "neznam", t: "Ne znam", d: "" },
    ],
  },
  {
    id: "tlo",
    kratko: "Tlo",
    pitanje: "Kakvo je tlo?",
    pomoc: "Ako ne znate, izaberite „Ne znam“ — videćemo pri prvom zahvatu.",
    prikazi: (o) => ima(o, (p) => p.kopa),
    opcije: [
      { v: "zemlja", t: "Obična zemlja", d: "Rastresita, lako se kopa" },
      { v: "glina", t: "Glina", d: "Teška i lepljiva" },
      { v: "kamen", t: "Kamenito", d: "Ima kamenja ili stene" },
      { v: "sut", t: "Nasip ili šut", d: "Stari beton, cigla, ostaci" },
      { v: "neznam", t: "Ne znam", d: "" },
    ],
  },
  {
    id: "kolicina",
    kratko: "Iskop",
    pitanje: "Koliko zemlje se otprilike iskopa?",
    pomoc: "Primer: temelj kuće 10 × 10 m je obično 20 – 60 m³.",
    prikazi: (o) => ima(o, (p) => p.kopa),
    opcije: [
      { v: "5", t: "Do 5 m³", d: "Kanal, šaht, stubovi" },
      { v: "20", t: "5 – 20 m³", d: "Septička jama, manji temelj" },
      { v: "60", t: "20 – 60 m³", d: "Temelj kuće" },
      { v: "150", t: "60 – 150 m³", d: "Podrum, bazen" },
      { v: "150+", t: "Više od 150 m³", d: "Veliki iskop" },
      { v: "neznam", t: "Ne znam", d: "" },
    ],
  },
  {
    id: "povrsina",
    kratko: "Površina",
    pitanje: "Kolika je površina terena?",
    pomoc: "Za planiranje, humus, dvorište ili podlogu.",
    prikazi: (o) => ima(o, (p) => p.teren),
    opcije: [
      { v: "100", t: "Do 100 m²", d: "Manje dvorište" },
      { v: "500", t: "100 – 500 m²", d: "Dvorište, prilaz" },
      { v: "2000", t: "500 – 2.000 m²", d: "Plac" },
      { v: "2000+", t: "Više od 2.000 m²", d: "Veliki plac, njiva" },
      { v: "neznam", t: "Ne znam", d: "" },
    ],
  },
  {
    id: "zemlja",
    kratko: "Odvoz",
    pitanje: "Šta da radimo sa iskopanom zemljom?",
    pomoc: "Ako se zemlja odvozi, dolazimo i sa kamionom.",
    prikazi: (o) => ima(o, (p) => p.kopa || p.kamion === "mozda"),
    opcije: [
      {
        v: "ostaje",
        t: "Ostaje na placu",
        d: "Razastremo je ili ostavimo na gomili",
      },
      { v: "deo", t: "Deo se odvozi", d: "Višak ide sa placa" },
      { v: "sve", t: "Sve se odvozi", d: "Plac ostaje čist" },
      { v: "neznam", t: "Ne znam još", d: "" },
    ],
  },
  {
    id: "materijal",
    tip: "vise",
    kratko: "Materijal",
    pitanje: "Koji materijal treba dovesti?",
    pomoc: "Možete izabrati više. Ako ne treba ništa, izaberite „Ne treba“.",
    iskljucivo: "nista",
    opcije: [
      ...Object.entries(MATERIJALI).map(([v, x]) => ({
        v,
        t: x.t,
        boja: x.boja,
      })),
      { v: "nista", t: "Ne treba ništa" },
    ],
  },
  {
    id: "kolicinaMat",
    kratko: "Količina",
    pitanje: "Koliko materijala vam treba?",
    pomoc: `Jedna tura kamiona je oko ${MASINE.kamion.kubika} m³.`,
    prikazi: (o) => (o.materijal || []).some((v) => v !== "nista"),
    opcije: [
      { v: "1", t: "Jedna tura", d: `Do ~${MASINE.kamion.kubika} m³` },
      {
        v: "3",
        t: "2 – 3 ture",
        d: `~${MASINE.kamion.kubika * 2} – ${MASINE.kamion.kubika * 3} m³`,
      },
      { v: "10", t: "4 – 10 tura", d: "Veći nasip ili podloga" },
      { v: "10+", t: "Više od 10 tura", d: "" },
      { v: "neznam", t: "Ne znam", d: "Izračunaćemo zajedno" },
    ],
  },
  {
    id: "instalacije",
    kratko: "Instalacije",
    pitanje: "Ima li instalacija u zemlji gde se kopa?",
    pomoc: "Struja, voda, gas, kanalizacija ili optika.",
    prikazi: (o) => ima(o, (p) => p.kopa),
    opcije: [
      { v: "nema", t: "Nema", d: "" },
      { v: "znamo", t: "Ima, znamo gde su", d: "" },
      { v: "mozda", t: "Nismo sigurni", d: "" },
    ],
  },
  {
    id: "rok",
    kratko: "Rok",
    pitanje: "Kada vam treba?",
    pomoc: "Hitne poslove ubacujemo čim se oslobodi mašina.",
    opcije: [
      { v: "hitno", t: "Što pre", d: "Hitno je" },
      { v: "nedelja", t: "Ove nedelje", d: "" },
      { v: "mesec", t: "Ovog meseca", d: "" },
      { v: "info", t: "Samo se raspitujem", d: "Planiram za kasnije" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Preporuka                                                          */
/* ------------------------------------------------------------------ */
const ISKOP_M3 = { 5: 3, 20: 12, 60: 40, 150: 100, "150+": 200 }; // sredina opsega
const RASTRESITOST = 1.25; // iskopana zemlja zauzme ~25% više mesta u kamionu

function preporuka(o) {
  const poslovi = (o.poslovi || []).map((id) => POSAO[id]);
  const treba = poslovi.some((p) => p.bager > 0);
  const hoce5 =
    poslovi.some((p) => p.bager === 5) ||
    ["3", "3+"].includes(o.dubina) ||
    ["kamen", "sut"].includes(o.tlo) ||
    ["60", "150", "150+"].includes(o.kolicina) ||
    ["2000", "2000+"].includes(o.povrsina);
  const ogranicenje =
    o.sirina === "uska" || o.sirina === "srednja" || o.prostor === "skuceno";
  const bager = !treba ? null : hoce5 && !ogranicenje ? "b5" : "b35";

  const materijal = (o.materijal || []).filter((v) => v !== "nista");
  const kamion =
    poslovi.some((p) => p.kamion === "da") ||
    o.zemlja === "deo" ||
    o.zemlja === "sve" ||
    materijal.length > 0;
  const kamionMozda = !kamion && o.zemlja === "neznam";

  // procena tura
  let tureOdvoz = null;
  if ((o.zemlja === "deo" || o.zemlja === "sve") && ISKOP_M3[o.kolicina]) {
    const v =
      ISKOP_M3[o.kolicina] * RASTRESITOST * (o.zemlja === "deo" ? 0.5 : 1);
    tureOdvoz = Math.max(1, Math.ceil(v / MASINE.kamion.kubika));
  }
  const tureMat = {
    1: ["1", "tura materijala"],
    3: ["2 – 3", "ture materijala"],
    10: ["4 – 10", "tura materijala"],
    "10+": ["10+", "tura materijala"],
  }[o.kolicinaMat];

  const napomene = [];
  if (o.sirina === "uska")
    napomene.push(
      `Ulaz je uži od ${m(MASINE.b35.sirina + 0.05)} m, a manji bager je širok oko ${m(MASINE.b35.sirina)} m — prolaz proveravamo na licu mesta.`,
    );
  if (o.sirina === "neznam")
    napomene.push(
      "Izmerite najuži deo prolaza do mesta rada — od toga zavisi koja mašina može da uđe.",
    );
  if (bager === "b35" && hoce5 && ogranicenje)
    napomene.push(
      `Posao je za veći bager, ali zbog prilaza ide bager od ${MASINE.b35.tezina} — uradi isti posao, samo malo sporije.`,
    );
  if (o.dubina === "3+")
    napomene.push(
      "Za iskop dublji od 3 m procenjujemo teren pre početka rada.",
    );
  if (o.tlo === "kamen" || o.tlo === "sut")
    napomene.push(
      "Kamenito tlo ili šut se kopa sporije — uzimamo to u obzir pri proceni.",
    );
  if (o.instalacije === "znamo")
    napomene.push(
      "Obeležite instalacije pre dolaska — oko njih kopamo pažljivo.",
    );
  if (o.instalacije === "mozda")
    napomene.push(
      "Ako niste sigurni za instalacije, raspitajte se kod nadležnih preduzeća pre iskopa.",
    );
  if (o.prilaz === "ploce")
    napomene.push("Prilaz je popločan — dogovorićemo kako da ga zaštitimo.");
  if (o.prilaz === "blato")
    napomene.push(
      "Po kiši raskvašen teren ponekad mora da se prosuši pre rada.",
    );
  if ((kamion || kamionMozda) && o.sirina !== "kamion" && bager)
    napomene.push("Kamion staje ispred ulaza, a bager ga utovara.");
  if (kamionMozda)
    napomene.push("Kamion uzimamo ako bude trebalo da se zemlja odvozi.");

  return {
    bager,
    kamion,
    kamionMozda,
    materijal,
    tureOdvoz,
    tureMat,
    napomene,
  };
}

const kao = (k) => k.tip || "jedan";

function tekstOdgovora(k, o) {
  if (kao(k) === "poslovi") {
    const n = (o.poslovi || []).length;
    if (!n) return null;
    return n === 1 ? POSAO[o.poslovi[0]].naziv : `${n} posla`;
  }
  if (kao(k) === "vise") {
    const izabrano = (o[k.id] || []).map(
      (v) => k.opcije.find((x) => x.v === v)?.t,
    );
    if (!izabrano.length) return null;
    return izabrano.length === 1 ? izabrano[0] : `${izabrano.length} vrste`;
  }
  return k.opcije.find((x) => x.v === o[k.id])?.t ?? null;
}

function sazetak(o, r, koraci) {
  const linije = koraci.map((k) => {
    if (kao(k) === "poslovi")
      return `Poslovi: ${(o.poslovi || []).map((id) => POSAO[id].naziv).join(", ")}`;
    if (kao(k) === "vise")
      return `${k.kratko}: ${(o[k.id] || []).map((v) => k.opcije.find((x) => x.v === v)?.t).join(", ") || "—"}`;
    return `${k.kratko}: ${tekstOdgovora(k, o) ?? "—"}`;
  });
  const masine = [
    r.bager && `${MASINE[r.bager].naziv} ${MASINE[r.bager].tezina}`,
    r.kamion && MASINE.kamion.naziv,
    r.kamionMozda && `${MASINE.kamion.naziv} (po potrebi)`,
  ].filter(Boolean);
  const ture = [
    r.tureOdvoz && `odvoz ~${r.tureOdvoz} (tura po ${MASINE.kamion.kubika} m³)`,
    r.tureMat && `materijal ${r.tureMat.join(" ")}`,
  ].filter(Boolean);
  return [
    ...linije,
    `Preporuka: ${masine.join(" + ")}`,
    ture.length ? `Procena kamiona: ${ture.join(", ")}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

/* ------------------------------------------------------------------ */
/* Komponenta                                                         */
/* ------------------------------------------------------------------ */
export default function UpitnikMasina() {
  const [o, setO] = useState({ poslovi: [] });
  const [korakIdx, setKorakIdx] = useState(0);
  const [smer, setSmer] = useState(1);
  const [forma, setForma] = useState({
    ime: "",
    telefon: "",
    mesto: "",
    poruka: "",
  });
  const [status, setStatus] = useState("idle"); // idle | slanje | poslato | greska
  const naslovRef = useRef(null);

  // dok posao nije izabran, prikazujemo sva pitanja (da se broj ne menja naglo)
  const vidljivi = useMemo(
    () => KORACI.filter((k) => !k.prikazi || !o.poslovi.length || k.prikazi(o)),
    [o],
  );
  const ukupno = vidljivi.length;
  const naKraju = korakIdx >= ukupno;
  const korak = vidljivi[Math.min(korakIdx, ukupno - 1)];
  const r = useMemo(() => preporuka(o), [o]);

  const odgovoreno = (k) =>
    kao(k) === "jedan" ? o[k.id] !== undefined : (o[k.id] || []).length > 0;

  useEffect(() => {
    naslovRef.current?.focus({ preventScroll: true });
  }, [korakIdx]);

  const idi = (i) => {
    setSmer(i > korakIdx ? 1 : -1);
    setKorakIdx(Math.max(0, Math.min(ukupno, i)));
  };
  const dalje = () => odgovoreno(korak) && idi(korakIdx + 1);

  const izaberi = (v) => {
    setO((s) => ({ ...s, [korak.id]: v }));
    setTimeout(() => {
      setSmer(1);
      setKorakIdx((i) => i + 1);
    }, 260);
  };
  const toggle = (key, v, iskljucivo) =>
    setO((s) => {
      const cur = s[key] || [];
      if (v === iskljucivo) return { ...s, [key]: cur.includes(v) ? [] : [v] };
      const bez = cur.filter((x) => x !== iskljucivo);
      return {
        ...s,
        [key]: bez.includes(v) ? bez.filter((x) => x !== v) : [...bez, v],
      };
    });

  // tastatura: brojevi biraju, Enter ide dalje, Backspace nazad
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || naKraju) return;
      const jedan = kao(korak) === "jedan";
      if (e.key === "Enter" && !jedan) {
        e.preventDefault();
        dalje();
      } else if (e.key === "Backspace" && korakIdx > 0) {
        e.preventDefault();
        idi(korakIdx - 1);
      } else if (/^[1-9]$/.test(e.key)) {
        const op = korak.opcije?.[Number(e.key) - 1];
        if (!op) return;
        if (jedan) izaberi(op.v);
        else toggle(korak.id, op.v, korak.iskljucivo);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const posalji = async (e) => {
    e.preventDefault();
    const tekst =
      `Ime: ${forma.ime}\nTelefon: ${forma.telefon}\nMesto: ${forma.mesto}\n\n` +
      sazetak(o, r, vidljivi) +
      (forma.poruka ? `\n\nNapomena: ${forma.poruka}` : "");
    if (!FORM_ENDPOINT) {
      window.location.href = `mailto:${KONTAKT.email}?subject=${encodeURIComponent(
        "Upit sa sajta — " + (forma.mesto || "iskop"),
      )}&body=${encodeURIComponent(tekst)}`;
      setStatus("poslato");
      return;
    }
    try {
      setStatus("slanje");
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject:
            "🚜 Upit sa stranice Mehanizacija — " + (forma.mesto || "iskop"),
          from_name: "Sajt Iskop Komljenović",
          ...forma,
          upit: tekst,
        }),
      });
      const json = await res.json().catch(() => ({}));
      setStatus(res.ok && json.success !== false ? "poslato" : "greska");
    } catch {
      setStatus("greska");
    }
  };

  const ponovo = () => {
    setO({ poslovi: [] });
    setStatus("idle");
    setSmer(-1);
    setKorakIdx(0);
  };

  const telHref = `tel:${PHONE}`;
  const viberHref = `viber://chat?number=%2B${KONTAKT.viber}`;
  const imaKamion = r.kamion || r.kamionMozda;
  const teret = r.materijal.length ? MATERIJALI[r.materijal[0]].boja : null;

  return (
    <section id="upitnik" className="up">
      {/* ---------- levo: uvod + vaši odgovori ---------- */}
      <aside className="up-side">
        <span className="up-kicker">Besplatna procena</span>
        <h2 className="up-title">
          Koja mašina <span>vam treba?</span>
        </h2>
        <p className="up-lead">
          Odgovorite na par kratkih pitanja — za minut znate koji bager i da li
          treba kamion, i odmah nam šaljete upit.
        </p>

        <ol className="up-answers" aria-label="Vaši odgovori">
          {vidljivi.map((k, i) => {
            const t = tekstOdgovora(k, o);
            const aktivan = i === korakIdx && !naKraju;
            return (
              <li
                key={k.id}
                className={`${t ? "is-done" : ""}${aktivan ? " is-active" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => idi(i)}
                  disabled={!t && i > korakIdx}
                >
                  <span className="up-ans-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="up-ans-label">{k.kratko}</span>
                  <span className="up-ans-val">{t || "—"}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="up-direct">
          Radije biste da pričamo?
          <a href={telHref}>{KONTAKT.telefon}</a>
        </div>
      </aside>

      {/* ---------- desno: pitanje ili rezultat ---------- */}
      <div className="up-panel">
        <div className="up-progress" aria-hidden="true">
          {vidljivi.map((k, i) => (
            <span
              key={k.id}
              className={
                i < korakIdx || naKraju
                  ? "is-full"
                  : i === korakIdx
                    ? "is-now"
                    : ""
              }
            />
          ))}
          <span className={naKraju ? "is-full" : ""} />
        </div>

        {!naKraju ? (
          <div
            key={korak.id}
            className={`up-step ${smer > 0 ? "from-right" : "from-left"}`}
          >
            <div className="up-step-head">
              <span className="up-count">
                Pitanje {korakIdx + 1} <i>/ {ukupno}</i>
              </span>
              <h3 ref={naslovRef} tabIndex={-1}>
                {korak.pitanje}
              </h3>
              <p>{korak.pomoc}</p>
            </div>

            {kao(korak) === "poslovi" && (
              <div className="up-jobs">
                {GRUPE.map((g) => (
                  <fieldset key={g} className="up-group">
                    <legend>{g}</legend>
                    <div className="up-chips">
                      {POSLOVI.filter((p) => p.grupa === g).map((p) => {
                        const on = o.poslovi.includes(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            className={`up-chip${on ? " is-on" : ""}`}
                            aria-pressed={on}
                            onClick={() => toggle("poslovi", p.id)}
                          >
                            <span className="up-check" aria-hidden="true" />
                            {p.naziv}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>
            )}

            {kao(korak) === "vise" && (
              <div className="up-options is-multi">
                {korak.opcije.map((op, i) => {
                  const on = (o[korak.id] || []).includes(op.v);
                  return (
                    <button
                      key={op.v}
                      type="button"
                      aria-pressed={on}
                      className={`up-option${on ? " is-on" : ""}`}
                      onClick={() => toggle(korak.id, op.v, korak.iskljucivo)}
                    >
                      <span className="up-key">{i + 1}</span>
                      <span className="up-opt-t">{op.t}</span>
                      {op.boja && (
                        <span
                          className="up-swatch"
                          style={{ background: op.boja }}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {kao(korak) === "jedan" && (
              <div className="up-options" role="radiogroup">
                {korak.opcije.map((op, i) => {
                  const on = o[korak.id] === op.v;
                  return (
                    <button
                      key={op.v}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      className={`up-option${on ? " is-on" : ""}`}
                      onClick={() => izaberi(op.v)}
                    >
                      <span className="up-key">{i + 1}</span>
                      <span className="up-opt-t">{op.t}</span>
                      {op.d && <span className="up-opt-d">{op.d}</span>}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="up-nav">
              <button
                type="button"
                className="up-back"
                onClick={() => idi(korakIdx - 1)}
                disabled={korakIdx === 0}
              >
                ← Nazad
              </button>
              {kao(korak) === "jedan" ? (
                <span className="up-hint">
                  Pritisnite <kbd>1</kbd>–<kbd>{korak.opcije.length}</kbd> na
                  tastaturi
                </span>
              ) : (
                <button
                  type="button"
                  className="up-next"
                  onClick={dalje}
                  disabled={!odgovoreno(korak)}
                >
                  {odgovoreno(korak) ? "Dalje" : "Izaberite bar jedno"}
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div key="rezultat" className="up-step up-result from-right">
            <div className="up-result-head">
              <div>
                <span className="up-count">Preporuka</span>
                <h3 ref={naslovRef} tabIndex={-1}>
                  {r.bager && imaKamion
                    ? "Bager i kamion"
                    : r.bager
                      ? "Dovoljan je bager"
                      : "Dovoljan je kamion"}
                </h3>
              </div>
              <ul className="up-stats">
                {r.bager && (
                  <li>
                    <strong>{MASINE[r.bager].tezina}</strong>
                    <span>
                      {MASINE[r.bager].naziv} · kopa {MASINE[r.bager].dubina}
                    </span>
                  </li>
                )}
                {imaKamion && (
                  <li className={r.kamionMozda ? "is-maybe" : ""}>
                    <strong>Kamion</strong>
                    <span>{r.kamionMozda ? "po potrebi" : "kiper"}</span>
                  </li>
                )}
                {r.tureOdvoz && (
                  <li>
                    <strong>~{r.tureOdvoz}</strong>
                    <span>
                      {r.tureOdvoz === 1
                        ? "tura"
                        : r.tureOdvoz < 5
                          ? "ture"
                          : "tura"}{" "}
                      odvoza
                    </span>
                  </li>
                )}
                {r.tureMat && (
                  <li>
                    <strong>{r.tureMat[0]}</strong>
                    <span>{r.tureMat[1]}</span>
                  </li>
                )}
              </ul>
            </div>

            <div className="up-stage">
              <Granica3D>
                <Suspense
                  fallback={
                    <div className="up-stage-loading">Učitavam mašine…</div>
                  }
                >
                  <MasinePrikaz3D
                    bager={!!r.bager}
                    kamion={imaKamion}
                    teret={teret}
                  />
                </Suspense>
              </Granica3D>
            </div>

            {r.napomene.length > 0 && (
              <ul className="up-notes">
                {r.napomene.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}

            {status === "poslato" ? (
              <div className="up-sent" role="status">
                <strong>Hvala! Upit je spreman.</strong>
                <span>
                  {FORM_ENDPOINT
                    ? "Javljamo vam se u toku dana."
                    : "Otvorio se vaš mejl sa popunjenim upitom — samo kliknite Pošalji."}
                </span>
                <button type="button" className="up-back" onClick={ponovo}>
                  Novi upit
                </button>
              </div>
            ) : (
              <form className="up-form" onSubmit={posalji}>
                <input
                  required
                  placeholder="Ime i prezime"
                  autoComplete="name"
                  value={forma.ime}
                  onChange={(e) => setForma({ ...forma, ime: e.target.value })}
                />
                <input
                  required
                  type="tel"
                  placeholder="Telefon"
                  autoComplete="tel"
                  value={forma.telefon}
                  onChange={(e) =>
                    setForma({ ...forma, telefon: e.target.value })
                  }
                />
                <input
                  required
                  placeholder="Mesto rada"
                  autoComplete="address-level2"
                  value={forma.mesto}
                  onChange={(e) =>
                    setForma({ ...forma, mesto: e.target.value })
                  }
                />
                <input
                  placeholder="Napomena"
                  value={forma.poruka}
                  onChange={(e) =>
                    setForma({ ...forma, poruka: e.target.value })
                  }
                />
                <div className="up-form-actions">
                  <button
                    type="submit"
                    className="up-next"
                    disabled={status === "slanje"}
                  >
                    {status === "slanje" ? "Šaljem…" : "Pošalji upit"}{" "}
                    <span aria-hidden="true">→</span>
                  </button>
                  <a className="up-ghost" href={viberHref}>
                    Viber
                  </a>
                  <a className="up-ghost" href={telHref}>
                    Pozovi
                  </a>
                  <button
                    type="button"
                    className="up-back"
                    onClick={() => idi(ukupno - 1)}
                  >
                    ← Izmeni
                  </button>
                </div>
                {status === "greska" && (
                  <p className="up-error" role="alert">
                    Slanje nije uspelo. Pozovite nas na {KONTAKT.telefon}.
                  </p>
                )}
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
