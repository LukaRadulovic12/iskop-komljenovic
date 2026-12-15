import { Link } from "react-router-dom";
import { CONTACT, PACKAGES } from "../../data/fromLandToHouse";
import { Arrow, Check } from "../FromLandToHouseShared/shared";
import useReveal from "../FromLandToHouseShared/useReveal";
import "./FromLandToHousePackages.css";

/* 07 — Paketi radova */
export default function FromLandToHousePackages() {
  const ref = useReveal();
  return (
    <section
      ref={ref}
      id="paketi"
      className="flh-section flh-pk flh-grid-bg"
      aria-labelledby="flh-pk-title"
    >
      <div className="flh-wrap">
        <header className="flh-head">
          <div>
            <p className="flh-eyebrow flh-reveal">
              <b>07</b> Paketi
            </p>
            <h2 id="flh-pk-title" className="flh-h2 flh-reveal" style={{ "--d": 1 }}>
              Uzmite deo puta
              <br />
              <em>ili ceo put.</em>
            </h2>
          </div>
          <p className="flh-lead flh-reveal" style={{ "--d": 2 }}>
            Tri najčešća obima posla. Svaki možemo da proširimo ili skratimo —
            cena zavisi od placa, pa je dobijate posle obilaska, crno na belo.
          </p>
        </header>

        <ol className="flh-pk-list">
          {PACKAGES.map((p, i) => (
            <li
              key={p.name}
              className={`flh-reveal ${p.featured ? "is-featured" : ""}`}
              style={{ "--d": i }}
            >
              {p.featured && <span className="flh-pk-badge">Najčešći izbor</span>}
              <span className="flh-pk-k">Paket {String(i + 1).padStart(2, "0")}</span>
              <h3>{p.name}</h3>
              <p className="flh-pk-for">{p.for}</p>
              <ul>
                {p.items.map((it) => (
                  <li key={it}>
                    <Check />
                    {it}
                  </li>
                ))}
              </ul>
              <Link
                className={`flh-btn ${p.featured ? "flh-btn--y" : "flh-btn--ink"}`}
                to={CONTACT.contactHref}
              >
                {p.cta} <Arrow />
              </Link>
            </li>
          ))}
        </ol>

        <p className="flh-pk-note flh-reveal">
          <span>Želite okvirnu cifru odmah?</span>
          <Link to="/cena-iskopa-temelja/">
            Izračunajte cenu iskopa temelja <Arrow size={16} />
          </Link>
        </p>
      </div>
    </section>
  );
}
