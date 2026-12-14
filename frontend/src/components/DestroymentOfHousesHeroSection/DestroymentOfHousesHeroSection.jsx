import "./DestroymentOfHousesHeroSection.css";
import DestroymentOfHousesHeroSectionImage from "../../assets/radovi/Photos-1-001 (2)/20261030_124327.jpg";
import { PHONE, PHONE_LABEL } from "../../data/contact";

function DestroymentOfHousesHeroSection() {
  return (
    <section
      id="destroyment-of-houses-hero-section-container"
      aria-labelledby="doh-hero-title"
    >
      {/* Slika je POZADINA (apsolutno), a tekst ide preko nje */}
      <div
        id="destroyment-of-houses-hero-section-background-image-container"
        aria-hidden="true"
      >
        <img
          src={DestroymentOfHousesHeroSectionImage}
          alt=""
          fetchPriority="high"
          decoding="async"
        />
      </div>

      <div id="destroyment-of-houses-hero-section-text-container">
        <p className="doh-kicker doh-in" style={{ "--d": "0s" }}>
          Rušenje objekata · Beograd i okolina
        </p>

        <h1 id="doh-hero-title" className="doh-in" style={{ "--d": ".1s" }}>
          RUŠENJE STARIH KUĆA I PRIPREMA <span>ZA NOVU GRADNJU</span>
        </h1>

        <p className="doh-lead doh-in" style={{ "--d": ".25s" }}>
          Specijalizovani smo za rušenje starih kuća i pripremu terena za novu
          gradnju, pružajući sigurne i efikasne usluge.
        </p>

        <div className="doh-actions doh-in" style={{ "--d": ".4s" }}>
          <a href="#kontakt" className="doh-btn doh-btn--yellow">
            Besplatna procena <span aria-hidden="true">→</span>
          </a>
          <a href={`tel:${PHONE}`} className="doh-btn doh-btn--ghost">
            Pozovite {PHONE_LABEL}
          </a>
        </div>
      </div>

      <div className="doh-hazard" aria-hidden="true" />
    </section>
  );
}

export default DestroymentOfHousesHeroSection;
