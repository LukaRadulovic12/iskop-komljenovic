import "./PavingTheRoadMachineryNeeded.css";
// Prave slike naših mašina (src/assets/radovi/)
import imgBager from "../../assets/radovi/takeuchi-tb235.jpg?w=900&format=webp";
import imgKiper from "../../assets/radovi/kiper-man.jpg?w=900&format=webp";
import imgPloca from "../../assets/radovi/vibro-ploca-prilaz.jpg?w=900&format=webp";

const MASINE = [
  {
    naziv: "Mini bager",
    opis: "Skida humus, kopa korito puta i razastire tucanik.",
    slika: imgBager,
    alt: "Naš mini bager Takeuchi TB235",
  },
  {
    naziv: "Kiper kamion",
    opis: "Doveze tucanik i šljunak i odveze iskopanu zemlju.",
    slika: imgKiper,
    alt: "Naš kiper kamion MAN",
  },
  {
    naziv: "Vibro ploča",
    opis: "Nabija svaki sloj da se put ne sleže.",
    slika: imgPloca,
    alt: "Nabijanje tucanika vibro pločom na prilazu",
  },
];

function PavingTheRoadMachineryNeeded() {
  return (
    <div id="paving-the-road-machinery-needed-container">
      <div id="paving-the-road-machinery-needed-text-container">
        <h2>MAŠINE POTREBNE ZA NASIPANJE PUTA</h2>
        <p>Za nasipanje puta dolazimo sa svojim mašinama: bagerom, kamionom i vibro pločom.</p>
      </div>
      <div id="paving-the-road-machinery-needed-cards-container">
        {MASINE.map((m) => (
          <div key={m.naziv} className="paving-the-road-machinery-needed-card">
            <img src={m.slika} alt={m.alt} loading="lazy" decoding="async" />
            <div className="paving-the-road-machinery-needed-card-background-overlay-container"></div>
            <div className="paving-the-road-machinery-needed-card-text">
              <h3>{m.naziv}</h3>
              <p>{m.opis}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PavingTheRoadMachineryNeeded;
