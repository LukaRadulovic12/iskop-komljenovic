import { useEffect, useId, useRef, useState } from "react";
import "./GroundWorkHeroSection.css";
// Prave slike sa terena (src/assets/radovi/)
import imgTemelji from "../../assets/radovi/iskop-temelja-ograde.jpg?w=1100&format=webp";
import imgKanali from "../../assets/radovi/kanal-kroz-plac.jpg?w=1100&format=webp";
import imgDrenaza from "../../assets/radovi/kanal-uz-ogradu.jpg?w=1100&format=webp";
import imgNivelacija from "../../assets/radovi/bager-ravnanje-placa.jpg?w=1100&format=webp";
import imgTampon from "../../assets/radovi/tampon-ispred-kuce.jpg?w=1100&format=webp";
import imgMiniBager from "../../assets/radovi/takeuchi-tb235.jpg?w=900&format=webp";
import imgKiper from "../../assets/radovi/kiper-man.jpg?w=900&format=webp";
import imgRefPre from "../../assets/radovi/ravnanje-oko-kuce.jpg?w=1100&format=webp";
import imgRefPosle from "../../assets/radovi/tampon-ispred-kuce.jpg?w=1100&format=webp";
import imgPodrum from "../../assets/radovi/iskop-podruma.jpg?w=1100&format=webp";
import imgBazen from "../../assets/radovi/iskop-bazena.jpg?w=1100&format=webp";
import imgKanalKuca from "../../assets/radovi/kanal-uz-kucu.jpg?w=1100&format=webp";
import imgTemeljPre from "../../assets/radovi/temelj-iskop-tampon.jpg?w=1100&format=webp";
import imgTemeljPosle from "../../assets/radovi/temelj-tampon-vibro-ploca.jpg?w=1100&format=webp";
import imgRusenjePre from "../../assets/radovi/rusenje-kuce-pre.jpg?w=1100&format=webp";
import imgRusenjePosle from "../../assets/radovi/rusenje-kuce-u-toku.jpg?w=1100&format=webp";
import { PHONE as PHONE_TEL, PHONE_LABEL, WEB3FORMS_KEY } from "../../data/contact";

/* =========================================================
   PODACI — sve u [UGLASTIM ZAGRADAMA] zameni svojim podacima.
   Slike stavi u /public/images/zemljani-radovi/.
   Mašine u primerima su opšti tipovi: upiši one koje stvarno imaš.
   ========================================================= */

const PHONE = PHONE_LABEL;
const CITY = "Beogradu";
const TRUCK_M3 = 10; // [upiši koliko m³ prima tvoj kiper]

const SERVICES = [
  {
    id: "temelji",
    short: "Temelji",
    title: "Iskop temelja",
    lead: "Iskop trakastih temelja i temeljnih ploča za kuće, vikendice, pomoćne objekte i ograde, tačno po iskolčenju i projektu.",
    includes: [
      "Iskop po iskolčenju geometra",
      "Ravnanje i čišćenje dna iskopa",
      "Utovar i odvoz ili deponovanje zemlje na placu",
      "Zatrpavanje oko temelja posle betoniranja (po dogovoru)",
    ],
    machines: ["Bager guseničar", "Rovokopač", "Mini bager"],
    pricing: "Po m³ iskopa ili paušalno za ceo temelj",
    duration: "1–2 dana za porodičnu kuću",
    image: imgTemelji,
  },
  {
    id: "podrum",
    short: "Podrum i garaža",
    title: "Iskop podruma i garaža",
    lead: "Široki i duboki iskopi za podrume, podzemne garaže i suterene, sa pažnjom na stabilnost bočnih strana i susedne objekte.",
    includes: [
      "Široki iskop do projektovane dubine",
      "Oblikovanje kosina radi stabilnosti",
      "Utovar i odvoz velike količine zemlje",
      "Pumpanje vode ako se pojavi podzemna voda (po dogovoru)",
    ],
    machines: ["Bager guseničar", "Kiper"],
    pricing: "Po m³ iskopa, odvoz posebno prema udaljenosti",
    duration: "Prema obimu — rok piše u ponudi",
    image: imgPodrum,
  },
  {
    id: "bazen",
    short: "Bazeni",
    title: "Iskop za bazen",
    lead: "Precizan iskop za ukopane bazene, sa ravnim dnom i tačnim merama, da ugradnja bazena prođe bez naknadnih popravki.",
    includes: [
      "Iskop po merama proizvođača bazena",
      "Precizno ravnanje dna",
      "Iskop za cevi i šaht za opremu",
      "Odvoz zemlje ili raspoređivanje po dvorištu",
    ],
    machines: ["Bager guseničar", "Mini bager"],
    pricing: "Paušalno po bazenu ili po m³",
    duration: "Prema obimu — rok piše u ponudi",
    image: imgBazen,
  },
  {
    id: "kanali",
    short: "Kanali",
    title: "Kanali za instalacije",
    lead: "Uski i dugi kanali za vodovod, kanalizaciju, struju i priključke, kopani kašikom prave širine da se ne kopa više nego što treba.",
    includes: [
      "Kopanje kanala zadate širine i dubine",
      "Pažljiv rad oko postojećih instalacija",
      "Zatrpavanje i sabijanje posle polaganja cevi",
      "Vraćanje terena u prvobitno stanje",
    ],
    machines: ["Rovokopač", "Mini bager"],
    pricing: "Po dužnom metru kanala ili po satu rada",
    duration: "Prema obimu — rok piše u ponudi",
    image: imgKanali,
  },
  {
    id: "drenaza",
    short: "Drenaža",
    title: "Drenaža i odvodnjavanje",
    lead: "Rešavamo vlagu u zidovima i vodu koja se zadržava u dvorištu: drenaža oko kuće, odvodni kanali i upojni bunari.",
    includes: [
      "Iskop oko temelja kuće",
      "Kanali za odvod površinske vode",
      "Postavljanje drenažnih cevi i šljunka (po dogovoru)",
      "Zatrpavanje i uređenje terena",
    ],
    machines: ["Mini bager", "Rovokopač"],
    pricing: "Po dužnom metru ili paušalno",
    duration: "Prema obimu — rok piše u ponudi",
    image: imgDrenaza,
  },
  {
    id: "nivelacija",
    short: "Nivelacija",
    title: "Nivelacija i nasipanje terena",
    lead: "Poravnavanje dvorišta i placeva, podizanje nivoa terena i priprema za travnjak, baštu ili gradnju.",
    includes: [
      "Ravnanje postojećeg terena",
      "Nasipanje zemljom, humusom ili šljunkom",
      "Podizanje nivoa placa u slojevima",
      "Pad terena da voda otiče od kuće",
    ],
    machines: ["Mini bager", "Bager guseničar", "Valjak"],
    pricing: "Po m² površine ili po satu rada",
    duration: "Prema obimu — rok piše u ponudi",
    image: imgNivelacija,
  },
  {
    id: "tamponiranje",
    short: "Tamponiranje",
    title: "Tamponiranje prilaza i platoa",
    lead: "Čvrsta podloga za kolske prilaze, parkinge, platoe i podove hala, koja ne propada i ne pravi blato.",
    includes: [
      "Skidanje humusnog sloja",
      "Nasipanje tampona u slojevima",
      "Sabijanje svakog sloja valjkom",
      "Završno ravnanje za asfalt, beton ili behaton",
    ],
    machines: ["Bager guseničar", "Valjak", "Kiper"],
    pricing: "Po m² površine, sa materijalom ili bez",
    duration: "Prema obimu — rok piše u ponudi",
    image: imgTampon,
  },
  {
    id: "rascis",
    short: "Raščišćavanje",
    title: "Raščišćavanje placa",
    lead: "Priprema zapuštenog placa za gradnju: uklanjanje rastinja, panjeva, šuta i starih ostataka, sa odvozom.",
    includes: [
      "Uklanjanje šiblja, rastinja i panjeva",
      "Skidanje humusnog sloja",
      "Utovar i odvoz šuta i otpada",
      "Grubo ravnanje terena",
    ],
    machines: ["Bager guseničar", "Rovokopač", "Kiper"],
    pricing: "Paušalno po placu ili po satu rada",
    duration: "Prema obimu — rok piše u ponudi",
    image: imgKanalKuca,
  },
];

