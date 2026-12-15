import { useState } from "react";
import { Link } from "react-router-dom";
import { CONTACT_PAGE, PHONE, PHONE_LABEL } from "../../data/contact";
import {
  HERO,
  STORY,
  TIMELINE,
  VALUES,
  DAY,
  TEAM,
  FLEET,
  SERVICES,
  PROMISE,
  FAQ,
  CTA,
} from "../../data/aboutUs";

import imgHero from "../../assets/radovi/mini-bager-kopa-jamu.jpg?w=700;1100;1600&format=webp;jpg&as=picture";
import imgTeeth from "../../assets/radovi/kasika-zub-izbliza.jpg?w=420;700&format=webp;jpg&as=picture";
import imgStory from "../../assets/radovi/mini-bager-uz-kucu.jpg?w=600;900;1300&format=webp;jpg&as=picture";
import imgDay from "../../assets/radovi/iskop-podruma.jpg?w=600;900;1300&format=webp;jpg&as=picture";
import imgTeam from "../../assets/radovi/kamioni-na-ulici.jpg?w=800;1300;1900&format=webp;jpg&as=picture";
import imgFleet from "../../assets/radovi/takeuchi-tb235-logo.jpg?w=600;900;1300&format=webp;jpg&as=picture";
import imgCta from "../../assets/radovi/mini-bager-cekic-beton.jpg?w=800;1300;1900&format=webp;jpg&as=picture";

/* ---------- sitni delovi ---------- */

function Picture({ picture, alt = "", sizes = "100vw", eager }) {
  return (
    <picture>
      {Object.entries(picture.sources).map(([format, srcSet]) => (
        <source key={format} type={`image/${format}`} srcSet={srcSet} sizes={sizes} />
      ))}
      <img
        src={picture.img.src}
        width={picture.img.w}
        height={picture.img.h}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
      />
    </picture>
  );
}

function Arrow() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
      <path d="M4 12h15" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" />
    </svg>
  );
}

function Head({ eyebrow, title, em, lead, center, id }) {
  return (
    <header className={`ab-head${center ? " ab-head--center" : ""}`}>
      <p className="ab-eyebrow ab-reveal">{eyebrow}</p>
      <h2 id={id} className="ab-title ab-reveal" style={{ "--d": 1 }}>
        {title} <em>{em}</em>
      </h2>
      {lead && (
        <p className="ab-lead ab-reveal" style={{ "--d": 2 }}>
          {lead}
        </p>
      )}
    </header>
  );
}

const pad = (n) => String(n).padStart(2, "0");

/* ---------- 01 Uvod (zamena za staru 3D hero sekciju) ---------- */

