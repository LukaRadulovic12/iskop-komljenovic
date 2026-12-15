import { Link } from "react-router-dom";
import "./ConcreteBreaking.css";
import { PHONE, PHONE_LABEL, PHONE_INTL } from "../../data/contact";

// Prave slike sa terena (src/assets/radovi/)
import heroImg from "../../assets/radovi/mini-bager-cekic-beton.jpg?w=1400&format=webp";
import heroSet from "../../assets/radovi/mini-bager-cekic-beton.jpg?w=700;1000;1400&format=webp&as=srcset";
import imgRazbijen from "../../assets/radovi/mini-bager-razbijen-beton.jpg?w=1000&format=webp";
import imgCekicRad from "../../assets/radovi/mini-bager-cekic-beton.jpg?w=1000&format=webp";
import imgZidovi from "../../assets/radovi/rusenje-kuce-u-toku.jpg?w=1000&format=webp";
import imgKiper from "../../assets/radovi/kiper-man.jpg?w=1000&format=webp";
import imgCekic from "../../assets/radovi/cekic-hidraulicni.jpg?w=1100&format=webp";
import imgCekic2 from "../../assets/radovi/cekic-hidraulicni-2.jpg?w=600&format=webp";
import imgNosac from "../../assets/radovi/cekic-nosac.jpg?w=600&format=webp";

/* =========================================================
   PODACI — menjaj tekst ovde.
   Cene namerno nisu upisane: zavise od debljine, armature i pristupa.
   ========================================================= */

const MARQUEE = ["Betonske ploče", "Dvorišta", "Staze i prilazi", "Stepenice", "Temelji", "Asfalt", "Kamen", "Odvoz šuta"];

const JOBS = [
  {
    title: "Betonske ploče i dvorišta",
    tag: "Beton",
    text: "Razbijamo staru betonsku ploču u dvorištu ili ispred garaže i odmah utovaramo komade.",
    img: imgRazbijen,
    alt: "Razbijen beton u dvorištu, spreman za utovar",
  },
  {
    title: "Staze, prilazi i asfalt",
    tag: "Prilazi",
    text: "Skidamo napuklu stazu, prilaz ili asfalt da se ispod uradi nova podloga.",
    img: imgCekicRad,
    alt: "Mini bager sa hidrauličnim čekićem razbija beton na prilazu",
  },
  {
    title: "Temelji i zidovi",
    tag: "Rušenje",
    text: "Stari temelji, zidići, stepenice i ostaci objekata posle rušenja.",
    img: imgZidovi,
    alt: "Rušenje zidova stare kuće",
  },
  {
    title: "Utovar i odvoz šuta",
    tag: "Odvoz",
    text: "Šut utovaramo bagerom i odvozimo našim kamionom. Ostaje očišćen teren.",
    img: imgKiper,
    alt: "Naš kiper kamion MAN",
  },
];

const TOOL_POINTS = [
  "Mini bager prolazi kroz kapiju i radi u dvorištu",
  "Čekić razbija, kašika utovara: jedna mašina za ceo posao",
  "Šut ide pravo u naš kamion, bez čekanja na prevoz",
];

const STEPS = [
  { title: "Pošaljite sliku", text: "Slikajte beton i ulaz u dvorište i pošaljite na Viber ili WhatsApp." },
  { title: "Dobijete cenu", text: "Prema slici i merama kažemo cenu i kada možemo da dođemo." },
  { title: "Razbijamo beton", text: "Dolazimo mini bagerom sa hidrauličnim čekićem." },
  { title: "Odvozimo šut", text: "Utovarimo komade i odvezemo ih. Teren ostaje čist." },
];

const FAQ = [
  {
    q: "Koliko košta lupanje betona?",
    a: "Zavisi od debljine betona, da li ima armature, koliko ga ima i kakav je pristup. Pošaljite sliku i približne mere i dobićete cenu unapred, pre nego što počnemo.",
  },
  {
    q: "Da li odvozite šut?",
    a: "Da. Razbijen beton utovarimo bagerom i odvezemo našim kamionom, pa ne morate da tražite poseban prevoz.",
  },
  {
    q: "Može li mašina da uđe u moje dvorište?",
    a: "Radimo mini bagerom koji prolazi kroz kapiju i radi pored kuće i ograde. Pošaljite sliku ulaza, pa vam odmah kažemo da li prolazi.",
  },
  {
    q: "Da li razbijate i armirani beton?",
    a: "Javite nam da li u betonu ima armature. Od toga zavisi koliko posao traje, pa i cena.",
  },
  {
    q: "Da li je bučno?",
    a: "Jeste, čekić pravi buku. Dobro je da komšije znaju unapred kog dana dolazimo.",
  },
];

/* ========================================================= */

function Arrow() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Check() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

const viberHref = `viber://chat?number=%2B${PHONE_INTL}`;

