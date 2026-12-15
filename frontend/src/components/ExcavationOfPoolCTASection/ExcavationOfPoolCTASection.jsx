import { Link } from "react-router-dom";
import "./ExcavationOfPoolCTASection.css";
import BackgroundImage from "../../assets/radovi/Photos-1-001 (2)/20260818_105358.jpg";

function ExcavationOfPoolCTASection() {
  return (
    <div id="excavation-of-pool-cta-section-container">
      <div id="excavation-of-pool-cta-section-text-container">
        <h1>KONTAKTIRAJTE NAS ZA BESPLATNU PROCENU ISKOPA BAZENA</h1>
        {/* Link izgleda isto kao ranije dugme (isti CSS) */}
        <Link to="/kontakt/" className="excavation-of-pool-cta-button">
          Kontaktirajte nas
        </Link>
      </div>
      <div id="excavation-of-pool-cta-section-background-image-container">
        <img src={BackgroundImage} alt="Iskop jame za bazen" loading="lazy" />
      </div>
    </div>
  );
}

export default ExcavationOfPoolCTASection;
