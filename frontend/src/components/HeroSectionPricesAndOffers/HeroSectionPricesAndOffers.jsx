import "./HeroSectionPricesAndOffers.css";
import BackgroundImage from "../../assets/radovi/mini-bager-razbijen-beton.jpg?w=1920&format=webp";

function HeroSectionPricesAndOffers() {
  return (
    <div id="hero-section-prices-and-offers-container">
      <div id="hero-section-prices-and-offers-text-container">
        <h1>UPOZNAJTE SE SA NAŠIM PONUDAMA</h1>
        <h3>Pogledajte naše aktuelne cene i specijalne ponude</h3>
      </div>
      <div id="hero-section-prices-and-offers-background-image-container">
        <img src={BackgroundImage} alt="" />
      </div>
      <div id="hero-section-prices-and-offers-background-overlay-container"></div>
    </div>
  );
}

export default HeroSectionPricesAndOffers;