export function AbHero() {
  return (
    <section className="ab-sec ab-hero" aria-labelledby="ab-hero-title">
      <div className="ab-wrap ab-hero-grid">
        <div className="ab-hero-copy">
          <p className="ab-eyebrow ab-reveal">{HERO.eyebrow}</p>
          <h1 id="ab-hero-title" className="ab-hero-title ab-reveal" style={{ "--d": 1 }}>
            {HERO.titleTop} <em>{HERO.titleEm}</em>
          </h1>
          <p className="ab-hero-lead ab-reveal" style={{ "--d": 2 }}>
            {HERO.lead}
          </p>
          <p className="ab-text ab-reveal" style={{ "--d": 3 }}>
            {HERO.body}
          </p>
          <div className="ab-actions ab-reveal" style={{ "--d": 4 }}>
            <a className="ab-btn ab-btn--red" href={`tel:${PHONE}`}>
              <PhoneIcon /> {PHONE_LABEL}
            </a>
            <a className="ab-btn ab-btn--line" href="#ab-prica">
              Naša priča
            </a>
          </div>
        </div>

        <div className="ab-hero-media ab-reveal" style={{ "--d": 2 }}>
          <div className="ab-hero-photo">
            <Picture picture={imgHero} alt="Naš mini bager kopa jamu u dvorištu" sizes="(max-width: 960px) 100vw, 50vw" eager />
          </div>
          <div className="ab-hero-detail">
            <Picture picture={imgTeeth} alt="Zubi bagerske kašike izbliza" sizes="220px" />
          </div>
          <p className="ab-hero-badge">
            <b>Sopstvena</b> mehanizacija i ekipa
          </p>
        </div>
      </div>

      <dl className="ab-wrap ab-facts">
        {HERO.facts.map((f, i) => (
          <div key={f.k} className="ab-fact ab-reveal" style={{ "--d": i }}>
            <dt>{f.k}</dt>
            <dd>{f.v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ---------- traka ---------- */

const TICKER = [
  "Iskop temelja",
  "Rušenje objekata",
  "Nasipanje puteva",
  "Odvoz zemlje i šuta",
  "Prodaja materijala",
  "Raščišćavanje placeva",
];

export function AbTicker() {
  const row = TICKER.map((t) => (
    <span key={t}>
      {t} <i aria-hidden="true">✦</i>
    </span>
  ));
  return (
    <div className="ab-ticker" aria-hidden="true">
      <div className="ab-ticker-track">
        <div>{row}</div>
        <div>{row}</div>
      </div>
    </div>
  );
}

/* ---------- 02 Naša priča ---------- */

export function AbStory() {
  const [first, second, ...rest] = STORY.paragraphs;
  return (
    <section id="ab-prica" className="ab-sec" aria-labelledby="ab-story-title">
      <div className="ab-wrap ab-story">
        <div className="ab-story-side">
          <div className="ab-sticky">
            <Head eyebrow={STORY.eyebrow} title={STORY.title} em={STORY.titleEm} id="ab-story-title" />
            <div className="ab-story-photo ab-reveal" style={{ "--d": 2 }}>
              <Picture picture={imgStory} alt="Mini bager kopa uz kuću u izgradnji" sizes="(max-width: 960px) 100vw, 40vw" />
            </div>
          </div>
        </div>

        <div className="ab-story-body">
          <p className="ab-text ab-text--big ab-dropcap ab-reveal">{first}</p>
          <p className="ab-text ab-reveal">{second}</p>
          <figure className="ab-quote ab-reveal">
            <blockquote>„{STORY.quote}“</blockquote>
            <figcaption>— {STORY.quoteBy}</figcaption>
          </figure>
          {rest.map((p) => (
            <p key={p.slice(0, 20)} className="ab-text ab-reveal">
              {p}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 03 Kako smo rasli ---------- */

export function AbTimeline() {
  return (
    <section className="ab-sec ab-sec--soft" aria-labelledby="ab-time-title">
      <div className="ab-wrap">
        <Head
          eyebrow="Kako smo rasli"
          title="Korak po korak,"
          em="mašina po mašina."
          lead="Nismo rasli preko noći. Svaka nova mašina i svaka nova usluga došla je zato što su je klijenti tražili."
          id="ab-time-title"
        />
        <ol className="ab-timeline">
          {TIMELINE.map((t, i) => (
            <li key={t.title} className="ab-tl ab-reveal" style={{ "--d": i }}>
              <span className="ab-tl-dot" aria-hidden="true" />
              <p className="ab-tl-when">{t.when}</p>
              <h3>{t.title}</h3>
              <p className="ab-text">{t.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- 04 Vrednosti ---------- */

export function AbValues() {
  return (
    <section className="ab-sec ab-sec--navy" aria-labelledby="ab-values-title">
      <div className="ab-wrap">
        <Head
          eyebrow={VALUES.eyebrow}
          title={VALUES.title}
          em={VALUES.titleEm}
          lead={VALUES.lead}
          id="ab-values-title"
        />
        <div className="ab-values">
          {VALUES.items.map((v, i) => (
            <article key={v.title} className="ab-value ab-reveal" style={{ "--d": i % 3 }}>
              <span className="ab-value-num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <h3>{v.title}</h3>
              <p className="ab-text">{v.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 05 Jedan dan na gradilištu ---------- */

export function AbDay() {
  return (
    <section className="ab-sec" aria-labelledby="ab-day-title">
      <div className="ab-wrap ab-day">
        <div className="ab-day-side">
          <div className="ab-sticky">
            <Head eyebrow={DAY.eyebrow} title={DAY.title} em={DAY.titleEm} lead={DAY.lead} id="ab-day-title" />
            <div className="ab-day-photo ab-reveal" style={{ "--d": 3 }}>
              <Picture picture={imgDay} alt="Mini bager u dubokom iskopu za podrum" sizes="(max-width: 960px) 100vw, 40vw" />
            </div>
          </div>
        </div>
        <ol className="ab-steps">
          {DAY.steps.map((s) => (
            <li key={s.title} className="ab-step ab-reveal">
              <p className="ab-step-time">{s.time}</p>
              <div>
                <h3>{s.title}</h3>
                <p className="ab-text">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- 06 Tim ---------- */

export function AbTeam() {
  return (
    <section className="ab-sec ab-sec--soft" aria-labelledby="ab-team-title">
      <div className="ab-wrap">
        <Head
          eyebrow={TEAM.eyebrow}
          title={TEAM.title}
          em={TEAM.titleEm}
          lead={TEAM.lead}
          center
          id="ab-team-title"
        />
        <div className="ab-roles">
          {TEAM.roles.map((r, i) => (
            <article key={r.role} className="ab-role ab-reveal" style={{ "--d": i }}>
              <span className="ab-role-num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <h3>{r.role}</h3>
              <p className="ab-text">{r.text}</p>
            </article>
          ))}
        </div>
        <figure className="ab-team-photo ab-reveal">
          <Picture picture={imgTeam} alt="Naši kamioni i kamion sa garniturom za bušenje bunara" sizes="(max-width: 1320px) 100vw, 1320px" />
          <figcaption>{TEAM.note}</figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ---------- 07 Mehanizacija ---------- */

export function AbFleet() {
  return (
    <section className="ab-sec" aria-labelledby="ab-fleet-title">
      <div className="ab-wrap ab-fleet">
        <div className="ab-fleet-photo ab-reveal">
          <Picture picture={imgFleet} alt="Naš mini bager Takeuchi TB235 sa znakom firme" sizes="(max-width: 960px) 100vw, 50vw" />
        </div>
        <div>
          <Head eyebrow={FLEET.eyebrow} title={FLEET.title} em={FLEET.titleEm} id="ab-fleet-title" />
          {FLEET.paragraphs.map((p) => (
            <p key={p.slice(0, 20)} className="ab-text ab-reveal">
              {p}
            </p>
          ))}
          <ul className="ab-checks ab-reveal">
            {FLEET.list.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <Link className="ab-btn ab-btn--line ab-reveal" to="/mehanizacija/">
            Pogledajte mehanizaciju <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- 08 Usluge ---------- */

export function AbServices() {
  return (
    <section className="ab-sec ab-sec--soft" aria-labelledby="ab-serv-title">
      <div className="ab-wrap">
        <Head eyebrow={SERVICES.eyebrow} title={SERVICES.title} em={SERVICES.titleEm} id="ab-serv-title" />
        <div className="ab-services">
          {SERVICES.items.map((s, i) => (
            <Link key={s.to} to={s.to} className="ab-service ab-reveal" style={{ "--d": i % 3 }}>
              <span className="ab-service-num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <h3>{s.title}</h3>
              <p className="ab-text">{s.text}</p>
              <span className="ab-service-go">
                Saznajte više <Arrow />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 09 Obećanja ---------- */

export function AbPromise() {
  return (
    <section className="ab-sec" aria-labelledby="ab-promise-title">
      <div className="ab-wrap ab-promise">
        <Head eyebrow={PROMISE.eyebrow} title={PROMISE.title} em={PROMISE.titleEm} id="ab-promise-title" />
        <ol className="ab-promise-list">
          {PROMISE.items.map((p, i) => (
            <li key={p} className="ab-reveal" style={{ "--d": i % 2 }}>
              <span aria-hidden="true">{pad(i + 1)}</span>
              {p}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- 10 Pitanja ---------- */

export function AbFaq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="ab-sec ab-sec--soft" aria-labelledby="ab-faq-title">
      <div className="ab-wrap ab-faq">
        <Head
          eyebrow="Pitanja o nama"
          title="Šta ljudi"
          em="najčešće pitaju."
          lead="Ako ovde ne nađete odgovor, pozovite — radije ćemo odgovoriti na telefonu nego da ostanete u nedoumici."
          id="ab-faq-title"
        />
        <div className="ab-faq-list">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="ab-qa ab-reveal" data-open={isOpen || undefined}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`ab-qa-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    {f.q}
                    <span className="ab-qa-icon" aria-hidden="true" />
                  </button>
                </h3>
                <div id={`ab-qa-${i}`} className="ab-qa-a" role="region">
                  <div>
                    <p className="ab-text">{f.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- 11 Poziv ---------- */

export function AbCta() {
  return (
    <section className="ab-sec ab-cta" aria-labelledby="ab-cta-title">
      <div className="ab-cta-bg">
        <Picture picture={imgCta} alt="" />
      </div>
      <div className="ab-wrap ab-cta-inner">
        <h2 id="ab-cta-title" className="ab-title ab-reveal">
          {CTA.title} <em>{CTA.titleEm}</em>
        </h2>
        <p className="ab-lead ab-reveal" style={{ "--d": 1 }}>
          {CTA.text}
        </p>
        <div className="ab-actions ab-reveal" style={{ "--d": 2 }}>
          <a className="ab-btn ab-btn--red" href={`tel:${PHONE}`}>
            <PhoneIcon /> {PHONE_LABEL}
          </a>
          <Link className="ab-btn ab-btn--light" to={CONTACT_PAGE}>
            Pošaljite upit <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
