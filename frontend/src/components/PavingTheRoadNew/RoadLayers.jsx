import { useRef } from "react";
import "./PavingTheRoadNew.css";
import { gsap, useGSAP, MQ } from "./gsap";
import { LAYERS } from "../../data/pavingTheRoad";

/*
 * NOVA SEKCIJA — „Slojevi puta“ (id="usluge", poglavlje u donjoj traci)
 * Desktop: sekcija se zakuca, a skrolom se put gradi sloj po sloj
 * (posteljica → geotekstil → tampon 0–63 → tampon 0–31 → završni sloj → valjak).
 * Telefon: animacija se pusti jednom, a svi slojevi su ispod kao lista.
 * Bez animacija (prefers-reduced-motion): odmah se vidi gotov presek.
 */

// Geometrija preseka (SVG jedinice). Put je trapez — svaki sloj je malo uži od donjeg.
const BASE_Y = 330;
const BANDS = [
  { key: "geo", h: 6, inset: 0 },
  { key: "t63", h: 78, inset: 10 },
  { key: "t31", h: 40, inset: 34 },
  { key: "zav", h: 22, inset: 48 },
];
const X0 = 70;
const X1 = 730;
let acc = BASE_Y;
const SHAPES = BANDS.map((b) => {
  const bottom = acc;
  const top = acc - b.h;
  acc = top;
  const slope = b.h * 0.9; // kosina ivice
  return {
    ...b,
    top,
    bottom,
    d: `M${X0 + b.inset},${bottom} L${X1 - b.inset},${bottom} L${X1 - b.inset - slope},${top} L${X0 + b.inset + slope},${top} Z`,
  };
});
const ROAD_TOP = acc;

