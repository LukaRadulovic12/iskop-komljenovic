import { Link } from "react-router-dom";
import { PHONE, PHONE_LABEL } from "../../data/contact";
import "./NotFound.css";

/* Stranica za pogrešne linkove (Google je ne indeksira — vidi RouteSeo) */
function NotFound() {
  return (
    <section className="nf">
      <p className="nf-code">404</p>
      <h1>Ova stranica ne postoji.</h1>
      <p className="nf-lead">Možda je link pogrešno prepisan. Evo gde možete dalje:</p>
      <ul className="nf-links">
        <li><Link to="/">Početna</Link></li>
        <li><Link to="/usluge-i-ponude/">Usluge</Link></li>
        <li><Link to="/cenovnik-i-ponude/">Cenovnik</Link></li>
        <li><Link to="/kontakt/">Kontakt</Link></li>
      </ul>
      <a className="nf-call" href={`tel:${PHONE}`}>Pozovite {PHONE_LABEL}</a>
    </section>
  );
}

export default NotFound;
