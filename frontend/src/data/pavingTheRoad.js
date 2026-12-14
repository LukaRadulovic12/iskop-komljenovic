// ------------------------------------------------------------
// NASIPANJE PUTA — tekstovi za nove sekcije (Slojevi, Primene,
// Proces, Kalkulator, Pitanja). Debljine slojeva i faktori su
// uobičajene orijentacione vrednosti — prilagodi ih svojoj praksi.
// ------------------------------------------------------------

export const LAYERS = [
  {
    key: "tlo",
    name: "Posteljica",
    size: "postojeće tlo",
    thick: "zbijeno",
    text:
      "Sve počinje ispod puta. Skidamo humus i rastresitu zemlju, planiramo teren u poprečnom nagibu od 2–3% i valjkom zbijamo podlogu. Na loše zbijenoj posteljici ni najbolji tampon ne traje.",
  },
  {
    key: "geo",
    name: "Geotekstil",
    size: "netkani, 200–300 g/m²",
    thick: "po potrebi",
    text:
      "Na glinovitom i vlažnom tlu postavljamo geotekstil. On razdvaja zemlju od kamena, pa se tampon ne „utapa“ u blato i put ne pravi kolotrage posle prve zime.",
  },
  {
    key: "t63",
    name: "Donji noseći sloj",
    size: "tampon 0–63 mm",
    thick: "20–30 cm",
    text:
      "Krupni lomljeni kamen nosi težinu vozila. Nasipamo ga u slojevima, razastiremo i svaki sloj posebno zbijamo vibro valjkom — tek tada dobija pravu nosivost.",
  },
  {
    key: "t31",
    name: "Gornji noseći sloj",
    size: "tampon 0–31 mm",
    thick: "10–15 cm",
    text:
      "Sitniji kamen zatvara šupljine i pravi ravnu, čvrstu površinu. Ovde se formira konačan nagib puta kako bi voda oticala u stranu, a ne stajala na kolovozu.",
  },
  {
    key: "zav",
    name: "Završni sloj",
    size: "sitnež 0–16 mm ili asfalt",
    thick: "5–10 cm",
    text:
      "Na kraju ide završni sloj sitnog kamena ili podloga spremna za asfalt. Valjak prelazi poslednji put — i put je spreman za automobile, kamione i mehanizaciju.",
  },
];

// TODO: slike se menjaju u src/components/PavingTheRoadNew/RoadUses.jsx
export const USES = [
  {
    key: "kuca",
    title: "Prilazni put do kuće",
    text: "Od ulice do garaže ili dvorišta — čvrsta podloga bez blata, spremna i za kasnije asfaltiranje.",
    spec: [
      ["Širina", "3–4 m"],
      ["Tampon", "30–40 cm"],
    ],
  },
  {
    key: "vikendica",
    title: "Put do vikendice i placa",
    text: "Duži putevi kroz njive, voćnjake i šumu, gde kombi i auto moraju da prođu i posle kiše.",
    spec: [
      ["Širina", "3 m"],
      ["Tampon", "25–35 cm"],
    ],
  },
  {
    key: "plato",
    title: "Parking i plato",
    text: "Platoi za parkiranje, kamione, kontejnere ili skladištenje materijala — sa nagibom za odvod vode.",
    spec: [
      ["Površina", "po meri"],
      ["Tampon", "35–50 cm"],
    ],
  },
  {
    key: "gradiliste",
    title: "Gradilišni put",
    text: "Privremeni pristup za kamione i mehanizaciju, da gradnja ne stane čim padne kiša.",
    spec: [
      ["Nosivost", "za kamione"],
      ["Tampon", "40+ cm"],
    ],
  },
];

export const PROCESS = [
  {
    title: "Poziv",
    text: "Opišete šta vam treba: koliko je dugačak put, čemu služi i kakav je teren. Odmah dobijate grubu procenu.",
  },
  {
    title: "Obilazak i merenje",
    text: "Dolazimo na teren, merimo dužinu i širinu, gledamo tlo, nagibe i odakle dolazi voda.",
  },
  {
    title: "Pismena ponuda",
    text: "Dobijate ponudu sa slojevima, količinama materijala i rokom. Bez skrivenih stavki.",
  },
  {
    title: "Priprema terena",
    text: "Skidamo humus, uklanjamo korenje i panjeve, planiramo i zbijamo posteljicu.",
  },
  {
    title: "Nasipanje",
    text: "Kamioni dovoze tampon, bager i grejder ga razastiru u slojevima prave debljine.",
  },
  {
    title: "Valjanje",
    text: "Vibro valjak zbija svaki sloj. Proveravamo ravnost i poprečni nagib za odvod vode.",
  },
  {
    title: "Predaja puta",
    text: "Čistimo teren, prolazimo put zajedno sa vama — i put je spreman za vožnju.",
  },
];

// Kalkulator — orijentacione vrednosti
export const PRESETS = [
  { key: "laki", name: "Laki saobraćaj", note: "automobili", t63: 20, t31: 10 },
  { key: "std", name: "Standard", note: "auto + kombi", t63: 30, t31: 15 },
  { key: "teski", name: "Teški teret", note: "kamioni, mašine", t63: 40, t31: 20 },
];
export const CALC = {
  density: 2.1, // t po m³ zbijenog tampona (orijentaciono)
  looseFactor: 1.25, // koliko više rastresitog materijala treba zbog zbijanja
  truckTons: 20, // nosivost jednog kamiona kipera (t)
};

export const FAQ = [
  {
    q: "Koliko traje nasipanje puta?",
    a: "Prilazni put do kuće od 30–50 m najčešće završimo za jedan do dva dana. Duži putevi i platoi traju duže, a tačan rok piše u ponudi posle obilaska terena.",
  },
  {
    q: "Koji materijal je najbolji za put?",
    a: "Za noseći sloj koristimo lomljeni kameni tampon 0–63 mm, a za gornji sloj 0–31 mm. Lomljeni kamen se bolje „zaklinjuje“ od rečnog šljunka, pa je put čvršći i ne razilazi se pod točkovima.",
  },
  {
    q: "Da li mi treba geotekstil?",
    a: "Na glinovitom, vlažnom ili nasutom tlu — da. Geotekstil sprečava da se kamen meša sa zemljom, pa vam treba manje materijala i put duže traje. Na čvrstom, suvom tlu često nije potreban.",
  },
  {
    q: "Koliko košta nasipanje puta?",
    a: "Cena zavisi od dužine i širine puta, debljine slojeva, tla i udaljenosti kamenoloma. Okvirnu količinu materijala možete izračunati u kalkulatoru iznad, a tačnu cenu dajemo posle besplatnog obilaska.",
  },
  {
    q: "Može li se raditi po kiši ili zimi?",
    a: "Nasipanje je moguće i u hladnijem delu godine, ali ne po jakoj kiši ni na smrznutom tlu, jer se posteljica tada ne može dobro zbiti. Radove planiramo prema vremenskoj prognozi.",
  },
  {
    q: "Kako se rešava odvod vode?",
    a: "Put pravimo sa poprečnim nagibom od 2–3% kako bi voda oticala u stranu. Gde je potrebno, kopamo i bočne kanale ili postavljamo propuste ispod puta.",
  },
  {
    q: "Da li kasnije mogu da asfaltiram put?",
    a: "Da. Ako znate da ćete asfaltirati, odmah radimo pune debljine nosećih slojeva i precizniju nivelaciju, pa je tampon spreman kao podloga za asfalt.",
  },
];