export default function RoadLayers() {
  const root = useRef(null);

  useGSAP(
    () => {
      const el = root.current;
      const setStep = (i) => {
        if (el.dataset.step !== String(i)) el.dataset.step = String(i);
      };

      // Zajednička animacija gradnje puta (koristi se i na desktopu i na telefonu)
      const build = (tl) => {
        tl.addLabel("s0")
          .from(".pr-hatch line", { scaleX: 0, transformOrigin: "left center", stagger: 0.04, duration: 0.6 }, "s0")
          .from(".pr-press", { y: -40, autoAlpha: 0, stagger: 0.06, duration: 0.5 }, "s0+=0.1")
          .to(".pr-press", { autoAlpha: 0, duration: 0.3 }, "s0+=0.8");
        SHAPES.forEach((s, i) => {
          const lbl = `s${i + 1}`;
          tl.addLabel(lbl, "+=0.25")
            .from(`.pr-band--${s.key}`, { y: -170, autoAlpha: 0, duration: 0.8, ease: "power3.in" }, lbl)
            .from(`.pr-dim--${s.key}`, { autoAlpha: 0, x: 20, duration: 0.4 }, `${lbl}+=0.6`)
            .fromTo(".pr-dust", { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 0.9, scale: 1, duration: 0.15, yoyo: true, repeat: 1 }, `${lbl}+=0.75`);
        });
        tl.addLabel("roll", "+=0.2")
          .fromTo(".pr-roller", { x: -260 }, { x: 980, duration: 2.2, ease: "none" }, "roll")
          .fromTo(".pr-drum", { rotation: 0 }, { rotation: 720, transformOrigin: "50% 50%", duration: 2.2, ease: "none" }, "roll")
          .from(".pr-shine", { scaleX: 0, transformOrigin: "left center", duration: 2.2, ease: "none" }, "roll");
        return tl;
      };

      const labelsToStep = (tl) => {
        const times = ["s0", "s1", "s2", "s3", "s4", "roll"].map((l) => tl.labels[l]);
        return () => {
          const t = tl.time();
          let step = 0;
          times.forEach((lt, i) => {
            if (t >= lt - 0.05) step = Math.min(i, LAYERS.length - 1);
          });
          setStep(step);
          el.style.setProperty("--pr-p", tl.progress().toFixed(3));
        };
      };

      const mm = gsap.matchMedia();

      mm.add(MQ.desktop, () => {
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=320%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
          },
        });
        build(tl);
        tl.eventCallback("onUpdate", labelsToStep(tl));
      });

      mm.add(MQ.mobile, () => {
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: { trigger: ".pr-cut", start: "top 75%", once: true },
        });
        build(tl).timeScale(1.6);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="usluge" className="pr pr--dark pr-layers" data-step="0" aria-labelledby="pr-layers-title">
      <div className="pr-wrap pr-layers-grid">
        <div className="pr-layers-copy">
          <p className="pr-eyebrow">Slojevi puta</p>
          <h2 id="pr-layers-title" className="pr-title">
            Dobar put se gradi <em>ispod površine.</em>
          </h2>
          <p className="pr-lead">
            Ono što vidite je samo poslednjih par centimetara. Evo šta je ispod — sloj po sloj, onako kako ga mi gradimo.
          </p>

          <ol className="pr-layer-list">
            {LAYERS.map((l, i) => (
              <li key={l.key} className="pr-layer-item" data-i={i}>
                <span className="pr-layer-num">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3>
                    {l.name} <small>{l.size}</small>
                  </h3>
                  <p className="pr-layer-thick">{l.thick}</p>
                  <p className="pr-text">{l.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="pr-cut" aria-hidden="true">
          <div className="pr-cut-meter">
            <span style={{ transform: "scaleY(var(--pr-p, 1))" }} />
          </div>
          <svg viewBox="0 0 860 470" className="pr-cut-svg">
            <defs>
              <pattern id="pr-soil" width="26" height="22" patternUnits="userSpaceOnUse">
                <rect width="26" height="22" fill="#582719" />
                <circle cx="5" cy="6" r="1.6" fill="#582719" />
                <circle cx="17" cy="15" r="2.2" fill="#582719" />
                <circle cx="22" cy="4" r="1" fill="#8b3a22" />
              </pattern>
              <pattern id="pr-stone-l" width="34" height="26" patternUnits="userSpaceOnUse">
                <rect width="34" height="26" fill="#686765" />
                <path d="M2 6l7-4 8 3-1 8-9 2z" fill="#807e7b" />
                <path d="M19 15l9-3 5 6-4 7-9-1z" fill="#747270" />
                <path d="M5 18l6 1 2 6-8 0z" fill="#979591" />
              </pattern>
              <pattern id="pr-stone-s" width="16" height="12" patternUnits="userSpaceOnUse">
                <rect width="16" height="12" fill="#8b8a86" />
                <circle cx="3" cy="3" r="2" fill="#a2a19c" />
                <circle cx="11" cy="7" r="2.4" fill="#747270" />
                <circle cx="6" cy="10" r="1.3" fill="#aeaca7" />
              </pattern>
              <pattern id="pr-fine" width="8" height="6" patternUnits="userSpaceOnUse">
                <rect width="8" height="6" fill="#3a3938" />
                <circle cx="2" cy="2" r="0.9" fill="#5d5c5a" />
                <circle cx="6" cy="4" r="0.8" fill="#51504f" />
              </pattern>
            </defs>

            {/* tlo + posteljica */}
            <rect x="0" y={BASE_Y} width="860" height={470 - BASE_Y} fill="url(#pr-soil)" />
            <rect x="0" y={BASE_Y} width="860" height="34" fill="#582719" />
            <g className="pr-hatch" stroke="rgba(255, 204, 0, 0.35)" strokeWidth="2">
              {[0, 1, 2].map((i) => (
                <line key={i} x1="0" x2="860" y1={BASE_Y + 8 + i * 9} y2={BASE_Y + 8 + i * 9} strokeDasharray="14 10" />
              ))}
            </g>
            {[160, 400, 640].map((x) => (
              <path key={x} className="pr-press" d={`M${x} ${BASE_Y - 70}v40m-12 -12l12 12 12-12`} stroke="#ffcc00" strokeWidth="4" fill="none" strokeLinecap="round" />
            ))}

            {/* slojevi */}
            {SHAPES.map((s) => (
              <path
                key={s.key}
                className={`pr-band pr-band--${s.key}`}
                d={s.d}
                fill={
                  s.key === "geo" ? "#f4f1ea" : s.key === "t63" ? "url(#pr-stone-l)" : s.key === "t31" ? "url(#pr-stone-s)" : "url(#pr-fine)"
                }
                stroke="rgba(11, 11, 12, 0.35)"
                strokeWidth="1"
              />
            ))}
            <path
              className="pr-shine"
              d={`M${X0 + 48 + 20} ${ROAD_TOP + 1} H${X1 - 48 - 20}`}
              stroke="#ffcc00"
              strokeWidth="3"
              strokeDasharray="26 18"
            />

            {/* kote (debljine) */}
            {SHAPES.filter((s) => s.key !== "geo").map((s) => {
              const label = s.key === "t63" ? "20–30 cm" : s.key === "t31" ? "10–15 cm" : "5–10 cm";
              return (
                <g key={s.key} className={`pr-dim pr-dim--${s.key}`}>
                  <path d={`M748 ${s.bottom - 1}v${-(s.h - 2)}M742 ${s.bottom - 1}h12M742 ${s.top + 1}h12`} stroke="#ffcc00" strokeWidth="2" fill="none" />
                  <text x="760" y={(s.top + s.bottom) / 2 + 5} fill="#f4f1ea" fontSize="15" fontWeight="700">
                    {label}
                  </text>
                </g>
              );
            })}
            <g className="pr-dim pr-dim--geo">
              <text x="760" y={BASE_Y - 2} fill="#d1cfc9" fontSize="13">geotekstil</text>
            </g>

            {/* prašina pri padu sloja */}
            <g className="pr-dust" fill="rgba(244, 241, 234, 0.55)">
              <circle cx="120" cy={ROAD_TOP + 20} r="10" />
              <circle cx="690" cy={ROAD_TOP + 24} r="8" />
              <circle cx="150" cy={ROAD_TOP + 34} r="6" />
              <circle cx="660" cy={ROAD_TOP + 36} r="5" />
            </g>

            {/* vibro valjak */}
            <g className="pr-roller" transform={`translate(0 ${ROAD_TOP})`}>
              <g transform="translate(0 0)">
                <rect x="-6" y="-112" width="96" height="64" rx="8" fill="#ffcc00" />
                <rect x="10" y="-150" width="56" height="44" rx="6" fill="none" stroke="#ffcc00" strokeWidth="6" />
                <rect x="16" y="-144" width="44" height="34" rx="3" fill="rgba(158, 165, 169, 0.25)" />
                <rect x="60" y="-70" width="70" height="22" rx="4" fill="#cea502" />
                <circle cx="18" cy="-26" r="24" fill="#222222" stroke="#ffcc00" strokeWidth="4" />
                <g transform="translate(108 -32)">
                  <g className="pr-drum">
                    <circle r="32" fill="#2e2e2d" stroke="#ffcc00" strokeWidth="5" />
                    <path d="M-26 0H26M0 -26V26" stroke="#ffcc00" strokeWidth="3" />
                  </g>
                </g>
                <path d="M150 -20q8 -8 0 -16M162 -14q12 -14 0 -28" stroke="#ffcc00" strokeWidth="3" fill="none" opacity=".7" />
              </g>
            </g>
          </svg>

          <ol className="pr-cut-steps">
            {LAYERS.map((l, i) => (
              <li key={l.key} data-i={i}>
                {l.name}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
