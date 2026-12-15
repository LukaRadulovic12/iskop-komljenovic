// ------------------------------------------------------------
// SEO — naslovi i opisi svih stranica, na jednom mestu.
//
// Koristi ga:
//  - src/components/Seo/RouteSeo.jsx  (menja <title>, opis, canonical… dok se šeta po sajtu)
//  - vite.config.js                   (pri buildu pravi dist/<putanja>/index.html sa
//                                      pravim naslovom za svaku stranicu, sitemap.xml i robots.txt)
//
// Ovaj fajl sme da uvozi samo čiste JS podatke (ne slike, ne React) — čita ga i Node pri buildu.
//
// Pravila:
//  - title: do ~60 znakova, glavna reč napred, „| Iskop Komljenović“ na kraju
//  - description: 120–160 znakova, konkretno, šta posetilac dobija
//  - nova stranica = nova stavka ovde (i ruta u App.jsx)
//  - linkovi na sajtu se pišu sa kosom crtom na kraju: to="/kontakt/" (vidi pageUrl)
// ------------------------------------------------------------

// TODO: potvrdi domen. Uzet je iz mejla na sajtu (info@iskopkomljenovic.com).
// Bez kose crte na kraju.
import { PHONE, EMAIL, ADDRESS_STREET, ADDRESS_CITY } from "./contact.js";

export const SITE_URL = "https://iskopkomljenovic.com";

export const SITE_NAME = "Iskop Komljenović";

// Slika koja se prikazuje kad se link podeli (Viber, WhatsApp, Facebook).
// TODO: ubaci public/og-image.jpg (1200 × 630 px, npr. bager na placu sa logom)
export const OG_IMAGE = "/og-image.jpg";

export const PAGES = [
  {
    path: "/",
    title: "Iskop temelja i zemljani radovi Beograd | Iskop Komljenović",
    description:
      "Porodična firma sa sopstvenim bagerima i kamionima: iskop temelja, rušenje kuća, nasipanje puteva, bušenje bunara i dovoz materijala u Beogradu i okolini.",
    priority: 1.0,
  },
  {
    path: "/usluge-i-ponude",
    title: "Usluge: iskop, rušenje, nasipanje, bunari | Iskop Komljenović",
    description:
      "Sve usluge na jednom mestu: iskop temelja i jama, rušenje objekata, nasipanje puteva i prilaza, bušenje bunara, odvoz zemlje i dovoz materijala. Beograd i okolina.",
    priority: 0.9,
  },
  {
    path: "/zemljani-radovi",
    title:
      "Zemljani radovi Beograd — iskop, ravnanje, odvoz | Iskop Komljenović",
    description:
      "Zemljani radovi bagerom i mini bagerom: iskop temelja, kanala i jama, ravnanje placa, odvoz zemlje kamionima. Sopstvena mehanizacija, pismena ponuda sa rokom.",
    priority: 0.9,
  },
  {
    path: "/cena-iskopa-temelja",
    title:
      "Cena iskopa temelja — kako se računa i kalkulator | Iskop Komljenović",
    description:
      "Koliko košta iskop temelja: kako se računa cena, od čega zavisi, šta nije u ceni i primer za kuću 10 × 12 m. Kalkulator za okvirnu cenu vašeg iskopa.",
    priority: 0.8,
  },
  {
    path: "/rusenje-kuca",
    title: "Rušenje kuća i starih objekata Beograd | Iskop Komljenović",
    description:
      "Rušenje starih kuća i pomoćnih objekata, odvoz šuta i priprema placa za novu gradnju. Dolazimo na obilazak i dajemo pismenu ponudu. Beograd i okolina.",
    priority: 0.9,
  },
  {
    path: "/iskop-bazena",
    title: "Iskop bazena Beograd — jama za bazen bagerom | Iskop Komljenović",
    description:
      "Iskop jame za bazen bilo kog oblika i veličine: obilazak terena, precizan iskop mini bagerom, odvoz zemlje kamionom i ravnanje dna. Beograd i okolina.",
    priority: 0.8,
  },
  {
    path: "/lupanje-betona",
    title: "Lupanje betona hidrauličnim čekićem | Iskop Komljenović",
    description:
      "Razbijanje betonskih ploča, staza, stepenica i starih temelja mini bagerom sa hidrauličnim čekićem. Utovar i odvoz šuta našim kamionom. Pošaljite sliku za cenu.",
    priority: 0.8,
  },
  {
    path: "/nasipanje-puta",
    title: "Nasipanje puta i prilaza šljunkom | Iskop Komljenović",
    description:
      "Nasipanje puteva, prilaza i platoa: dovoz tampona i šljunka, razastiranje i nabijanje valjkom. Sopstveni kamioni i mašine, Beograd i okolina.",
    priority: 0.9,
  },
  {
    path: "/busenje-bunara",
    title: "Bušenje bunara — bušeni, kopani i upojni | Iskop Komljenović",
    description:
      "Bušenje bunara za pijaću vodu, navodnjavanje i tehničku vodu. Bušeni, kopani i upojni bunari, PVC cevi, filter i ispiranje. Besplatan obilazak terena.",
    priority: 0.9,
  },
  {
    path: "/cena-iskopa-bunara",
    title: "Cena bušenja bunara po metru i kalkulator | Iskop Komljenović",
    description:
      "Koliko košta bušenje ili kopanje bunara: cena po metru dubine, šta je uključeno u cenu i kalkulator za okvirnu cenu vašeg bunara.",
    priority: 0.8,
  },
  {
    path: "/kako-se-kopa-bunar",
    title: "Kako se kopa bunar — vodič korak po korak | Iskop Komljenović",
    description:
      "Kako se kopa bunar: kada kopati, kako izabrati mesto, kopani i bušeni bunar korak po korak, najčešće greške i održavanje. Praktičan vodič od ljudi koji to rade.",
    priority: 0.7,
  },
  {
    path: "/od-placa-do-kuce",
    title:
      "Od placa do kuće — svi zemljani radovi za gradnju | Iskop Komljenović",
    description:
      "Šta sve treba uraditi na placu pre i tokom gradnje kuće: raščišćavanje, iskop temelja, kanalizacija, nasipanje i prilaz. Jedan izvođač za ceo posao.",
    priority: 0.8,
  },
  {
    path: "/prodaja-materijala",
    title: "Prodaja i dovoz šljunka, peska i tampona | Iskop Komljenović",
    description:
      "Prodaja i dovoz građevinskog materijala kiperom: šljunak, pesak, tampon, zemlja za nasipanje. Isporuka na vaš plac u Beogradu i okolini.",
    priority: 0.8,
  },
  {
    path: "/mehanizacija",
    title: "Mehanizacija — bageri, mini bageri i kamioni | Iskop Komljenović",
    description:
      "Naša mehanizacija: bageri, mini bageri, kamioni kiperi, oprema za bušenje bunara i nabijanje. Sopstvene mašine, ne iznajmljene.",
    priority: 0.6,
  },
  {
    path: "/cenovnik-i-ponude",
    title: "Cenovnik zemljanih radova i ponude | Iskop Komljenović",
    description:
      "Okvirne cene iskopa, rušenja, nasipanja i bušenja bunara. Za tačnu cenu dolazimo na obilazak i dajemo pismenu ponudu sa rokom.",
    priority: 0.8,
  },
  {
    path: "/galerija",
    title: "Galerija radova — slike i snimci sa terena | Iskop Komljenović",
    description:
      "Slike i snimci naših radova: iskop temelja i kanala, nasipanje prilaza, bušenje bunara, bageri i kamioni na terenu u Beogradu i okolini.",
    priority: 0.6,
  },
  {
    path: "/reference",
    title: "Reference — urađeni poslovi | Iskop Komljenović",
    description:
      "Poslovi koje smo uradili za porodice i firme u Beogradu i okolini: iskopi, rušenja, nasipanja i bunari.",
    priority: 0.5,
  },
  {
    path: "/o-nama",
    title: "O nama — porodična firma za zemljane radove | Iskop Komljenović",
    description:
      "Iskop Komljenović je porodična firma za zemljane radove, rušenje i transport materijala. Sopstvene mašine i jedna odgovorna osoba za ceo posao.",
    priority: 0.6,
  },
  {
    path: "/kontakt",
    title: "Kontakt — pozovite za obilazak i ponudu | Iskop Komljenović",
    description:
      "Pozovite ili pošaljite upit za iskop, rušenje, nasipanje ili bunar. Dolazimo na obilazak terena i dajemo pismenu ponudu sa rokom.",
    priority: 0.7,
  },
];

