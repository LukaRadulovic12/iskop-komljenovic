import "./InfiniteCarousel.css";
// Prave slike sa terena (src/assets/radovi/)
import imgPut from "../../assets/radovi/nasut-put-uz-ogradu.jpg?w=900&format=webp";
import imgTampon from "../../assets/radovi/tampon-ispred-kuce.jpg?w=900&format=webp";
import imgTemelj from "../../assets/radovi/iskop-temelja-ograde.jpg?w=900&format=webp";
import imgStaza from "../../assets/radovi/staza-od-sljunka.jpg?w=900&format=webp";
import imgKamioni from "../../assets/radovi/kamioni-i-bager.jpg?w=900&format=webp";
import imgPlato from "../../assets/radovi/nasut-plato.jpg?w=900&format=webp";
import imgJama from "../../assets/radovi/okrugla-jama.jpg?w=900&format=webp";
import imgPrilaz from "../../assets/radovi/bager-prilaz-kuci.jpg?w=900&format=webp";
import imgKanal from "../../assets/radovi/kanal-kroz-plac.jpg?w=900&format=webp";

const items = [
  { src: imgPut, alt: "Nasut put uz ogradu" },
  { src: imgTampon, alt: "Tamponski sloj ispred nove kuće" },
  { src: imgTemelj, alt: "Iskop temelja za ogradu" },
  { src: imgStaza, alt: "Staza od šljunka oko kuće" },
  { src: imgKamioni, alt: "Kamioni i bager na putu do gradilišta" },
  { src: imgPlato, alt: "Nasut plato za parking" },
  { src: imgJama, alt: "Iskop okrugle jame" },
  { src: imgPrilaz, alt: "Priprema prilaza kući" },
  { src: imgKanal, alt: "Kanal kroz plac" },
];

function InfiniteCarousel() {
  return (
    <div className="carousel">
      <div className="carousel-track">
        {[...items, ...items].map((item, index) => (
          <div
            className="carousel-item"
            key={index}
            aria-hidden={index >= items.length ? "true" : undefined}
          >
            <img
              src={item.src}
              alt={index >= items.length ? "" : item.alt}
              loading="lazy"
              decoding="async"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default InfiniteCarousel;