// Mašine: upiši prave modele i podatke, slike stavi u /public/images/mehanizacija/.
// "Idealno za" se samo računa iz SERVICES (gde se mašina pominje).
const MACHINES = [
  {
    name: "Bager guseničar",
    image: "/images/mehanizacija/bager-gusenicar.jpg",
    text: "Za velike i duboke iskope: temelji, podrumi, bazeni i rušenje. Stabilan i na mekom terenu.",
    specs: [
      ["Model", "[MODEL]"],
      ["Težina", "[t]"],
      ["Dubina kopanja", "[m]"],
    ],
  },
  {
    name: "Rovokopač",
    image: "/images/mehanizacija/rovokopac.jpg",
    text: "Kopa i utovara, a brzo se premešta putem. Odličan za kanale, manje iskope i raščišćavanje.",
    specs: [
      ["Model", "[MODEL]"],
      ["Težina", "[t]"],
      ["Dubina kopanja", "[m]"],
    ],
  },
  {
    name: "Mini bager",
    image: imgMiniBager,
    text: "Prolazi kroz kapiju i radi u uskim dvorištima, pored kuća i ograda, bez oštećenja okoline.",
    specs: [
      ["Model", "Takeuchi TB145 / TB235 / TB245 / TB260"],
      ["Širina", "[cm]"],
      ["Dubina kopanja", "[m]"],
    ],
  },
  {
    name: "Kiper",
    image: imgKiper,
    text: "Odvoz iskopane zemlje i šuta, i dovoz tampona, šljunka i humusa na vaš plac.",
    specs: [
      ["Model", "MAN, Mercedes Atego 1226 / 1324 / 1618"],
      ["Nosivost", "[t]"],
      ["Zapremina", `${TRUCK_M3} m³`],
    ],
  },
  {
    name: "Valjak",
    image: "/images/mehanizacija/valjak.jpg",
    text: "Sabija tampon i nasipe u slojevima, da podloga za prilaz, plato ili halu ne propada.",
    specs: [
      ["Model", "[MODEL]"],
      ["Težina", "[t]"],
      ["Širina valjka", "[cm]"],
    ],
  },
];

const CALC_TYPES = [
  {
    id: "temelj",
    label: "Trakasti temelj",
    fields: [
      {
        key: "a",
        label: "Ukupna dužina temelja",
        unit: "m",
        factor: 1,
        hint: "zbir svih zidova",
      },
      { key: "b", label: "Širina iskopa", unit: "cm", factor: 0.01 },
      { key: "c", label: "Dubina", unit: "cm", factor: 0.01 },
    ],
  },
  {
    id: "ploca",
    label: "Podrum, ploča, bazen",
    fields: [
      { key: "a", label: "Dužina", unit: "m", factor: 1 },
      { key: "b", label: "Širina", unit: "m", factor: 1 },
      { key: "c", label: "Dubina", unit: "cm", factor: 0.01 },
    ],
  },
  {
    id: "kanal",
    label: "Kanal",
    fields: [
      { key: "a", label: "Dužina kanala", unit: "m", factor: 1 },
      { key: "b", label: "Širina", unit: "cm", factor: 0.01 },
      { key: "c", label: "Dubina", unit: "cm", factor: 0.01 },
    ],
  },
  {
    id: "nasip",
    label: "Nasipanje terena",
    fill: true,
    fields: [
      { key: "a", label: "Dužina površine", unit: "m", factor: 1 },
      { key: "b", label: "Širina površine", unit: "m", factor: 1 },
      { key: "c", label: "Debljina nasipa", unit: "cm", factor: 0.01 },
    ],
  },
];

const SOILS = [
  {
    id: "humus",
    name: "Humus i rastresita zemlja",
    level: 1,
    levelText: "Lako",
    text: "Najbrži iskop. Gornji sloj se obično skida i ostavlja na strani, pa kasnije koristi za uređenje dvorišta.",
  },
  {
    id: "glina",
    name: "Glina",
    level: 3,
    levelText: "Zahtevno",
    text: "Kad je vlažna, lepi se za kašiku i gaži se u blato, pa je posle kiše najbolje sačekati par suvih dana.",
  },
  {
    id: "sljunak",
    name: "Šljunkovito i peskovito tlo",
    level: 2,
    levelText: "Srednje",
    text: "Lako se kopa, ali se bočne strane dubljeg iskopa lakše obrušavaju, pa se kosine prave blaže.",
  },
  {
    id: "kamen",
    name: "Kamenito tlo i stari beton",
    level: 4,
    levelText: "Teško",
    text: "Sporiji rad i veće habanje mašine. Može da zahteva hidraulični čekić: [da li ga imate].",
  },
];

