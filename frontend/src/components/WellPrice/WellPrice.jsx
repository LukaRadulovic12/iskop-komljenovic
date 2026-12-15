import { useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./WellPrice.css";
import { PHONE, PHONE_LABEL } from "../../data/contact";
import { VRSTE, DODACI, FAKTORI, PITANJA, PDV } from "../../data/wellPrices";
import heroVideo from "../../assets/radovi/busenje-bunara-2.mp4";
import heroPoster from "../../assets/radovi/posteri/busenje-bunara-2.jpg?w=1600&format=webp";
import fotoBunar from "../../assets/radovi/busenje-bunara.jpg?w=1200&format=webp";

/* ---------- pomoćne ---------- */
const din = (n) => `${Math.round(n).toLocaleString("sr-RS")} din`;
const cenaTekst = (c, saPdv) => (c == null ? "[cena]" : din(saPdv ? c * (1 + PDV) : c));
const metri = (m) => `${String(m).replace(".", ",")} m`;

function Strelica() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/* ---------- 1. HERO ---------- */
const manjeAnimacija = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function WellPriceHero() {
  // uz „manje animacija“ video stoji na prvoj sličici
  const [autoPlay] = useState(() => !manjeAnimacija());
  return (
    <header className="wp-hero">
      <video
        className="wp-hero-video"
        src={heroVideo}
        poster={heroPoster}
        autoPlay={autoPlay}
        muted
        loop
        playsInline
        aria-hidden="true"
      />
      <div className="wp-hero-in">
        <h1 className="wp-hero-title">
          Cena iskopa
          <br />i bušenja <span>bunara</span>
        </h1>
        <p className="wp-hero-lead">
          Bunar se plaća po metru dubine. Ovde vidite cenovnik, šta ulazi u
          cenu i koliko otprilike košta bunar na vašem placu.
        </p>
        <div className="wp-hero-actions">
          <a className="wp-btn wp-btn--yellow" href="#kalkulator">
            Izračunajte okvirnu cenu
            <Strelica />
          </a>
          <a className="wp-link wp-link--light" href={`tel:${PHONE}`}>
            ili pozovite <b>{PHONE_LABEL}</b>
          </a>
        </div>
      </div>
    </header>
  );
}

/* ---------- 2. CENOVNIK ---------- */
export function WellPriceTable() {
  const [saPdv, setSaPdv] = useState(false);
  return (
    <section className="wp-sec wp-sec--light" aria-labelledby="wp-cenovnik">
      <div className="wp-wrap">
        <div className="wp-head wp-head--split">
          <div>
            <h2 id="wp-cenovnik" className="wp-title">
              Cenovnik po <em>metru dubine</em>
            </h2>
            <p className="wp-lead">
              Plaćate onoliko metara koliko je stvarno iskopano ili izbušeno.
              Obilazak placa i ponuda su besplatni.
            </p>
          </div>
          <div className="wp-toggle" role="group" aria-label="Prikaz cena">
            <button type="button" aria-pressed={!saPdv} onClick={() => setSaPdv(false)}>
              Bez PDV-a
            </button>
            <button type="button" aria-pressed={saPdv} onClick={() => setSaPdv(true)}>
              Sa PDV-om
            </button>
          </div>
        </div>

        <ul className="wp-rows">
          {VRSTE.map((v) => (
            <li key={v.id} className="wp-row">
              <div className="wp-row-name">
                <h3>{v.naziv}</h3>
                <p>{v.zaSta}</p>
              </div>
              <dl className="wp-row-facts">
                <div>
                  <dt>Dubina</dt>
                  <dd>
                    {v.dubina.min} – {v.dubina.max} m
                  </dd>
                </div>
                <div>
                  <dt>Trajanje</dt>
                  <dd>{v.trajanje}</dd>
                </div>
              </dl>
              <ul className="wp-row-inc" aria-label="U cenu ulazi">
                {v.ulazi.map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
              <p className="wp-row-price">
                <b>{cenaTekst(v.cenaPoMetru, saPdv)}</b>
                <span>po metru</span>
              </p>
            </li>
          ))}
        </ul>

        <div className="wp-extra">
          <h3>Plaća se posebno, samo ako vam treba</h3>
          <ul>
            {Object.values(DODACI).map((d) => (
              <li key={d.naziv}>
                <span>{d.naziv}</span>
                <b>
                  {cenaTekst(d.cena, saPdv)}
                  <small> / {d.jedinica}</small>
                </b>
              </li>
            ))}
            <li>
              <span>Obilazak placa i pismena ponuda</span>
              <b>Besplatno</b>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- 3. KALKULATOR ---------- */
export function WellPriceCalculator() {
  const uid = useId();
  const [vrstaId, setVrstaId] = useState(VRSTE[0].id);
  const vrsta = VRSTE.find((v) => v.id === vrstaId);
  const [dubine, setDubine] = useState(() =>
    Object.fromEntries(VRSTE.map((v) => [v.id, v.dubina.tipicno])),
  );
  const [pumpa, setPumpa] = useState(false);
  const [cevM, setCevM] = useState(0);
  const [saPdv, setSaPdv] = useState(false);
  const dubina = dubine[vrstaId];

  const racun = useMemo(() => {
    const stavke = [
      { t: `${vrsta.naziv}, ${metri(dubina)}`, c: vrsta.cenaPoMetru, k: dubina },
    ];
    if (pumpa) stavke.push({ t: DODACI.pumpa.naziv, c: DODACI.pumpa.cena, k: 1 });
    if (cevM > 0) stavke.push({ t: `${DODACI.cev.naziv}, ${cevM} m`, c: DODACI.cev.cena, k: cevM });
    const faktor = saPdv ? 1 + PDV : 1;
    const nepoznato = stavke.some((s) => s.c == null);
    const ukupno = stavke.reduce((sum, s) => sum + (s.c ?? 0) * s.k, 0) * faktor;
    return { stavke, nepoznato, ukupno, faktor };
  }, [vrsta, dubina, pumpa, cevM, saPdv]);

  const procenat = ((dubina - vrsta.dubina.min) / (vrsta.dubina.max - vrsta.dubina.min)) * 100;
  const dubinaUOkviru = (dubina / vrsta.dubina.max) * 100;

  return (
    <section id="kalkulator" className="wp-sec wp-sec--dark" aria-labelledby="wp-kalk">
      <div className="wp-wrap">
        <div className="wp-head">
          <h2 id="wp-kalk" className="wp-title">
            Koliko košta <em>vaš bunar?</em>
          </h2>
          <p className="wp-lead">
            Izaberite vrstu bunara i pomerite dubinu. Ako ne znate dubinu,
            pitajte komšije na kojoj dubini su oni našli vodu.
          </p>
        </div>

        <div className="wp-calc">
          {/* presek bunara: raste sa dubinom */}
          <div className="wp-shaft" aria-hidden="true">
            <div className="wp-shaft-ground" />
            <div className="wp-shaft-hole" style={{ height: `${dubinaUOkviru}%` }}>
              <span className="wp-shaft-label">{metri(dubina)}</span>
            </div>
            <ol className="wp-shaft-ruler">
              {[0, 0.25, 0.5, 0.75, 1].map((p) => (
                <li key={p} style={{ top: `${p * 100}%` }}>
                  {metri(Math.round(vrsta.dubina.max * p * 10) / 10)}
                </li>
              ))}
            </ol>
          </div>

          <div className="wp-calc-form">
            <fieldset className="wp-field">
              <legend>Vrsta bunara</legend>
              <div className="wp-seg">
                {VRSTE.map((v) => (
                  <label key={v.id} data-on={v.id === vrstaId ? "" : undefined}>
                    <input
                      type="radio"
                      name={`${uid}-vrsta`}
                      value={v.id}
                      checked={v.id === vrstaId}
                      onChange={() => setVrstaId(v.id)}
                    />
                    {v.kratko}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="wp-field">
              <label htmlFor={`${uid}-dubina`} className="wp-field-label">
                Dubina bunara <output htmlFor={`${uid}-dubina`}>{metri(dubina)}</output>
              </label>
              <input
                id={`${uid}-dubina`}
                type="range"
                className="wp-range"
                min={vrsta.dubina.min}
                max={vrsta.dubina.max}
                step={vrsta.dubina.korak}
                value={dubina}
                style={{ "--p": `${procenat}%` }}
                onChange={(e) => setDubine((d) => ({ ...d, [vrstaId]: Number(e.target.value) }))}
              />
              <div className="wp-range-ends" aria-hidden="true">
                <span>{metri(vrsta.dubina.min)}</span>
                <span>{metri(vrsta.dubina.max)}</span>
              </div>
            </div>

            <label className="wp-check">
              <input type="checkbox" checked={pumpa} onChange={(e) => setPumpa(e.target.checked)} />
              <span className="wp-check-box" aria-hidden="true" />
              Treba mi i pumpa sa ugradnjom
            </label>

            <div className="wp-field">
              <label htmlFor={`${uid}-cev`} className="wp-field-label">
                Cev od bunara do kuće <output htmlFor={`${uid}-cev`}>{cevM === 0 ? "ne treba" : `${cevM} m`}</output>
              </label>
              <input
                id={`${uid}-cev`}
                type="range"
                className="wp-range"
                min={0}
                max={80}
                step={1}
                value={cevM}
                style={{ "--p": `${(cevM / 80) * 100}%` }}
                onChange={(e) => setCevM(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="wp-bill" aria-live="polite">
            <div className="wp-bill-top">
              <span>Okvirna cena</span>
              <div className="wp-toggle wp-toggle--small" role="group" aria-label="PDV">
                <button type="button" aria-pressed={!saPdv} onClick={() => setSaPdv(false)}>
                  Bez PDV
                </button>
                <button type="button" aria-pressed={saPdv} onClick={() => setSaPdv(true)}>
                  Sa PDV
                </button>
              </div>
            </div>
            <ul className="wp-bill-lines">
              {racun.stavke.map((s) => (
                <li key={s.t}>
                  <span>{s.t}</span>
                  <b>{s.c == null ? "[cena]" : din(s.c * s.k * racun.faktor)}</b>
                </li>
              ))}
            </ul>
            {racun.nepoznato ? (
              <p className="wp-bill-total wp-bill-total--ask">
                Cenu dobijate telefonom ili na obilasku
              </p>
            ) : (
              <p className="wp-bill-total">
                <small>Ukupno oko</small>
                {din(racun.ukupno)}
              </p>
            )}
            <p className="wp-bill-note">
              Ovo je procena. Tačnu cenu dobijate u pismenoj ponudi posle
              besplatnog obilaska placa.
            </p>
            <a className="wp-btn wp-btn--yellow wp-btn--block" href={`tel:${PHONE}`}>
              Pozovite {PHONE_LABEL}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 4. PRIMER RAČUNA ---------- */
export function WellPriceExample() {
  const v = VRSTE[0];
  const m = v.dubina.tipicno;
  const imaCenu = v.cenaPoMetru != null;
  return (
    <section className="wp-sec wp-sec--light" aria-labelledby="wp-primer">
      <div className="wp-wrap wp-example">
        <figure className="wp-example-photo">
          <img src={fotoBunar} alt="Bušenje bunara u dvorištu" loading="lazy" decoding="async" />
          <figcaption>Bušenje bunara u dvorištu</figcaption>
        </figure>
        <div>
          <h2 id="wp-primer" className="wp-title">
            Primer: <em>bušeni bunar od {m} m</em>
          </h2>
          <p className="wp-lead">
            Komšije su našle vodu na oko {m - 2} m. Idemo još 2 m u sloj sa
            vodom, da bunar ne presuši leti.
          </p>
          <ul className="wp-sum">
            <li>
              <span>Bušenje, cevi, filter i ispiranje</span>
              <b>
                {m} m × {cenaTekst(v.cenaPoMetru, false)}
              </b>
            </li>
            <li>
              <span>Obilazak i ponuda</span>
              <b>0 din</b>
            </li>
            <li className="wp-sum-total">
              <span>Ukupno za bunar, bez PDV-a</span>
              <b>{imaCenu ? din(m * v.cenaPoMetru) : "[ukupno]"}</b>
            </li>
          </ul>
          <p className="wp-small">
            Pumpa i cev do kuće nisu uračunati — dodaju se samo ako vam trebaju.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 5. OD ČEGA ZAVISI ---------- */
export function WellPriceFactors() {
  return (
    <section className="wp-sec wp-sec--navy" aria-labelledby="wp-faktori">
      <div className="wp-wrap">
        <div className="wp-head">
          <h2 id="wp-faktori" className="wp-title">
            Od čega zavisi <em>cena</em>
          </h2>
        </div>
        <ol className="wp-factors">
          {FAKTORI.map((f) => (
            <li key={f.naslov}>
              <h3>{f.naslov}</h3>
              <p>{f.tekst}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- 6. PITANJA ---------- */
export function WellPriceFaq() {
  return (
    <section className="wp-sec wp-sec--light" aria-labelledby="wp-pitanja">
      <div className="wp-wrap wp-faq">
        <h2 id="wp-pitanja" className="wp-title">
          Pitanja o <em>ceni</em>
        </h2>
        <div className="wp-faq-list">
          {PITANJA.map((p, i) => (
            <details key={p.q} open={i === 0}>
              <summary>
                {p.q}
                <span className="wp-faq-icon" aria-hidden="true" />
              </summary>
              <p>{p.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 7. POZIV ---------- */
export function WellPriceCta() {
  return (
    <section className="wp-sec wp-sec--yellow" aria-labelledby="wp-cta">
      <div className="wp-wrap wp-cta">
        <h2 id="wp-cta" className="wp-title">
          Dođemo, pogledamo plac i damo vam tačnu cenu.
        </h2>
        <div className="wp-cta-actions">
          <a className="wp-btn wp-btn--dark" href={`tel:${PHONE}`}>
            Pozovite {PHONE_LABEL}
            <Strelica />
          </a>
          <Link className="wp-link" to="/kontakt/">
            Pošaljite upit
          </Link>
        </div>
        <p className="wp-cta-more">
          Više o bunarima: <Link to="/busenje-bunara/">Bušenje bunara</Link> ·{" "}
          <Link to="/kako-se-kopa-bunar/">Kako se kopa bunar</Link>
        </p>
      </div>
    </section>
  );
}
