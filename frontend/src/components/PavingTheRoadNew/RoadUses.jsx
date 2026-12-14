import { useRef } from "react";
import "./PavingTheRoadNew.css";
import { gsap, useGSAP, MQ, revealOnScroll } from "./gsap";
import { USES } from "../../data/pavingTheRoad";

// Slike za kartice (zameni ih kad budu gotove prave/generisane slike)
// prave fotografije sa terena (assets/radovi/)
import imgKuca from "../../assets/radovi/staza-od-sljunka.jpg?w=520;820;1100&format=webp;jpg&as=picture";
import imgVikendica from "../../assets/radovi/nasut-put-uz-ogradu.jpg?w=520;820;1080&format=webp;jpg&as=picture";
import imgPlato from "../../assets/radovi/nasut-plato.jpg?w=520;820;1080&format=webp;jpg&as=picture";
import imgGradiliste from "../../assets/radovi/bager-prilaz-kuci.jpg?w=520;820;1100&format=webp;jpg&as=picture";

const IMAGES = { kuca: imgKuca, vikendica: imgVikendica, plato: imgPlato, gradiliste: imgGradiliste };
const ALTS = {
  kuca: "Staza od tucanika oko porodične kuće",
  vikendica: "Nasut put od tucanika uz ogradu",
  plato: "Nasut plato od tucanika ispred kuće",
  gradiliste: "Bager priprema podlogu za prilaz kući",
};

/* NOVA SEKCIJA — „Gde pravimo puteve“: četiri tipične primene, sa tipičnim merama. */
export default function RoadUses() {
  const root = useRef(null);

  useGSAP(
    () => {
      const reveal = revealOnScroll(root.current);
      // blagi paralaks slike unutar kartice (samo dekoracija)
      const mm = gsap.matchMedia();
      mm.add(MQ.desktop, () => {
        gsap.utils.toArray(".pr-use-media img").forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: "none",
              scrollTrigger: { trigger: img.closest(".pr-use"), start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });
      return () => {
        reveal.revert();
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="pr pr--paper" aria-labelledby="pr-uses-title">
      <div className="pr-wrap">
        <header className="pr-head pr-head--split">
          <div>
            <p className="pr-eyebrow pr-rv">Gde pravimo puteve</p>
            <h2 id="pr-uses-title" className="pr-title pr-rv">
              Od kapije do garaže, <em>od njive do kamenoloma.</em>
            </h2>
          </div>
          <p className="pr-lead pr-rv">
            Svaki put nosi drugačiji teret. Zato debljinu slojeva biramo prema tome ko će po njemu voziti — a ne napamet.
          </p>
        </header>

        <div className="pr-uses">
          {USES.map((u, i) => {
            const pic = IMAGES[u.key];
            return (
              <article key={u.key} className={`pr-use pr-rv${i === 0 ? " pr-use--wide" : ""}`}>
                <div className="pr-use-media">
                  <picture>
                    {Object.entries(pic.sources).map(([f, s]) => (
                      <source key={f} type={`image/${f}`} srcSet={s} sizes="(max-width: 900px) 100vw, 50vw" />
                    ))}
                    <img src={pic.img.src} width={pic.img.w} height={pic.img.h} alt={ALTS[u.key]} loading="lazy" decoding="async" />
                  </picture>
                  <span className="pr-use-num">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div className="pr-use-body">
                  <h3>{u.title}</h3>
                  <p className="pr-text">{u.text}</p>
                  <dl className="pr-use-spec">
                    {u.spec.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
