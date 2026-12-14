import { Link } from "react-router-dom";
import "../HomeShared/HomeShared.css";
import "./HomeServiceArea.css";
import useHomeReveal from "../HomeShared/useHomeReveal";
import { CONTACT_PAGE, PHONE, PHONE_LABEL } from "../../data/contact";
import { OPSTINE } from "../../data/serviceArea"; // lista se menja tamo


/* NOVA SEKCIJA (početna) — Gde radimo */
function HomeServiceArea() {
  const ref = useHomeReveal();
  return (
    <section ref={ref} className="hm hm-area" aria-labelledby="hm-area-title">
      <div className="hm-wrap hm-area-grid">
        <div>
          <p className="hm-eyebrow hm-reveal">Gde radimo</p>
          <h2 id="hm-area-title" className="hm-title hm-reveal" style={{ "--d": 1 }}>
            Beograd <em>i okolina</em>
          </h2>
          <p className="hm-lead hm-reveal" style={{ "--d": 2 }}>
            Radimo u beogradskim opštinama i okolini — od uskih gradskih
            placeva do velikih površina. Za lokacije van liste pozovite,
            dogovaramo.
          </p>

          <ul className="hm-area-list hm-reveal" style={{ "--d": 3 }}>
            {OPSTINE.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>

          <div className="hm-area-ctas hm-reveal" style={{ "--d": 4 }}>
            <a className="hm-btn hm-btn--red" href={`tel:${PHONE}`}>
              Pozovite {PHONE_LABEL}
            </a>
            <Link className="hm-btn hm-btn--line" to={CONTACT_PAGE}>
              Mapa i kontakt
            </Link>
          </div>
        </div>

        {/* „radar“ prikaz područja — dekorativan, tekst iznad je ono što se čita */}
        <div className="hm-area-radar hm-reveal" style={{ "--d": 2 }} aria-hidden="true">
          <span className="ring r3"><em>Okolina</em></span>
          <span className="ring r2"><em>Prigradske opštine</em></span>
          <span className="ring r1"><em>Grad</em></span>
          <span className="sweep" />
          <span className="core">
            <b>BG</b>
          </span>
          <i className="dot d1" />
          <i className="dot d2" />
          <i className="dot d3" />
          <i className="dot d4" />
          <i className="dot d5" />
        </div>
      </div>
    </section>
  );
}

export default HomeServiceArea;
