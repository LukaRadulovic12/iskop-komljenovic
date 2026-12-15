// ------------------------------------------------------------
// STRANICA „O NAMA“ — svi tekstovi na jednom mestu.
// Sve što je označeno sa TODO proveri i prilagodi stvarnim podacima
// (godine, mašine, ljudi). Tekst je napisan tako da ne tvrdi ništa
// što se ne može lako potvrditi — ali ti najbolje znaš svoju firmu.
// ------------------------------------------------------------

export const HERO = {
  eyebrow: "O nama",
  titleTop: "Firma koja",
  titleEm: "počinje od zemlje.",
  lead:
    "Iskop Komljenović je porodična firma za zemljane radove, rušenje objekata i transport materijala. Radimo na placevima, gradilištima i putevima širom Beograda i okoline — sopstvenim mašinama, sa ljudima koji na njima rade godinama.",
  body:
    "Ne prodajemo velike reči. Prodajemo urađen posao: iskopan temelj tačno na koti, raščišćen plac bez ostataka šuta, nasut i nabijen put koji ne propada posle prve kiše. Na ovoj stranici pišemo ko smo, kako radimo i šta možete da očekujete kad nas pozovete.",
  facts: [
    { k: "Područje", v: "Beograd i okolina" },
    { k: "Mehanizacija", v: "Sopstvena, ne iznajmljena" },
    { k: "Ponuda", v: "Pismena, sa rokom" },
    { k: "Odgovornost", v: "Jedan izvođač za ceo posao" },
  ],
};

export const STORY = {
  eyebrow: "Naša priča",
  title: "Od jedne mašine do",
  titleEm: "ekipe kojoj se veruje.",
  paragraphs: [
    "Sve je počelo jednostavno: jedan bager, jedan rukovalac i mnogo poziva od komšija kojima je trebalo da se iskopa temelj, septička jama ili kanal za vodovod. Posao se prenosio od usta do usta, a to je i danas naš najvažniji izvor novih klijenata.",
    "Vremenom su stizali sve veći poslovi. Uz bager su došli kamioni kiperi, jer smo shvatili da ljudi ne žele da zovu tri firme — jednu za iskop, drugu za odvoz zemlje i treću za dovoz šljunka. Žele jedan broj telefona i jednu osobu koja odgovara za ceo posao. Tako smo počeli da radimo kompletno: od prvog zahvata kašikom do poslednjeg kamiona materijala.",
    "Danas radimo iskope temelja i podruma, rušenje kuća i pomoćnih objekata, nasipanje i nabijanje puteva i platoa, bušenje bunara, raščišćavanje placeva i prodaju i dovoz građevinskog materijala. Radimo za privatne investitore koji grade svoju prvu kuću, ali i za izvođače kojima treba pouzdan podizvođač za zemljane radove.",
    "Ono što se nije promenilo je način rada. Vlasnik i dalje lično dolazi na obilazak, i dalje se javljamo na telefon, i dalje ne ostavljamo plac neraščišćen. Smatramo da je to razlog zbog kog nas ljudi zovu i drugi put — i zbog kog nas preporučuju.",
  ],
  quote:
    "Najbolja reklama nam je komšija koji je gledao kako radimo — i sledeće nedelje nas pozvao za svoj plac.",
  quoteBy: "Vlasnik firme",
};

