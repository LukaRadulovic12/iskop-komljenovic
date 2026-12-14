import { useId, useState } from "react";
import "../HomeShared/HomeShared.css";
import "./HomeAccessCheck.css";
import useHomeReveal from "../HomeShared/useHomeReveal";
import posaljiUUpit from "../HomeShared/posaljiUUpit";
import { SIRINA_MINI_BAGER, SIRINA_VELIKE_MASINE } from "../../data/serviceArea";

/* NOVA SEKCIJA (početna) — Da li mašina prolazi do vašeg placa?
   Širine se menjaju u src/data/serviceArea.js */

const PREPREKE = [
  {
    id: "kablovi",
    tekst: "Nisko kablovi ili grane iznad prolaza",
    savet: "Kašika bagera ide visoko — javite nam, proverimo visinu na obilasku i po potrebi radimo pažljivije ili sa manjom mašinom.",
  },
  {
    id: "mekano",
    tekst: "Travnjak ili meka zemlja do mesta rada",
    savet: "Mašine na gusenicama manje oštećuju teren, a po potrebi postavljamo podloge. Posle radova ravnamo trag.",
  },
  {
    id: "ulica",
    tekst: "Uska ulica, nema mesta za kamion",
    savet: "Dolazak kamiona planiramo u terminima da ne blokiramo ulicu i komšije.",
  },
  {
    id: "nagib",
    tekst: "Plac je na nagibu ili ima stepenice",
    savet: "Nagib i stepenik vidimo na obilasku — od toga zavisi koja mašina ide i odakle prilazi.",
  },
];

function rezultat(sirina) {
  if (sirina >= SIRINA_VELIKE_MASINE) {
    return {
      nivo: "sve",
      naslov: "Prolazi sve",
      tekst: "Kroz ovu širinu prolaze bager, kamion kiper i garnitura za bunar. Zemlju tovarimo direktno u kamion na placu — posao ide najbrže.",
    };
  }
  if (sirina >= SIRINA_MINI_BAGER) {
    return {
      nivo: "mini",
      naslov: "Prolazi mini bager",
      tekst: "Mini bager ulazi u dvorište, a kamion čeka na ulici. Za uske gradske placeve ovo je najčešća situacija.",
    };
  }
  return {
    nivo: "ne",
    naslov: "Preusko za mašinu",
    tekst: "Javite nam — na obilasku tražimo drugi prilaz ili se privremeno skine deo ograde. Rešenje se skoro uvek nađe.",
  };
}

