// ------------------------------------------------------------
// VODIČ „Kako se kopa bunar“ — /kako-se-kopa-bunar
// Stranica je napisana kao koristan vodič (da ljudi dođu sa Google-a),
// a na kraju ih vodi na uslugu /busenje-bunara.
// TODO: proveri brojke (dubine, rastojanja, trajanje) sa ocem.
// ------------------------------------------------------------

export const META = {
  title: "Kako se kopa bunar — vodič korak po korak | Iskop Komljenović",
  description:
    "Kako se kopa bunar: kada kopati, kako izabrati mesto, kopani i bušeni bunar korak po korak, najčešće greške i održavanje. Praktičan vodič od ljudi koji to rade.",
  updated: "decembar 2026.", // TODO: menjaj kad dopuniš tekst
  readMin: 9,
};

export const HERO = {
  eyebrow: "Vodič · Bunari",
  title: "Kako se kopa",
  titleEm: "bunar?",
  lead:
    "Sve što treba da znate pre nego što krenete: kada je najbolje kopati, gde postaviti bunar, kako izgleda kopanje i bušenje korak po korak i koje greške koštaju najviše. Bez komplikovanih izraza — onako kako bismo vam objasnili na placu.",
};

// Sadržaj (id = sidro na stranici)
export const TOC = [
  { id: "pre-kopanja", label: "Pre nego što počnete" },
  { id: "vrste", label: "Vrste bunara" },
  { id: "mesto", label: "Kako izabrati mesto" },
  { id: "kopani", label: "Kopani bunar — korak po korak" },
  { id: "buseni", label: "Bušeni bunar — kako ide do vode" },
  { id: "greske", label: "Najčešće greške" },
  { id: "odrzavanje", label: "Održavanje i kvalitet vode" },
  { id: "pitanja", label: "Česta pitanja" },
];

export const BEFORE = {
  title: "Pre nego što počnete",
  paragraphs: [
    "Bunar nije samo rupa do vode. Od toga gde ga postavite, koliko duboko idete i kako ga zatvorite zavisi da li ćete imati bistru vodu godinama ili mutnu vodu koja nestane prvog sušnog leta.",
    "Prvo pitajte komšije. Najbolji podatak o vodi na vašem placu su bunari u okolini: na kojoj dubini su našli vodu, da li presušuju leti i kakva je voda. To je besplatna i najpouzdanija procena koju možete da dobijete.",
    "Odlučite za šta vam voda treba. Za zalivanje bašte dovoljan je i plići bunar, ali za kuću i vodu za piće treba ići dublje, u čistiji sloj, i bunar dobro zatvoriti odozgo.",
  ],
  tips: [
    { k: "Najbolje vreme", v: "Kraj leta i jesen — tada je nivo podzemne vode najniži, pa bunar neće presušiti kasnije." },
    { k: "Dozvole", v: "Za bunar za domaćinstvo najčešće ne treba posebna dozvola, ali proverite u opštini, naročito ako je voda za piće ili veće navodnjavanje." },
    { k: "Instalacije", v: "Pre iskopa proverite gde prolaze struja, vodovod i kanalizacija na placu." },
  ],
};

export const TYPES = [
  {
    key: "kopani",
    tag: "Plitka voda",
    title: "Kopani bunar",
    text:
      "Široka jama (najčešće 80–120 cm) obložena betonskim prstenovima. Pravi se gde je voda blizu površine. Drži veliku zalihu vode i lako se čisti.",
    specs: ["Dubina 4 – 15 m", "Betonski prstenovi", "Velika zaliha vode"],
  },
  {
    key: "buseni",
    tag: "Najčistija voda",
    title: "Bušeni bunar",
    text:
      "Uska bušotina obložena PVC cevima, sa filterom u sloju sa vodom. Ide dublje, do čistije vode, i zauzima malo mesta u dvorištu.",
    specs: ["Dubina 20 – 100 m", "PVC cevi i filter", "Potopna pumpa"],
  },
  {
    key: "abesinski",
    tag: "Za baštu",
    title: "Zabijeni (abesinski) bunar",
    text:
      "Tanka cev sa šiljkom i filterom koja se zabija u zemlju. Brz i jeftin, ali samo za plitku vodu u peskovitom tlu — uglavnom za zalivanje.",
    specs: ["Dubina do ~10 m", "Ručna ili površinska pumpa", "Samo pesak i šljunak"],
  },
];

