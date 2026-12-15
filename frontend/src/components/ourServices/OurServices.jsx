import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "./OurServices.css";

// vite-imagetools pri build-u pravi WebP + JPG u više veličina
import DestoyingHouse from "../../assets/radovi/rusenje-kuce-krov.jpg?w=400;800;1200&format=webp;jpg&as=picture";
import ExcavationOfFoundations from "../../assets/radovi/iskop-temelja-ograde.jpg?w=400;800;1200&format=webp;jpg&as=picture";
import DestroyingConcrete from "../../assets/radovi/mini-bager-cekic-beton.jpg?w=400;800;1200&format=webp;jpg&as=picture";
import PoolExcavation from "../../assets/radovi/iskop-bazena.jpg?w=400;800;1200&format=webp;jpg&as=picture";
import TruckDeliveryImage from "../../assets/radovi/kiper-man.jpg?w=400;800;1200&format=webp;jpg&as=picture";
import PavingRoadImage from "../../assets/radovi/nasut-put-uz-ogradu.jpg?w=400;800;1200&format=webp;jpg&as=picture";
import WellDrillingImage from "../../assets/radovi/busenje-bunara.jpg?w=400;800;1200;1600&format=webp;jpg&as=picture";
import ClearingAndLevelingImage from "../../assets/radovi/bager-ravnanje-placa.jpg?w=400;800;1200&format=webp;jpg&as=picture";
// slike iz assets/radovi/ su prave fotografije sa terena

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Prikazuje sliku u veličini koja odgovara ekranu.
function OptimizedImage({ picture, alt = "", sizes = "(max-width: 900px) 100vw, 50vw" }) {
  return (
    <picture style={{ display: "contents" }}>
      {Object.entries(picture.sources).map(([format, srcSet]) => (
        <source key={format} type={`image/${format}`} srcSet={srcSet} sizes={sizes} />
      ))}
      <img src={picture.img.src} alt={alt} loading="lazy" decoding="async" />
    </picture>
  );
}

const services = [
  {
    id: 1,
    title: "Rušenje objekata",
    image: DestoyingHouse,
    desc: "Rušenje starih objekata i priprema terena za nove projekte.",
    to: "/rusenje-kuca/",
  },
  {
    id: 2,
    title: "Iskop temelja",
    image: ExcavationOfFoundations,
    desc: "Iskop temelja za nove objekte i priprema terena za gradnju.",
    to: "/cena-iskopa-temelja/",
  },
  {
    id: 3,
    title: "Lupanje betona",
    image: DestroyingConcrete,
    desc: "Lupanje betona i priprema za nove projekte.",
    to: "/lupanje-betona/",
  },
  {
    id: 4,
    title: "Iskop bazena",
    image: PoolExcavation,
    desc: "Iskop bazena i priprema za zidanje betonskih bazena.",
    to: "/iskop-bazena/",
  },
  {
    id: 5,
    title: "Dovoz tucanika i peska",
    image: TruckDeliveryImage,
    desc: "Dovoz tucanika i peska za gradnju i održavanje.",
    to: "/prodaja-materijala/",
  },
  {
    id: 6,
    title: "Priprema za asfaltiranje",
    image: PavingRoadImage,
    desc: "Priprema terena za asfaltiranje.",
    to: "/nasipanje-puta/",
  },
  {
    id: 7,
    title: "Krčenje i ravnanje terena",
    image: ClearingAndLevelingImage,
    desc: "Krčenje i ravnanje terena za gradnju i održavanje.",
    to: "/zemljani-radovi/",
  },
  {
    id: 8,
    title: "Bušenje bunara",
    image: WellDrillingImage,
    desc: "Bušeni, kopani i upojni bunari — voda za kuću, baštu i navodnjavanje.",
    to: "/busenje-bunara/",
  },
];

function OurServices() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Naslov: reči izlaze odozdo
        gsap.from(".os-word", {
          yPercent: 110,
          duration: 1.1,
          ease: "power4.out",
          stagger: 0.1,
          scrollTrigger: { trigger: ".os-head", start: "top 80%", once: true },
        });
        gsap.from(".os-head-fade", {
          autoAlpha: 0,
          y: 30,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.12,
          delay: 0.3,
          scrollTrigger: { trigger: ".os-head", start: "top 80%", once: true },
        });
        // Žuta „hazard“ traka se razvlači
        gsap.from(".os-hazard", {
          scaleX: 0,
          duration: 1.4,
          ease: "power3.inOut",
          scrollTrigger: { trigger: ".os-head", start: "top 85%", once: true },
        });

        // Kartice: slika se otkriva, tekst izlazi redom
        gsap.utils.toArray(".os-card").forEach((card) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: card, start: "top 85%", once: true },
          });
          tl.from(card, {
            clipPath: "inset(100% 0% 0% 0%)",
            duration: 1.1,
            ease: "power4.inOut",
          })
            .from(card.querySelector("img"), { scale: 1.35, duration: 1.6, ease: "power3.out" }, 0)
            .from(
              card.querySelectorAll(".os-fade"),
              { autoAlpha: 0, y: 30, duration: 0.7, ease: "power3.out", stagger: 0.08 },
              0.45
            );
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="our-services-container" ref={root} aria-labelledby="os-title">
      <div className="os-hazard" aria-hidden="true" />

      <header className="os-head">
        <div className="os-head-left">
          <p className="os-kicker os-head-fade">Šta radimo</p>
          <h2 id="os-title" className="os-title">
            <span className="os-mask"><span className="os-word">Naše</span></span>{" "}
            <span className="os-mask"><span className="os-word os-yellow">usluge</span></span>
          </h2>
        </div>
        <div className="os-head-right">
          <p className="os-count os-head-fade">
            <span>{String(services.length).padStart(2, "0")}</span> usluga
          </p>
          <p className="os-lead os-head-fade">
            Od rušenja i iskopa do dovoza materijala i bušenja bunara — sve
            radimo sopstvenom mehanizacijom.
          </p>
          <Link to="/usluge-i-ponude/" className="os-all os-head-fade">
            Sve usluge i ponude <span aria-hidden="true">→</span>
          </Link>
        </div>
      </header>

      <ul className="os-grid">
        {services.map((s, i) => (
          <li key={s.id}>
            <Link to={s.to} className="os-card">
              <OptimizedImage
                picture={s.image}
                alt={s.title}
                sizes={i === services.length - 1 ? "100vw" : undefined}
              />
              <span className="os-num os-fade">{String(i + 1).padStart(2, "0")}</span>
              <div className="os-body">
                <h3 className="os-fade">{s.title}</h3>
                <p className="os-fade">{s.desc}</p>
                <span className="os-more os-fade">
                  Saznaj više <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default OurServices;
