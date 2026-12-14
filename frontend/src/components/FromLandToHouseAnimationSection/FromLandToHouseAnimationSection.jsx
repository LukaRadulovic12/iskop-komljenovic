"use client";
/*
  ISKOP KOMLJENOVIĆ — 3D (noćno gradilište → presek tla) kao React komponenta.
  Korišćenje:  <FromLandToHouseAnimationSection />  (telefon se čita iz src/data/fromLandToHouse.js)
  Modeli (.glb) idu u public/models/ (ili prosledi modelBase="/neka/putanja/").
  Stilovi su u FromLandToHouseAnimationSection.css (isti folder).
  Fontovi se učitavaju u index.html (<link> sa display=optional).

  CLS optimizacije:
  - Fontovi iz index.html sa display=optional (umesto @import-a u CSS-u)
    → logo/meni/naslov više ne „skaču" kad se font učita.
  - Canvas je zaključan na veličinu pozornice (!important), ne može da bude 0×0
    niti da ga three.js inline stilom razvuče; pojavljuje se preko opacity, ne display.
  - Promenljivi tekst u HUD čipu ima fiksnu širinu → čip ne menja širinu po sloju.
*/
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { CONTACT } from "../../data/fromLandToHouse";
import "./FromLandToHouseAnimationSection.css";
const LAYERS = [
  {
    key: "asfalt",
    from: 0,
    to: 0.5,
    name: "Asfalt i tampon",
    color: "#51504f",
    h: 75,
    range: "0,00 → −0,50 m",
    text: "Tvrda kora grada. Asfalt se seče i razbija, tampon ispod skida — a posle prekopa podloga se vraća i sabija.",
    tags: ["Sečenje asfalta", "Prekopi"],
  },
  {
    key: "instal",
    from: 0.5,
    to: 1.8,
    name: "Instalacije",
    color: "#8b3a22",
    h: 110,
    range: "−0,50 → −1,80 m",
    text: "Vodovod, kanalizacija, struja, gas i optika — sve je tu, na metar ispod vaših nogu. Ovde se kopa pažljivo: uz trake upozorenja i ručni iskop oko cevi.",
    tags: ["Kanali", "Priključci", "Šahtovi"],
  },
  {
    key: "glina",
    from: 1.8,
    to: 3.5,
    name: "Glina",
    color: "#8b3a22",
    h: 110,
    range: "−1,80 → −3,50 m",
    text: "Gusta i nosiva. Ovde nastaju temelji i podrumi — dno ravno po koti, strane iskopa čiste.",
    tags: ["Temelji", "Podrumi"],
  },
  {
    key: "sljunak",
    from: 3.5,
    to: 5,
    name: "Pesak i šljunak",
    color: "#8b3a22",
    h: 100,
    range: "−3,50 → −5,00 m",
    text: "Rastresit sloj koji propušta vodu. Traži stabilne kosine i rukovaoca koji zna kada da stane.",
    tags: ["Bazeni", "Drenaže", "Tampon"],
  },
  {
    key: "voda",
    from: 5,
    to: 6,
    name: "Podzemna voda",
    color: "#9ea5a9",
    h: 90,
    range: "−5,00 → −6,00 m",
    text: "Nivo podzemne vode menja se sa godišnjim dobom. Proveravamo ga pre iskopa — da vas ne iznenadi usred posla.",
    tags: ["Procena terena"],
  },
  {
    key: "stena",
    from: 6,
    to: 8.6,
    name: "Lapor i stena",
    color: "#51504f",
    h: 110,
    range: "−6,00 → −8,60 m",
    text: "Najtvrđi sloj. Tamo gde kašika više ne može, nastupa hidraulični čekić.",
    tags: ["Razbijanje stene", "Duboki iskopi"],
  },
];

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="square"
    >
      <path d="M4 12h15" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

