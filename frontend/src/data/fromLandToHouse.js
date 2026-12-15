// ------------------------------------------------------------
// OD PLACA DO KUĆE — svi tekstovi stranice na jednom mestu.
// Menjaš tekst ovde, komponente ne diraš.
// ------------------------------------------------------------

import { PHONE, PHONE_LABEL, CONTACT_PAGE } from "./contact";

// Broj telefona se menja na jednom mestu: src/data/contact.js
export const CONTACT = {
  phone: PHONE,
  phoneLabel: PHONE_LABEL,
  contactHref: CONTACT_PAGE,
};

/* ---------- 3D sekcija 1: pet placeva ---------- */
export const LOT_PHASES = [
  {
    mini: "Plac",
    short: "Iskolčenje",
    title: "Iskolčenje i čišćenje placa",
    text: "Geometar obeleži objekat, a mi uklanjamo rastinje, panjeve i sloj humusa da plac bude spreman za iskop.",
    link: "Zemljani radovi",
    href: "/zemljani-radovi/",
  },
  {
    mini: "Iskop",
    short: "Iskop temelja",
    title: "Iskop temelja",
    text: "Iskop za trakaste temelje, temeljne ploče, podrume, bazene i septičke jame, po projektu i zadatim kotama.",
    link: "Cena iskopa temelja",
    href: "/cena-iskopa-temelja/",
  },
  {
    mini: "Odvoz",
    short: "Odvoz zemlje",
    title: "Utovar i odvoz zemlje",
    text: "Višak zemlje utovaramo u kipere i odvozimo, ili ga razastiremo i nasipamo na samom placu.",
    link: "Mehanizacija",
    href: "/mehanizacija/",
  },
  {
    mini: "Hala",
    short: "Plac za halu",
    title: "Plac za halu ili magacin",
    text: "Nivelacija i nasipanje većih površina, priprema podloge za hale, magacine i parkinge.",
    link: "Usluge i ponude",
    href: "/usluge-i-ponude/",
  },
  {
    mini: "Kuća",
    short: "Gotova kuća",
    title: "Gotova kuća i uređeno dvorište",
    text: "Kad se objekat završi: nasipanje oko kuće, drenaža, kanali za instalacije, bazen i ravnanje dvorišta.",
    link: "Reference",
    href: "/reference/",
  },
];

/* ---------- 3D sekcija 2: gradski kvart, sedam faza ---------- */
export const CITY_PHASES = [
  {
    mini: "Plac",
    short: "Iskolčenje",
    title: "Iskolčenje i čišćenje placa",
    text: "Geometar obeleži objekat, a mi uklanjamo rastinje, panjeve i sloj humusa da plac bude spreman za iskop.",
    link: "Zemljani radovi",
    href: "/zemljani-radovi/",
  },
  {
    mini: "Iskop",
    short: "Iskop temelja",
    title: "Iskop temelja",
    text: "Iskop za trakaste temelje, temeljne ploče i podrume, po projektu i zadatim kotama, uz podupiranje iskopa.",
    link: "Cena iskopa temelja",
    href: "/cena-iskopa-temelja/",
  },
  {
    mini: "Odvoz",
    short: "Odvoz zemlje",
    title: "Utovar i odvoz zemlje",
    text: "Višak zemlje utovaramo u kipere i odvozimo, uz čišćenje kolovoza i organizovan saobraćaj kamiona.",
    link: "Mehanizacija",
    href: "/mehanizacija/",
  },
  {
    mini: "Šljunak",
    short: "Nasipanje",
    title: "Nasipanje i nabijanje podloge",
    text: "Razastiranje tampona od šljunka i nabijanje valjkom u slojevima do tražene zbijenosti.",
    link: "Prodaja materijala",
    href: "/prodaja-materijala/",
  },
  {
    mini: "Rovovi",
    short: "Instalacije",
    title: "Rovovi za kanalizaciju i instalacije",
    text: "Kopanje rovova, polaganje cevi za kanalizaciju, vodu i drenažu i pažljivo zatrpavanje.",
    link: "Usluge i ponude",
    href: "/usluge-i-ponude/",
  },
  {
    mini: "Skelet",
    short: "Betoniranje",
    title: "Temelji i armirano-betonski skelet",
    text: "Pripremamo teren i pristup za betonare i dizalice dok objekat raste sprat po sprat.",
    link: "Reference",
    href: "/reference/",
  },
  {
    mini: "Gotovo",
    short: "Gotov objekat",
    title: "Gotov objekat i uređen plac",
    text: "Završno nasipanje, ravnanje terena, staze, parking i zelenilo oko novog objekta.",
    link: "Zemljani radovi",
    href: "/zemljani-radovi/",
  },
];

