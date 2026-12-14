import "./ExcavationOfPoolHeroSection.css";
import BackgroundVideo from "../../assets/radovi/Photos-1-001 (3)/20260728_162705.mp4";
import BackgroundVideo2 from "../../assets/radovi/Photos-1-001 (2)/20260818_105152.mp4";
// poster = slika koja se vidi dok se video učitava (fotografije sa istog terena)
import Poster1 from "../../assets/radovi/iskop-bazena.jpg?w=1000&format=webp";
import Poster2 from "../../assets/radovi/Photos-1-001 (2)/20260818_105358.jpg?w=1000&format=webp";

function ExcavationOfPoolHeroSection() {
  return (
    <div id="excavation-of-pool-hero-section-container">
      <h2> ----- ISKOP KOMLJENOVIĆ ----- </h2>
      <h1>
        SAZNAJTE VIŠE O <span>ISKOPU BAZENA I CELOM PROCESU ISKOPA </span>
      </h1>
      <div id="excavation-of-pool-hero-section-background-media-container">
        <div id="excavation-of-pool-hero-section-background-video-container">
          <video src={BackgroundVideo} poster={Poster1} autoPlay loop muted playsInline>
            <source src={BackgroundVideo} type="video/mp4" />
          </video>
        </div>
        <div id="excavation-of-pool-hero-section-background-video-container-2">
            <video src={BackgroundVideo2} poster={Poster2} autoPlay loop muted playsInline>
            <source src={BackgroundVideo2} type="video/mp4" />
          </video>
        </div>
      </div>
    </div>
  );
}

export default ExcavationOfPoolHeroSection;
