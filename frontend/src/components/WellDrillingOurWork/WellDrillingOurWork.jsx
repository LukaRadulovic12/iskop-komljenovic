import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PHONE, PHONE_LABEL, CONTACT_PAGE } from "../../data/contact";
import { FAQ } from "../../data/wellGuide";
import vBusenje from "../../assets/radovi/busenje-bunara.mp4";
import pBusenje from "../../assets/radovi/posteri/busenje-bunara.jpg";
import vBusenje2 from "../../assets/radovi/busenje-bunara-2.mp4";
import pBusenje2 from "../../assets/radovi/posteri/busenje-bunara-2.jpg";
import "./WellDrillingOurWork.css";

/* ------------------------------------------------------------
   KAKO RADIMO + SNIMCI + PITANJA + POZIV — bušenje bunara
   (poslednja sekcija stranice /busenje-bunara)
   Pitanja se uzimaju iz src/data/wellGuide.js (isti tekst kao u vodiču).
   ------------------------------------------------------------ */

const STEPS = [
  {
    title: "Pozovete nas",
    text: "Kažete gde je plac i za šta vam treba voda: kuća, zalivanje ili kišnica sa krova.",
  },
  {
    title: "Dolazimo na obilazak",
    text: "Vlasnik lično dolazi, gleda teren i pita za bunare u komšiluku. Obilazak je besplatan.",
  },
  {
    title: "Dobijate pismenu ponudu",
    text: "U ponudi piše koji bunar, do koje dubine, šta je uključeno, koliko košta i kada završavamo.",
  },
  {
    title: "Bušimo i predajemo bunar",
    text: "Bušimo, ugrađujemo cevi i ispiramo bunar dok voda ne poteče bistra. Za sobom čistimo dvorište.",
  },
];

const VIDEOS = [
  { src: vBusenje, poster: pBusenje, title: "Garnitura buši do vodonosnog sloja" },
  { src: vBusenje2, poster: pBusenje2, title: "Bušenje bunara u dvorištu" },
];

const QUESTIONS = FAQ.slice(0, 5);

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

/* Video se učitava tek kad posetilac klikne — stranica ostaje brza */
function FieldVideo({ src, poster, title }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);

  const play = () => {
    setPlaying(true);
    ref.current?.play();
  };

  return (
    <figure className="wdow-video">
      <div className="wdow-video-frame">
        <video
          ref={ref}
          src={src}
          poster={poster}
          preload="none"
          muted
          playsInline
          loop
          controls={playing}
          aria-label={title}
        />
        {!playing && (
          <button type="button" className="wdow-video-play" onClick={play} aria-label={`Pusti snimak: ${title}`}>
            <span>
              <PlayIcon />
            </span>
          </button>
        )}
      </div>
      <figcaption>{title}</figcaption>
    </figure>
  );
}

function WellDrillingOurWork() {
  return (
    <section className="wdow" aria-labelledby="wdow-title">
      {/* ---------- kako radimo ---------- */}
      <header className="wdow-head">
        <h2 id="wdow-title">
          Kako radimo: <span>četiri koraka do vode.</span>
        </h2>
        <p>Jedan izvođač i jedna odgovorna osoba od prvog poziva do bistre vode na slavini.</p>
      </header>

      <ol className="wdow-steps">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <span className="wdow-step-num" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>

      {/* ---------- snimci sa terena ---------- */}
      <div className="wdow-block">
        <h2 className="wdow-sub">Naši radovi na terenu</h2>
        <p className="wdow-sub-lead">Pravi snimci naše garniture, ne slike sa interneta.</p>
        <div className="wdow-videos">
          {VIDEOS.map((v) => (
            <FieldVideo key={v.title} {...v} />
          ))}
        </div>
        <Link className="wdow-textlink" to="/galerija/">
          Pogledajte sve radove u galeriji →
        </Link>
      </div>

      {/* ---------- cena i vodič ---------- */}
      <div className="wdow-links">
        <Link className="wdow-card" to="/cena-iskopa-bunara/">
          <span className="wdow-card-kicker">Cenovnik</span>
          <strong>Koliko košta bunar?</strong>
          <span>Cena po metru dubine i kalkulator za vaš bunar.</span>
          <span className="wdow-card-arrow" aria-hidden="true">→</span>
        </Link>
        <Link className="wdow-card" to="/kako-se-kopa-bunar/">
          <span className="wdow-card-kicker">Vodič</span>
          <strong>Kako se kopa bunar?</strong>
          <span>Gde postaviti bunar, kada kopati i koje greške koštaju najviše.</span>
          <span className="wdow-card-arrow" aria-hidden="true">→</span>
        </Link>
      </div>

      {/* ---------- česta pitanja ---------- */}
      <div className="wdow-block">
        <h2 className="wdow-sub">Česta pitanja</h2>
        <div className="wdow-faq">
          {QUESTIONS.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>

      {/* ---------- poziv ---------- */}
      <div className="wdow-final">
        <h2>Treba vam bunar?</h2>
        <p>Pozovite nas. Dođemo, pogledamo plac i kažemo vam iskreno koji bunar ima smisla i koliko će koštati.</p>
        <div className="wdow-final-actions">
          <a className="wdow-btn wdow-btn--y" href={`tel:${PHONE}`}>
            <PhoneIcon />
            Pozovite {PHONE_LABEL}
          </a>
          <Link className="wdow-btn wdow-btn--line" to={CONTACT_PAGE}>
            Pošaljite upit
          </Link>
        </div>
      </div>
    </section>
  );
}

export default WellDrillingOurWork;
