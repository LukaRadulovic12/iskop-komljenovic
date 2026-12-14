import PriceOfExcavationOfFundationBackgroundAnimation from "../PriceOfExcavationOfFundationBackgroundAnimation/PriceOfExcavationOfFundationBackgroundAnimation";
import "./PriceOfExcavationOfFundationHeroSection.css";

function PriceOfExcavationOfFundationHeroSection() {
  return (
    <div className="price-of-excavation-of-fundation-hero-section-container">
      <div id="price-of-excavation-of-fundation-hero-section-background-animation-container">
        <PriceOfExcavationOfFundationBackgroundAnimation />
      </div>
      <div id="price-of-excavation-of-fundation-hero-section-text-container">
        <h1>CENA ISKOPA TEMELJA</h1>
        <p>
          Proverite cenu iskopa temelja <span>za vaš projekat.</span>
        </p>
      </div>
      <div id="price-of-excavation-of-fundation-hero-section-numbers-container">
        <div className="price-of-excavation-of-fundation-hero-section-numbers-element">
          <p>TEMA</p>
          <p>TEMELJI I CENA</p>
        </div>
        <div className="price-of-excavation-of-fundation-hero-section-numbers-element">
          <p>ČITANJE</p>
          <p>9 MINUTA</p>
        </div>
        <div className="price-of-excavation-of-fundation-hero-section-numbers-element">
          <p>AŽURIRANO</p>
          <p>20.11.2026</p>
        </div>
        <div className="price-of-excavation-of-fundation-hero-section-numbers-element">
          <p>AUTOR</p>
          <p>IME AUTORA</p>
        </div>
      </div>
    </div>
  );
}

export default PriceOfExcavationOfFundationHeroSection;
