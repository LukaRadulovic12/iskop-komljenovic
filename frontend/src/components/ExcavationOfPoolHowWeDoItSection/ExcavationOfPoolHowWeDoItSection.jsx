import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ExcavationOfPoolHowWeDoitMarqee from "../ExcavationOfPoolHowWeDoitMarqee/ExcavationOfPoolHowWeDoitMarqee";
import "./ExcavationOfPoolHowWeDoItSection.css";
import ExcavationOfPoolImage1 from "../../assets/radovi/Photos-1-001 (2)/20260818_105358.jpg";
import ExcavationOfPoolImage2 from "../../assets/radovi/Photos-1-001 (2)/20261030_124327.jpg";
import ExcavationOfPoolImage3 from "../../assets/radovi/Photos-1-001 (2)/IMG-20260703-WA0002.jpg";
import ExcavationOfPoolImage4 from "../../assets/radovi/Photos-1-001 (2)/IMG-b2bb66b6e0cb481dfa362d6a0747c438-V.jpg";
import ExcavationOfPoolImage5 from "../../assets/radovi/Photos-1-001 (2)/IMG-956db6b35f06df6c96837e9de4e287da-V.jpg";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEPS = [
  {
    img: ExcavationOfPoolImage1,
    title: "Razgledanje prostora i davanje ponude",
    text: "Prilikom razgledanja prostora, naši stručnjaci procenjuju sve aspekte projekta i daju preciznu ponudu.",
  },
  {
    img: ExcavationOfPoolImage2,
    title: "Planiranje i priprema",
    text: "Nakon razgledanja prostora, naši stručnjaci planiraju sve faze projekta i pripremaju potrebnu dokumentaciju.",
  },
  {
    img: ExcavationOfPoolImage3,
    title: "Izvođenje radova",
    text: "Naši stručnjaci pažljivo izvode sve radove prema planu, vodeći računa o kvalitetu i sigurnosti.",
  },
  {
    img: ExcavationOfPoolImage4,
    title: "Kontrola kvaliteta",
    text: "Tokom izvođenja radova, vršimo stalnu kontrolu kvaliteta kako bismo osigurali najbolje rezultate.",
  },
  {
    img: ExcavationOfPoolImage5,
    title: "Završni radovi i predaja",
    text: "Nakon završetka radova, vršimo završne radove i predajemo projekat klijentima uz sve potrebne upute.",
  },
];

function ExcavationOfPoolHowWeDoItSection() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Naslov: reči izlaze odozdo jedna za drugom
        gsap.from(".eop-hw-word", {
          yPercent: 110,
          duration: 1,
          ease: "power4.out",
          stagger: 0.08,
          scrollTrigger: { trigger: ".eop-hw-head", start: "top 80%", once: true },
        });
        gsap.from(".eop-hw-lead", {
          autoAlpha: 0,
          y: 24,
          duration: 0.9,
          delay: 0.4,
          ease: "power3.out",
          scrollTrigger: { trigger: ".eop-hw-head", start: "top 80%", once: true },
        });

        // Linija napretka prati skrol kroz korake
        gsap.fromTo(
          ".eop-hw-line-fill",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".eop-hw-steps",
              start: "top 60%",
              end: "bottom 60%",
              scrub: 0.5,
            },
          }
        );

        gsap.utils.toArray(".eop-hw-step").forEach((step) => {
          const media = step.querySelector(".eop-hw-media");
          const img = step.querySelector("img");
          const parts = step.querySelectorAll(".eop-hw-reveal");
          const dot = step.querySelector(".eop-hw-dot");

          const tl = gsap.timeline({
            scrollTrigger: { trigger: step, start: "top 75%", once: true },
          });
          tl.from(media, {
            clipPath: "inset(100% 0% 0% 0%)",
            duration: 1.2,
            ease: "power4.inOut",
          })
            .from(img, { scale: 1.3, duration: 1.6, ease: "power3.out" }, 0)
            .from(dot, { scale: 0, duration: 0.5, ease: "back.out(3)" }, 0.2)
            .from(
              parts,
              { autoAlpha: 0, y: 40, duration: 0.8, ease: "power3.out", stagger: 0.12 },
              0.35
            );

          // Blagi paralaks slike dok se skroluje
          gsap.fromTo(
            img,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: "none",
              scrollTrigger: { trigger: step, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });
      });

      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="excavation-of-pool-how-we-do-it-section-container" ref={root}>
      <ExcavationOfPoolHowWeDoitMarqee />

      <header className="eop-hw-head">
        <p className="eop-hw-kicker">
          <span className="eop-hw-mask"><span className="eop-hw-word">Proces rada</span></span>
        </p>
        <h2 className="eop-hw-title">
          {["Pogledajte", "naše radove"].map((w) => (
            <span className="eop-hw-mask" key={w}>
              <span className="eop-hw-word">{w}</span>
            </span>
          ))}
          <span className="eop-hw-mask">
            <span className="eop-hw-word eop-hw-accent">i naš način poslovanja</span>
          </span>
        </h2>
        <p className="eop-hw-lead">
          Od prvog obilaska terena do predaje gotove jame za bazen — pet koraka,
          jasno dogovorenih i odrađenih bez iznenađenja.
        </p>
      </header>

      <div className="eop-hw-steps">
        <div className="eop-hw-line" aria-hidden="true">
          <div className="eop-hw-line-fill" />
        </div>
        <ol className="eop-hw-list">
        {STEPS.map((s, i) => (
          <li className={`eop-hw-step ${i % 2 ? "is-flipped" : ""}`} key={s.title}>
            <span className="eop-hw-dot" aria-hidden="true" />
            <div className="eop-hw-media">
              <img src={s.img} alt={s.title} loading="lazy" />
            </div>
            <div className="eop-hw-body">
              <span className="eop-hw-num eop-hw-reveal">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="eop-hw-reveal">{s.title}</h3>
              <p className="eop-hw-reveal">{s.text}</p>
            </div>
          </li>
        ))}
        </ol>
      </div>
    </section>
  );
}

export default ExcavationOfPoolHowWeDoItSection;
