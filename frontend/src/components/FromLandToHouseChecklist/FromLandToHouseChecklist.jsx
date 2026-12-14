import { useState } from "react";
import { Link } from "react-router-dom";
import { CHECKLIST, CONTACT } from "../../data/fromLandToHouse";
import { Arrow, Check, PhoneIcon } from "../FromLandToHouseShared/shared";
import useReveal from "../FromLandToHouseShared/useReveal";
import "./FromLandToHouseChecklist.css";

const message = (done, total) => {
  if (done === 0) return "Označite šta već imate — videćete koliko ste blizu početka.";
  if (done === total) return "Sve je spremno. Pozovite i dogovorimo obilazak placa.";
  if (done >= total - 2) return "Skoro ste spremni. Ono što fali rešavamo zajedno na obilasku.";
  return "Dobar početak. Pošaljite nam šta imate — ostalo vam objasnimo.";
};

/* 09 — Pre nego što krenemo: interaktivna lista */
export default function FromLandToHouseChecklist() {
  const ref = useReveal();
  const [checked, setChecked] = useState(() => CHECKLIST.map(() => false));
  const done = checked.filter(Boolean).length;
  const total = CHECKLIST.length;
  const pct = Math.round((done / total) * 100);

  const toggle = (i) =>
    setChecked((c) => c.map((v, j) => (j === i ? !v : v)));

  return (
    <section
      ref={ref}
      id="pre-pocetka"
      className="flh-section flh-ck"
      aria-labelledby="flh-ck-title"
    >
      <div className="flh-wrap flh-ck-grid">
        <div>
          <p className="flh-eyebrow flh-reveal">
            <b>09</b> Pre početka
          </p>
          <h2 id="flh-ck-title" className="flh-h2 flh-reveal" style={{ "--d": 1 }}>
            Šest stvari
            <br />
            <em>pre prvog zahvata.</em>
          </h2>
          <p className="flh-lead flh-reveal" style={{ "--d": 2 }}>
            Što je ovo spremnije, to je ponuda tačnija, a početak brži.
            Štiklirajte šta već imate.
          </p>

          <ul className="flh-ck-list">
            {CHECKLIST.map((c, i) => (
              <li key={c.title} className="flh-reveal" style={{ "--d": i % 3 }}>
                <label className={checked[i] ? "on" : ""}>
                  <input
                    type="checkbox"
                    checked={checked[i]}
                    onChange={() => toggle(i)}
                  />
                  <span className="box" aria-hidden="true">
                    <Check size={18} />
                  </span>
                  <span className="txt">
                    <b>{c.title}</b>
                    <small>{c.text}</small>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>

        <aside className="flh-ck-card flh-reveal" style={{ "--d": 2 }} aria-live="polite">
          <div
            className="flh-ck-gauge"
            style={{ "--p": pct }}
            role="img"
            aria-label={`Spremno ${done} od ${total}`}
          >
            <div className="flh-ck-gauge-in">
              <b>{pct}%</b>
              <small>
                {done} / {total} spremno
              </small>
            </div>
          </div>
          <p className="flh-ck-msg">{message(done, total)}</p>
          <div className="flh-ck-actions">
            <Link className="flh-btn flh-btn--y" to={CONTACT.contactHref}>
              Zakažite obilazak <Arrow />
            </Link>
            <a className="flh-btn flh-btn--line on-dark" href={`tel:${CONTACT.phone}`}>
              <PhoneIcon /> {CONTACT.phoneLabel}
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
