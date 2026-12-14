import "./HeroSectionServicesAndOffers.css";
import KamioniPut3D from "../KamioniPut3D/KamioniPut3D";

function HeroSectionServicesAndOffers() {
  return (
    <div className="hero-section-services-and-offers-container">
      <KamioniPut3D
        brzina={22}
        obrni={true}
        className="hero-section-services-and-offers-3d"
      />

      <div id="hero-section-services-and-offers-text-container">
        <h1>ISKOP, TRANSPORT I PRIPREMA TERENA – OD TEMELJA DO ODVOZA</h1>
        <p>
          Bageri i kamioni za fizička lica i firme. Osnovan u Staroj Pazovi
          2005. godine. Rad na teritoriji celog Beograda.
        </p>
      </div>
    </div>
  );
}

export default HeroSectionServicesAndOffers;
