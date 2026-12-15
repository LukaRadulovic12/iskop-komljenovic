import { useState } from "react";
import { Link } from "react-router-dom";
import { PROCESS, MACHINES } from "../../data/fromLandToHouse";
import { Arrow, Picture } from "../FromLandToHouseShared/shared";
import useReveal from "../FromLandToHouseShared/useReveal";
import imgFleet from "../../assets/radovi/kamioni-na-ulici.jpg?w=640;1000;1500&format=webp;jpg&as=picture";
import "./FromLandToHouseMachines.css";

const pad = (n) => String(n).padStart(2, "0");

/* Mala skica svake mašine (SVG), da kartice ne zavise od fotografija */
const ICONS = {
  mini: (
    <g>
      <rect x="10" y="44" width="34" height="8" rx="4" />
      <rect x="14" y="30" width="20" height="14" />
      <path d="M34 34 L52 18 L60 26 L58 40" fill="none" strokeWidth="4" />
      <path d="M54 40 h10 l-4 8 h-8z" />
    </g>
  ),
  bager: (
    <g>
      <rect x="4" y="46" width="46" height="9" rx="4.5" />
      <rect x="8" y="28" width="34" height="18" />
      <rect x="10" y="18" width="14" height="12" />
      <path d="M40 32 L60 10 L72 22 L70 42" fill="none" strokeWidth="5" />
      <path d="M64 42 h14 l-5 10 h-11z" />
    </g>
  ),
  kombinirka: (
    <g>
      <circle cx="18" cy="48" r="8" />
      <circle cx="56" cy="50" r="6" />
      <rect x="12" y="30" width="40" height="12" />
      <rect x="22" y="16" width="16" height="14" />
      <path d="M52 36 L70 40 L72 52" fill="none" strokeWidth="4" />
      <path d="M12 38 L2 46 L6 54" fill="none" strokeWidth="4" />
    </g>
  ),
  kiper: (
    <g>
      <circle cx="16" cy="50" r="6" />
      <circle cx="54" cy="50" r="6" />
      <circle cx="68" cy="50" r="6" />
      <rect x="6" y="28" width="18" height="16" />
      <path d="M26 44 L28 22 L76 18 L76 44z" />
    </g>
  ),
  valjak: (
    <g>
      <circle cx="16" cy="44" r="12" />
      <circle cx="60" cy="48" r="8" />
      <rect x="26" y="30" width="38" height="12" />
      <rect x="38" y="14" width="18" height="16" fill="none" strokeWidth="3.5" />
    </g>
  ),
  ploca: (
    <g>
      <rect x="18" y="46" width="40" height="8" />
      <rect x="26" y="34" width="24" height="12" />
      <path d="M44 34 L62 12 h10" fill="none" strokeWidth="4" />
    </g>
  ),
};

/* 06 — Prava mašina za svaku fazu */
export default function FromLandToHouseMachines() {
  const ref = useReveal();
  const [step, setStep] = useState(null); // null = sve mašine
  const used = step == null ? null : new Set(PROCESS[step].machines);

  return (
    <section
      ref={ref}
      id="masine"
      className="flh-section flh-section--ink flh-mc"
      aria-labelledby="flh-mc-title"
    >
      <div className="flh-wrap">
        <header className="flh-head">
          <div>
            <p className="flh-eyebrow flh-reveal">
              <b>06</b> Mehanizacija
            </p>
            <h2 id="flh-mc-title" className="flh-h2 flh-reveal" style={{ "--d": 1 }}>
              Prava mašina
              <br />
              <em>za svaku fazu.</em>
            </h2>
          </div>
          <p className="flh-lead flh-reveal" style={{ "--d": 2 }}>
            Izaberite korak i pogledajte šta izlazi na plac. Velika mašina tamo
            gde treba kubika, mala tamo gde treba preciznosti — i ništa što
            plaćate, a ne radi.
          </p>
        </header>

        <div className="flh-mc-grid">
          <div className="flh-mc-steps flh-reveal" role="group" aria-label="Izaberite korak">
            <button
              type="button"
              className={step == null ? "on" : ""}
              aria-pressed={step == null}
              onClick={() => setStep(null)}
            >
              <span className="n">∗</span>
              <span className="t">Sve mašine</span>
            </button>
            {PROCESS.map((p, i) => (
              <button
                key={p.title}
                type="button"
                className={step === i ? "on" : ""}
                aria-pressed={step === i}
                onClick={() => setStep(i)}
              >
                <span className="n">{pad(i + 1)}</span>
                <span className="t">{p.title}</span>
              </button>
            ))}
          </div>

          <div className="flh-mc-right">
            <ul className="flh-mc-cards" aria-live="polite">
              {MACHINES.map((m, i) => {
                const on = !used || used.has(m.id);
                return (
                  <li
                    key={m.id}
                    className={`flh-reveal ${on ? "on" : "off"}`}
                    style={{ "--d": i % 3 }}
                  >
                    <svg
                      className="ico"
                      viewBox="0 0 80 60"
                      aria-hidden="true"
                      fill="currentColor"
                      stroke="currentColor"
                      strokeLinejoin="round"
                    >
                      {ICONS[m.id]}
                    </svg>
                    <h3>{m.name}</h3>
                    <span className="spec">{m.spec}</span>
                    <p>{m.text}</p>
                    {used && (
                      <span className="state">{on ? "Radi u ovom koraku" : "Ne treba"}</span>
                    )}
                  </li>
                );
              })}
            </ul>

            <Link to="/mehanizacija/" className="flh-mc-banner flh-reveal">
              <Picture
                picture={imgFleet}
                alt="Naši kamioni, spremni za polazak"
                sizes="(max-width: 900px) 100vw, 60vw"
              />
              <span className="txt">
                <small>Ceo vozni park</small>
                <b>
                  Pogledajte mehanizaciju <Arrow />
                </b>
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
