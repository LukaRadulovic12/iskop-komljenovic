import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { CONTACT, FAQ } from "../../data/fromLandToHouse";
import { Arrow } from "../FromLandToHouseShared/shared";
import useReveal from "../FromLandToHouseShared/useReveal";
import "./FromLandToHouseFaq.css";

/* 10 — Česta pitanja */
export default function FromLandToHouseFaq() {
  const ref = useReveal();
  const uid = useId();
  const [open, setOpen] = useState(0);

  return (
    <section
      ref={ref}
      id="pitanja"
      className="flh-section flh-section--sand flh-fq"
      aria-labelledby="flh-fq-title"
    >
      <div className="flh-wrap flh-fq-grid">
        <div className="flh-fq-side">
          <p className="flh-eyebrow flh-reveal">
            <b>10</b> Pitanja
          </p>
          <h2 id="flh-fq-title" className="flh-h2 flh-reveal" style={{ "--d": 1 }}>
            Pitate
            <br />
            <em>pre kopanja.</em>
          </h2>
          <p className="flh-lead flh-reveal" style={{ "--d": 2 }}>
            Najčešća pitanja koja dobijamo pre prvog obilaska placa. Ako vaše
            nije tu — pozovite, odgovor je kraći od poziva.
          </p>
          <Link className="flh-btn flh-btn--ink flh-reveal" style={{ "--d": 3 }} to={CONTACT.contactHref}>
            Postavite pitanje <Arrow />
          </Link>
        </div>

        <ul className="flh-fq-list">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            const qid = `${uid}-q${i}`;
            const aid = `${uid}-a${i}`;
            return (
              <li key={f.q} className={`flh-reveal ${isOpen ? "open" : ""}`} style={{ "--d": i % 3 }}>
                <h3>
                  <button
                    id={qid}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={aid}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="n">{String(i + 1).padStart(2, "0")}</span>
                    <span className="q">{f.q}</span>
                    <span className="pm" aria-hidden="true" />
                  </button>
                </h3>
                <div id={aid} role="region" aria-labelledby={qid} className="flh-fq-a">
                  <div>
                    <p>{f.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
