import "./WellDrillingHeroSection.css";
import wellDrillingVideo from "../../assets/radovi/busenje-bunara-2.mp4";
import wellDrillingPoster from "../../assets/radovi/posteri/busenje-bunara-2.jpg";

function WellDrillingHeroSection() {
  return (
    <div id="well-drilling-hero-section-container">
      <div id="well-drilling-hero-section-background-video-container" aria-hidden="true">
        <video autoPlay loop muted playsInline poster={wellDrillingPoster}>
          <source src={wellDrillingVideo} type="video/mp4" />
        </video>
      </div>
      <div id="well-drilling-hero-section-background-overlay-container"></div>

      <div id="well-drilling-hero-section-text-container">
        <h1>
          BUŠENJE BUNARA ZA{" "}
          <span>PIJAĆU VODU, NAVODNJAVANJE VAŠEG IMANJA I TEHNIČKU VODU</span>
        </h1>
        <p id="well-drilling-hero-section-text-location-container">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ffcc00" aria-hidden="true">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
          </svg>
          LOKACIJA: STARA PAZOVA
        </p>
        {/* TODO: „preko X godina iskustva“ dodati tek kad se potvrdi broj godina */}
        <p id="well-drilling-hero-section-subtitle">Bušeni, kopani i upojni bunari. Obilazak terena je besplatan.</p>
      </div>
    </div>
  );
}

export default WellDrillingHeroSection;
