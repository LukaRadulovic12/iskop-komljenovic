import "./GalleryHeroSection.css";
import HeroVideo from "../../assets/videos/galerija-pozadina.mp4";
import HeroPoster from "../../assets/radovi/temelj-iskop-tampon.jpg?w=1600&format=webp"; // vidi se dok se video učitava
import StatsCounter from "../StatsCounter/StatsCounter";

function GalleryHeroSection() {
  return (
    <div id="gallery-hero-section-container">
      <div id="gallery-hero-section-text-container">
        <h1>GALERIJA NAŠIH PROJEKATA</h1>
        <p>Pregledajte naše projekte i radove koje smo realizovali.</p>

        {/* brojač preko videa */}
        <StatsCounter compact />
      </div>
      <div id="gallery-hero-section-video-container">
        <video autoPlay muted loop playsInline poster={HeroPoster}>
          <source src={HeroVideo} type="video/mp4" />
        </video>
      </div>
      <div id="gallery-hero-section-background-overlay-container"></div>
    </div>
  );
}

export default GalleryHeroSection;