// TODO: upiši stvarne godine (npr. "2006") umesto opisnih oznaka
export const TIMELINE = [
  {
    when: "Početak",
    title: "Prvi bager i prvi temelji",
    text:
      "Krenuli smo sa jednom mašinom i manjim poslovima u kraju: temelji porodičnih kuća, septičke jame, kanali za priključke. Svaki posao je bio prilika da dokažemo da smo tačni i uredni.",
  },
  {
    when: "Rast",
    title: "Kamioni i odvoz zemlje",
    text:
      "Kupili smo prve kamione kipere kako bi klijent dobio iskop i odvoz iz jedne ruke. Više nije bilo čekanja na tuđi kamion dok bager stoji.",
  },
  {
    when: "Širenje",
    title: "Rušenje objekata",
    text:
      "Počeli smo da preuzimamo rušenje starih kuća i pomoćnih objekata, zajedno sa sortiranjem i odvozom šuta i pripremom placa za novu gradnju.",
  },
  {
    when: "Kompletno",
    title: "Putevi, platoi i materijal",
    text:
      "Dodali smo nasipanje i nabijanje puteva i platoa, kao i prodaju i dovoz šljunka, peska i tampona. Od tada možemo da vodimo zemljane radove od praznog placa do početka gradnje.",
  },
  {
    when: "Danas",
    title: "Ekipa za ceo posao",
    text:
      "Radimo sa sopstvenom mehanizacijom i stalnom ekipom ljudi. Uz privatne investitore, sve češće radimo i kao podizvođač za građevinske firme.",
  },
];

export const VALUES = {
  eyebrow: "Šta nam je važno",
  title: "Šest pravila",
  titleEm: "kojih se držimo.",
  lead:
    "Nisu napisana na zidu kancelarije. To su stvari koje radimo na svakom gradilištu, bez obzira da li kopamo septičku jamu ili rušimo kuću.",
  items: [
    {
      title: "Reč važi kao ugovor",
      text:
        "Ako kažemo da dolazimo u ponedeljak u sedam, dolazimo u ponedeljak u sedam. Ako nešto ne možemo da ispunimo, javljamo unapred — ne kad vi pozovete.",
    },
    {
      title: "Cena bez iznenađenja",
      text:
        "Pre početka dobijate pismenu ponudu u kojoj piše šta je uračunato. Ako se na terenu pojavi nešto nepredviđeno (stari temelj, kamen, voda), prvo razgovaramo, pa tek onda radimo.",
    },
    {
      title: "Plac ostaje čist",
      text:
        "Posao nije završen kad bager stane, već kad poslednji kamion ode. Odvozimo zemlju i šut, ravnamo teren i ne ostavljamo komšijama blato na ulici.",
    },
    {
      title: "Bezbednost pre brzine",
      text:
        "Proveravamo instalacije pre iskopa, obezbeđujemo ivice dubokih jama i ne radimo uz susedni objekat bez dogovora. Brzo je dobro samo ako je i bezbedno.",
    },
    {
      title: "Sopstvene mašine, sopstveni ljudi",
      text:
        "Ne zavisimo od toga da li je neko slobodan da nam iznajmi mašinu. Zato možemo da garantujemo rok, a ljudi koji rade na mašinama znaju ih bolje od bilo koga.",
    },
    {
      title: "Uvek se javljamo",
      text:
        "Zvuči kao sitnica, ali to je najčešća zamerka drugim izvođačima. Kod nas se na telefon odgovara, a ako ne možemo odmah — zovemo nazad isti dan.",
    },
  ],
};

export const DAY = {
  eyebrow: "Jedan dan na gradilištu",
  title: "Kako izgleda",
  titleEm: "naš radni dan.",
  lead:
    "Ljudi često pitaju šta se zapravo dešava od trenutka kada mašina stigne do trenutka kada ode. Evo jednog tipičnog dana na iskopu temelja porodične kuće.",
  steps: [
    {
      time: "06:30",
      title: "Utovar i polazak",
      text:
        "Mašina se utovaruje na labudicu, kamioni su već spremni. Proveravamo gorivo, alate i kašike koje će trebati za taj teren.",
    },
    {
      time: "07:00",
      title: "Dolazak i pregled terena",
      text:
        "Sa investitorom ili poslovođom prolazimo kroz plac: gde su iskolčene ose, gde idu instalacije, gde će stajati kamioni i gde se odlaže zemlja.",
    },
    {
      time: "07:30",
      title: "Iskop po koti",
      text:
        "Rukovalac kopa prema projektu i iskolčenju, a dubinu proveravamo nivelirom. Humus se odvaja posebno, jer će trebati za uređenje dvorišta.",
    },
    {
      time: "Tokom dana",
      title: "Odvoz bez zastoja",
      text:
        "Kamioni se smenjuju tako da bager ne čeka. Višak zemlje odvozimo na deponiju ili na lokaciju koju odredi investitor.",
    },
    {
      time: "Popodne",
      title: "Fino planiranje dna",
      text:
        "Dno temelja se ručno i mašinski poravnava da bi betonska podloga i armatura mogle odmah da krenu. Proveravamo dimenzije sa projektom.",
    },
    {
      time: "Kraj dana",
      title: "Čišćenje i dogovor",
      text:
        "Čistimo ulaz na plac i ulicu, sklanjamo mašinu na bezbedno mesto i dogovaramo sledeći korak — dovoz tampona, nasipanje ili sledeću fazu.",
    },
  ],
};

