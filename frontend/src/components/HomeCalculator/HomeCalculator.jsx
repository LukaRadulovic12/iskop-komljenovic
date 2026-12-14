import { useId, useState } from "react";
import "../HomeShared/HomeShared.css";
import "./HomeCalculator.css";
import useHomeReveal from "../HomeShared/useHomeReveal";
import posaljiUUpit from "../HomeShared/posaljiUUpit";
import {
  KIPER_M3,
  RASTRESITOST_ZEMLJE,
  ZBIJANJE_TAMPONA,
  TONA_PO_M3_TAMPONA,
} from "../../data/serviceArea";

/* NOVA SEKCIJA (početna) — Kalkulator: koliko zemlje / materijala i koliko tura kamiona.
   Brojke (kiper, faktori) menjaš u src/data/serviceArea.js */

const REZIMI = {
  iskop: {
    naziv: "Iskop",
    pitanje: "Koliko zemlje ide napolje?",
    treca: { label: "Dubina", min: 0.3, max: 4, step: 0.1, jed: "m" },
    usluga: "Iskop temelja",
    primeri: [
      { naziv: "Septička jama", d: 3, s: 2, t: 2.5 },
      { naziv: "Bazen", d: 8, s: 4, t: 1.6 },
      { naziv: "Podrum", d: 10, s: 8, t: 2.5 },
      { naziv: "Kanal za vodu", d: 30, s: 0.5, t: 1 },
    ],
    start: { d: 8, s: 4, t: 1.6 },
  },
  nasipanje: {
    naziv: "Nasipanje",
    pitanje: "Koliko tampona treba?",
    treca: { label: "Debljina sloja", min: 5, max: 60, step: 5, jed: "cm" },
    usluga: "Nasipanje puta ili prilaza",
    primeri: [
      { naziv: "Prilaz kući", d: 20, s: 3, t: 20 },
      { naziv: "Plato za kuću", d: 12, s: 10, t: 30 },
      { naziv: "Parking za 2 auta", d: 6, s: 5, t: 25 },
      { naziv: "Staza", d: 15, s: 1, t: 10 },
    ],
    start: { d: 20, s: 3, t: 20 },
  },
};

// 1 tura, 2–4 ture, 5+ tura (12–14 → tura)
const turaRec = (n) =>
  n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "ture" : "tura";

const fmt = (n, dec = 1) =>
  n.toLocaleString("sr-Latn-RS", { minimumFractionDigits: 0, maximumFractionDigits: dec });

function Polje({ id, label, value, onChange, min, max, step, jed }) {
  return (
    <div className="hm-calc-field">
      <div className="hm-calc-field-top">
        <label htmlFor={id}>{label}</label>
        <span className="hm-calc-num">
          <input
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={value}
            aria-label={`${label} u ${jed === "m" ? "metrima" : "centimetrima"}`}
            onChange={(e) => {
              const v = parseFloat(e.target.value.replace(",", "."));
              if (!Number.isNaN(v)) onChange(Math.min(Math.max(v, 0), max * 5));
            }}
          />
          <b>{jed}</b>
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(value, max)}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ "--p": `${((Math.min(value, max) - min) / (max - min)) * 100}%` }}
      />
    </div>
  );
}

function Kamioni({ broj }) {
  const prikaz = Math.min(broj, 12);
  return (
    <div className="hm-calc-trucks" aria-hidden="true">
      {Array.from({ length: prikaz }, (_, i) => (
        <svg key={i} viewBox="0 0 64 36" style={{ "--i": i }}>
          <path d="M4 8h34v18H4z" fill="currentColor" />
          <path d="M40 14h12l8 8v4H40z" fill="currentColor" opacity=".75" />
          <circle cx="14" cy="29" r="5" className="hm-calc-wheel" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="50" cy="29" r="5" className="hm-calc-wheel" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      ))}
      {broj > prikaz && <span className="hm-calc-more">+{broj - prikaz}</span>}
    </div>
  );
}