export default function ConcreteBreaking() {
  return (
    <main className="lb">
      {/* ===== HERO ===== */}
      <section className="lb-hero" aria-labelledby="lb-title">
        <div className="lb-stripe" aria-hidden="true" />
        <div className="lb-container lb-hero-inner">
          <div className="lb-hero-text">
            <span className="lb-eyebrow">Lupanje betona</span>
            <h1 id="lb-title">
              Razbijamo <span>beton</span>
              <br />i odvozimo šut
            </h1>
            <p>
              Mini bager sa hidrauličnim čekićem razbija betonske ploče, staze, stepenice i stare temelje. Šut
              utovarimo i odvezemo našim kamionom.
            </p>
            <div className="lb-actions">
              <a className="lb-btn lb-btn--yellow" href={`tel:${PHONE}`}>
                Pozovite {PHONE_LABEL}
              </a>
              <a className="lb-btn lb-btn--ghost" href={viberHref}>
                Pošaljite sliku na Viber
              </a>
            </div>
          </div>

          <figure className="lb-hero-photo">
            <img src={heroImg} srcSet={heroSet} sizes="(max-width: 960px) 100vw, 45vw" alt="Naš mini bager Takeuchi TB235 sa hidrauličnim čekićem razbija beton" fetchPriority="high" />
            <figcaption>
              <strong>Takeuchi TB235</strong>
              <span>+ hidraulični čekić</span>
            </figcaption>
          </figure>
        </div>

        <div className="lb-marquee" aria-hidden="true">
          <div className="lb-marquee-track">
            {[0, 1].map((copy) => (
              <span key={copy} className="lb-marquee-group">
                {MARQUEE.map((w) => (
                  <span key={w} className="lb-marquee-item">
                    {w}
                    <span className="lb-marquee-dot" />
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ŠTA RAZBIJAMO ===== */}
      <section className="lb-section" aria-labelledby="lb-jobs">
        <div className="lb-container">
          <header className="lb-head">
            <div>
              <span className="lb-eyebrow">Ponuda</span>
              <h2 id="lb-jobs" className="lb-h2">
                Šta <span>razbijamo</span>
              </h2>
            </div>
            <div className="lb-head-side">
              <p>Od jedne stare staze do celog betonskog dvorišta. Cenu dobijete unapred, prema slici i merama.</p>
              <a href={viberHref} className="lb-link">
                Pošaljite sliku <Arrow />
              </a>
            </div>
          </header>

          <div className="lb-grid">
            {JOBS.map((job, i) => (
              <article key={job.title} className="lb-card">
                <div className="lb-card-media">
                  <img src={job.img} alt={job.alt} loading="lazy" decoding="async" />
                  <span className="lb-card-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="lb-card-tag">{job.tag}</span>
                  <h3 className="lb-card-title">{job.title}</h3>
                </div>
                <div className="lb-card-stripe" aria-hidden="true" />
                <p className="lb-card-text">{job.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ALAT ===== */}
      <section className="lb-section" aria-labelledby="lb-tool">
        <div className="lb-container">
          <article className="lb-tool">
            <div className="lb-tool-media">
              <img className="lb-tool-main" src={imgCekic} alt="Naš hidraulični čekić" loading="lazy" decoding="async" />
              <div className="lb-tool-thumbs">
                <img src={imgCekic2} alt="Hidraulični čekić sa nosačem" loading="lazy" decoding="async" />
                <img src={imgNosac} alt="Nosač za kačenje čekića na mini bager" loading="lazy" decoding="async" />
              </div>
            </div>

            <div className="lb-tool-body">
              <span className="lb-eyebrow">Alat</span>
              <h2 id="lb-tool" className="lb-h2">
                Hidraulični <span>čekić</span>
              </h2>
              <p className="lb-tool-text">
                Čekić se kači na naš mini bager. Razbija beton, asfalt i kamen, a kada je posao gotov, na istu mašinu
                vraćamo kašiku i utovaramo šut.
              </p>
              <ul className="lb-checks">
                {TOOL_POINTS.map((t) => (
                  <li key={t}>
                    <span className="lb-check">
                      <Check />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <dl className="lb-specs">
                <div>
                  <dt>Mašina</dt>
                  <dd>Takeuchi mini bageri</dd>
                </div>
                <div>
                  <dt>Alat</dt>
                  <dd>Hidraulični čekić</dd>
                </div>
                <div>
                  <dt>Odvoz</dt>
                  <dd>MAN i Mercedes Atego</dd>
                </div>
              </dl>
              <Link to="/mehanizacija/" className="lb-link">
                Sve naše mašine <Arrow />
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* ===== POSTUPAK ===== */}
      <section className="lb-section" aria-labelledby="lb-steps">
        <div className="lb-container">
          <header className="lb-head lb-head--single">
            <span className="lb-eyebrow">Postupak</span>
            <h2 id="lb-steps" className="lb-h2">
              Od slike do <span>čistog terena</span>
            </h2>
          </header>
          <ol className="lb-steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="lb-step">
                <span className="lb-step-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== PITANJA ===== */}
      <section className="lb-section lb-faq-section" aria-labelledby="lb-faq">
        <div className="lb-container lb-faq-wrap">
          <header className="lb-head lb-head--single">
            <span className="lb-eyebrow">Pitanja</span>
            <h2 id="lb-faq" className="lb-h2">
              Česta <span>pitanja</span>
            </h2>
          </header>
          <div className="lb-faq">
            {FAQ.map((f, i) => (
              <details key={f.q} className="lb-faq-item" open={i === 0}>
                <summary>
                  <span>{f.q}</span>
                  <span className="lb-faq-icon" aria-hidden="true" />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ===== POZIV ===== */}
      <section className="lb-cta" aria-labelledby="lb-cta">
        <div className="lb-cta-stripe" aria-hidden="true" />
        <div className="lb-container lb-cta-inner">
          <h2 id="lb-cta">Imate beton za razbijanje?</h2>
          <p>Pošaljite sliku i mere i dobićete cenu sa odvozom šuta.</p>
          <div className="lb-actions lb-actions--center">
            <a className="lb-btn lb-btn--black" href={`tel:${PHONE}`}>
              Pozovite {PHONE_LABEL} <Arrow />
            </a>
            <Link className="lb-btn lb-btn--outline" to="/kontakt/">
              Ostali kontakti
            </Link>
          </div>
        </div>
        <div className="lb-cta-stripe" aria-hidden="true" />
      </section>
    </main>
  );
}