// TODO: po želji dodaj imena i fotografije ljudi
export const TEAM = {
  eyebrow: "Ljudi iza mašina",
  title: "Mašina je dobra",
  titleEm: "koliko i čovek u njoj.",
  lead:
    "Možete imati najnoviji bager, ali ako za komandama nije neko ko zna da pročita teren, posao neće biti dobar. Zato nam je ekipa najvažniji deo firme.",
  roles: [
    {
      role: "Vlasnik i rukovodilac",
      text:
        "Lično dolazi na obilazak, procenjuje teren i daje ponudu. Isti čovek koji vam je dao cenu odgovara i za to da posao bude urađen kako je dogovoreno.",
    },
    {
      role: "Rukovaoci građevinskih mašina",
      text:
        "Iskusni majstori koji su radili na stotinama iskopa. Znaju kako se ponaša glina posle kiše, kako se radi uz susedni zid i kada treba stati i proveriti.",
    },
    {
      role: "Vozači kamiona",
      text:
        "Poznaju grad, deponije i propise za prevoz materijala. Planiraju ture tako da mašina na gradilištu ne čeka ni minut.",
    },
    {
      role: "Organizacija i ponude",
      text:
        "Prima pozive i upite, pravi raspored mašina i javlja vam tačan dan i sat dolaska. Kod nas uvek znate ko je sa druge strane telefona.",
    },
  ],
  note:
    "Većina ljudi radi sa nama dugi niz godina. To znači da se poznajemo, da znamo ko je za šta najbolji i da na gradilištu nema nepotrebnih objašnjavanja.",
};

// TODO: uskladi listu sa stvarnom mehanizacijom
export const FLEET = {
  eyebrow: "Mehanizacija",
  title: "Prava mašina",
  titleEm: "za pravi teren.",
  paragraphs: [
    "Ne postoji jedna mašina za sve. Za uski plac u gradu treba mini bager koji prolazi kroz kapiju, za veliki iskop podruma treba gusenični bager sa jakom kašikom, a za put treba valjak koji će materijal zaista nabiti.",
    "Zato smo mehanizaciju birali prema poslovima koje stvarno radimo. Mašine redovno servisiramo i pre svakog izlaska na teren proveravamo, jer pokvarena mašina na gradilištu znači izgubljen dan za vas.",
  ],
  list: [
    "Gusenični bageri za iskope i rušenje",
    "Mini bageri za uske i teško pristupačne placeve",
    "Kombinovane mašine za manje iskope i utovar",
    "Kamioni kiperi za odvoz zemlje i dovoz materijala",
    "Vibro valjci i ploče za nabijanje",
    "Priključci: hidraulični čekić, makaze, razne kašike",
  ],
};

