import "./SellingMaterialsHeroSection.css";
// Prave slike sa terena (src/assets/radovi/)
import BackgroundImage from "../../assets/radovi/kiper-man.jpg?w=1920&format=webp";
import imgKiper from "../../assets/radovi/kiper-man.jpg?w=800&format=webp";
import imgTampon from "../../assets/radovi/temelj-tampon-vibro-ploca.jpg?w=800&format=webp";
import imgPrilaz from "../../assets/radovi/vibro-ploca-prilaz.jpg?w=800&format=webp";
import imgKamioni from "../../assets/radovi/kamioni-na-ulici.jpg?w=800&format=webp";

const GRID = [
  { src: imgKiper, alt: "Naš kiper kamion MAN" },
  { src: imgTampon, alt: "Tampon razastrt i nabijen u temelju" },
  { src: imgPrilaz, alt: "Nabijanje tucanika vibro pločom na prilazu" },
  { src: imgKamioni, alt: "Naši kamioni spremni za dovoz materijala" },
];

function SellingMaterialsHeroSection() {
  return (
    <div id="selling-materials-hero-section-container">
      <div id="selling-materials-hero-section-text-container">
        <h1>PESAK, SLJUNAK I TUCANIK, DOVEZEN NA <span>VAŠ PLAC</span></h1>
      </div>
      <div id="selling-materials-hero-section-grid-container">
        <div id="selling-materials-hero-section-grid-container-wrapper">
          {GRID.map((g) => (
            <div key={g.alt} className="selling-materials-hero-section-grid-element">
              <img src={g.src} alt={g.alt} loading="lazy" decoding="async" />
            </div>
          ))}
        </div>
      </div>
      <div id="selling-materials-hero-section-background-image-container">
        <img src={BackgroundImage} alt="" fetchpriority="high" />
      </div>
      <div id="selling-materials-hero-section-background-overlay-container"></div>
    </div>
  );
}

export default SellingMaterialsHeroSection;
