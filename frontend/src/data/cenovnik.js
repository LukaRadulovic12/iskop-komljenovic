// ------------------------------------------------------------
// CENOVNIK — sve cene sa stranice /cenovnik-i-ponude, na jednom mestu.
//
// Cene su postavljene decembra 2026. prema cenovnicima konkurencije za
// Beograd i okolinu (pripremagradilista.rs, moj-majstor.rs, daibau.rs,
// usluge-mini-bagerom-beograd.in.rs, hidrogeo3d.rs, oglasi za materijal),
// po dogovoru sa vlasnikom ~10–20% iznad proseka tržišta.
// Vlasnik može da ih promeni ovde u bilo kom trenutku.
//
// Kako se menja:
//  - price: tekst koji se prikazuje ("od 4.500 RSD", "po dogovoru"…)
//  - unit:  za šta važi cena ("po satu", "po m³"…)
//  - note:  kratko objašnjenje ispod naziva (može da se izostavi)
//  - Nova stavka = nov red u rows. Nova kategorija = nov objekat u PRICE_GROUPS.
// ------------------------------------------------------------

export const PRICE_GROUPS = [
  {
    id: "masine",
    label: "Rad mašina",
    title: "Rad mašina po satu",
    intro:
      "Najjednostavniji način plaćanja kad posao ne može tačno da se izmeri unapred. Plaćate samo vreme koje mašina stvarno radi na vašem placu — računa se od dolaska do završetka posla.",
    includes: ["Mašina sa iskusnim rukovaocem", "Gorivo", "Standardna kašika"],
    excludes: ["Prevoz mašine (vidi Transport)", "Odvoz zemlje kamionom"],
    rows: [
      { name: "Mini bager Takeuchi TB145", unit: "po satu", price: "od 5.000 RSD", note: "Uska dvorišta, prolaz od 1 m, rad uz kuću i ogradu" },
      { name: "Bager Takeuchi TB235", unit: "po satu", price: "od 5.500 RSD", note: "Kanali, temelji ograda, manji iskopi" },
      { name: "Bager Takeuchi TB245", unit: "po satu", price: "od 6.000 RSD", note: "Temelji kuća, septičke jame, ravnanje" },
      { name: "Bager Takeuchi TB260", unit: "po satu", price: "od 6.500 RSD", note: "Najjači u floti — podrumi, bazeni, rušenje" },
      { name: "Hidraulični čekić", unit: "dodatak po satu", price: "+ 3.000 RSD", note: "Razbijanje betona, stena i starih temelja" },
      { name: "Svrdlo za rupe", unit: "dodatak po satu", price: "+ 2.000 RSD", note: "Rupe za stubove ograde, nadstrešnice, sadnice" },
      { name: "Uska kašika za kanale", unit: "dodatak", price: "bez doplate", note: "Kanali za vodu, struju i kanalizaciju" },
      { name: "Kašika za ravnanje (planirka)", unit: "dodatak", price: "bez doplate", note: "Fino ravnanje placa i nagiba" },
      { name: "Vibro ploča", unit: "po danu", price: "od 3.500 RSD", note: "Nabijanje tampona ispod ploče i staza" },
      { name: "Minimalno naplaćeno vreme", unit: "po dolasku", price: "3 sata", note: "Za kraće poslove računa se minimum" },
    ],
  },
  {
    id: "iskop",
    label: "Iskop",
    title: "Iskop temelja, jama i kanala",
    intro:
      "Cena iskopa po kubiku važi za normalnu zemlju i pristup kamionu. Tvrdo tlo, glina, podzemna voda ili ručni rad oko instalacija podižu cenu — zato uvek dolazimo da pogledamo teren pre ponude.",
    includes: ["Iskop po meri iz projekta", "Odlaganje zemlje na placu", "Grubo ravnanje dna"],
    excludes: ["Odvoz zemlje (naplaćuje se po turi)", "Ručno dočišćavanje", "Geodetsko obeležavanje"],
    rows: [
      { name: "Iskop trakastih temelja", unit: "po m³", price: "od 1.000 RSD", note: "Temelji kuće, garaže, pomoćnog objekta" },
      { name: "Iskop za temeljnu ploču", unit: "po m³", price: "od 800 RSD", note: "Široki iskop — mašina radi brže" },
      { name: "Iskop podruma", unit: "po m³", price: "od 1.100 RSD", note: "Dubina do 3 m, sa kosim stranama" },
      { name: "Iskop jame za bazen", unit: "po m³", price: "od 1.200 RSD", note: "Precizno dno, ravni zidovi" },
      { name: "Iskop septičke jame", unit: "komad", price: "od 38.000 RSD", note: "Standardna jama do 15 m³" },
      { name: "Iskop temelja ograde", unit: "po dužnom m", price: "od 600 RSD", note: "Širina 30–40 cm, dubina do 80 cm" },
      { name: "Kanal za vodovod / struju", unit: "po dužnom m", price: "od 600 RSD", note: "Dubina do 1 m, zatrpavanje posebno" },
      { name: "Kanal za kanalizaciju", unit: "po dužnom m", price: "od 700 RSD", note: "Dubina do 1,5 m, sa padom" },
      { name: "Iskop za šaht / revizioni okno", unit: "komad", price: "od 13.000 RSD" },
      { name: "Zatrpavanje i nabijanje kanala", unit: "po dužnom m", price: "od 250 RSD" },
      { name: "Doplata za tvrdo tlo / glinu", unit: "na cenu iskopa", price: "+ 20–40%" },
      { name: "Doplata za podzemnu vodu", unit: "na cenu iskopa", price: "po dogovoru" },
    ],
  },
  {
    id: "rusenje",
    label: "Rušenje",
    title: "Rušenje objekata i odvoz šuta",
    intro:
      "Rušimo bagerom, razdvajamo beton, ciglu, drvo i metal i odvozimo šut našim kamionima. Cena zavisi od materijala objekta, sprata i toga koliko je mesta oko njega.",
    includes: ["Rušenje bagerom", "Sortiranje šuta", "Utovar u kamion", "Grubo ravnanje placa posle rušenja"],
    excludes: ["Isključenje struje, vode i gasa", "Uklanjanje azbesta (posebna firma)", "Taksa deponije"],
    rows: [
      { name: "Prizemna kuća od cigle", unit: "po m² osnove", price: "od 2.800 RSD", note: "Bez podruma, sa odvozom šuta" },
      { name: "Spratna kuća", unit: "po m² osnove", price: "od 3.900 RSD", note: "P+1 ili P+Pk" },
      { name: "Kuća od blata / naboja", unit: "po m² osnove", price: "od 2.000 RSD", note: "Lakše rušenje, više zemlje u šutu" },
      { name: "Pomoćni objekat, šupa", unit: "komad", price: "od 30.000 RSD", note: "Do 20 m²" },
      { name: "Garaža (zidana)", unit: "komad", price: "od 45.000 RSD" },
      { name: "Betonska ploča / pod", unit: "po m²", price: "od 1.000 RSD", note: "Debljina do 15 cm" },
      { name: "Stari temelji", unit: "po m³", price: "od 4.000 RSD", note: "Vađenje i razbijanje čekićem" },
      { name: "Zidana ograda", unit: "po dužnom m", price: "od 1.400 RSD" },
      { name: "Odvoz šuta", unit: "po turi", price: "od 11.000 RSD", note: "Kamion kiper, do deponije" },
      { name: "Taksa deponije", unit: "po turi", price: "prema cenovniku deponije" },
    ],
  },
  {
    id: "beton",
    label: "Lupanje betona",
    title: "Lupanje i razbijanje betona",
    intro:
      "Mini bager sa hidrauličnim čekićem razbija ono što se ručno lomi danima. Najlakše je da nam pošaljete sliku na Viber — cenu često dajemo bez dolaska.",
    includes: ["Mašina sa čekićem i rukovaocem", "Slaganje šuta na gomilu"],
    excludes: ["Utovar i odvoz šuta (dodatno)", "Sečenje armature brenerom"],
    rows: [
      { name: "Betonska staza / trotoar", unit: "po m²", price: "od 800 RSD", note: "Debljina do 10 cm" },
      { name: "Betonsko dvorište", unit: "po m²", price: "od 950 RSD", note: "Sa armaturnom mrežom" },
      { name: "Betonske stepenice", unit: "komad", price: "od 14.000 RSD" },
      { name: "Armirani beton (zid, greda)", unit: "po m³", price: "od 7.000 RSD" },
      { name: "Lupanje po satu", unit: "po satu", price: "od 7.500 RSD", note: "Kad količina ne može da se izmeri" },
      { name: "Utovar i odvoz šuta", unit: "po turi", price: "od 11.000 RSD" },
    ],
  },
  {
    id: "teren",
    label: "Uređenje terena",
    title: "Krčenje, ravnanje i nasipanje terena",
    intro:
      "Zapušten plac pretvaramo u ravnu površinu spremnu za gradnju, travnjak ili parking. Većinu ovih poslova radimo po satu ili po m² — zavisi od toga koliko je plac zarastao.",
    includes: ["Mašina sa rukovaocem", "Slaganje rastinja na gomilu"],
    excludes: ["Odvoz rastinja i panjeva", "Seča velikih stabala motornom testerom"],
    rows: [
      { name: "Krčenje šiblja i žbunja", unit: "po m²", price: "od 80 RSD", note: "Zarastao plac, kupine, samonikli bagrem" },
      { name: "Vađenje panjeva", unit: "komad", price: "od 2.500 RSD", note: "Zavisi od prečnika" },
      { name: "Skidanje humusa", unit: "po m²", price: "od 120 RSD", note: "Sloj 20–30 cm, pre gradnje" },
      { name: "Grubo ravnanje placa", unit: "po m²", price: "od 130 RSD" },
      { name: "Fino planiranje za travnjak", unit: "po m²", price: "od 200 RSD", note: "Sa padom od kuće" },
      { name: "Nasipanje i razastiranje zemlje", unit: "po m³", price: "od 700 RSD", note: "Bez cene materijala" },
      { name: "Nabijanje valjkom / pločom", unit: "po m²", price: "od 200 RSD" },
      { name: "Kopanje drenažnog kanala", unit: "po dužnom m", price: "od 600 RSD" },
    ],
  },
  {
    id: "putevi",
    label: "Putevi i prilazi",
    title: "Nasipanje puteva, prilaza i platoa",
    intro:
      "Prilaz koji ne propada posle prve kiše: iskop slabog sloja, tampon u slojevima i nabijanje. Cena po m² uključuje materijal debljine navedene u opisu.",
    includes: ["Tampon do navedene debljine", "Razastiranje bagerom", "Nabijanje"],
    excludes: ["Asfaltiranje (radi asfalterska firma)", "Ivičnjaci i rigole"],
    rows: [
      { name: "Nasipanje prilaza tamponom", unit: "po m²", price: "od 1.450 RSD", note: "Sloj 20 cm, sa nabijanjem" },
      { name: "Nasipanje poljskog puta", unit: "po m²", price: "od 1.100 RSD", note: "Sloj 15 cm" },
      { name: "Plato / parking za kamione", unit: "po m²", price: "od 2.000 RSD", note: "Sloj 30–40 cm, dva sloja" },
      { name: "Priprema podloge za asfalt", unit: "po m²", price: "od 1.650 RSD", note: "Iskop, tampon, fino planiranje" },
      { name: "Završni sloj sitnog kamena", unit: "po m²", price: "od 500 RSD", note: "Frakcija 0–31, sloj 5 cm" },
      { name: "Propust ispod prilaza (cev)", unit: "komad", price: "od 17.000 RSD", note: "Bez cene cevi" },
      { name: "Popravka udarnih rupa", unit: "po turi materijala", price: "od 16.000 RSD" },
    ],
  },
  {
    id: "bunari",
    label: "Bunari",
    title: "Bušenje i kopanje bunara",
    intro:
      "Cena bunara se računa po metru dubine. Dubinu do vode u vašem kraju procenjujemo pri obilasku — u ponudi uvek piše koliko metara očekujemo i šta se dešava ako voda bude dublje.",
    includes: ["Bušenje / kopanje", "PVC cevi i filter", "Šljunčani zasip", "Ispiranje bunara"],
    excludes: ["Pumpa i elektro priključak", "Analiza vode"],
    rows: [
      { name: "Bušeni bunar Ø 125 mm", unit: "po m dubine", price: "od 4.200 RSD", note: "Za dvorište i navodnjavanje" },
      { name: "Bušeni bunar Ø 160 mm", unit: "po m dubine", price: "od 5.200 RSD", note: "Za kuću, veća izdašnost" },
      { name: "Kopani bunar (betonski prstenovi)", unit: "po m dubine", price: "od 10.500 RSD", note: "Prstenovi Ø 1 m uključeni" },
      { name: "Upojni bunar", unit: "komad", price: "od 38.000 RSD", note: "Za kišnicu sa krova" },
      { name: "Ispiranje starog bunara", unit: "komad", price: "od 14.000 RSD" },
      { name: "Ugradnja pumpe", unit: "komad", price: "od 7.000 RSD", note: "Bez cene pumpe" },
      { name: "Izlazak na teren i procena", unit: "", price: "besplatno" },
    ],
  },
  {
    id: "materijal",
    label: "Materijal",
    title: "Prodaja materijala sa dovozom",
    intro:
      "Cena je po kubnom metru, sa dovozom kiperom do 20 km. Najmanja tura je jedan kamion — za manje količine pitajte za kombinovanu turu.",
    includes: ["Materijal", "Dovoz kiperom do 20 km", "Istovar na plac"],
    excludes: ["Razastiranje (vidi Uređenje terena)", "Dovoz preko 20 km"],
    rows: [
      { name: "Rečni pesak", unit: "po m³", price: "od 3.400 RSD", note: "Za malter i beton" },
      { name: "Separisani šljunak", unit: "po m³", price: "od 3.200 RSD", note: "Za beton i drenažu" },
      { name: "Tampon 0–31 mm", unit: "po m³", price: "od 3.300 RSD", note: "Završni sloj prilaza" },
      { name: "Tampon 0–63 mm", unit: "po m³", price: "od 3.100 RSD", note: "Nosivi sloj puteva i platoa" },
      { name: "Drobljeni kamen 4–8 / 8–16 mm", unit: "po m³", price: "od 3.800 RSD", note: "Staze, drenaža, oko kuće" },
      { name: "Drobljeni kamen 16–32 mm", unit: "po m³", price: "od 3.500 RSD" },
      { name: "Sejanac", unit: "po m³", price: "od 3.000 RSD", note: "Podloga za behaton i ploče" },
      { name: "Humus", unit: "po m³", price: "od 2.200 RSD", note: "Za travnjak i baštu" },
      { name: "Zemlja za nasipanje", unit: "po m³", price: "od 1.200 RSD" },
    ],
  },
  {
    id: "transport",
    label: "Transport",
    title: "Prevoz mašina i kamionske ture",
    intro:
      "Mašine i kamioni kreću iz naše baze. Prevoz se plaća jednom po poslu, a ne po danu — ako radimo više dana, mašina ostaje na vašem placu.",
    includes: ["Dovoz i odvoz mašine", "Kamion sa vozačem"],
    excludes: ["Putarine i naknade za ulazak u zone"],
    rows: [
      { name: "Prevoz mašine", unit: "do 10 km", price: "besplatno" },
      { name: "Prevoz mašine", unit: "10–30 km", price: "od 6.500 RSD" },
      { name: "Prevoz mašine", unit: "30–60 km", price: "od 11.000 RSD" },
      { name: "Kiper kamion (Mercedes Atego)", unit: "po satu", price: "od 4.500 RSD", note: "Gradski prevoz, uske ulice" },
      { name: "Kiper kamion (MAN)", unit: "po satu", price: "od 5.500 RSD", note: "Veća nosivost" },
      { name: "Odvoz zemlje", unit: "po turi do 15 km", price: "od 10.500 RSD" },
      { name: "Odvoz zemlje", unit: "po turi 15–30 km", price: "od 13.500 RSD" },
    ],
  },
];

