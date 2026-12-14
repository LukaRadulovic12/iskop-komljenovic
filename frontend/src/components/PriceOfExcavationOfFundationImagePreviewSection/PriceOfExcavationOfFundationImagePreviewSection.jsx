import "./PriceOfExcavationOfFundationImagePreviewSection.css";
import MainVideoOfExcavation from "../../assets/videos/iskop-temelja-pozadina.mp4";
import MainVideoPoster from "../../assets/radovi/posteri/iskop-temelja-ograde.jpg?w=1600&format=webp"; // vidi se dok se video učitava

function PriceOfExcavationOfFundationImagePreviewSection() {
  return (
    <div id="price-of-excavation-of-fundation-image-preview-section-container">
      <div id="price-of-excavation-of-fundation-image-preview-section-text-container">
        <h2>PREGLED SLIKA ISKOPANIH TEMELJA</h2>
        <p>Ovde možete pregledati video iskopanih temelja.</p>
      </div>
      <div id="price-of-excavation-of-fundation-image-preview-section-video-container">
        <video autoPlay loop muted playsInline poster={MainVideoPoster}>
          <source src={MainVideoOfExcavation} type="video/mp4" />
        </video>
      </div>
      <div id="price-of-excavation-of-fundation-image-preview-section-content-container">
        <button>
          <h2>00 UKRATKO</h2>
        </button>
        <button>
          <h2>01 KAKO SE RAČUNA CENA</h2>
        </button>
        <button>
          <h2>02 OKVIRNE CENE</h2>
        </button>
        <button>
          <h2>03 PRIMER KUĆA 10 x 12 M</h2>
        </button>
        <button>
          <h2>04 OD ČEGA ZAVISI CENA</h2>
        </button>
        <button>
          <h2>05 ŠTA NIJE U CENI</h2>
        </button>
        <button>
          <h2>06 KAKO DA PLATITE MANJE</h2>
        </button>
        <button>
          <h2>07 KALKULATOR CENE</h2>
        </button>
        <button>
          <h2>08 ČESTA PITANJA</h2>
        </button>
      </div>
    </div>
  );
}

export default PriceOfExcavationOfFundationImagePreviewSection;
