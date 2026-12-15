import { useEffect, useId, useRef, useState } from "react";
import "./PricesOfExcavationOfFundationCalculator.css";

/*
  Sekcija "Izračunaj svoj iskop".

  Props (svi su opcioni):
  - truckCapacity: koliko m³ prima kiper (podrazumevano 10)
  - looseFactor:   koliko više mesta zauzima iskopana zemlja (podrazumevano 1.25 = 25%)
  - onSend(text):  ako je prosleđeno, dugme "Pošalji mere" poziva ovu funkciju sa tekstom upita;
                   ako nije, dugme vodi na #kontakt
*/

const MODES = {
  trakasti: {
    label: "Trakasti temelj",
    hint: "Zbir dužina svih zidova ispod kojih idu temelji.",
    fields: [
      {
        key: "a",
        letter: "A",
        label: "Ukupna dužina temelja",
        unit: "m",
        toMeters: 1,
      },
      {
        key: "b",
        letter: "B",
        label: "Širina iskopa",
        unit: "cm",
        toMeters: 0.01,
      },
      {
        key: "c",
        letter: "C",
        label: "Dubina iskopa",
        unit: "cm",
        toMeters: 0.01,
      },
    ],
    presets: [
      { name: "Kuća 10 × 12 m", values: { a: "56", b: "60", c: "100" } },
      { name: "Kuća 8 × 10 m", values: { a: "44", b: "50", c: "80" } },
      { name: "Garaža 6 × 4 m", values: { a: "20", b: "40", c: "80" } },
    ],
  },
  ploca: {
    label: "Temeljna ploča",
    hint: "Kopa se cela površina ispod objekta.",
    fields: [
      { key: "a", letter: "A", label: "Dužina", unit: "m", toMeters: 1 },
      { key: "b", letter: "B", label: "Širina", unit: "m", toMeters: 1 },
      {
        key: "c",
        letter: "C",
        label: "Dubina iskopa",
        unit: "cm",
        toMeters: 0.01,
      },
    ],
    presets: [
      { name: "Kuća 10 × 12 m", values: { a: "12", b: "10", c: "40" } },
      { name: "Garaža 6 × 4 m", values: { a: "6", b: "4", c: "30" } },
      { name: "Terasa 5 × 4 m", values: { a: "5", b: "4", c: "30" } },
    ],
  },
};

/* ---------- Pomoćne funkcije ---------- */