// Od čega zavisi cena — prikazuje se ispod tabela
export const PRICE_FACTORS = [
  { title: "Pristup placu", text: "Može li kamion do mesta iskopa? Uska kapija znači mini bager i više vremena." },
  { title: "Vrsta tla", text: "Pesak i crnica se kopaju brzo, glina i šljunkovito tlo sporije, stena traži čekić." },
  { title: "Količina", text: "Veći posao ima nižu cenu po m³ — mašina se dovozi jednom." },
  { title: "Udaljenost", text: "Prevoz mašine i ture kamiona računaju se po kilometraži od naše baze." },
  { title: "Instalacije", text: "Cevi i kablovi u zemlji traže pažljiv rad i ponekad ručno otkopavanje." },
  { title: "Odvoz zemlje", text: "Koliko zemlje ostaje na placu, a koliko mora da se odveze." },
];

// Primeri računa — da kupac vidi kako se sabira
export const PRICE_EXAMPLES = [
  {
    title: "Temelji kuće 10 × 12 m",
    lines: [
      ["Iskop trakastih temelja, 35 m³", "35.000 RSD"],
      ["Odvoz viška zemlje, 2 ture", "21.000 RSD"],
      ["Prevoz mašine, 18 km", "6.500 RSD"],
    ],
    total: "≈ 62.500 RSD",
  },
  {
    title: "Prilaz 4 × 25 m (100 m²)",
    lines: [
      ["Skidanje humusa, 100 m²", "12.000 RSD"],
      ["Nasipanje tamponom 20 cm", "145.000 RSD"],
      ["Prevoz mašine, do 10 km", "besplatno"],
    ],
    total: "≈ 157.000 RSD",
  },
  {
    title: "Bušeni bunar 25 m, Ø 125",
    lines: [
      ["Bušenje sa cevima i filterom", "105.000 RSD"],
      ["Ugradnja pumpe", "7.000 RSD"],
      ["Obilazak i procena", "besplatno"],
    ],
    total: "≈ 112.000 RSD",
  },
];
