import { Link } from "react-router-dom";
import "../HomeShared/HomeShared.css";
import "./HomeContact.css";
import useHomeReveal from "../HomeShared/useHomeReveal";
import { CONTACT_PAGE, PHONE, PHONE_LABEL } from "../../data/contact";
import imgSunset from "../../assets/radovi/mini-bager-utovar-zemlje-2.jpg?w=700;1100;1600&format=webp;jpg&as=picture";

/* NOVA SEKCIJA (početna) — Kontakt.
   id="kontakt" → na ovo vodi dugme „Zakažite besplatnu procenu“ iz hero sekcije. */
function HomeContact() {
  const ref = useHomeReveal();
  return (
    <section ref={ref} id="kontakt" className="hm hm-contact" aria-labelledby="hm-contact-title">
      <div className="hm-wrap hm-contact-box">
        <div className="hm-contact-copy">
          <p className="hm-eyebrow hm-reveal">Besplatna procena</p>
          <h2 id="hm-contact-title" className="hm-title hm-reveal" style={{ "--d": 1 }}>
            Imate teren?
            <br />
            <em>Mi imamo mašine.</em>
          </h2>
          <p className="hm-lead hm-reveal" style={{ "--d": 2 }}>
            Pozovite ili pošaljite upit — dolazimo na obilazak i dajemo
            ponudu sa rokom. Bez obaveze.
          </p>

          <div className="hm-contact-actions hm-reveal" style={{ "--d": 3 }}>
            <a className="hm-contact-phone" href={`tel:${PHONE}`}>
              <span className="ico" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" />
                </svg>
              </span>
              <span>
                <small>Pozovite odmah</small>
                <b>{PHONE_LABEL}</b>
              </span>
            </a>
            <Link className="hm-btn hm-btn--red" to={CONTACT_PAGE}>
              Pošaljite upit <span aria-hidden="true">→</span>
            </Link>
          </div>

          <ul className="hm-contact-points hm-reveal" style={{ "--d": 4 }}>
            <li>Besplatan obilazak</li>
            <li>Pismena ponuda sa rokom</li>
            <li>Sopstvena mehanizacija</li>
          </ul>
        </div>

        <figure className="hm-contact-photo hm-reveal" style={{ "--d": 2 }}>
          <picture>
            {Object.entries(imgSunset.sources).map(([format, srcSet]) => (
              <source
                key={format}
                type={`image/${format}`}
                srcSet={srcSet}
                sizes="(max-width: 900px) 100vw, 45vw"
              />
            ))}
            <img
              src={imgSunset.img.src}
              width={imgSunset.img.w}
              height={imgSunset.img.h}
              alt="Naš mini bager utovara iskopanu zemlju"
              loading="lazy"
              decoding="async"
            />
          </picture>
        </figure>
      </div>
    </section>
  );
}

export default HomeContact;