export const PLACE = {
  title: "Kako izabrati mesto",
  intro:
    "Mesto bunara se bira jednom — premeštanje znači novi bunar. Ovo su pravila koja se poštuju na svakom placu:",
  rules: [
    { n: "15–30 m", t: "od septičke jame i kanalizacije", d: "Što dalje, to bolje. Bunar uvek postavite uzbrdo od septičke jame, nikada nizbrdo." },
    { n: "5 m+", t: "od temelja kuće", d: "Da iskop i promena nivoa vode ne utiču na temelje." },
    { n: "3 m", t: "širina za mašinu", d: "Bager ili garnitura za bušenje mora da priđe mestu bunara." },
    { n: "Blizu", t: "kuće ili bašte", d: "Kraće cevi do kuće znače manje posla i slabiju pumpu." },
  ],
  note: "Tačna rastojanja propisuje opština i zavise od namene vode — ovo su uobičajene preporuke.",
};

// Kopani bunar — koraci (tekst + ilustracija se menja dok se skroluje)
export const DUG_STEPS = [
  {
    title: "Obeležavanje i prvi prsten",
    text: "Obeležimo krug malo širi od prstena i iskopamo prvi metar. Prvi betonski prsten se postavi tačno u vodu (libelom), jer od njega zavisi da li će bunar biti prav.",
  },
  {
    title: "Kopanje ispod prstena",
    text: "Zemlja se vadi iznutra i ispod ivice prstena, pa prsten pod svojom težinom tone. Kad potone, na njega se stavlja sledeći. Bagerom se plitki deo iskopa ubrzava, a dublje se radi unutar prstenova.",
  },
  {
    title: "Spojevi prstenova",
    text: "Svaki spoj se zaptiva cementnim malterom ili gumenim zaptivkama i učvršćuje kopčama, da se prstenovi ne pomere i da prljava voda ne curi kroz spojeve.",
  },
  {
    title: "Dolazak do vode",
    text: "Kad se pojavi voda, kopa se još 1–2 m u sloj sa vodom uz stalno ispumpavanje. Tek tada bunar ima dovoljnu zalihu i za sušne mesece.",
  },
  {
    title: "Šljunčani filter na dnu",
    text: "Na dno se stavlja 20–30 cm opranog šljunka (krupniji gore, sitniji dole). On zadržava pesak i mulj, pa voda ostaje bistra.",
  },
  {
    title: "Zatvaranje odozgo",
    text: "Oko gornjih prstenova se nabija glina („glinena brava“) i pravi betonska ploča u padu od bunara, a gore se stavlja poklopac. Tako kišnica i prljavština sa površine ne ulaze u bunar.",
  },
];

// Slojevi za presek bušenog bunara (h = visina u SVG jedinicama)
export const LAYERS = [
  { key: "humus", name: "Humus i nasip", depth: "0 – 1 m", color: "#582719", h: 40,
    text: "Površinski sloj. Postavlja se garnitura i tačno obeležava mesto bušotine." },
  { key: "glina", name: "Glina", depth: "1 – 8 m", color: "#8b3a22", h: 80,
    text: "Nepropusni sloj koji štiti podzemnu vodu od zagađenja odozgo. Zato se bunar baš ovde zaptiva." },
  { key: "pesak", name: "Pesak", depth: "8 – 20 m", color: "#a2a19c", h: 70,
    text: "Sitan pesak često ima malo mutne vode. Na njemu se obično ne staje." },
  { key: "sljunak", name: "Šljunak", depth: "20 – 35 m", color: "#979591", h: 60,
    text: "Voda kroz šljunak prolazi lako. Bušotina se oblaže PVC cevima da se zidovi ne uruše." },
  { key: "voda", name: "Vodonosni sloj", depth: "od ~35 m", color: "#9ea5a9", h: 70,
    text: "Cilj. Ugrađuje se filter-cev sa šljunčanim zasipom, pa se bunar ispira dok voda ne poteče bistra." },
];