/* ---------- Traka sa uslugama ---------- */
export const TICKER = [
  "Iskolčenje",
  "Čišćenje placa",
  "Iskop temelja",
  "Podrumi",
  "Odvoz zemlje",
  "Tampon i nabijanje",
  "Rovovi za instalacije",
  "Drenaža",
  "Zatrpavanje",
  "Nivelacija dvorišta",
];

/* ---------- „Jedan izvođač" ---------- */
export const PILLARS = [
  {
    k: "01",
    title: "Sopstvena mehanizacija",
    text: "Bageri, kiperi i valjci su naši. Ne čekamo da se nekome drugom oslobodi mašina — rok iz ponude je rok na terenu.",
  },
  {
    k: "02",
    title: "Kopamo po koti",
    text: "Laserski nivelir i kote iz projekta, ne „od oka“. Dno iskopa je ravno, strane čiste, a beton ne ide u rupu koja je dublja nego što treba.",
  },
  {
    k: "03",
    title: "Zemlja i materijal iz jedne ruke",
    text: "Odvoz viška zemlje i dovoz šljunka i tampona organizujemo mi. Jedan poziv, jedan račun, nijedan kamion koji niko nije naručio.",
  },
  {
    k: "04",
    title: "Vraćamo se i na kraju",
    text: "Kad zidovi stoje, dolazimo ponovo: zatrpavanje oko temelja, drenaža, kanali i ravnanje dvorišta za stazu i travu.",
  },
];

/* ---------- Proces: osam koraka ----------
   days = orijentaciono trajanje za porodičnu kuću (menja se sa veličinom placa) */
export const PROCESS = [
  {
    title: "Obilazak placa i ponuda",
    text: "Dolazimo na plac, gledamo pristup za mašine, vrstu tla i projekat. Dobijate pismenu ponudu sa stavkama i rokom.",
    days: "1 dan",
    machines: [],
    get: "Pismena ponuda sa rokom",
  },
  {
    title: "Iskolčenje i čišćenje",
    text: "Uklanjamo rastinje, panjeve i šut. Humus skidamo i ostavljamo na strani — vraća se na kraju, za travu.",
    days: "1–2 dana",
    machines: ["kombinirka", "bager"],
    get: "Čist plac i sačuvan humus",
  },
  {
    title: "Iskop temelja i podruma",
    text: "Iskop po kotama iz projekta, uz laserski nivelir. Za podrume i dublje iskope — kosine ili podupiranje.",
    days: "2–5 dana",
    machines: ["bager", "mini"],
    get: "Ravno dno po koti",
  },
  {
    title: "Utovar i odvoz zemlje",
    text: "Teče paralelno sa iskopom. Višak zemlje ide na deponiju ili ostaje na placu za kasnije nasipanje.",
    days: "uz iskop",
    machines: ["kiper", "bager"],
    get: "Nema gomila na placu",
  },
  {
    title: "Tampon i nabijanje",
    text: "Razastiremo šljunak ili tampon i nabijamo ga u slojevima do tražene zbijenosti — podloga koja nosi.",
    days: "1–2 dana",
    machines: ["kiper", "valjak", "ploca"],
    get: "Nosiva, zbijena podloga",
  },
  {
    title: "Rovovi za instalacije",
    text: "Kanalizacija, voda, struja i drenaža. Kopamo uske rovove do priključaka i pažljivo zatrpavamo oko cevi.",
    days: "1–3 dana",
    machines: ["mini", "ploca"],
    get: "Rovovi do priključaka",
  },
  {
    title: "Zatrpavanje oko temelja",
    text: "Kad je hidroizolacija gotova, zatrpavamo oko objekta i nabijamo u slojevima da se teren kasnije ne sleže.",
    days: "1–2 dana",
    machines: ["kombinirka", "ploca"],
    get: "Teren koji se ne sleže",
  },
  {
    title: "Završno uređenje",
    text: "Ravnanje dvorišta, podloga za stazu i parking, vraćanje humusa. Plac ostaje spreman za travu i ogradu.",
    days: "1–3 dana",
    machines: ["kombinirka", "valjak"],
    get: "Dvorište spremno za travu",
  },
];

/* ---------- Mašine (id se koristi u PROCESS.machines) ---------- */
export const MACHINES = [
  {
    id: "mini",
    name: "Mini bager",
    spec: "1,5 – 3 t",
    text: "Uski prolazi, rovovi za instalacije i rad uz postojeće objekte.",
  },
  {
    id: "bager",
    name: "Bager guseničar",
    spec: "14 – 22 t",
    text: "Iskop temelja i podruma, utovar u kipere, veliki kubici.",
  },
  {
    id: "kombinirka",
    name: "Kombinirka",
    spec: "rovokopač-utovarivač",
    text: "Čišćenje placa, razastiranje, utovar i završno ravnanje.",
  },
  {
    id: "kiper",
    name: "Kiper",
    spec: "troosovinac",
    text: "Odvoz viška zemlje i dovoz šljunka i tampona na plac.",
  },
  {
    id: "valjak",
    name: "Valjak",
    spec: "vibracioni",
    text: "Nabijanje tampona i podloge za parking, staze i hale.",
  },
  {
    id: "ploca",
    name: "Vibro-ploča",
    spec: "ručna",
    text: "Zbijanje u rovovima i uz zidove, gde valjak ne može.",
  },
];

