import { useState } from "react";
import { Link } from "react-router-dom";
import "../HomeShared/HomeShared.css";
import "./HomePriceFinder.css";
import useHomeReveal from "../HomeShared/useHomeReveal";

// Vrsta posla → od čega zavisi cena + gde se računa
const POSLOVI = [
  {
    id: "temelj",
    naziv: "Iskop temelja",
    zavisi: ["Kubikaža i dubina iskopa", "Vrsta tla i pristup placu", "Odvoz zemlje i udaljenost deponije"],
    link: "/cena-iskopa-temelja/",
    cta: "Izračunajte cenu iskopa",
    alat: "Kalkulator",
  },
  {
    id: "rusenje",
    naziv: "Rušenje objekta",
    zavisi: ["Veličina i materijal objekta", "Odvoz i razvrstavanje šuta", "Blizina susednih objekata"],
    link: "/rusenje-kuca/",
    cta: "Pošaljite slike za procenu",
    alat: "Procena po slikama",
  },
  {
    id: "put",
    naziv: "Nasipanje puta",
    zavisi: ["Dužina i širina puta", "Debljina tampona", "Valjanje i nabijanje"],
    link: "/nasipanje-puta/",
    cta: "Pogledajte nasipanje puta",
    alat: "Usluga",
  },
  {
    id: "bunar",
    naziv: "Bušenje bunara",
    zavisi: ["Dubina do vode (cena po metru)", "Vrsta tla", "Prečnik i vrsta cevi"],
    link: "/busenje-bunara/",
    cta: "Pogledajte bušenje bunara",
    alat: "Usluga",
  },
  {
    id: "materijal",
    naziv: "Šljunak, pesak, tucanik",
    zavisi: ["Vrsta i frakcija materijala", "Količina u tonama ili kubicima", "Lokacija istovara"],
    link: "/prodaja-materijala/",
    cta: "Pogledajte materijale",
    alat: "Prodaja materijala",
  },
  {
    id: "kuca",
    naziv: "Svi radovi za kuću",
    zavisi: ["Iskop, odvoz i tampon", "Rovovi za instalacije", "Zatrpavanje i ravnanje dvorišta"],
    link: "/od-placa-do-kuce/",
    cta: "Od placa do kuće",
    alat: "Ceo put",
  },
  {
    id: "ostalo",
    naziv: "Nešto drugo",
    zavisi: ["Vrsta posla i mašine", "Trajanje radova", "Lokacija"],
    link: "/cenovnik-i-ponude/",
    cta: "Pogledajte cenovnik",
    alat: "Cenovnik",
  },
];

/* NOVA SEKCIJA (početna) — Koliko košta vaš posao */
function HomePriceFinder() {
  const ref = useHomeReveal();
  const [izbor, setIzbor] = useState(POSLOVI[0].id);
  const posao = POSLOVI.find((p) => p.id === izbor);

  return (
    <section ref={ref} className="hm hm--alt hm-price" aria-labelledby="hm-price-title">
      <div className="hm-wrap hm-price-grid">
        <div>
          <p className="hm-eyebrow hm-reveal">Cena</p>
          <h2 id="hm-price-title" className="hm-title hm-reveal" style={{ "--d": 1 }}>
            Koliko košta <em>vaš posao?</em>
          </h2>
          <p className="hm-lead hm-reveal" style={{ "--d": 2 }}>
            Izaberite šta vam treba — pokazaćemo od čega zavisi cena i gde
            možete odmah da je proverite.
          </p>

          <div className="hm-chips hm-price-chips hm-reveal" style={{ "--d": 3 }} role="radiogroup" aria-label="Vrsta posla">
            {POSLOVI.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={izbor === p.id}
                onClick={() => setIzbor(p.id)}
              >
                {p.naziv}
              </button>
            ))}
          </div>
        </div>

        <div className="hm-price-card hm-reveal" style={{ "--d": 2 }} aria-live="polite">
          <div className="hm-price-card-in" key={posao.id}>
            <span className="hm-price-tag">{posao.alat}</span>
            <h3>{posao.naziv}</h3>
            <p className="hm-price-sub">Cena zavisi od:</p>
            <ul>
              {posao.zavisi.map((z) => (
                <li key={z}>{z}</li>
              ))}
            </ul>
            <Link className="hm-btn hm-btn--dark" to={posao.link}>
              {posao.cta} <span aria-hidden="true">→</span>
            </Link>
            <p className="hm-price-note">Obilazak terena i ponuda su besplatni.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomePriceFinder;