export const MISTAKES = [
  { t: "Kopanje u proleće", d: "Nivo vode je tada najviši. Bunar koji izgleda pun u aprilu može da presuši u avgustu." },
  { t: "Bunar blizu septičke jame", d: "Najčešći razlog zagađene vode. Ova greška se ne ispravlja — mora novi bunar." },
  { t: "Nezaptiven vrh bunara", d: "Kišnica sa dvorišta ulazi pravo u bunar i nosi prljavštinu i bakterije." },
  { t: "Stalo se na prvoj vodi", d: "Prva voda je obično plitka i nestabilna. Treba ući dublje u sloj sa vodom." },
  { t: "Bez šljunčanog filtera", d: "Pumpa vuče pesak, voda je mutna, a pumpa se brzo kvari." },
  { t: "Voda za piće bez analize", d: "Bistra voda nije uvek i zdrava. Samo analiza pokazuje da li je pitka." },
];

export const CARE = [
  { t: "Analiza vode", d: "Posle izrade, pa jednom godišnje ako je voda za piće — u Zavodu za javno zdravlje." },
  { t: "Čišćenje", d: "Kopani bunar se čisti od mulja na 1–2 godine, a posle čišćenja dezinfikuje hlorom i dobro ispumpa." },
  { t: "Poklopac i okolina", d: "Poklopac uvek zatvoren, a oko bunara ništa što zagađuje: đubrivo, ulje, ostaci hemije." },
  { t: "Pumpa", d: "Ne postavljajte pumpu na samo dno — tako vuče mulj. Proverite je pre svake sezone zalivanja." },
];

export const FAQ = [
  {
    q: "Koliko duboko treba kopati bunar?",
    a: "Onoliko koliko je potrebno da se uđe 1–2 m u sloj sa vodom. Na nekim placevima to je 6–8 m (kopani bunar), a negde voda za piće počinje tek na 30–60 m (bušeni bunar). Najbolja procena su bunari u komšiluku.",
  },
  {
    q: "Kada je najbolje kopati bunar?",
    a: "Krajem leta i u jesen, kada je nivo podzemne vode najniži. Tada sigurno znate da bunar neće presušiti u sušnim mesecima.",
  },
  {
    q: "Koliko traje kopanje bunara?",
    a: "Kopani bunar sa betonskim prstenovima uz pomoć bagera najčešće 1–3 dana. Bušeni bunar se obično završi za 1–2 dana, zajedno sa ugradnjom cevi i ispiranjem.",
  },
  {
    q: "Da li je voda iz bunara za piće?",
    a: "Može da bude, ali to pokazuje samo analiza. Za vodu za piće bolji je dublji, bušeni bunar koji je dobro zaptiven odozgo.",
  },
  {
    q: "Šta je bolje: kopani ili bušeni bunar?",
    a: "Kopani je dobar kada je voda plitko i treba vam velika zaliha za zalivanje. Bušeni ide dublje do čistije vode i bolji je za kuću. Na obilasku se vidi šta ima smisla za vaš teren.",
  },
  {
    q: "Mogu li sam da iskopam bunar?",
    a: "Plitak zabijeni bunar u pesku može da se uradi i sam. Kopani bunar sa prstenovima i bušeni bunar traže mašine, a rad u dubokoj jami bez obezbeđenja je opasan zbog urušavanja i gasova na dnu.",
  },
];
