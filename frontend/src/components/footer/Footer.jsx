import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./Footer.css";
import { PHONE, PHONE_LABEL } from "../../data/contact";

/*
 * FOOTER — crno-žuti, sa velikim tekstom. Renderuje se JEDNOM, u App.jsx,
 * pa je isti na svim stranicama (stranice ga više ne uvoze same).
 * id="footer-container" je zadržan zbog postojećih pravila (npr. AboutUs.css).
 */
const SERVICES = [
  { to: "/zemljani-radovi/", label: "Zemljani radovi" },
  { to: "/cena-iskopa-temelja/", label: "Iskop temelja" },
  { to: "/od-placa-do-kuce/", label: "Od placa do kuće" },
  { to: "/nasipanje-puta/", label: "Nasipanje puta" },
  { to: "/busenje-bunara/", label: "Bušenje bunara" },
  { to: "/rusenje-kuca/", label: "Rušenje kuća" },
  { to: "/lupanje-betona/", label: "Lupanje betona" },
  { to: "/prodaja-materijala/", label: "Prodaja materijala" },
];

const COMPANY = [
  { to: "/", label: "Početna" },
  { to: "/o-nama/", label: "O nama" },
  { to: "/mehanizacija/", label: "Mehanizacija" },
  { to: "/galerija/", label: "Galerija" },
  { to: "/reference/", label: "Reference" },
  { to: "/kako-se-kopa-bunar/", label: "Kako se kopa bunar" }, // vodič
  { to: "/cenovnik-i-ponude/", label: "Cenovnik" },
  { to: "/usluge-i-ponude/", label: "Usluge i ponude" },
  { to: "/kontakt/", label: "Kontakt" },
];

const TICKER = ["Iskop", "Rušenje", "Nasipanje puteva", "Bušenje bunara", "Temelji", "Odvoz zemlje", "Prodaja materijala"];

function Footer() {
  const ref = useRef(null);

  // veliki natpis „izraste“ kad footer uđe u ekran
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      el?.setAttribute("data-in", "");
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.setAttribute("data-in", "");
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const ticker = [...TICKER, ...TICKER];

  return (
    <footer id="footer-container" className="ft" ref={ref}>
      <div className="ft-ticker" aria-hidden="true">
        <div className="ft-ticker-track">
          {[0, 1].map((k) => (
            <span key={k}>
              {ticker.map((t, i) => (
                <span key={i}>
                  {t} <b>✦</b>{" "}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <div className="ft-wrap">
        <div className="ft-cta">
          <a className="ft-badge" href={`tel:${PHONE}`} aria-label={`Pozovite ${PHONE_LABEL}`}>
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <path id="ft-circle" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
              </defs>
              <text>
                <textPath href="#ft-circle" textLength="488">
                  POZOVITE • DOLAZIMO NA TEREN • POZOVITE • DOLAZIMO NA TEREN •
                </textPath>
              </text>
            </svg>
            <span aria-hidden="true">↗</span>
          </a>
          <p className="ft-eyebrow">Imate plac, ruševinu ili put za nasipanje?</p>
          <h2 className="ft-big">
            Hajde da <span>počnemo.</span>
          </h2>
          <div className="ft-cta-row">
            <a className="ft-phone" href={`tel:${PHONE}`}>
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"
                />
              </svg>
              {PHONE_LABEL}
            </a>
            <Link className="ft-line-btn" to="/kontakt/">
              Pošaljite upit <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="ft-cols">
          <nav className="ft-col" aria-label="Usluge">
            <h3>Usluge</h3>
            <ul>
              {SERVICES.map((l) => (
                <li key={l.to}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav className="ft-col" aria-label="Firma">
            <h3>Firma</h3>
            <ul>
              {COMPANY.map((l) => (
                <li key={l.to}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ft-col ft-col--info">
            <h3>Kontakt</h3>
            <dl>
              <div>
                <dt>Telefon</dt>
                <dd>
                  <a href={`tel:${PHONE}`}>{PHONE_LABEL}</a>
                </dd>
              </div>
              <div>
                <dt>Teren</dt>
                <dd>Beograd i okolina</dd>
              </div>
              <div>
                {/* TODO: upiši pravo radno vreme */}
                <dt>Radno vreme</dt>
                <dd>Pon – Sub, 07 – 19h</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div className="ft-mark" aria-hidden="true">
        <svg viewBox="0 0 1000 190" preserveAspectRatio="xMidYMid meet">
          <text x="0" y="178" textLength="1000" lengthAdjust="spacingAndGlyphs">
            KOMLJENOVIĆ
          </text>
        </svg>
      </div>

      <div className="ft-wrap ft-bottom">
        <p>© {new Date().getFullYear()} Iskop Komljenović. Sva prava zadržana.</p>
        <button type="button" className="ft-top" onClick={toTop}>
          Nazad na vrh <span aria-hidden="true">↑</span>
        </button>
      </div>
    </footer>
  );
}

export default Footer;
