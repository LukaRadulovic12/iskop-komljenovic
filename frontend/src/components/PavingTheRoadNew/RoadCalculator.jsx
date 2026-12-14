import { useId, useRef, useState } from "react";
import "./PavingTheRoadNew.css";
import { gsap, useGSAP, revealOnScroll } from "./gsap";
import { PRESETS, CALC } from "../../data/pavingTheRoad";
import { PHONE, PHONE_LABEL } from "../../data/contact";

/*
 * NOVA SEKCIJA — „Kalkulator materijala“ (id="kalkulator")
 * Unesete dužinu, širinu i namenu puta → orijentaciona količina tampona,
 * broj kamiona i geotekstila. Brojevi „otkucaju“ do nove vrednosti (GSAP).
 */
const fmt = (n, d = 0) =>
  n.toLocaleString("sr-RS", { minimumFractionDigits: d, maximumFractionDigits: d });

function compute(len, wid, preset, geo) {
  const area = len * wid;
  const t63 = (area * preset.t63) / 100;
  const t31 = (area * preset.t31) / 100;
  const vol = t63 + t31; // m³ zbijeno
  const tons = vol * CALC.density;
  const loose = vol * CALC.looseFactor;
  const trucks = Math.max(1, Math.ceil(tons / CALC.truckTons));
  return { area, vol, tons, loose, trucks, geo: geo ? area * 1.1 : 0, t63, t31 };
}

const OUT = [
  { key: "area", label: "Površina puta", unit: "m²", d: 0 },
  { key: "vol", label: "Tampon (zbijeno)", unit: "m³", d: 1 },
  { key: "tons", label: "Materijal", unit: "t", d: 0, big: true },
  { key: "trucks", label: "Kamiona kipera", unit: "tura", d: 0 },
];

function Field({ id, label, unit, value, min, max, step, onChange }) {
  return (
    <div className="pr-field">
      <div className="pr-field-top">
        <label htmlFor={id}>{label}</label>
        <span className="pr-field-num">
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          <span>{unit}</span>
        </span>
      </div>
      <input
        type="range"
        aria-label={`${label} (klizač)`}
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, Number(value) || min))}
        onChange={(e) => onChange(e.target.value)}
        style={{ "--fill": `${((Math.min(max, Math.max(min, Number(value) || min)) - min) / (max - min)) * 100}%` }}
      />
    </div>
  );
}

export default function RoadCalculator() {
  const root = useRef(null);
  const outRefs = useRef({});
  const shown = useRef(null);
  const uid = useId();

  const [len, setLen] = useState("50");
  const [wid, setWid] = useState("3.5");
  const [presetKey, setPresetKey] = useState("std");
  const [geo, setGeo] = useState(true);

  const preset = PRESETS.find((p) => p.key === presetKey);
  const L = Math.max(0, Number(String(len).replace(",", ".")) || 0);
  const W = Math.max(0, Number(String(wid).replace(",", ".")) || 0);
  const r = compute(L, W, preset, geo);

  useGSAP(
    () => {
      const reveal = revealOnScroll(root.current);
      return () => reveal.revert();
    },
    { scope: root },
  );

  // brojevi se „vrte“ do nove vrednosti
  useGSAP(
    () => {
      const target = { area: r.area, vol: r.vol, tons: r.tons, trucks: r.trucks };
      const write = () =>
        OUT.forEach((o) => {
          const node = outRefs.current[o.key];
          if (node) node.textContent = fmt(shown.current[o.key], o.d);
        });
      if (!shown.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        shown.current = { ...target };
        write();
        return;
      }
      gsap.to(shown.current, {
        ...target,
        duration: 0.7,
        ease: "power3.out",
        overwrite: true,
        onUpdate: write,
        onComplete: () => {
          shown.current.trucks = target.trucks;
          write();
        },
      });
    },
    { dependencies: [r.area, r.vol, r.tons, r.trucks], scope: root },
  );

  const total = preset.t63 + preset.t31;

  return (
    <section ref={root} id="kalkulator" className="pr pr--dark pr-calc" aria-labelledby="pr-calc-title">
      <div className="pr-wrap">
        <header className="pr-head pr-head--split">
          <div>
            <p className="pr-eyebrow pr-rv">Kalkulator materijala</p>
            <h2 id="pr-calc-title" className="pr-title pr-rv">
              Koliko kamena <em>vam treba?</em>
            </h2>
          </div>
          <p className="pr-lead pr-rv">
            Pomerite klizače i odmah vidite okvirnu količinu tampona i broj kamiona. Tačnu računicu dobijate posle obilaska.
          </p>
        </header>

        <div className="pr-calc-grid">
          <form className="pr-calc-form pr-rv" onSubmit={(e) => e.preventDefault()}>
            <Field id={`${uid}-len`} label="Dužina puta" unit="m" value={len} min={5} max={500} step={1} onChange={setLen} />
            <Field id={`${uid}-wid`} label="Širina puta" unit="m" value={wid} min={2.5} max={12} step={0.5} onChange={setWid} />

            <fieldset className="pr-presets">
              <legend>Ko će voziti po putu?</legend>
              <div>
                {PRESETS.map((p) => (
                  <label key={p.key} className="pr-preset">
                    <input
                      type="radio"
                      name={`${uid}-preset`}
                      value={p.key}
                      checked={presetKey === p.key}
                      onChange={() => setPresetKey(p.key)}
                    />
                    <span>
                      <b>{p.name}</b>
                      <small>{p.note}</small>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="pr-check">
              <input type="checkbox" checked={geo} onChange={(e) => setGeo(e.target.checked)} />
              <span>Meko ili glinovito tlo (dodaj geotekstil)</span>
            </label>
          </form>

          <div className="pr-calc-out pr-rv" aria-live="polite">
            <div className="pr-stack" aria-hidden="true">
              <span className="pr-stack-l pr-stack-l--t31" style={{ flexGrow: preset.t31 }}>
                0–31 · {preset.t31} cm
              </span>
              <span className="pr-stack-l pr-stack-l--t63" style={{ flexGrow: preset.t63 }}>
                0–63 · {preset.t63} cm
              </span>
              {geo && <span className="pr-stack-l pr-stack-l--geo">geotekstil</span>}
              <span className="pr-stack-total">{total} cm</span>
            </div>

            <dl className="pr-results">
              {OUT.map((o) => (
                <div key={o.key} className={o.big ? "pr-result pr-result--big" : "pr-result"}>
                  <dt>{o.label}</dt>
                  <dd>
                    <span ref={(n) => (outRefs.current[o.key] = n)} />
                    <small>{o.unit}</small>
                  </dd>
                </div>
              ))}
              {geo && (
                <div className="pr-result">
                  <dt>Geotekstil</dt>
                  <dd>
                    {fmt(r.geo)}
                    <small>m²</small>
                  </dd>
                </div>
              )}
            </dl>

            <p className="pr-calc-note">
              Orijentaciono: {fmt(r.t63, 1)} m³ tampona 0–63 i {fmt(r.t31, 1)} m³ tampona 0–31 (zbijeno), oko{" "}
              {fmt(r.loose, 1)} m³ rastresitog materijala. Stvarna količina zavisi od tla i nagiba.
            </p>

            <div className="pr-actions">
              <a className="pr-btn pr-btn--y" href={`tel:${PHONE}`}>
                Pozovite {PHONE_LABEL}
              </a>
              <a className="pr-btn pr-btn--line" href="#upitnik">
                Popunite upitnik
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
