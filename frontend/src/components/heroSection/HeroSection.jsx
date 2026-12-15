import { useEffect, useRef, useState } from "react";
import "./HeroSection.css";
import { PHONE, PHONE_LABEL } from "../../data/contact";

/* ==========================================================================
   SLIKA U HERU — OVDE MENJAŠ SLIKU.
   1) Ubaci svoju sliku u  src/assets/radovi/  (npr. hero.jpg, što veća — 2000px+)
   2) Promeni ime fajla u liniji ispod (samo deo pre znaka „?“)
   3) Promeni HERO_ALT da opisuje šta je na slici
   Ostatak (WebP, više veličina) Vite uradi sam.
   ========================================================================== */
import HeroImage from "../../assets/radovi/kamioni-i-bager.jpg?w=800;1200;1600&format=webp;jpg&as=picture";
const HERO_ALT = "Naši kamioni kiperi sa bagerima na putu do gradilišta";
const HERO_POTPIS = "Naša mehanizacija"; // mali natpis u uglu slike

// Tekst pišeš normalno, CSS ga pretvara u VELIKA SLOVA.
const STATISTIKA = [
  { broj: 20, dodatak: "", tekst: "godina iskustva" },
  { broj: 1000, dodatak: "+", tekst: "zadovoljnih klijenata" },
  { broj: 500, dodatak: "+", tekst: "završenih puteva" },
];

const USLUGE = [
  "Rušenje objekata",
  "Iskop temelja",
  "Lupanje betona",
  "Iskop bazena",
  "Bušenje bunara",
  "Dovoz tucanika i peska",
  "Priprema za asfaltiranje",
];

// Broj koji se „odbroji“ od 0 do cilja kad se stranica otvori
function Brojac({ cilj, dodatak, kasnjenje = 0 }) {
  const [vrednost, setVrednost] = useState(cilj);
  const pokrenuto = useRef(false);

  useEffect(() => {
    if (pokrenuto.current) return;
    pokrenuto.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf;
    let start;
    const trajanje = 1800;
    const korak = (t) => {
      if (start === undefined) start = t + kasnjenje;
      const p = Math.min(Math.max((t - start) / trajanje, 0), 1);
      const ease = 1 - Math.pow(1 - p, 4);
      setVrednost(Math.round(cilj * ease));
      if (p < 1) raf = requestAnimationFrame(korak);
    };
    raf = requestAnimationFrame(korak);
    return () => cancelAnimationFrame(raf);
  }, [cilj, kasnjenje]);

  return (
    <>
      {vrednost}
      {dodatak && <span className="hero-stat-plus">{dodatak}</span>}
    </>
  );
}

function TrakaGrupa(props) {
  return (
    <ul className="hero-traka-grupa" {...props}>
      {USLUGE.map((usluga) => (
        <li key={usluga}>{usluga}</li>
      ))}
    </ul>
  );
}

function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-naslov">
      <div className="hero-slika">
        <picture style={{ display: "contents" }}>
          {Object.entries(HeroImage.sources).map(([format, srcSet]) => (
            <source key={format} type={`image/${format}`} srcSet={srcSet} sizes="100vw" />
          ))}
          <img
            src={HeroImage.img.src}
            width={HeroImage.img.w}
            height={HeroImage.img.h}
            alt={HERO_ALT}
            fetchPriority="high"
          />
        </picture>
      </div>
      <div className="hero-overlay" aria-hidden="true" />
      <div className="hero-zrno" aria-hidden="true" />

      {/* tanki okvir i oznake u uglovima — samo dekor */}
      <div className="hero-okvir" aria-hidden="true">
        <span className="ugao ugao--gl" />
        <span className="ugao ugao--gd" />
        <span className="ugao ugao--dl" />
        <span className="ugao ugao--dd" />
      </div>

      <div className="hero-sadrzaj">
        {/* Samo JEDAN h1 na stranici — Google ga čita kao glavnu temu */}
        <h1 id="hero-naslov" className="hero-naslov">
          <span className="hero-naslov-ime hero-ulaz" style={{ "--k": 0 }}>
            Iskop Komljenović
          </span>
          <span className="hero-naslov-podnaslov">
            <span className="hero-red hero-ulaz" style={{ "--k": 1 }}>
              Eksperti u oblasti
            </span>{" "}
            <span className="hero-red hero-ulaz" style={{ "--k": 2 }}>
              preuređenja dvorišta
            </span>{" "}
            <span className="hero-red hero-ulaz" style={{ "--k": 3 }}>
              <em>po vašoj meri</em> u Beogradu
            </span>{" "}
            <span className="hero-red hero-ulaz" style={{ "--k": 4 }}>
              i okolini
            </span>
          </span>
        </h1>

        <div className="hero-akcije hero-ulaz" style={{ "--k": 5 }}>
          {/* Promeni href: npr. "/kontakt/" ili "tel:+381601234567" */}
          <a href="#kontakt" className="hero-cta">
            <span>Zakažite besplatnu procenu</span>
            <span className="hero-cta-krug" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </a>
          <a href={`tel:${PHONE}`} className="hero-telefon">
            <small>ili pozovite</small>
            <b>{PHONE_LABEL}</b>
          </a>
        </div>
      </div>

      <div className="hero-dno">
        <ul className="hero-statistika hero-ulaz" style={{ "--k": 6 }}>
          {STATISTIKA.map(({ broj, dodatak, tekst }, i) => (
            <li key={tekst}>
              <strong>
                <Brojac cilj={broj} dodatak={dodatak} kasnjenje={700 + i * 150} />
              </strong>
              <span>{tekst}</span>
            </li>
          ))}
        </ul>

        <p className="hero-potpis hero-ulaz" style={{ "--k": 7 }} aria-hidden="true">
          <span className="hero-potpis-crta" />
          {HERO_POTPIS}
        </p>
      </div>

      {/* Traka sa uslugama: druga grupa je kopija da bi krug bio bez prekida */}
      <div className="hero-traka">
        <div className="hero-traka-track">
          <TrakaGrupa />
          <TrakaGrupa aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
