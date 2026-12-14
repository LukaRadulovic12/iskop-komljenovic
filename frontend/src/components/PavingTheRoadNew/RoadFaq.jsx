import { useRef, useState } from "react";
import "./PavingTheRoadNew.css";
import { useGSAP, revealOnScroll } from "./gsap";
import { FAQ } from "../../data/pavingTheRoad";

/* NOVA SEKCIJA — „Česta pitanja“ (id="pitanja", poglavlje u donjoj traci) */
export default function RoadFaq() {
  const root = useRef(null);
  const [open, setOpen] = useState(0);

  useGSAP(
    () => {
      const reveal = revealOnScroll(root.current);
      return () => reveal.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="pitanja" className="pr pr--paper pr-faq" aria-labelledby="pr-faq-title">
      <div className="pr-wrap pr-faq-grid">
        <header className="pr-head">
          <p className="pr-eyebrow pr-rv">Česta pitanja</p>
          <h2 id="pr-faq-title" className="pr-title pr-rv">
            Pre nego što <em>pozovete.</em>
          </h2>
          <p className="pr-lead pr-rv">
            Najčešća pitanja o nasipanju puteva — odgovori iz prakse, bez okolišanja.
          </p>
        </header>

        <div className="pr-qa-list">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="pr-qa pr-rv" data-open={isOpen || undefined}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`pr-qa-${i}`}
                    id={`pr-qa-b-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="pr-qa-n">{String(i + 1).padStart(2, "0")}</span>
                    <span className="pr-qa-q">{f.q}</span>
                    <span className="pr-qa-ico" aria-hidden="true" />
                  </button>
                </h3>
                <div id={`pr-qa-${i}`} className="pr-qa-a" role="region" aria-labelledby={`pr-qa-b-${i}`}>
                  <div>
                    <p className="pr-text">{f.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
