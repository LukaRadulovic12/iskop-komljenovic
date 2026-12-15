import "./ContactHeroSection.css";
import BackgroundImage from "../../assets/radovi/mini-bager-kopa-jamu.jpg?w=1920&format=webp";
import BackgroundImageSet from "../../assets/radovi/mini-bager-kopa-jamu.jpg?w=800;1280;1920&format=webp&as=srcset";
import { PHONE, PHONE_LABEL } from "../../data/contact";

/* Naslov stranice Kontakt. Kartice (telefon, poruke, mejl, adresa)
   su posebna, velika sekcija ispod — vidi pages/Contact/Contact.jsx */
function ContactHeroSection() {
  return (
    <div id="contact-hero-section-container">
      <div id="contact-hero-section-background-image-container">
        <img src={BackgroundImage} srcSet={BackgroundImageSet} sizes="100vw" alt="" fetchPriority="high" />
      </div>
      <div id="contact-hero-section-background-overlay-container"></div>
      <div id="contact-hero-section-text-container">
        <h1>KONTAKTIRAJTE NAS I DOGOVORITE TERMIN</h1>
        <p>Kontaktirajte nas i recite gde želite da kopamo.</p>
        <a id="contact-hero-section-call" href={`tel:${PHONE}`}>
          Pozovite {PHONE_LABEL}
        </a>
      </div>
    </div>
  );
}

export default ContactHeroSection;
