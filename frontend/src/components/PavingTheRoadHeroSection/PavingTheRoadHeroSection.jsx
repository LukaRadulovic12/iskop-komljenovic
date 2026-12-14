import "./PavingTheRoadHeroSection.css";
// prava fotografija: tampon ispred nove kuće (assets/radovi/)
import BackgroundImage from "../../assets/radovi/tampon-ispred-kuce.jpg?format=webp";

function PavingTheRoadHeroSection() {
  return (
    <div id="paving-the-road-hero-section-container">
      <div id="paving-the-road-hero-section-text-container">
        <h1>
          POGLEDAJTE CEO PROCES <span>NASIPANJA PUTA</span>
        </h1>
        <p>
          Pratite nasipanje puta od početka do kraja i saznajte sve detalje ovog
          procesa.
        </p>
        <button>POZOVITE I DOBIJTE BESPLATNU PROCENU</button>
        <button>SAZNAJTE VIŠE</button>
      </div>
      <div id="paving-the-road-hero-section-background-image-container">
        <img src={BackgroundImage} alt="Nasut i nabijen tampon ispred nove kuće" />
      </div>
      <div id="paving-the-road-hero-section-background-overlay-container"></div>
    </div>
  );
}

export default PavingTheRoadHeroSection;
