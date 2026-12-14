// ------------------------------------------------------------
// GDE RADIMO — jedna lista za ceo sajt (sekcija „Gde radimo“ i „Brzi upit“).
// TODO: obriši opštine u kojima ne radite ili dodaj mesta van Beograda.
// ------------------------------------------------------------
export const OPSTINE = [
  "Novi Beograd",
  "Zemun",
  "Čukarica",
  "Rakovica",
  "Voždovac",
  "Zvezdara",
  "Palilula",
  "Vračar",
  "Savski venac",
  "Stari grad",
  "Surčin",
  "Grocka",
  "Barajevo",
  "Obrenovac",
  "Lazarevac",
  "Mladenovac",
  "Sopot",
];

// ------------------------------------------------------------
// BROJKE ZA KALKULATOR NA POČETNOJ — proveri i promeni ako treba.
// ------------------------------------------------------------
export const KIPER_M3 = 10; // TODO: koliko kubika rastresite zemlje stane u vaš kiper (jedna tura)
export const RASTRESITOST_ZEMLJE = 1.25; // iskopana zemlja zauzme ~25% više mesta nego u tlu
export const ZBIJANJE_TAMPONA = 1.3; // tampon se valjanjem slegne — naručuje se ~30% više
export const TONA_PO_M3_TAMPONA = 1.7; // rastresit tampon / šljunak, okvirno

// ------------------------------------------------------------
// PRISTUP PLACU — širine iz tekstova sa sajta (od-placa-do-kuce, bunar).
// ------------------------------------------------------------
export const SIRINA_MINI_BAGER = 1.5; // m — mini bager prolazi kroz kapiju od oko 1,5 m
export const SIRINA_VELIKE_MASINE = 3; // m — bager, kamion, garnitura za bunar