export default function FromLandToHouseAnimationSection({
  phone = CONTACT.phoneLabel,
  phoneHref = `tel:${CONTACT.phone}`,
  ctaHref = CONTACT.contactHref,
  modelBase = "/models/",
}) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    let unmount = null;
    let cancelled = false;
    // Kod scene i modeli se učitavaju tek kad se sekcija približi ekranu,
    // da ne usporavaju otvaranje stranice (ovo je 3. 3D scena na stranici).
    const mount = () => {
      import("./Scene.js").then(({ mountIskopHero }) => {
        if (!cancelled && rootRef.current)
          unmount = mountIskopHero(rootRef.current, { modelBase });
      });
    };
    let io = null;
    if (root && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            io.disconnect();
            mount();
          }
        },
        { rootMargin: "100% 0px" },
      );
      io.observe(root);
    } else mount();
    return () => {
      cancelled = true;
      io && io.disconnect();
      if (unmount) unmount();
    };
  }, [modelBase]);

  return (
    <section
      ref={rootRef}
      className="ik-hero"
      id="ispod-tla"
      aria-label="Šta je ispod placa — presek slojeva tla"
    >
      <div className="ik-stage" aria-hidden="true">
        <div className="ik-vignette" />
        <div className="ik-shade" />
        <div className="ik-hud">
          <div className="ik-laser">
            <div className="ik-chip">
              <span className="ik-chip-depth">±0,00 m</span>
              <i className="ik-chip-sep" />
              <span className="ik-chip-name">Površina</span>
            </div>
          </div>
          <div className="ik-profile">
            <span className="ik-plabel ik-plabel--top">±0,00</span>
            <span className="ik-plabel ik-plabel--bot">−8,60 m</span>
            <span className="ik-ind" />
          </div>
        </div>
        <div className="ik-loader">
          <i>
            <b />
          </i>
          <span className="ik-loader-txt">Učitavam 3D scenu</span>
        </div>
      </div>

      <div className="ik-world">
        {/* 1) Noćno gradilište */}
        <div className="ik-band ik-band--city">
          <div className="ik-city-content">
            <div className="ik-container">
              <div className="ik-kicker">
                <b className="ik-chapter">08</b>
                <span>Ispod tla</span>
                <i />
                <b>±0,00 m</b>
              </div>
              <h2 className="ik-h1">
                <span>Šta je ispod</span>
                <span className="ik-outline">vašeg placa?</span>
              </h2>
              <p className="ik-lead">
                Pre nego što bager zagrize, treba znati šta ga čeka. Spustite se
                kroz šest slojeva tla — od asfalta do stene — i pogledajte kako
                radimo na svakom od njih.
              </p>
              <div className="ik-ctas">
                <Link className="ik-btn ik-btn--y" to={ctaHref}>
                  Zatražite ponudu <Arrow />
                </Link>
                <a className="ik-btn ik-btn--ghost" href={phoneHref}>
                  Pozovite: {phone}
                </a>
              </div>
              <div className="ik-hint">
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ffcc00"
                  strokeWidth="2.4"
                  strokeLinecap="square"
                >
                  <path d="M12 4v15" />
                  <path d="M6 13l6 6 6-6" />
                </svg>
                Skrolujte — spuštamo se ispod gradilišta
              </div>
            </div>
          </div>
        </div>

        {/* 2) Slojevi: from/to = dubina u metrima, h = dužina skrola (% ekrana) */}
        {LAYERS.map((L, i) => (
          <div
            key={L.key}
            className="ik-band"
            data-key={L.key}
            data-from={L.from}
            data-to={L.to}
            data-name={L.name}
            data-color={L.color}
            style={{ "--h": String(L.h) }}
          >
            <div className="ik-wrap">
              <article className="ik-panel">
                <div className="ik-ptop">
                  <b>
                    {String(i + 1).padStart(2, "0")} /{" "}
                    {String(LAYERS.length).padStart(2, "0")}
                  </b>
                  <span>{L.range}</span>
                </div>
                <h3 className="ik-lname">{L.name}</h3>
                <p>{L.text}</p>
                <div className="ik-we">
                  <small>Šta radimo</small>
                  {L.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </article>
            </div>
          </div>
        ))}

        {/* 3) Dno: kamera se povlači i pokazuje ceo presek */}
        <div
          className="ik-band ik-band--end"
          data-key="dno"
          data-from="8.6"
          data-to="8.6"
          data-name="Dno iskopa"
          style={{ "--h": "130" }}
        >
          <div className="ik-wrap">
            <div className="ik-end">
              <div className="ik-kicker">
                <b>−8,60 m</b>
                <i />
                <span>Dno iskopa</span>
              </div>
              <h3>
                <span>Došli smo do dna.</span>
                <span>Vaš teren je sledeći.</span>
              </h3>
              <div className="ik-ctas">
                <Link className="ik-btn ik-btn--y" to={ctaHref}>
                  Zatražite ponudu <Arrow />
                </Link>
                <a className="ik-btn ik-btn--ghost" href={phoneHref}>
                  Pozovite: {phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