// Prihvata i "0,6" i "0.6"; "15.000" čita kao petnaest hiljada
function toNumber(value) {
  let s = String(value).trim().replace(/\s/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = parseFloat(s);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function format(n, digits = 1) {
  return n.toLocaleString("sr-RS", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function formatMoney(n) {
  return Math.round(n).toLocaleString("sr-RS");
}

function tripsWord(n) {
  const last = n % 10;
  const lastTwo = n % 100;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)
    ? "ture"
    : "tura";
}

// Broj koji "dotrči" do nove vrednosti
function useAnimatedNumber(target, duration = 600) {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      setValue(target);
      fromRef.current = target;
      return undefined;
    }
    const from = fromRef.current;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (target - from) * eased;
      setValue(next);
      fromRef.current = next;
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

function TruckIcon({ size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="1" y="7" width="13" height="10" rx="1" />
      <path d="M14 10h4l4 4v3h-8z" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  );
}

/* ---------- Komponent ---------- */

function PricesOfExcavationOfFundationCalculator({
  truckCapacity = 10,
  looseFactor = 1.25,
  onSend,
}) {
  const baseId = useId();
  const [mode, setMode] = useState("trakasti");
  const [values, setValues] = useState({
    trakasti: { ...MODES.trakasti.presets[0].values },
    ploca: { ...MODES.ploca.presets[0].values },
  });
  const [prices, setPrices] = useState({ perCubic: "1.000", perTrip: "10.500" }) // naše cene iz data/cenovnik.js;
  const [sent, setSent] = useState(false);

  const config = MODES[mode];
  const current = values[mode];

  const meters = config.fields.map(
    (f) => toNumber(current[f.key]) * f.toMeters,
  );
  const ready = meters.every((m) => m > 0);
  const volume = ready ? meters[0] * meters[1] * meters[2] : 0;
  const loose = volume * looseFactor;
  const trips = ready ? Math.ceil(loose / truckCapacity) : 0;
  const cost =
    volume * toNumber(prices.perCubic) + trips * toNumber(prices.perTrip);

  const shownVolume = useAnimatedNumber(volume);
  const shownCost = useAnimatedNumber(cost);

  const formula = ready
    ? `${meters.map((m) => format(m, 2)).join(" × ")} = ${format(volume)} m³`
    : "A × B × C = ?";

  function setField(key, value) {
    setSent(false);
    setValues((prev) => ({ ...prev, [mode]: { ...prev[mode], [key]: value } }));
  }

  function applyPreset(preset) {
    setSent(false);
    setValues((prev) => ({ ...prev, [mode]: { ...preset.values } }));
  }

  function handleSend(e) {
    const measures = config.fields
      .map((f) => `${f.label}: ${current[f.key]} ${f.unit}`)
      .join(", ");
    const text = `${config.label} — ${measures}. Iskop oko ${format(volume)} m³, odvoz oko ${trips} ${tripsWord(trips)}.`;
    if (onSend) {
      e.preventDefault();
      onSend(text);
      setSent(true);
    }
  }

  return (
    <section
      id="price-of-excavation-of-fundation-calculator-section-container"
      className="poe-calc"
      aria-labelledby={`${baseId}-title`}
    >
      <div className="poe-calc-head">
        <span className="poe-calc-eyebrow">Kalkulator</span>
        <h2 id={`${baseId}-title`} className="poe-calc-title">
          Izračunaj <span>svoj iskop</span>
        </h2>
        <p className="poe-calc-lead">
          Izaberite vrstu temelja, upišite mere ili kliknite na primer. Odmah
          vidite koliko je kubika iskopa i koliko tura kamionom treba za odvoz
          zemlje.
        </p>
      </div>

      <div className="poe-calc-board">
        {/* ===== Levo: obrazac ===== */}
        <div className="poe-calc-form">
          <div
            className="poe-calc-modes"
            role="group"
            aria-label="Vrsta temelja"
          >
            {Object.entries(MODES).map(([key, m]) => (
              <button
                key={key}
                type="button"
                className="poe-calc-mode"
                aria-pressed={mode === key}
                onClick={() => {
                  setMode(key);
                  setSent(false);
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="poe-calc-presets">
            <span className="poe-calc-small">Primeri:</span>
            {config.presets.map((p) => (
              <button
                key={p.name}
                type="button"
                className="poe-calc-preset"
                onClick={() => applyPreset(p)}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="poe-calc-fields">
            {config.fields.map((f) => (
              <div className="poe-calc-field" key={`${mode}-${f.key}`}>
                <label htmlFor={`${baseId}-${mode}-${f.key}`}>
                  <span className="poe-calc-letter">{f.letter}</span>
                  {f.label}
                </label>
                <div className="poe-calc-input">
                  <input
                    id={`${baseId}-${mode}-${f.key}`}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0"
                    value={current[f.key]}
                    onChange={(e) => setField(f.key, e.target.value)}
                  />
                  <span className="poe-calc-unit">{f.unit}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="poe-calc-hint">{config.hint}</p>

          <div className="poe-calc-fields poe-calc-fields--prices">
            <div className="poe-calc-field">
              <label htmlFor={`${baseId}-perCubic`}>
                <span className="poe-calc-letter">D</span>
                Cena iskopa po m³ <small>(opciono)</small>
              </label>
              <div className="poe-calc-input">
                <input
                  id={`${baseId}-perCubic`}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0"
                  value={prices.perCubic}
                  onChange={(e) =>
                    setPrices((p) => ({ ...p, perCubic: e.target.value }))
                  }
                />
                <span className="poe-calc-unit">din</span>
              </div>
            </div>
            <div className="poe-calc-field">
              <label htmlFor={`${baseId}-perTrip`}>
                <span className="poe-calc-letter">E</span>
                Odvoz po turi <small>(opciono)</small>
              </label>
              <div className="poe-calc-input">
                <input
                  id={`${baseId}-perTrip`}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0"
                  value={prices.perTrip}
                  onChange={(e) =>
                    setPrices((p) => ({ ...p, perTrip: e.target.value }))
                  }
                />
                <span className="poe-calc-unit">din</span>
              </div>
            </div>
          </div>

          <p className="poe-calc-formula">
            V = A × B × C · rastresito ≈ V × {format(looseFactor, 2)} · kamion{" "}
            {truckCapacity} m³
          </p>
        </div>

        {/* ===== Desno: rezultat ===== */}
        <div className="poe-calc-result" aria-live="polite">
          {ready ? (
            <>
              <div className="poe-calc-main">
                <span className="poe-calc-result-label">Zapremina iskopa</span>
                <span className="poe-calc-volume">
                  {format(shownVolume)}
                  <small> m³</small>
                </span>
                <span className="poe-calc-equation">{formula}</span>
              </div>

              <dl className="poe-calc-rows">
                <div>
                  <dt>Rastresite zemlje</dt>
                  <dd>≈ {format(loose)} m³</dd>
                </div>
                <div>
                  <dt>Odvoz kamionom</dt>
                  <dd>
                    ≈ {trips} {tripsWord(trips)}
                  </dd>
                </div>
                {cost > 0 && (
                  <div className="poe-calc-row--cost">
                    <dt>Okvirna cena</dt>
                    <dd>{formatMoney(shownCost)} din</dd>
                  </div>
                )}
              </dl>

              <div className="poe-calc-trucks" aria-hidden="true">
                {Array.from({ length: Math.min(trips, 30) }).map((_, i) => (
                  <span
                    key={`${mode}-${i}`}
                    className="poe-calc-truck"
                    style={{ animationDelay: `${i * 45}ms` }}
                  >
                    <TruckIcon size={22} />
                  </span>
                ))}
                {trips > 30 && (
                  <span className="poe-calc-more">+{trips - 30}</span>
                )}
              </div>

              <p className="poe-calc-note">
                Okvirni račun, bez dolaska mašine i dodatnih radova. Tačnu
                količinu i cenu potvrđujemo na terenu.
              </p>

              <a href="/kontakt/" className="poe-calc-send" onClick={handleSend}>
                {sent ? "Mere su dodate u upit" : "Pošalji ove mere u upitu"}
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
            </>
          ) : (
            <div className="poe-calc-empty">
              <TruckIcon size={48} />
              <p>Upišite A, B i C da vidite koliko je kubika iskopa.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default PricesOfExcavationOfFundationCalculator;
