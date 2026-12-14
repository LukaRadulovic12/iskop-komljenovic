// ------------------------------------------------------------
// CENA ISKOPA BUNARA — /cena-iskopa-bunara
// SVE CENE SE UPISUJU OVDE (u dinarima, bez PDV-a).
//
//   Cene postavljene dec. 2026. prema tržištu, usklađene sa data/cenovnik.js
//
// Dok je cena null, na sajtu piše „[cena]“, a kalkulator
// umesto iznosa traži da posetilac pozove za cenu.
// Dubine i trajanje su preuzeti sa stranice /busenje-bunara —
// TODO: proveri ih sa ocem.
// ------------------------------------------------------------

export const PDV = 0.2; // 20 %

// Vrste bunara — cena po metru dubine
export const VRSTE = [
  {
    id: "buseni",
    naziv: "Bušeni bunar",
    kratko: "Bušeni",
    cenaPoMetru: 4200, // din po metru (Ø 125; Ø 160 je od 5.200)
    dubina: { min: 20, max: 100, korak: 1, tipicno: 40 },
    trajanje: "1 – 2 dana",
    zaSta: "Kuća i voda za piće",
    ulazi: [
      "Bušenje do vodonosnog sloja",
      "PVC cevi i filter-cev",
      "Šljunčani zasip i zaptivanje odozgo",
      "Ispiranje dok voda ne poteče bistra",
    ],
  },
  {
    id: "kopani",
    naziv: "Kopani bunar",
    kratko: "Kopani",
    cenaPoMetru: 10500, // din po metru, prstenovi uključeni
    dubina: { min: 4, max: 15, korak: 0.5, tipicno: 8 },
    trajanje: "1 – 3 dana",
    zaSta: "Zalivanje i velika zaliha vode",
    ulazi: [
      "Iskop bagerom",
      "Betonski prstenovi Ø 80 – 120 cm",
      "Šljunčani filter na dnu",
      "Glinena brava i betonski poklopac",
    ],
  },
  {
    id: "upojni",
    naziv: "Upojni bunar",
    kratko: "Upojni",
    cenaPoMetru: 12500, // din po metru (≈ 38.000 za jamu od 3 m)
    dubina: { min: 2, max: 4, korak: 0.5, tipicno: 3 },
    trajanje: "Pola dana",
    zaSta: "Kišnica sa krova",
    ulazi: [
      "Iskop jame kroz sloj gline",
      "Ispuna od krupnog šljunka",
      "Geotekstil protiv zamuljivanja",
      "Priključak oluka",
    ],
  },
];

// Dodaci koji se plaćaju posebno
export const DODACI = {
  pumpa: {
    naziv: "Pumpa sa ugradnjom",
    cena: 35000, // okvirno: osnovna potapajuća pumpa + ugradnja 7.000 — PROVERI sa vlasnikom
    jedinica: "kom",
  },
  cev: {
    naziv: "Rov i cev od bunara do kuće",
    cena: 900, // din po metru — kanal 600 + cev i zatrpavanje
    jedinica: "m",
  },
};

// Od čega zavisi cena
export const FAKTORI = [
  {
    naslov: "Dubina do vode",
    tekst:
      "Najveći deo cene. Bunar se plaća po metru, a ide se 1–2 m u sloj sa vodom. Bunari kod komšija su najbolja procena koliko je to duboko na vašem placu.",
  },
  {
    naslov: "Vrsta tla",
    tekst:
      "Kroz pesak i glinu se ide brže nego kroz krupan šljunak i kamen. Tvrđe tlo znači sporiji rad.",
  },
  {
    naslov: "Prilaz za mašinu",
    tekst:
      "Garnitura ili bager moraju da priđu mestu bunara — treba oko 3 m širine. Ako prilaza nema, posao je duži.",
  },
  {
    naslov: "Vrsta bunara",
    tekst:
      "Bušeni bunar je uzak i dubok, kopani je širok i plitak, a upojni služi samo za kišnicu. Svaki ima svoju cenu po metru.",
  },
  {
    naslov: "Pumpa i razvod",
    tekst:
      "Pumpa, cev do kuće i priključak nisu deo bunara i plaćaju se posebno — samo ako vam trebaju.",
  },
  {
    naslov: "Odvoz zemlje",
    tekst:
      "Kod kopanog bunara izađe mnogo zemlje. Možemo da je razastremo po placu ili odvezemo našim kamionima.",
  },
];

// Pitanja o ceni
export const PITANJA = [
  {
    q: "Zašto se bunar plaća po metru?",
    a: "Zato što se unapred ne zna tačno na kojoj dubini je voda. Plaćate onoliko metara koliko je stvarno iskopano ili izbušeno, ni metar više.",
  },
  {
    q: "Koliko ću tačno platiti?",
    a: "Okvirnu cenu vidite u kalkulatoru na ovoj stranici. Tačnu cenu dobijate u pismenoj ponudi posle besplatnog obilaska placa.",
  },
  {
    q: "Da li je obilazak placa besplatan?",
    a: "Jeste. Dolazimo, gledamo prilaz za mašinu, teren i bunare u komšiluku i tek onda dajemo ponudu.",
  },
  {
    q: "Da li je pumpa uračunata u cenu bunara?",
    a: "Nije. Pumpa i cev do kuće se plaćaju posebno i rade se po dogovoru. Ako već imate pumpu, platićete samo bunar.",
  },
  {
    q: "Koliko traje izrada bunara?",
    a: "Bušeni bunar najčešće 1–2 dana, kopani sa betonskim prstenovima 1–3 dana, a upojni oko pola dana.",
  },
  {
    q: "Šta je jeftinije, kopani ili bušeni bunar?",
    a: "Zavisi od toga koliko je voda duboko. Ako je voda plitko, kopani bunar je obično dovoljan. Ako treba ići dublje do čiste vode za kuću, jedino rešenje je bušeni. Na obilasku vam kažemo šta ima smisla za vaš plac.",
  },
];