const PRICE_FACTORS = [
  {
    title: "Vrsta tla",
    text: "Glina i kamen se kopaju sporije od zemlje i peska.",
  },
  {
    title: "Prilaz i prostor",
    text: "Uzak prilaz znači manju mašinu i duži rad.",
  },
  {
    title: "Dubina i oblik",
    text: "Dublji i uži iskopi traže precizniji rad.",
  },
  {
    title: "Odvoz zemlje",
    text: "Da li zemlja ostaje na placu ili se vozi, i koliko daleko.",
  },
  { title: "Podzemna voda", text: "Ako se pojavi voda, potrebno je pumpanje." },
  {
    title: "Instalacije u zemlji",
    text: "Oko kablova i cevi se kopa pažljivije, delom i ručno.",
  },
];

const PRICING_MODES = [
  {
    title: "Po m³",
    text: "Za iskope poznatih mera: temelji, podrumi, bazeni. Računa se zapremina iskopa.",
  },
  {
    title: "Po satu rada",
    text: "Za poslove čiji obim ne može tačno da se izmeri: raščišćavanje, sitni radovi, kanali.",
  },
  {
    title: "Paušalno",
    text: "Jedna cena za ceo posao, dogovorena unapred posle izlaska na teren.",
  },
];

const STEPS = [
  {
    title: "Poziv i opis posla",
    text: "Kažete nam šta treba da se uradi, gde i kada. Pošaljite i sliku terena na Viber ili WhatsApp.",
  },
  {
    title: "Izlazak na teren",
    text: "Pogledamo prilaz, vrstu tla, instalacije i gde ide zemlja.",
  },
  {
    title: "Ponuda i termin",
    text: "Dobijate cenu, način obračuna i datum početka radova.",
  },
  {
    title: "Priprema",
    text: "Vi obezbedite iskolčenje i podatke o instalacijama, mi dovezemo pravu mašinu.",
  },
  {
    title: "Izvođenje radova",
    text: "Kopamo po merama i stalno proveravamo dubinu i nivo.",
  },
  {
    title: "Odvoz i predaja",
    text: "Odvezemo višak zemlje i predamo vam čist i uredan teren.",
  },
];

const CHECKLIST = [
  {
    id: "iskolcen",
    text: "Teren je iskolčen ili obeležen (za temelje najčešće to radi geometar)",
  },
  {
    id: "dozvole",
    text: "Proverili ste da li su vam za ove radove potrebna dokumenta iz opštine",
  },
  {
    id: "instalacije",
    text: "Znate gde prolaze struja, voda, gas i kanalizacija u zemlji",
  },
  {
    id: "prilaz",
    text: "Prilaz je slobodan za mašinu i kamion, bez niskih kablova i grana",
  },
  {
    id: "zemlja",
    text: "Dogovoreno je gde ostaje ili kuda se odvozi iskopana zemlja",
  },
  { id: "komsije", text: "Komšije znaju da će biti radova i buke" },
  {
    id: "vozila",
    text: "Sklonjena su vozila, materijal i stvari sa mesta iskopa",
  },
];

const FEATURED_REFERENCES = [
  {
    id: "p1",
    title: "Iskop temelja i tampon za kuću",
    location: "Beograd i okolina",
    before: imgTemeljPre,
    after: imgTemeljPosle,
  },
  {
    id: "p5",
    title: "Rušenje stare kuće u dvorištu",
    location: "Beograd i okolina",
    before: imgRusenjePre,
    after: imgRusenjePosle,
  },
  {
    id: "p3",
    title: "Tamponiranje platoa za parking",
    location: "Beograd i okolina",
    before: imgRefPre,
    after: imgRefPosle,
  },
];

const FAQ = [
  {
    q: "Kada je najbolje vreme za zemljane radove?",
    a: "Najbolje po suvom vremenu. Posle jakih kiša teren je blatnjav, mašine teže rade, a bočne strane iskopa mogu da se obruše. Zimi smrznuto tlo usporava rad. Radimo tokom cele godine, a termin prilagodimo vremenu.",
  },
  {
    q: "Da li mi treba dozvola za iskop?",
    a: "Zavisi od vrste radova. Za temelje objekta obično već imate građevinsku dozvolu ili rešenje, jer se gradi po projektu. Za ostale radove proverite u svojoj opštini šta je potrebno. Mi izvodimo radove, a dokumenta pribavlja investitor.",
  },
  {
    q: "Da li je potreban geometar?",
    a: "Za temelje objekta najčešće da: geometar prema projektu iskolčava gde tačno idu temelji. Za dvorište, kanale ili nivelaciju dovoljno je da nam pokažete i obeležite teren.",
  },
  {
    q: "Šta ako se tokom iskopa pojavi voda?",
    a: "Ako naiđemo na podzemnu vodu, zaustavimo se i dogovorimo sa vama dalje: pumpanje vode, drenažu ili promenu dubine. Ako to menja cenu, dogovaramo je pre nego što nastavimo.",
  },
  {
    q: "Šta ako naiđete na kamen ili stari beton?",
    a: "Manje komade vadimo kašikom. Za veće stene i betonske ploče kačimo hidraulični čekić na mini bager. Rad sa čekićem se obračunava posebno, a cenu znate pre početka.",
  },
  {
    q: "Gde ide iskopana zemlja?",
    a: "Deo zemlje često ostaje na placu za kasnije zatrpavanje oko temelja i nivelaciju dvorišta. Višak odvozimo kiperom. Gornji, plodni sloj humusa se ostavlja posebno, jer je dobar za travnjak i baštu.",
  },
  {
    q: "Možete li da kopate pored kuće, ograde ili u uskom dvorištu?",
    a: "Da. Za uske prostore koristimo mini bager, a pored postojećih zidova i temelja kopamo pažljivo i u kraćim delovima da ne oštetimo susedne objekte.",
  },
  {
    q: "Koliko traje iskop temelja za kuću?",
    a: "Zavisi od veličine kuće, vrste tla i odvoza zemlje. Za standardnu porodičnu kuću to je najčešće 1 do 2 dana. Tačan rok dobijate u ponudi.",
  },
  {
    q: "Kako se plaća?",
    a: "Način plaćanja dogovaramo unapred i upisan je u ponudu, da posle ne bude nesporazuma. Pitajte nas pri obilasku terena.",
  },
];