export const NOT_FOUND = {
  title: "Stranica nije pronađena | Iskop Komljenović",
  description:
    "Ova stranica ne postoji. Pogledajte naše usluge ili nas pozovite.",
};

// Adresa stranice uvek sa kosom crtom na kraju (/kontakt/): svaka stranica je
// na serveru folder (dist/kontakt/index.html) i Hostinger /kontakt preusmerava
// (301) na /kontakt/. Canonical, sitemap i linkovi moraju da pokazuju na
// adresu koja odmah vraća stranicu, a ne na preusmerenje.
export function withSlash(path) {
  return path.endsWith("/") ? path : `${path}/`;
}

export function pageUrl(path) {
  return `${SITE_URL}${withSlash(path)}`;
}

export function pageFor(path) {
  const clean = path !== "/" ? path.replace(/\/+$/, "") : path;
  return PAGES.find((p) => p.path === clean);
}

// Podaci o firmi za Google (schema.org JSON-LD).
// Adresa = samo mesto i država iz contact.js; ulica se dodaje tek kad bude prava
// (lažni podaci škode). Mesto mora da bude isto kao na stranici Kontakt.
export function businessJsonLd({ phone = PHONE } = {}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    "@id": `${SITE_URL}/#firma`,
    name: SITE_NAME,
    url: SITE_URL,
    image: `${SITE_URL}${OG_IMAGE}`,
    email: EMAIL,
    address: {
      "@type": "PostalAddress",
      ...(ADDRESS_STREET && { streetAddress: ADDRESS_STREET }),
      addressLocality: ADDRESS_CITY,
      addressCountry: "RS",
    },
    description:
      "Porodična firma za zemljane radove sa sopstvenom mehanizacijom: iskop temelja, rušenje objekata, nasipanje puteva, bušenje bunara i dovoz materijala.",
    areaServed: { "@type": "City", name: "Beograd" },
    knowsAbout: [
      "Iskop temelja",
      "Zemljani radovi",
      "Rušenje objekata",
      "Nasipanje puteva",
      "Bušenje bunara",
      "Prodaja građevinskog materijala",
    ],
  };
  if (phone) data.telephone = phone;
  return data;
}
