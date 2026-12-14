// Sedište firme
export const HQ = {
  name: "Stara Pazova",
  label: "Sedište firme",
  lat: 44.9853,
  lng: 20.1614,
};

// Naselja u kojima je firma radila.
// Koordinate su približne (centar naselja) — slobodno dodaj, obriši ili pomeri.
//
// SLIKE NA MAPI — kad se klikne na tačku, otvori se prozor sa slikama tog mesta.
//   1. Ubaci slike u folder  public/lokacije/   (npr. public/lokacije/batajnica-1.jpg)
//      Slike smanji na ~1600 px širine da se brzo učitavaju.
//   2. Naselju dodaj  photos  sa imenima fajlova:
//        { name: "Batajnica", opstina: "Zemun", lat: 44.9022, lng: 20.2817,
//          photos: ["batajnica-1.jpg", "batajnica-2.jpg"] },
//      Ako hoćeš i opis ispod slike:
//          photos: [{ src: "batajnica-1.jpg", opis: "Iskop temelja za kuću" }]
// Naselje bez slika pokazuje poruku „Slike sa ovog mesta uskoro“.
export const LOCATIONS = [
  // Zemun
  { name: "Zemun", opstina: "Zemun", lat: 44.8433, lng: 20.4011 },
  { name: "Batajnica", opstina: "Zemun", lat: 44.9022, lng: 20.2817 },
  { name: "Zemun Polje", opstina: "Zemun", lat: 44.8689, lng: 20.3183 },
  { name: "Altina", opstina: "Zemun", lat: 44.8561, lng: 20.3489 },
  { name: "Galenika", opstina: "Zemun", lat: 44.8447, lng: 20.3678 },
  { name: "Ugrinovci", opstina: "Zemun", lat: 44.8761, lng: 20.1867 },

  // Novi Beograd
  { name: "Novi Beograd", opstina: "Novi Beograd", lat: 44.8053, lng: 20.4033 },
  {
    name: "Bežanijska kosa",
    opstina: "Novi Beograd",
    lat: 44.8183,
    lng: 20.3767,
  },
  { name: "Ledine", opstina: "Novi Beograd", lat: 44.7994, lng: 20.36 },

  // Surčin
  { name: "Surčin", opstina: "Surčin", lat: 44.7931, lng: 20.28 },
  { name: "Dobanovci", opstina: "Surčin", lat: 44.8283, lng: 20.2261 },
  { name: "Bečmen", opstina: "Surčin", lat: 44.7706, lng: 20.2089 },
  { name: "Jakovo", opstina: "Surčin", lat: 44.7422, lng: 20.2639 },
  { name: "Boljevci", opstina: "Surčin", lat: 44.7233, lng: 20.2256 },

  // Palilula
  { name: "Borča", opstina: "Palilula", lat: 44.8728, lng: 20.4708 },
  { name: "Ovča", opstina: "Palilula", lat: 44.8853, lng: 20.5397 },
  { name: "Kotež", opstina: "Palilula", lat: 44.8656, lng: 20.4936 },
  { name: "Padinska Skela", opstina: "Palilula", lat: 44.9483, lng: 20.4322 },
  { name: "Karaburma", opstina: "Palilula", lat: 44.815, lng: 20.4994 },
  { name: "Višnjica", opstina: "Palilula", lat: 44.8178, lng: 20.555 },

  // Centralne opštine
  { name: "Stari grad", opstina: "Stari grad", lat: 44.8181, lng: 20.46 },
  { name: "Savski venac", opstina: "Savski venac", lat: 44.795, lng: 20.4517 },
  { name: "Dedinje", opstina: "Savski venac", lat: 44.775, lng: 20.4533 },
  { name: "Vračar", opstina: "Vračar", lat: 44.8, lng: 20.4783 },

  // Zvezdara
  { name: "Zvezdara", opstina: "Zvezdara", lat: 44.795, lng: 20.51 },
  { name: "Mirijevo", opstina: "Zvezdara", lat: 44.795, lng: 20.5383 },
  { name: "Mali Mokri Lug", opstina: "Zvezdara", lat: 44.78, lng: 20.54 },
  { name: "Veliki Mokri Lug", opstina: "Zvezdara", lat: 44.7444, lng: 20.5361 },

  // Voždovac
  { name: "Voždovac", opstina: "Voždovac", lat: 44.775, lng: 20.48 },
  { name: "Banjica", opstina: "Voždovac", lat: 44.76, lng: 20.465 },
  { name: "Medaković", opstina: "Voždovac", lat: 44.77, lng: 20.505 },
  { name: "Kumodraž", opstina: "Voždovac", lat: 44.739, lng: 20.507 },
  { name: "Ripanj", opstina: "Voždovac", lat: 44.6372, lng: 20.5269 },

  // Čukarica
  { name: "Banovo brdo", opstina: "Čukarica", lat: 44.7783, lng: 20.415 },
  { name: "Žarkovo", opstina: "Čukarica", lat: 44.765, lng: 20.395 },
  { name: "Železnik", opstina: "Čukarica", lat: 44.735, lng: 20.385 },
  { name: "Sremčica", opstina: "Čukarica", lat: 44.6983, lng: 20.3839 },
  { name: "Ostružnica", opstina: "Čukarica", lat: 44.725, lng: 20.316 },
  { name: "Umka", opstina: "Čukarica", lat: 44.68, lng: 20.31 },

  // Rakovica
  { name: "Rakovica", opstina: "Rakovica", lat: 44.745, lng: 20.443 },
  { name: "Kijevo", opstina: "Rakovica", lat: 44.745, lng: 20.42 },
  { name: "Resnik", opstina: "Rakovica", lat: 44.705, lng: 20.457 },

  // Grocka
  { name: "Kaluđerica", opstina: "Grocka", lat: 44.763, lng: 20.56 },
  { name: "Leštane", opstina: "Grocka", lat: 44.729, lng: 20.577 },
  { name: "Vinča", opstina: "Grocka", lat: 44.765, lng: 20.605 },
  { name: "Ritopek", opstina: "Grocka", lat: 44.727, lng: 20.662 },
  { name: "Vrčin", opstina: "Grocka", lat: 44.651, lng: 20.585 },
  { name: "Grocka", opstina: "Grocka", lat: 44.672, lng: 20.716 },

  // Prigradske opštine
  { name: "Barajevo", opstina: "Barajevo", lat: 44.578, lng: 20.418 },
  { name: "Obrenovac", opstina: "Obrenovac", lat: 44.655, lng: 20.2 },
  { name: "Sopot", opstina: "Sopot", lat: 44.519, lng: 20.575 },
  { name: "Mladenovac", opstina: "Mladenovac", lat: 44.437, lng: 20.693 },
  { name: "Lazarevac", opstina: "Lazarevac", lat: 44.38, lng: 20.258 },
];
