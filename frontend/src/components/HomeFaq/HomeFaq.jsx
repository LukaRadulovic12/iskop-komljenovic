import { useId, useState } from "react";
import "../HomeShared/HomeShared.css";
import "./HomeFaq.css";
import useHomeReveal from "../HomeShared/useHomeReveal";

// Najčešća pitanja pre prvog poziva
const PITANJA = [
  {
    q: "Da li je procena besplatna?",
    a: "Da. Dolazimo na teren, gledamo obim posla i pristup za mašine, i dajemo pismenu ponudu — bez obaveze.",
  },
  {
    q: "Koliko brzo možete da počnete?",
    a: "Zavisi od sezone i veličine posla. Datum početka upisujemo u ponudu, pa unapred znate kada stižemo.",
  },
  {
    q: "Da li odvozite zemlju i šut?",
    a: "Da, sopstvenim kiperima. Višak zemlje i šut odvozimo na deponiju, a deo zemlje može da ostane na placu za kasnije nasipanje.",
  },
  {
    q: "Šta ako je plac uzak ili u gradu?",
    a: "Imamo i mini bager koji prolazi kroz uske kapije. Dolazak kamiona planiramo tako da što manje ometamo ulicu i komšije.",
  },
  {
    q: "Da li bušite i bunare?",
    a: "Da — bušene bunare za vodu, kopane bunare sa betonskim prstenovima i upojne bunare za kišnicu. Više na stranici Bušenje bunara.",
  },
  {
    q: "Da li prodajete i dovozite materijal?",
    a: "Da — šljunak, pesak, tucanik i tampon dovozimo na adresu. Pogledajte stranicu Prodaja materijala.",
  },
  {
    q: "Ko je odgovoran ako se nešto ošteti?",
    a: "Pre početka proveravamo gde prolaze instalacije i dogovaramo sve detalje. Svaku promenu plana prvo dogovaramo sa vama.",
  },
];

/* NOVA SEKCIJA (početna) — Česta pitanja */
function HomeFaq() {
  const ref = useHomeReveal();
  const uid = useId();
  const [open, setOpen] = useState(0);

  return (
    <section ref={ref} className="hm hm--alt hm-faq" aria-labelledby="hm-faq-title">
      <div className="hm-wrap hm-faq-grid">
        <header>
          <p className="hm-eyebrow hm-reveal">Pitanja</p>
          <h2 id="hm-faq-title" className="hm-title hm-reveal" style={{ "--d": 1 }}>
            Česta <em>pitanja</em>
          </h2>
          <p className="hm-lead hm-reveal" style={{ "--d": 2 }}>
            Odgovori na ono što nas najčešće pitaju pre prvog dolaska na teren.
          </p>
        </header>

        <ul className="hm-faq-list">
          {PITANJA.map((p, i) => {
            const isOpen = open === i;
            return (
              <li key={p.q} className={`hm-reveal ${isOpen ? "open" : ""}`} style={{ "--d": i % 3 }}>
                <h3>
                  <button
                    type="button"
                    id={`${uid}-q${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`${uid}-a${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span>{p.q}</span>
                    <i aria-hidden="true" />
                  </button>
                </h3>
                <div
                  id={`${uid}-a${i}`}
                  role="region"
                  aria-labelledby={`${uid}-q${i}`}
                  className="hm-faq-a"
                >
                  <div>
                    <p>{p.a}</p>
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

export default HomeFaq;
