import { Link } from "react-router-dom";
import { CONTACT } from "../../data/fromLandToHouse";
import { Arrow, Picture, PhoneIcon } from "../FromLandToHouseShared/shared";
import useReveal from "../FromLandToHouseShared/useReveal";
import imgSunset from "../../assets/radovi/mini-bager-dvoriste.jpg?w=700;1100;1600&format=webp;jpg&as=picture";
import "./FromLandToHouseCta.css";

const RELATED = [
  { to: "/zemljani-radovi/", k: "Usluga", t: "Zemljani radovi" },
  { to: "/cena-iskopa-temelja/", k: "Kalkulator", t: "Cena iskopa temelja" },
  { to: "/prodaja-materijala/", k: "Materijal", t: "Šljunak i tampon" },
  { to: "/rusenje-kuca/", k: "Usluga", t: "Rušenje kuća" },
  { to: "/mehanizacija/", k: "Vozni park", t: "Mehanizacija" },
  { to: "/reference/", k: "Radovi", t: "Reference" },
];

/* 11 — Završni poziv + povezane stranice */
export default function FromLandToHouseCta() {
  const ref = useReveal();
  return (
    <section ref={ref} className="flh-cta" aria-labelledby="flh-cta-title">
      <div className="flh-cta-main">
        <div className="flh-cta-copy">
          <p className="flh-eyebrow flh-reveal">
            <b>11</b> Sledeći korak
          </p>
          <h2 id="flh-cta-title" className="flh-cta-title flh-reveal" style={{ "--d": 1 }}>
            Vaš plac
            <br />
            je sledeći.
          </h2>
          <p className="flh-cta-lead flh-reveal" style={{ "--d": 2 }}>
            Pošaljite adresu placa i projekat ako ga imate. Dolazimo na
            obilazak, a ponudu sa rokom dobijate odmah posle.
          </p>
          <div className="flh-cta-actions flh-reveal" style={{ "--d": 3 }}>
            <Link className="flh-btn flh-btn--ink" to={CONTACT.contactHref}>
              Zatražite ponudu <Arrow />
            </Link>
            <a className="flh-cta-phone" href={`tel:${CONTACT.phone}`}>
              <span className="ico">
                <PhoneIcon size={20} />
              </span>
              <span>
                <small>Pozovite direktno</small>
                <b>{CONTACT.phoneLabel}</b>
              </span>
            </a>
          </div>
        </div>
        <figure className="flh-cta-photo">
          <Picture
            picture={imgSunset}
            alt="Mini bager spreman za rad u dvorištu"
            sizes="(max-width: 900px) 100vw, 45vw"
          />
        </figure>
      </div>

      <nav className="flh-cta-links" aria-label="Povezane stranice">
        <ul>
          {RELATED.map((r) => (
            <li key={r.to}>
              <Link to={r.to}>
                <small>{r.k}</small>
                <b>{r.t}</b>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
