// Svaki objekat u nizu = jedan pre/posle slajder.
// Dodaš objekat -> pojavi se novi slajder. Obrišeš ga -> nestane.
//
// Obavezno: before, after
// Opciono:  id, title, description, beforeAlt, afterAlt,
//           beforeLabel, afterLabel, aspectRatio (npr. "16 / 9")
//
// Slike su u public/images/bazeni/ (b1-pre.jpg, b1-posle.jpg …), napravljene
// od vaših fotografija. Pre i posle nisu uvek sa istog bazena — kad budete
// imali prave parove, samo zamenite fajlove istim imenom.

const PAIRS = 9;

const beforeAfterData = Array.from({ length: PAIRS }, (_, i) => ({
  id: i + 1,
  title: `Bazen ${i + 1}`,
  before: `/images/bazeni/b${i + 1}-pre.jpg`,
  after: `/images/bazeni/b${i + 1}-posle.jpg`,
  beforeAlt: `Iskop jame za bazen ${i + 1}, tokom radova`,
  afterAlt: `Bazen ${i + 1}, posle radova`,
}));

export default beforeAfterData;