const fmt = (n) => n.toLocaleString("sr-Latn-RS", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function HomeAccessCheck() {
  const ref = useHomeReveal();
  const uid = useId();
  const [sirina, setSirina] = useState(2.2);
  const [prepreke, setPrepreke] = useState([]);
  const r = rezultat(sirina);

  // crtež: kapija i širine mašina u istoj razmeri, 1 m = 70 px
  const M = 70;
  const SREDINA = 200;
  const L = SREDINA - (sirina * M) / 2; // levi stub
  const D = SREDINA + (sirina * M) / 2; // desni stub
  const masine = [
    { id: "mini", naziv: "Mini bager", w: SIRINA_MINI_BAGER - 0.1, prolazi: sirina >= SIRINA_MINI_BAGER },
    { id: "veliki", naziv: "Bager / kamion", w: SIRINA_VELIKE_MASINE - 0.4, prolazi: sirina >= SIRINA_VELIKE_MASINE },
  ];

  const toggle = (id) =>
    setPrepreke((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const tekstZaUpit = `Kapija/prolaz širok oko ${fmt(sirina)} m${
    prepreke.length
      ? ". Napomena: " + PREPREKE.filter((p) => prepreke.includes(p.id)).map((p) => p.tekst.toLowerCase()).join(", ")
      : ""
  }.`;

  return (
    <section ref={ref} className="hm hm--alt hm-access" aria-labelledby={`${uid}-title`}>
      <div className="hm-wrap hm-access-grid">
        <div className="hm-access-copy">
          <p className="hm-eyebrow hm-reveal">Pristup placu</p>
          <h2 id={`${uid}-title`} className="hm-title hm-reveal" style={{ "--d": 1 }}>
            Da li mašina <em>prolazi kroz vašu kapiju?</em>
          </h2>
          <p className="hm-lead hm-reveal" style={{ "--d": 2 }}>
            Izmerite najuže mesto na putu do mesta rada — kapiju, prolaz pored
            kuće, razmak između stubova — i pomerite klizač.
          </p>

          <div className="hm-access-slider hm-reveal" style={{ "--d": 3 }}>
            <label htmlFor={`${uid}-w`}>Najuže mesto prolaza</label>
            <output htmlFor={`${uid}-w`}>
              {fmt(sirina)} <small>m</small>
            </output>
            <input
              id={`${uid}-w`}
              type="range"
              min="0.8"
              max="5"
              step="0.1"
              value={sirina}
              onChange={(e) => setSirina(parseFloat(e.target.value))}
              style={{ "--p": `${((sirina - 0.8) / 4.2) * 100}%` }}
              aria-valuetext={`${fmt(sirina)} metara`}
            />
            <div className="hm-access-scale" aria-hidden="true">
              <span>0,8 m</span>
              <span style={{ left: `${((SIRINA_MINI_BAGER - 0.8) / 4.2) * 100}%` }}>{fmt(SIRINA_MINI_BAGER)}</span>
              <span style={{ left: `${((SIRINA_VELIKE_MASINE - 0.8) / 4.2) * 100}%` }}>{fmt(SIRINA_VELIKE_MASINE)}</span>
              <span>5 m</span>
            </div>
          </div>

          <fieldset className="hm-access-checks hm-reveal" style={{ "--d": 4 }}>
            <legend>Ima li još nešto? (opciono)</legend>
            {PREPREKE.map((p) => (
              <label key={p.id}>
                <input type="checkbox" checked={prepreke.includes(p.id)} onChange={() => toggle(p.id)} />
                <span>{p.tekst}</span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className={`hm-access-card hm-reveal is-${r.nivo}`} style={{ "--d": 2 }}>
          <svg className="hm-access-svg" viewBox="0 0 400 236" aria-hidden="true">
            {/* ograda sa kapijom (pogled odozgo) */}
            <rect x="0" y="34" width={L} height="12" className="ac-ograda" />
            <rect x={D} y="34" width={400 - D} height="12" className="ac-ograda" />
            <rect x={L - 8} y="26" width="10" height="28" className="ac-stub" />
            <rect x={D - 2} y="26" width="10" height="28" className="ac-stub" />
            <line x1={L} y1="54" x2={L} y2="236" className="ac-vodja" />
            <line x1={D} y1="54" x2={D} y2="236" className="ac-vodja" />
            <text x={SREDINA} y="20" textAnchor="middle" className="ac-mera-txt">
              kapija {fmt(sirina)} m
            </text>
            {/* širine mašina u istoj razmeri */}
            {masine.map((m, i) => {
              const w = m.w * M;
              const y = 76 + i * 82;
              return (
                <g key={m.id} className={`ac-masina ${m.prolazi ? "ok" : "no"}`}>
                  <rect x={SREDINA - w / 2} y={y} width={w} height="52" rx="8" />
                  <text x={SREDINA} y={y + 32} textAnchor="middle">
                    {m.naziv}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="hm-access-result" aria-live="polite">
            <span className="hm-access-badge">
              {r.nivo === "ne" ? "!" : "✓"}
            </span>
            <div>
              <h3>{r.naslov}</h3>
              <p>{r.tekst}</p>
            </div>
          </div>

          <ul className="hm-access-machines">
            {masine.map((m) => (
              <li key={m.id} className={m.prolazi ? "ok" : "no"}>
                <b>{m.naziv}</b>
                <span>{m.prolazi ? "prolazi" : "ne prolazi"}</span>
              </li>
            ))}
          </ul>

          {prepreke.length > 0 && (
            <ul className="hm-access-tips">
              {PREPREKE.filter((p) => prepreke.includes(p.id)).map((p) => (
                <li key={p.id}>{p.savet}</li>
              ))}
            </ul>
          )}

          <button
            type="button"
            className="hm-btn hm-btn--yellow hm-access-cta"
            onClick={() => posaljiUUpit(tekstZaUpit)}
          >
            Dodajte ovo u upit <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default HomeAccessCheck;