export const SERVICES = {
  eyebrow: "Čime se bavimo",
  title: "Sve što ide",
  titleEm: "pre gradnje.",
  items: [
    {
      to: "/cena-iskopa-temelja/",
      title: "Iskop temelja i podruma",
      text: "Trakasti i temelji samci, ploče, podrumi i garaže — po projektu i koti.",
    },
    {
      to: "/rusenje-kuca/",
      title: "Rušenje kuća i objekata",
      text: "Mašinsko rušenje, sortiranje i odvoz šuta, priprema placa za gradnju.",
    },
    {
      to: "/nasipanje-puta/",
      title: "Nasipanje puteva i platoa",
      text: "Prilazni putevi, parkinzi i platoi — nasipanje, razastiranje i nabijanje.",
    },
    {
      to: "/busenje-bunara/",
      title: "Bušenje bunara",
      text: "Bušeni, kopani i upojni bunari — od izbora mesta do bistre vode.",
    },
    {
      to: "/zemljani-radovi/",
      title: "Zemljani radovi",
      text: "Raščišćavanje placa, skidanje humusa, kanali, septičke jame, nivelacija.",
    },
    {
      to: "/prodaja-materijala/",
      title: "Prodaja i dovoz materijala",
      text: "Šljunak, pesak, tampon i zemlja za nasipanje — dovezeno na vaš plac.",
    },
    {
      to: "/od-placa-do-kuce/",
      title: "Od placa do kuće",
      text: "Svi zemljani radovi za vašu kuću, vođeni kao jedan posao sa jednim izvođačem.",
    },
  ],
};

export const PROMISE = {
  eyebrow: "Šta dobijate",
  title: "Kad nas pozovete,",
  titleEm: "ovo možete da očekujete.",
  items: [
    "Javićemo se isti dan i dogovoriti obilazak terena.",
    "Obilazak i procena su besplatni i ne obavezuju vas ni na šta.",
    "Dobićete pismenu ponudu sa jasno navedenim stavkama i rokom.",
    "Na gradilište dolazimo u dogovoreno vreme, sa ispravnom mašinom.",
    "Sve dodatne radove prvo dogovaramo sa vama, pa tek onda radimo.",
    "Posle završetka teren je očišćen, a višak zemlje i šuta odvezen.",
  ],
};

export const FAQ = [
  {
    q: "Da li radite i male poslove?",
    a: "Da. Iskop septičke jame, kanala za priključak ili raščišćavanje manjeg placa za nas su jednako važni kao veliki iskopi. Mnogi naši stalni klijenti su počeli upravo sa malim poslom.",
  },
  {
    q: "Da li radite za privatna lica ili samo za firme?",
    a: "Radimo i za jedne i za druge. Većina naših klijenata su ljudi koji grade porodičnu kuću, ali radimo i kao podizvođač za građevinske firme i investitore.",
  },
  {
    q: "Koliko unapred treba da vas pozovem?",
    a: "Što ranije, to bolje — naročito u sezoni gradnje. Za manje poslove često možemo da dođemo u roku od nekoliko dana, a za veće je dobro javiti se bar dve nedelje ranije.",
  },
  {
    q: "Ko dolazi na obilazak terena?",
    a: "Na obilazak dolazi osoba koja će i voditi posao. Tako ono što dogovorimo na placu ne mora da se prenosi preko trećeg lica.",
  },
  {
    q: "Šta ako na terenu naiđemo na nešto neočekivano?",
    a: "Stari temelji, kamen, podzemna voda ili zaboravljena instalacija se dešavaju. Tada stajemo, pokazujemo vam šta smo našli i dogovaramo dalje — bez dodatnih troškova o kojima niste obavešteni.",
  },
  {
    q: "Gde sve radite?",
    a: "Najviše radimo na području Beograda i okolnih opština. Za veće poslove dolazimo i dalje — pozovite i proverićemo raspored.",
  },
];

export const CTA = {
  title: "Hajde da se",
  titleEm: "upoznamo na terenu.",
  text:
    "Najbolji način da vidite kako radimo je da nas pozovete na obilazak. Doći ćemo, pogledati plac, posavetovati vas i dati ponudu — bez obaveze.",
};
