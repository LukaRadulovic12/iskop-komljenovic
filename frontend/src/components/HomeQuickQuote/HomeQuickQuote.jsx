import { useEffect, useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../HomeShared/HomeShared.css";
import "./HomeQuickQuote.css";
import useHomeReveal from "../HomeShared/useHomeReveal";
import { UPIT_DOGADJAJ } from "../HomeShared/posaljiUUpit";
import { CONTACT_PAGE, PHONE, PHONE_INTL, PHONE_LABEL } from "../../data/contact";
import { OPSTINE } from "../../data/serviceArea";

/* NOVA SEKCIJA (početna) — Brzi upit.
   id="kontakt" → na ovo vode dugmad iz hera, kalkulatora i provere pristupa.
   Ne šalje ništa na server: sastavi poruku i otvori WhatsApp / Viber / SMS. */

const USLUGE = [
  "Iskop temelja",
  "Septička jama",
  "Rušenje objekta",
  "Lupanje betona",
  "Iskop bazena",
  "Nasipanje puta ili prilaza",
  "Bušenje bunara",
  "Dovoz materijala",
  "Nešto drugo",
];

const KADA = ["Što pre", "Ovog meseca", "Planiram unapred"];
const VAN_BG = "Van Beograda";

function HomeQuickQuote() {
  const ref = useHomeReveal();
  const uid = useId();
  const [usluga, setUsluga] = useState("");
  const [mesto, setMesto] = useState("");
  const [mestoDrugo, setMestoDrugo] = useState("");
  const [kada, setKada] = useState("");
  const [napomena, setNapomena] = useState("");
  const [ime, setIme] = useState("");
  const [kopirano, setKopirano] = useState(false);
  const [dopunjeno, setDopunjeno] = useState(false);

  // tekst iz kalkulatora / provere pristupa
  useEffect(() => {
    const onDopuna = (e) => {
      const { tekst, usluga: u } = e.detail || {};
      if (tekst) {
        setNapomena((n) => (n.includes(tekst) ? n : n ? `${n}\n${tekst}` : tekst));
        setDopunjeno(true);
      }
      if (u && USLUGE.includes(u)) setUsluga((staro) => staro || u);
    };
    window.addEventListener(UPIT_DOGADJAJ, onDopuna);
    return () => window.removeEventListener(UPIT_DOGADJAJ, onDopuna);
  }, []);

  useEffect(() => {
    if (!dopunjeno) return;
    const t = setTimeout(() => setDopunjeno(false), 2500);
    return () => clearTimeout(t);
  }, [dopunjeno]);

  const lokacija = mesto === VAN_BG ? mestoDrugo.trim() || VAN_BG : mesto;

  const poruka = useMemo(() => {
    const redovi = [`Dobar dan, ${ime.trim() ? `ovde ${ime.trim()}. ` : ""}Zanima me ponuda.`];
    if (usluga) redovi.push(`Posao: ${usluga}`);
    if (lokacija) redovi.push(`Lokacija: ${lokacija}`);
    if (kada) redovi.push(`Kada: ${kada}`);
    if (napomena.trim()) redovi.push(napomena.trim());
    return redovi.join("\n");
  }, [ime, usluga, lokacija, kada, napomena]);

  const spremno = Boolean(usluga);
  const enc = encodeURIComponent(poruka);

  const kopiraj = async () => {
    try {
      await navigator.clipboard.writeText(poruka);
      setKopirano(true);
      setTimeout(() => setKopirano(false), 2500);
    } catch {
      /* stari pregledač — poruka je svakako vidljiva pa može ručno */
    }
  };

  return (
    <section ref={ref} id="kontakt" className="hm hm-quote hm-hazard" aria-labelledby={`${uid}-title`}>
      <div className="hm-wrap">
        <header className="hm-head">
          <p className="hm-eyebrow hm-reveal">Brzi upit</p>
          <h2 id={`${uid}-title`} className="hm-title hm-reveal" style={{ "--d": 1 }}>
            Upit za jedan minut — <em>bez kucanja</em>
          </h2>
          <p className="hm-lead hm-reveal" style={{ "--d": 2 }}>
            Kliknite šta vam treba. Poruku sastavljamo mi, vi je samo pošaljete
            preko WhatsApp-a, Vibera ili SMS-a. Obilazak i ponuda su besplatni.
          </p>
        </header>

        <div className="hm-quote-grid">
          <div className="hm-quote-steps">
            <fieldset className="hm-quote-step hm-reveal" style={{ "--d": 1 }}>
              <legend>
                <span className="n">1</span> Šta vam treba?
              </legend>
              <div className="hm-chips" role="radiogroup" aria-label="Vrsta posla">
                {USLUGE.map((u) => (
                  <button
                    key={u}
                    type="button"
                    role="radio"
                    aria-checked={usluga === u}
                    onClick={() => setUsluga(u)}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="hm-quote-step hm-reveal" style={{ "--d": 2 }}>
              <legend>
                <span className="n">2</span> Gde i kada?
              </legend>
              <div className="hm-quote-row">
                <label className="hm-quote-field">
                  <span>Opština</span>
                  <select value={mesto} onChange={(e) => setMesto(e.target.value)}>
                    <option value="">— izaberite —</option>
                    {OPSTINE.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                    <option>{VAN_BG}</option>
                  </select>
                </label>
                {mesto === VAN_BG && (
                  <label className="hm-quote-field">
                    <span>Mesto</span>
                    <input
                      type="text"
                      value={mestoDrugo}
                      onChange={(e) => setMestoDrugo(e.target.value)}
                      placeholder="npr. Stara Pazova"
                    />
                  </label>
                )}
              </div>
              <div className="hm-chips" role="radiogroup" aria-label="Kada vam treba">
                {KADA.map((k) => (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={kada === k}
                    onClick={() => setKada(kada === k ? "" : k)}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="hm-quote-step hm-reveal" style={{ "--d": 3 }}>
              <legend>
                <span className="n">3</span> Još nešto? <small>(opciono)</small>
              </legend>
              <label className={`hm-quote-field ${dopunjeno ? "flash" : ""}`}>
                <span>Napomena — mere, pristup, pitanje</span>
                <textarea
                  rows={4}
                  value={napomena}
                  onChange={(e) => setNapomena(e.target.value)}
                  placeholder="npr. Plac 15 × 30 m, kapija 2,5 m. Treba i odvoz zemlje."
                />
              </label>
              <label className="hm-quote-field">
                <span>Vaše ime</span>
                <input type="text" value={ime} onChange={(e) => setIme(e.target.value)} autoComplete="given-name" />
              </label>
            </fieldset>
          </div>

          {/* desno: poruka + slanje */}
          <aside className="hm-quote-send hm-reveal" style={{ "--d": 2 }} aria-label="Vaša poruka">
            <div className="hm-quote-msg">
              <p className="hm-quote-msg-label">Vaša poruka</p>
              <pre aria-live="polite">{poruka}</pre>
              <button type="button" className="hm-quote-copy" onClick={kopiraj}>
                {kopirano ? "Kopirano ✓" : "Kopiraj tekst"}
              </button>
            </div>

            {!spremno && <p className="hm-quote-hint">Izaberite bar vrstu posla (korak 1).</p>}

            <div className={`hm-quote-buttons ${spremno ? "" : "off"}`}>
              <a
                className="hm-quote-btn wa"
                href={`https://wa.me/${PHONE_INTL}?text=${enc}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!spremno}
                onClick={(e) => !spremno && e.preventDefault()}
              >
                Pošalji na WhatsApp
              </a>
              <a
                className="hm-quote-btn"
                href={`viber://chat?number=%2B${PHONE_INTL}`}
                aria-disabled={!spremno}
                onClick={(e) => (spremno ? kopiraj() : e.preventDefault())}
              >
                Viber <small>(tekst se kopira — samo nalepite)</small>
              </a>
              <a
                className="hm-quote-btn"
                href={`sms:${PHONE}?body=${enc}`}
                aria-disabled={!spremno}
                onClick={(e) => !spremno && e.preventDefault()}
              >
                Pošalji SMS
              </a>
            </div>

            <div className="hm-quote-or">
              <span>ili</span>
            </div>

            <a className="hm-quote-phone" href={`tel:${PHONE}`}>
              <span className="ico" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" />
                </svg>
              </span>
              <span>
                <small>Pozovite odmah</small>
                <b>{PHONE_LABEL}</b>
              </span>
            </a>

            <Link className="hm-quote-more" to={CONTACT_PAGE}>
              Mejl, mapa i forma sa slikama →
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default HomeQuickQuote;