function HomeCalculator() {
  const ref = useHomeReveal();
  const uid = useId();
  const [rezim, setRezim] = useState("iskop");
  const [mere, setMere] = useState({
    iskop: REZIMI.iskop.start,
    nasipanje: REZIMI.nasipanje.start,
  });

  const R = REZIMI[rezim];
  const { d, s, t } = mere[rezim];
  const set = (k) => (v) => setMere((m) => ({ ...m, [rezim]: { ...m[rezim], [k]: v } }));

  // proračun
  const visina = rezim === "iskop" ? t : t / 100; // m
  const zapremina = d * s * visina; // m³ u tlu / ugrađeno
  const zaPrevoz =
    rezim === "iskop" ? zapremina * RASTRESITOST_ZEMLJE : zapremina * ZBIJANJE_TAMPONA;
  const ture = zapremina > 0 ? Math.ceil(zaPrevoz / KIPER_M3) : 0;
  const tone = zaPrevoz * TONA_PO_M3_TAMPONA;

  // crtež preseka — razmera prema najvećoj vrednosti klizača
  const sirinaCrteza = 60 + (Math.min(d, 30) / 30) * 240;
  const dubinaCrteza =
    rezim === "iskop" ? 12 + (Math.min(t, 4) / 4) * 96 : 6 + (Math.min(t, 60) / 60) * 46;

  const tekstZaUpit =
    rezim === "iskop"
      ? `Iskop otprilike ${fmt(d)} × ${fmt(s)} m, dubina ${fmt(t)} m (oko ${fmt(zapremina, 0)} m³ zemlje, ~${ture} ${turaRec(ture)} kamiona).`
      : `Nasipanje otprilike ${fmt(d)} × ${fmt(s)} m, sloj ${fmt(t, 0)} cm (oko ${fmt(zaPrevoz, 0)} m³ tampona).`;

  return (
    <section ref={ref} className="hm hm-calc hm-hazard" aria-labelledby={`${uid}-title`}>
      <div className="hm-wrap">
        <header className="hm-head hm-calc-head">
          <div>
            <p className="hm-eyebrow hm-reveal">Kalkulator</p>
            <h2 id={`${uid}-title`} className="hm-title hm-reveal" style={{ "--d": 1 }}>
              Izmerite plac — <em>mi računamo</em>
            </h2>
          </div>
          <p className="hm-lead hm-reveal" style={{ "--d": 2 }}>
            Upišite otprilike mere. Odmah vidite koliko je to kubika zemlje ili
            materijala i koliko tura kamiona treba.
          </p>
        </header>

        <div className="hm-calc-box hm-reveal" style={{ "--d": 2 }}>
          {/* levo: unos */}
          <div className="hm-calc-in">
            <div className="hm-calc-tabs" role="group" aria-label="Vrsta posla">
              {Object.entries(REZIMI).map(([k, v]) => (
                <button
                  key={k}
                  type="button"

                  aria-pressed={rezim === k}
                  onClick={() => setRezim(k)}
                >
                  {v.naziv}
                </button>
              ))}
            </div>

            <p className="hm-calc-q">{R.pitanje}</p>

            <div className="hm-calc-presets">
              <span>Primeri:</span>
              <div className="hm-chips">
                {R.primeri.map((p) => {
                  const on = p.d === d && p.s === s && p.t === t;
                  return (
                    <button
                      key={p.naziv}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setMere((m) => ({ ...m, [rezim]: { d: p.d, s: p.s, t: p.t } }))}
                    >
                      {p.naziv}
                    </button>
                  );
                })}
              </div>
            </div>

            <Polje id={`${uid}-d`} label="Dužina" value={d} onChange={set("d")} min={1} max={60} step={0.5} jed="m" />
            <Polje id={`${uid}-s`} label="Širina" value={s} onChange={set("s")} min={0.5} max={30} step={0.5} jed="m" />
            <Polje id={`${uid}-t`} {...R.treca} value={t} onChange={set("t")} />
          </div>

          {/* desno: rezultat */}
          <div className="hm-calc-out" aria-live="polite">
            <svg className="hm-calc-svg" viewBox="0 0 320 130" aria-hidden="true">
              <defs>
                <pattern id={`${uid}-h`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="10" height="10" className="hm-calc-hatch-a" />
                  <rect width="4" height="10" className="hm-calc-hatch-b" />
                </pattern>
              </defs>
              {rezim === "iskop" ? (
                <>
                  <rect x="0" y="14" width="320" height="116" className="hm-calc-ground" />
                  <rect
                    className="hm-calc-shape"
                    x={160 - sirinaCrteza / 2}
                    y="14"
                    width={sirinaCrteza}
                    height={dubinaCrteza}
                    fill={`url(#${uid}-h)`}
                  />
                  <line x1="0" y1="14" x2="320" y2="14" className="hm-calc-line" />
                </>
              ) : (
                <>
                  <rect x="0" y="70" width="320" height="60" className="hm-calc-ground" />
                  <rect
                    className="hm-calc-shape"
                    x={160 - sirinaCrteza / 2}
                    y={70 - dubinaCrteza}
                    width={sirinaCrteza}
                    height={dubinaCrteza}
                    fill={`url(#${uid}-h)`}
                  />
                  <line x1="0" y1="70" x2="320" y2="70" className="hm-calc-line" />
                </>
              )}
            </svg>

            <dl className="hm-calc-results">
              <div className="big">
                <dt>{rezim === "iskop" ? "Zemlje u iskopu" : "Tampona za naručiti"}</dt>
                <dd>
                  {fmt(rezim === "iskop" ? zapremina : zaPrevoz)} <small>m³</small>
                </dd>
              </div>
              <div>
                <dt>{rezim === "iskop" ? "Za odvoz (rastresito)" : "Okvirna težina"}</dt>
                <dd>
                  {rezim === "iskop" ? (
                    <>
                      {fmt(zaPrevoz)} <small>m³</small>
                    </>
                  ) : (
                    <>
                      ~{fmt(tone, 0)} <small>t</small>
                    </>
                  )}
                </dd>
              </div>
              <div>
                <dt>Tura kamiona</dt>
                <dd>
                  ~{ture} <small>{turaRec(ture)}</small>
                </dd>
              </div>
            </dl>

            <Kamioni broj={ture} />

            <p className="hm-calc-note">
              {rezim === "iskop"
                ? `Iskopana zemlja zauzme oko ${Math.round((RASTRESITOST_ZEMLJE - 1) * 100)}% više mesta nego u tlu. Računamo kiper od ${KIPER_M3} m³.`
                : `Tampon se valjanjem slegne, pa se naručuje oko ${Math.round((ZBIJANJE_TAMPONA - 1) * 100)}% više. Računamo kiper od ${KIPER_M3} m³.`}{" "}
              Okvirni proračun — tačno merimo na besplatnom obilasku.
            </p>

            <button
              type="button"
              className="hm-btn hm-btn--yellow hm-calc-cta"
              onClick={() => posaljiUUpit(tekstZaUpit, R.usluga)}
            >
              Pošaljite ove mere u upit <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeCalculator;