/* ---------- Checklista pre početka ---------- */
export const CHECKLIST = [
  {
    title: "Građevinska dozvola ili prijava radova",
    text: "Bez nje ne kopamo temelje. Ako je još u postupku, možemo da očistimo i pripremimo plac.",
  },
  {
    title: "Projekat temelja sa kotama",
    text: "Iz projekta čitamo dubinu i dimenzije iskopa. Pošaljite ga uz upit — ponuda je onda tačnija.",
  },
  {
    title: "Iskolčenje od geodete",
    text: "Geodeta obeležava uglove objekta. Mi kopamo po tim tačkama i čuvamo ih tokom rada.",
  },
  {
    title: "Pristup za mašine i kamione",
    text: "Kapija ili prolaz od bar 3 m, bez niskih kablova. Ako je uže, dolazi mini bager.",
  },
  {
    title: "Podaci o postojećim instalacijama",
    text: "Gde prolaze vodovod, struja i kanalizacija na placu i uz ogradu — da ih ne zakačimo.",
  },
  {
    title: "Dogovor gde ide višak zemlje",
    text: "Odvoz na deponiju ili deo ostaje za nasipanje? Ovo menja broj tura kipera, a time i cenu.",
  },
];

/* ---------- Paketi ---------- */
export const PACKAGES = [
  {
    name: "Plac spreman",
    for: "Kad tek kupite plac ili čekate dozvolu",
    items: [
      "Čišćenje rastinja i panjeva",
      "Skidanje i deponovanje humusa",
      "Grubo ravnanje placa",
      "Odvoz šuta i otpada",
    ],
    cta: "Zatražite ponudu",
  },
  {
    name: "Temelj spreman",
    for: "Najčešći izbor za porodičnu kuću",
    featured: true,
    items: [
      "Sve iz paketa „Plac spreman“",
      "Iskop temelja po koti iz projekta",
      "Utovar i odvoz viška zemlje",
      "Tampon i nabijanje podloge",
      "Rovovi za priključke",
    ],
    cta: "Zatražite ponudu",
  },
  {
    name: "Od placa do kuće",
    for: "Jedan izvođač za sve zemljane radove",
    items: [
      "Sve iz paketa „Temelj spreman“",
      "Zatrpavanje oko temelja",
      "Drenaža i kanali",
      "Ravnanje dvorišta i vraćanje humusa",
      "Podloga za stazu i parking",
    ],
    cta: "Zatražite ponudu",
  },
];

/* ---------- Česta pitanja ---------- */
export const FAQ = [
  {
    q: "Koliko traje iskop temelja za porodičnu kuću?",
    a: "Za standardnu kuću bez podruma iskop traje najčešće 1 do 3 dana. Sa podrumom i odvozom zemlje 3 do 5 dana. Tačan rok upisujemo u ponudu posle obilaska placa.",
  },
  {
    q: "Od čega zavisi cena?",
    a: "Od kubika zemlje, dubine, vrste tla, pristupa placu i od toga da li se zemlja odvozi i koliko daleko. Okvirnu cenu možete da izračunate na stranici „Cena iskopa temelja“, a tačnu dobijate posle obilaska.",
  },
  {
    q: "Šta ako naiđemo na vodu ili stenu?",
    a: "Proveravamo teren pre početka, ali iznenađenja se dešavaju. Za podzemnu vodu organizujemo crpljenje i drenažu, a za stenu dovozimo hidraulični čekić. Svaku promenu prvo dogovaramo sa vama.",
  },
  {
    q: "Da li odvozite zemlju i gde?",
    a: "Da, sopstvenim kiperima na odobrenu deponiju. Deo zemlje možemo da ostavimo na placu za kasnije zatrpavanje i nasipanje — to obično smanjuje ukupnu cenu.",
  },
  {
    q: "Plac mi je uzak, može li bager da uđe?",
    a: "Mini bager prolazi kroz kapiju od oko 1,5 m. Za uske placeve u gradu planiramo raspored kamiona tako da ne blokiramo ulicu.",
  },
  {
    q: "Da li radite i ako nemam projekat?",
    a: "Čišćenje, ravnanje i nasipanje — da. Iskop temelja radimo samo po projektu, jer dubina i dimenzije moraju da odgovaraju statici objekta.",
  },
];