// ista lista opština kao na početnoj (HomeServiceArea.jsx)
const AREAS = [
  "Novi Beograd", "Zemun", "Čukarica", "Rakovica", "Voždovac", "Zvezdara",
  "Palilula", "Vračar", "Savski venac", "Stari grad", "Surčin", "Grocka",
  "Barajevo", "Obrenovac", "Lazarevac", "Mladenovac", "Sopot",
];

/* =========================================================
   Pomoćne funkcije
   ========================================================= */

function toNumber(value) {
  const n = parseFloat(String(value).replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function format(n, digits = 1) {
  return n.toLocaleString("sr-RS", { maximumFractionDigits: digits });
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/* =========================================================
   Ikonice
   ========================================================= */

const ICONS = {
  phone: (
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  down: <path d="M12 5v14M6 13l6 6 6-6" />,
  check: <path d="M20 6L9 17l-5-5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  pin: (
    <>
      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  tag: (
    <>
      <path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z" />
      <circle cx="7" cy="7" r="1.5" />
    </>
  ),
  machine: (
    <>
      <path d="M2 18h13" />
      <circle cx="5" cy="18" r="2" />
      <circle cx="12" cy="18" r="2" />
      <path d="M3 16V11h8l2 5" />
      <path d="M11 11l4-6 6 3-2 4h-3" />
    </>
  ),
  truck: (
    <>
      <rect x="1" y="7" width="13" height="10" rx="1" />
      <path d="M14 10h4l4 4v3h-8z" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </>
  ),
  cube: (
    <>
      <path d="M21 16V8l-9-5-9 5v8l9 5 9-5z" />
      <path d="M3.3 7L12 12l8.7-5M12 22V12" />
    </>
  ),
  drag: <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />,
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </>
  ),
};

function Icon({ name, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </svg>
  );
}

function SectionHead({ eyebrow, title, accent, text, id, center = false }) {
  return (
    <div className={`ew-head${center ? " ew-head--center" : ""}`}>
      <span className="ew-eyebrow">{eyebrow}</span>
      <h2 id={id} className="ew-h2">
        {title} <span>{accent}</span>
      </h2>
      {text && <p className="ew-head-text">{text}</p>}
    </div>
  );
}

/* =========================================================
   1. HERO
   ========================================================= */

function Hero({ headingId, onPickService }) {
  return (
    <section className="ew-hero" aria-labelledby={headingId}>
      <div className="ew-stripe-bar" aria-hidden="true" />
      <div className="ew-container ew-hero-inner">
        <div className="ew-hero-text">
          <span className="ew-eyebrow">Zemljani radovi</span>
          <h1 id={headingId}>
            Kopamo <span>tačno</span>
            <br />
            koliko treba
          </h1>
          <p className="ew-hero-lead">
            Zemljani radovi u {CITY} i okolini: iskop temelja, podruma i bazena,
            kanali, drenaža, nivelacija i tamponiranje. Sopstvena mehanizacija,
            jasna cena pre početka i uredan teren posle nas.
          </p>

          <div className="ew-hero-actions">
            <a
              href={`tel:${PHONE_TEL}`}
              className="ew-btn ew-btn--yellow"
            >
              <Icon name="phone" />
              {PHONE}
            </a>
            <a
              href="#ponuda"
              className="ew-btn ew-btn--ghost"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("ponuda");
              }}
            >
              Zatraži ponudu
              <Icon name="arrow" />
            </a>
          </div>

          <ul className="ew-hero-facts">
            <li>
              <Icon name="check" />
              Izlazak na teren i ponuda
            </li>
            <li>
              <Icon name="check" />
              Odvoz zemlje sopstvenim kiperom
            </li>
            <li>
              <Icon name="check" />
              Rad i u uskim dvorištima
            </li>
          </ul>
        </div>

        <div className="ew-picker" aria-labelledby={`${headingId}-picker`}>
          <h2 id={`${headingId}-picker`} className="ew-picker-title">
            Šta vam treba?
          </h2>
          <p className="ew-picker-text">
            Izaberite posao i odmah vidite šta uključuje.
          </p>
          <div className="ew-picker-grid">
            {SERVICES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className="ew-picker-btn"
                onClick={() => onPickService(s.id)}
              >
                <span className="ew-picker-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s.short}
                <Icon name="arrow" size={18} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   2. VRSTE RADOVA (tabovi)
   ========================================================= */

function Services({ activeId, setActiveId, onAsk, headingId }) {
  const baseId = useId();
  const tabRefs = useRef([]);
  const index = Math.max(
    0,
    SERVICES.findIndex((s) => s.id === activeId),
  );
  const service = SERVICES[index];

  function onKeyDown(e) {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (!(e.key in keys) && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    let next = index;
    if (e.key === "Home") next = 0;
    else if (e.key === "End") next = SERVICES.length - 1;
    else next = (index + keys[e.key] + SERVICES.length) % SERVICES.length;
    setActiveId(SERVICES[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <section
      id="vrste-radova"
      className="ew-section"
      aria-labelledby={headingId}
    >
      <div className="ew-container">
        <SectionHead
          id={headingId}
          eyebrow="Usluge"
          title="Vrste"
          accent="zemljanih radova"
          text="Od malog kanala u dvorištu do iskopa za podrum. Izaberite posao da vidite šta tačno radimo, kojim mašinama i kako se računa cena."
        />

        <div className="ew-services">
          <div
            className="ew-tabs"
            role="tablist"
            aria-label="Vrste zemljanih radova"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
          >
            {SERVICES.map((s, i) => (
              <button
                key={s.id}
                ref={(el) => (tabRefs.current[i] = el)}
                type="button"
                role="tab"
                id={`${baseId}-tab-${s.id}`}
                aria-selected={s.id === service.id}
                aria-controls={`${baseId}-panel`}
                tabIndex={s.id === service.id ? 0 : -1}
                className="ew-tab"
                onClick={() => setActiveId(s.id)}
              >
                <span className="ew-tab-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="ew-tab-label">{s.title}</span>
                <Icon name="arrow" size={18} />
              </button>
            ))}
          </div>

          <div
            id={`${baseId}-panel`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${service.id}`}
            className="ew-panel"
            key={service.id}
          >
            <div className="ew-panel-media">
              <img src={service.image} alt={service.title} loading="lazy" />
              <span className="ew-panel-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
                <small>/{String(SERVICES.length).padStart(2, "0")}</small>
              </span>
            </div>

            <div className="ew-panel-body">
              <h3 className="ew-panel-title">{service.title}</h3>
              <p className="ew-panel-lead">{service.lead}</p>

              <div className="ew-panel-cols">
                <div>
                  <h4 className="ew-mini-title">Šta uključuje</h4>
                  <ul className="ew-checks">
                    {service.includes.map((item) => (
                      <li key={item}>
                        <span className="ew-check-box">
                          <Icon name="check" size={16} />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="ew-panel-facts">
                  <div className="ew-fact">
                    <span className="ew-fact-label">
                      <Icon name="machine" size={18} />
                      Mašine
                    </span>
                    <div className="ew-chips">
                      {service.machines.map((m) => (
                        <span key={m} className="ew-chip">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="ew-fact">
                    <span className="ew-fact-label">
                      <Icon name="tag" size={18} />
                      Obračun
                    </span>
                    <span className="ew-fact-value">{service.pricing}</span>
                  </div>
                  <div className="ew-fact">
                    <span className="ew-fact-label">
                      <Icon name="clock" size={18} />
                      Trajanje
                    </span>
                    <span className="ew-fact-value">{service.duration}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="ew-btn ew-btn--yellow ew-panel-cta"
                onClick={() => onAsk(service.id)}
              >
                Zatraži ponudu za: {service.short}
                <Icon name="arrow" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   NOVO: MAŠINE ZA ZEMLJANE RADOVE (kartice koje se listaju)
   ========================================================= */

function Machines({ onPickService, headingId }) {
  const trackRef = useRef(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  function updateEdges() {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, []);

  function scrollByCard(direction) {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector(".ew-machine");
    const step = card
      ? card.getBoundingClientRect().width + 24
      : el.clientWidth * 0.8;
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollBy({
      left: direction * step,
      behavior: reduce ? "auto" : "smooth",
    });
  }

  return (
    <section className="ew-section" aria-labelledby={headingId}>
      <div className="ew-container">
        <div className="ew-head-row">
          <SectionHead
            id={headingId}
            eyebrow="Mehanizacija"
            title="Prava mašina za"
            accent="svaki posao"
            text="Ne dolazimo velikim bagerom tamo gde je dovoljan mini bager. Izaberemo mašinu prema poslu, prilazu i tlu, pa posao ide brže i jeftinije."
          />
          <div className="ew-machines-nav">
            <button
              type="button"
              className="ew-round-btn"
              onClick={() => scrollByCard(-1)}
              disabled={atStart}
              aria-label="Prethodne mašine"
            >
              <Icon name="arrow" size={26} />
            </button>
            <button
              type="button"
              className="ew-round-btn"
              onClick={() => scrollByCard(1)}
              disabled={atEnd}
              aria-label="Sledeće mašine"
            >
              <Icon name="arrow" size={26} />
            </button>
          </div>
        </div>
      </div>

      <div className="ew-machines" ref={trackRef} onScroll={updateEdges}>
        {MACHINES.map((m, i) => {
          const bestFor = SERVICES.filter((s) => s.machines.includes(m.name));
          return (
            <article key={m.name} className="ew-machine">
              <div className="ew-machine-media">
                <img src={m.image} alt={m.name} loading="lazy" />
                <span className="ew-machine-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="ew-machine-body">
                <h3 className="ew-machine-title">{m.name}</h3>
                <p className="ew-machine-text">{m.text}</p>
                <dl className="ew-machine-specs">
                  {/* podaci koji još nisu upisani ([MODEL], [t]…) se ne prikazuju */}
                  {m.specs.filter(([, value]) => !String(value).startsWith("[")).map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                {bestFor.length > 0 && (
                  <div className="ew-machine-for">
                    <span className="ew-mini-title">Idealno za</span>
                    <div className="ew-chips">
                      {bestFor.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          className="ew-chip ew-chip--btn"
                          onClick={() => onPickService(s.id)}
                        >
                          {s.short}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
        <a href="/mehanizacija/" className="ew-machine ew-machine--more">
          <span className="ew-machine-more-icon" aria-hidden="true">
            <Icon name="arrow" size={40} />
          </span>
          <span className="ew-machine-more-text">Sva mehanizacija</span>
        </a>
      </div>
    </section>
  );
}

/* =========================================================
   3. KALKULATOR ISKOPA
   ========================================================= */

function Calculator({ onSend, headingId }) {
  const baseId = useId();
  const [typeId, setTypeId] = useState(CALC_TYPES[0].id);
  const [values, setValues] = useState({});

  const type = CALC_TYPES.find((t) => t.id === typeId);
  const current = values[typeId] || {};

  const volume = type.fields.reduce(
    (acc, f) => acc * toNumber(current[f.key]) * f.factor,
    1,
  );
  const hasVolume = type.fields.every((f) => toNumber(current[f.key]) > 0);
  const loose = volume * 1.25;
  const trips = Math.ceil(loose / TRUCK_M3);

  function setField(key, value) {
    setValues((prev) => ({
      ...prev,
      [typeId]: { ...prev[typeId], [key]: value },
    }));
  }

  function send() {
    const measures = type.fields
      .map((f) => `${f.label}: ${current[f.key]} ${f.unit}`)
      .join(", ");
    const text = type.fill
      ? `${type.label} — ${measures}. Potrebno oko ${format(loose)} m³ materijala.`
      : `${type.label} — ${measures}. Iskop oko ${format(volume)} m³ (rastresito oko ${format(loose)} m³).`;
    onSend(
      text,
      type.id === "kanal"
        ? "kanali"
        : type.id === "nasip"
          ? "nivelacija"
          : type.id === "ploca"
            ? "podrum"
            : "temelji",
    );
  }

  return (
    <section
      id="kalkulator"
      className="ew-section ew-calc-section"
      aria-labelledby={headingId}
    >
      <div className="ew-container ew-calc">
        <div className="ew-calc-intro">
          <SectionHead
            id={headingId}
            eyebrow="Kalkulator"
            title="Koliko je"
            accent="to kubika?"
            text="Unesite mere i dobićete okvirnu zapreminu iskopa, koliko će zemlje biti kad se iskopa i koliko tura kamionom treba za odvoz."
          />
          <div className="ew-note">
            <Icon name="info" />
            <p>
              Iskopana zemlja zauzima više mesta nego dok je bila u tlu, okvirno
              oko 25% više. Zato kalkulator prikazuje i rastresitu zapreminu.
              Tačnu količinu potvrđujemo na terenu.
            </p>
          </div>
        </div>

        <div className="ew-calc-box">
          <div className="ew-segment" role="group" aria-label="Vrsta iskopa">
            {CALC_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                className="ew-segment-btn"
                aria-pressed={t.id === typeId}
                onClick={() => setTypeId(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="ew-calc-fields">
            {type.fields.map((f) => (
              <div key={f.key} className="ew-field">
                <label htmlFor={`${baseId}-${typeId}-${f.key}`}>
                  {f.label}
                  {f.hint && <small> ({f.hint})</small>}
                </label>
                <div className="ew-input-wrap">
                  <input
                    id={`${baseId}-${typeId}-${f.key}`}
                    type="text"
                    inputMode="decimal"
                    placeholder="0"
                    value={current[f.key] || ""}
                    onChange={(e) => setField(f.key, e.target.value)}
                  />
                  <span className="ew-unit">{f.unit}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="ew-calc-result" aria-live="polite">
            {hasVolume ? (
              <>
                <div className="ew-result-main">
                  <span className="ew-result-label">
                    {type.fill ? "Zapremina nasipa" : "Zapremina iskopa"}
                  </span>
                  <span className="ew-result-value">
                    {format(volume)} <small>m³</small>
                  </span>
                </div>
                <div className="ew-result-row">
                  <div className="ew-result-item">
                    <Icon name="cube" />
                    <span>
                      {type.fill
                        ? "Materijala za nasipanje"
                        : "Rastresite zemlje"}
                      <strong>≈ {format(loose)} m³</strong>
                    </span>
                  </div>
                  <div className="ew-result-item">
                    <Icon name="truck" />
                    <span>
                      {type.fill ? "Tura dovoza" : "Tura odvoza"}
                      <strong>
                        ≈ {trips}{" "}
                        {trips === 1 ? "tura" : trips < 5 ? "ture" : "tura"}
                      </strong>
                    </span>
                  </div>
                </div>
                <div className="ew-trucks" aria-hidden="true">
                  {Array.from({ length: Math.min(trips, 24) }).map((_, i) => (
                    <span
                      key={i}
                      className="ew-truck"
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <Icon name="truck" size={22} />
                    </span>
                  ))}
                  {trips > 24 && (
                    <span className="ew-truck-more">+{trips - 24}</span>
                  )}
                </div>
                <p className="ew-result-note">
                  Računato za kamion od {TRUCK_M3} m³.
                  {type.fill &&
                    " Uključeno oko 25% više materijala zbog sabijanja."}
                </p>
                <button
                  type="button"
                  className="ew-btn ew-btn--yellow"
                  onClick={send}
                >
                  Pošalji ove mere u upitu
                  <Icon name="arrow" />
                </button>
              </>
            ) : (
              <p className="ew-result-empty">
                Unesite sve tri mere da vidite rezultat.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   4. OD ČEGA ZAVISI CENA + VRSTA TLA
   ========================================================= */

function Pricing({ headingId }) {
  const [soilId, setSoilId] = useState(SOILS[0].id);
  const soil = SOILS.find((s) => s.id === soilId);

  return (
    <section className="ew-section" aria-labelledby={headingId}>
      <div className="ew-container">
        <SectionHead
          id={headingId}
          eyebrow="Cena"
          title="Od čega zavisi"
          accent="cena"
          text="Dva iskopa istih mera mogu da koštaju različito. Ovo su stvari koje gledamo kad izlazimo na teren."
        />

        <ul className="ew-factors">
          {PRICE_FACTORS.map((f, i) => (
            <li key={f.title} className="ew-factor">
              <span className="ew-factor-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </li>
          ))}
        </ul>

        <div className="ew-pricing-grid">
          <div className="ew-soil">
            <h3 className="ew-block-title">Kakvo je tlo na vašem placu?</h3>
            <div className="ew-soil-tabs" role="group" aria-label="Vrsta tla">
              {SOILS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="ew-soil-btn"
                  aria-pressed={s.id === soilId}
                  onClick={() => setSoilId(s.id)}
                >
                  <span
                    className={`ew-soil-swatch ew-soil-swatch--${s.id}`}
                    aria-hidden="true"
                  />
                  {s.name}
                </button>
              ))}
            </div>
            <div className="ew-soil-result" aria-live="polite">
              <div className="ew-meter">
                <span className="ew-meter-label">Težina iskopa</span>
                <div className="ew-meter-bars" aria-hidden="true">
                  {[1, 2, 3, 4].map((n) => (
                    <span
                      key={n}
                      className={`ew-meter-bar${n <= soil.level ? " is-on" : ""}`}
                    />
                  ))}
                </div>
                <span className="ew-meter-value">{soil.levelText}</span>
              </div>
              <p>{soil.text}</p>
            </div>
          </div>

          <div className="ew-modes">
            <h3 className="ew-block-title">Kako se obračunava</h3>
            {PRICING_MODES.map((m) => (
              <div key={m.title} className="ew-mode">
                <span className="ew-mode-title">{m.title}</span>
                <p>{m.text}</p>
              </div>
            ))}
            <a href="#cenovnik" className="ew-link">
              Pogledajte cenovnik
              <Icon name="arrow" size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   5. POSTUPAK
   ========================================================= */

function Process({ headingId }) {
  return (
    <section className="ew-section" aria-labelledby={headingId}>
      <div className="ew-container">
        <SectionHead
          id={headingId}
          eyebrow="Postupak"
          title="Kako izgleda"
          accent="jedan posao"
        />
        <ol className="ew-steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="ew-step">
              <span className="ew-step-num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* =========================================================
   6. PRIPREMA (lista za štikliranje)
   ========================================================= */

function Checklist({ headingId }) {
  const baseId = useId();
  const [done, setDone] = useState({});
  const count = CHECKLIST.filter((c) => done[c.id]).length;
  const percent = Math.round((count / CHECKLIST.length) * 100);
  const ready = count === CHECKLIST.length;

  return (
    <section className="ew-section" aria-labelledby={headingId}>
      <div className="ew-container ew-ready">
        <div className="ew-ready-side">
          <SectionHead
            id={headingId}
            eyebrow="Priprema"
            title="Spremni za"
            accent="bager?"
            text="Prođite kroz listu pre nego što dođemo. Što je teren bolje pripremljen, posao ide brže i jeftinije."
          />
          <div
            className={`ew-ready-score${ready ? " is-ready" : ""}`}
            aria-live="polite"
          >
            <svg className="ew-ring" viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="52" className="ew-ring-bg" />
              <circle
                cx="60"
                cy="60"
                r="52"
                className="ew-ring-fill"
                style={{ strokeDashoffset: 327 - (327 * percent) / 100 }}
              />
            </svg>
            <div className="ew-ready-text">
              <strong>
                {count}/{CHECKLIST.length}
              </strong>
              <span>
                {ready ? "Teren je spreman. Zovite!" : "stavki spremno"}
              </span>
            </div>
          </div>
        </div>

        <ul className="ew-checklist">
          {CHECKLIST.map((item) => (
            <li key={item.id}>
              <input
                type="checkbox"
                id={`${baseId}-${item.id}`}
                checked={!!done[item.id]}
                onChange={(e) =>
                  setDone((d) => ({ ...d, [item.id]: e.target.checked }))
                }
              />
              <label htmlFor={`${baseId}-${item.id}`}>
                <span className="ew-checklist-box" aria-hidden="true">
                  <Icon name="check" size={18} />
                </span>
                {item.text}
              </label>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* =========================================================
   7. REFERENCE (klizač pre / posle)
   ========================================================= */

function BeforeAfter({ before, after, title }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="ew-ba" style={{ "--ew-pos": `${pos}%` }}>
      <img
        className="ew-ba-img"
        src={after}
        alt={`${title}, posle radova`}
        loading="lazy"
      />
      <img
        className="ew-ba-img ew-ba-before"
        src={before}
        alt={`${title}, pre radova`}
        loading="lazy"
      />
      <span className="ew-ba-tag ew-ba-tag--before" aria-hidden="true">
        Pre
      </span>
      <span className="ew-ba-tag ew-ba-tag--after" aria-hidden="true">
        Posle
      </span>
      <div className="ew-ba-handle" aria-hidden="true">
        <span className="ew-ba-knob">
          <Icon name="drag" />
        </span>
      </div>
      <input
        className="ew-ba-range"
        type="range"
        min="0"
        max="100"
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Uporedi pre i posle: ${title}`}
      />
    </div>
  );
}

function References({ headingId }) {
  return (
    <section className="ew-section" aria-labelledby={headingId}>
      <div className="ew-container">
        <div className="ew-head-row">
          <SectionHead
            id={headingId}
            eyebrow="Reference"
            title="Urađeni"
            accent="poslovi"
          />
          <a href="/reference/" className="ew-btn ew-btn--outline">
            Sve reference
            <Icon name="arrow" />
          </a>
        </div>
        <div className="ew-refs">
          {FEATURED_REFERENCES.map((r) => (
            <article key={r.id} className="ew-ref">
              <BeforeAfter before={r.before} after={r.after} title={r.title} />
              <div className="ew-ref-body">
                <h3>{r.title}</h3>
                <span>
                  <Icon name="pin" size={18} />
                  {r.location}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   8. ČESTA PITANJA
   ========================================================= */

function Faq({ headingId }) {
  const baseId = useId();
  const [open, setOpen] = useState(0);

  return (
    <section className="ew-section" aria-labelledby={headingId}>
      <div className="ew-container ew-faq">
        <SectionHead
          id={headingId}
          eyebrow="Pitanja"
          title="Česta pitanja o"
          accent="zemljanim radovima"
        />
        <div className="ew-faq-list">
          {FAQ.map((item, i) => {
            const isOpen = open === i;
            return (
              <div
                key={item.q}
                className={`ew-faq-item${isOpen ? " is-open" : ""}`}
              >
                <h3>
                  <button
                    type="button"
                    id={`${baseId}-q${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`${baseId}-a${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="ew-faq-num" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="ew-faq-q">{item.q}</span>
                    <span className="ew-faq-icon">
                      <Icon name="plus" size={22} />
                    </span>
                  </button>
                </h3>
                <div
                  id={`${baseId}-a${i}`}
                  role="region"
                  aria-labelledby={`${baseId}-q${i}`}
                  hidden={!isOpen}
                  className="ew-faq-a"
                >
                  <p>{item.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   9. PODRUČJE RADA
   ========================================================= */

function Areas({ headingId }) {
  return (
    <section className="ew-section" aria-labelledby={headingId}>
      <div className="ew-container ew-areas">
        <div className="ew-areas-text">
          <SectionHead
            id={headingId}
            eyebrow="Teren"
            title="Gde"
            accent="radimo"
            text={`Zemljane radove izvodimo u ${CITY} i okolnim mestima. Ako vaše mesto nije na listi, pozovite nas, verovatno dolazimo i tamo.`}
          />
        </div>
        <ul className="ew-area-list">
          {AREAS.map((a) => (
            <li key={a}>
              <Icon name="pin" size={18} />
              {a}
            </li>
          ))}
          <li className="ew-area-more">i okolina</li>
        </ul>
      </div>
    </section>
  );
}

/* =========================================================
   10. FORMA ZA PONUDU
   ========================================================= */

function QuoteForm({ form, setForm, headingId, formRef }) {
  const baseId = useId();
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);

  // Šalje upit na mejl preko web3forms (ključ je u src/data/contact.js)
  async function submit(e) {
    e.preventDefault();
    setSending(true);
    setError(false);
    const vrsta =
      SERVICES.find((s) => s.id === form.type)?.title ??
      "Nešto drugo / nisam siguran";
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `🚜 Upit — Zemljani radovi: ${vrsta}`,
          from_name: "Sajt Iskop Komljenović",
          "Ime i prezime": form.name,
          Telefon: form.phone,
          "Vrsta radova": vrsta,
          Mesto: form.place,
          "Opis posla": form.message || "—",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setSent(true);
        setForm((f) => ({ ...f, name: "", phone: "", place: "", message: "" }));
      } else setError(true);
    } catch {
      setError(true);
    } finally {
      setSending(false);
    }
  }

  function update(key) {
    return (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  return (
    <section id="ponuda" className="ew-quote" aria-labelledby={headingId}>
      <div className="ew-quote-stripe" aria-hidden="true" />
      <div className="ew-container ew-quote-inner">
        <div className="ew-quote-side">
          <span className="ew-eyebrow ew-eyebrow--dark">Ponuda</span>
          <h2 id={headingId} className="ew-quote-title">
            Recite nam šta kopamo
          </h2>
          <p>
            Popunite formu i javljamo vam se sa cenom i terminom. Brže ide ako
            pozovete ili pošaljete sliku terena.
          </p>
          <a
            href={`tel:${PHONE_TEL}`}
            className="ew-quote-phone"
          >
            <Icon name="phone" size={26} />
            {PHONE}
          </a>
          <span className="ew-quote-small">
            Dostupni i na Viber-u i WhatsApp-u
          </span>
        </div>

        <div className="ew-quote-card" ref={formRef}>
          {sent ? (
            <div className="ew-sent" role="status">
              <span className="ew-sent-icon" aria-hidden="true">
                <Icon name="check" size={30} />
              </span>
              <h3>Hvala, upit je stigao</h3>
              <p>
                Javljamo vam se u najkraćem roku. Za hitne poslove
                pozovite {PHONE}.
              </p>
              <button
                type="button"
                className="ew-btn ew-btn--outline"
                onClick={() => setSent(false)}
              >
                Pošalji novi upit
              </button>
            </div>
          ) : (
            <form
              className="ew-form"
              onSubmit={submit}
            >
              <div className="ew-form-field">
                <label htmlFor={`${baseId}-name`}>Ime i prezime *</label>
                <input
                  id={`${baseId}-name`}
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={update("name")}
                />
              </div>
              <div className="ew-form-field">
                <label htmlFor={`${baseId}-phone`}>Telefon *</label>
                <input
                  id={`${baseId}-phone`}
                  type="tel"
                  autoComplete="tel"
                  required
                  value={form.phone}
                  onChange={update("phone")}
                />
              </div>
              <div className="ew-form-field">
                <label htmlFor={`${baseId}-type`}>Vrsta radova</label>
                <select
                  id={`${baseId}-type`}
                  value={form.type}
                  onChange={update("type")}
                >
                  {SERVICES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                  <option value="drugo">Nešto drugo / nisam siguran</option>
                </select>
              </div>
              <div className="ew-form-field">
                <label htmlFor={`${baseId}-place`}>Mesto *</label>
                <input
                  id={`${baseId}-place`}
                  type="text"
                  required
                  value={form.place}
                  onChange={update("place")}
                />
              </div>
              <div className="ew-form-field ew-form-field--full">
                <label htmlFor={`${baseId}-msg`}>Opis posla i mere</label>
                <textarea
                  id={`${baseId}-msg`}
                  rows="5"
                  placeholder="npr. iskop temelja za kuću 10 × 12 m, prilaz sa glavne ulice, zemlja ide sa placa..."
                  value={form.message}
                  onChange={update("message")}
                />
              </div>
              <div className="ew-form-field ew-form-field--full ew-form-foot">
                <button
                  type="submit"
                  className="ew-btn ew-btn--yellow"
                  disabled={sending}
                >
                  {sending ? "Šaljem…" : "Pošalji upit"}
                  <Icon name="arrow" />
                </button>
                {error ? (
                  <span role="alert" style={{ color: "#c0392b", fontWeight: 600 }}>
                    Upit nije poslat. Pokušajte ponovo ili pozovite {PHONE}.
                  </span>
                ) : (
                  <span>Podatke koristimo samo da bismo vam se javili.</span>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   STRANICA
   ========================================================= */

export default function EarthworksPage() {
  const baseId = useId();
  const [activeService, setActiveService] = useState(SERVICES[0].id);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    type: SERVICES[0].id,
    place: "",
    message: "",
  });
  const formRef = useRef(null);
  const [highlight, setHighlight] = useState(false);

  useEffect(() => {
    if (!highlight) return undefined;
    const t = setTimeout(() => setHighlight(false), 1600);
    return () => clearTimeout(t);
  }, [highlight]);

  function pickService(id) {
    setActiveService(id);
    scrollToId("vrste-radova");
  }

  function askFor(serviceId, message) {
    setForm((f) => ({
      ...f,
      type: serviceId,
      message: message
        ? f.message
          ? `${f.message}\n${message}`
          : message
        : f.message,
    }));
    scrollToId("ponuda");
    setHighlight(true);
  }

  return (
    <main className={`ew${highlight ? " ew--highlight" : ""}`}>
      <Hero headingId={`${baseId}-hero`} onPickService={pickService} />

      <div className="ew-marquee" aria-hidden="true">
        <div className="ew-marquee-track">
          {[0, 1].map((copy) => (
            <span key={copy} className="ew-marquee-group">
              {SERVICES.map((s) => (
                <span key={s.id} className="ew-marquee-item">
                  {s.title}
                  <span className="ew-marquee-dot" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <Services
        headingId={`${baseId}-services`}
        activeId={activeService}
        setActiveId={setActiveService}
        onAsk={(id) => askFor(id)}
      />
      <Machines headingId={`${baseId}-machines`} onPickService={pickService} />
      <Calculator
        headingId={`${baseId}-calc`}
        onSend={(text, id) => askFor(id, text)}
      />
      <Pricing headingId={`${baseId}-pricing`} />
      <Process headingId={`${baseId}-process`} />
      <Checklist headingId={`${baseId}-ready`} />
      <References headingId={`${baseId}-refs`} />
      <Faq headingId={`${baseId}-faq`} />
      <Areas headingId={`${baseId}-areas`} />
      <QuoteForm
        headingId={`${baseId}-quote`}
        form={form}
        setForm={setForm}
        formRef={formRef}
      />
    </main>
  );
}
