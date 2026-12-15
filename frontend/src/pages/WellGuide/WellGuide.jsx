import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./WellGuide.css";
import { gsap, ScrollTrigger, useGSAP, MQ, revealOnScroll } from "../../components/PavingTheRoadNew/gsap";
import {
  META,
  HERO,
  TOC,
  BEFORE,
  TYPES,
  PLACE,
  DUG_STEPS,
  LAYERS,
  MISTAKES,
  CARE,
  FAQ,
} from "../../data/wellGuide";
import { PHONE, PHONE_LABEL } from "../../data/contact";
// prave fotografije i snimak sa terena (assets/radovi/)
import bunarVideo from "../../assets/radovi/busenje-bunara-2.mp4";
import bunarPoster from "../../assets/radovi/posteri/busenje-bunara-2.jpg";
import bunarFoto from "../../assets/radovi/busenje-bunara.jpg?w=900&format=webp";

/*
 * VODIČ „Kako se kopa bunar“ (/kako-se-kopa-bunar)
 * Cilj stranice: da ljudi koji na Google-u traže „kako se kopa bunar“ dođu na sajt,
 * dobiju koristan odgovor i na kraju pozovu / odu na uslugu /busenje-bunara.
 * Tekstovi: src/data/wellGuide.js
 */

const pad = (n) => String(n).padStart(2, "0");
const GROUND = 120; // y gde počinje tlo u SVG preseku
const BIT_TRAVEL = 340; // koliko se burgija spušta (SVG jedinice)
const DEPTHS = [0, 1, 8, 20, 35, 42]; // granice slojeva u metrima — za brojač dubine
const MAX_DEPTH = DEPTHS[DEPTHS.length - 1];

// y pozicije slojeva u SVG preseku
const ROWS = LAYERS.map((l, i) => ({
  ...l,
  y: GROUND + LAYERS.slice(0, i).reduce((s, x) => s + x.h, 0),
}));

// Strukturirani podaci za Google (članak + česta pitanja)
const JSON_LD = JSON.stringify([
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Kako se kopa bunar — vodič korak po korak",
    description: META.description,
    inLanguage: "sr-Latn",
    author: { "@type": "Organization", name: "Iskop Komljenović" },
    publisher: { "@type": "Organization", name: "Iskop Komljenović" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  },
]);

/* Zajednička mala zaglavlja sekcija */
function Head({ id, eyebrow, title, em, lead }) {
  return (
    <header className="wd-head">
      <p className="wd-eyebrow wd-rv">{eyebrow}</p>
      <h2 id={id} className="wd-h2 wd-rv">
        {title} {em && <em>{em}</em>}
      </h2>
      {lead && <p className="wd-lead wd-rv">{lead}</p>}
    </header>
  );
}

/* ---------- traka napretka čitanja ---------- */
function ReadProgress() {
  const bar = useRef(null);
  useGSAP(() => {
    gsap.fromTo(
      bar.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: 0.3 },
      },
    );
  });
  return <div ref={bar} className="wg-progress" aria-hidden="true" />;
}

/* ---------- 01 početak članka ---------- */
function WgHero() {
  return (
    <section className="wd-hero" aria-labelledby="wg-title">
      <div className="wd-wrap wd-hero-grid">
        <div className="wd-hero-copy">
          <nav className="wg-crumbs" aria-label="Putanja">
            <Link to="/">Početna</Link>
            <span aria-hidden="true">/</span>
            <span>Vodiči</span>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Kako se kopa bunar</span>
          </nav>
          <p className="wd-eyebrow">{HERO.eyebrow}</p>
          <h1 id="wg-title" className="wd-h1">
            {HERO.title} <em>{HERO.titleEm}</em>
          </h1>
          <p className="wd-lead">{HERO.lead}</p>
          <p className="wg-meta">
            <span>{META.readMin} min čitanja</span>
            <span aria-hidden="true">·</span>
            <span>Ažurirano: {META.updated}</span>
          </p>
        </div>

        <div className="wd-hero-art" aria-hidden="true">
          <svg viewBox="0 0 420 460">
            <rect x="0" y="150" width="420" height="310" fill="#582719" />
            <rect x="0" y="150" width="420" height="30" fill="#582719" />
            <rect x="0" y="180" width="420" height="80" fill="#8b3a22" />
            <rect x="0" y="260" width="420" height="70" fill="#8b3a22" />
            <rect x="0" y="330" width="420" height="50" fill="#5d5c5a" />
            <rect x="0" y="380" width="420" height="80" fill="#9ea5a9" />
            <path
              className="wd-hero-wave"
              d="M0 386 q20 -7 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0"
              fill="none"
              stroke="#9ea5a9"
              strokeWidth="3"
            />
            <line className="wd-hero-bore" x1="210" y1="150" x2="210" y2="410" stroke="#f4f1ea" strokeWidth="16" />
            <circle className="wd-hero-bit" cx="210" cy="410" r="11" fill="#ffcc00" />
            <rect x="120" y="122" width="180" height="28" rx="4" fill="#ffcc00" />
            <rect x="136" y="102" width="62" height="20" rx="3" fill="#cea502" />
            <path d="M192 122 L210 12 L228 122" fill="none" stroke="#ffcc00" strokeWidth="9" strokeLinejoin="round" />
            <path d="M198 80 h24 M195 104 h30 M203 52 h14" stroke="#ffcc00" strokeWidth="5" />
            <circle cx="148" cy="150" r="13" fill="#0b0b0c" stroke="#ffcc00" strokeWidth="4" />
            <circle cx="272" cy="150" r="13" fill="#0b0b0c" stroke="#ffcc00" strokeWidth="4" />
            <g className="wd-hero-splash" fill="#9ea5a9">
              <path d="M330 110 q9 15 0 22 q-9 -7 0 -22z" />
              <path d="M360 80 q7 12 0 18 q-7 -6 0 -18z" />
              <path d="M300 70 q6 10 0 15 q-6 -5 0 -15z" />
            </g>
          </svg>
        </div>
      </div>

      {/* sadržaj */}
      <div className="wd-wrap">
        <nav className="wg-toc" aria-labelledby="wg-toc-title">
          <p id="wg-toc-title" className="wg-toc-title">
            Sadržaj
          </p>
          <ol>
            {TOC.map((t, i) => (
              <li key={t.id}>
                <a href={`#${t.id}`}>
                  <span>{pad(i + 1)}</span>
                  {t.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}

/* ---------- 02 pre nego što počnete ---------- */
function WgBefore() {
  return (
    <section id="pre-kopanja" className="wd-sec wd-sec--paper" aria-labelledby="wg-before-title">
      <div className="wd-wrap wg-split">
        <div>
          <Head id="wg-before-title" eyebrow="01 · Priprema" title={BEFORE.title} />
          <div className="wg-prose">
            {BEFORE.paragraphs.map((p) => (
              <p key={p.slice(0, 20)} className="wd-rv">
                {p}
              </p>
            ))}
          </div>
        </div>
        <aside className="wg-tips wd-rv" aria-label="Ukratko">
          {BEFORE.tips.map((t) => (
            <div key={t.k}>
              <h3>{t.k}</h3>
              <p>{t.v}</p>
            </div>
          ))}
        </aside>
      </div>
    </section>
  );
}

/* ---------- 03 vrste bunara ---------- */
function WgTypes() {
  return (
    <section id="vrste" className="wd-sec wd-sec--paper wg-sec--tight" aria-labelledby="wg-types-title">
      <div className="wd-wrap">
        <Head
          id="wg-types-title"
          eyebrow="02 · Vrste"
          title="Tri vrste bunara —"
          em="koji vam treba?"
          lead="Pre kopanja treba odlučiti kakav bunar pravite. Od toga zavise mašine, dubina, trajanje i cena."
        />
        <div className="wd-types">
          {TYPES.map((t, i) => (
            <article key={t.key} className="wd-type wd-rv">
              <div className="wd-type-top">
                <span className="wd-type-n">{pad(i + 1)}</span>
                <span className="wd-type-tag">{t.tag}</span>
              </div>
              <h3>{t.title}</h3>
              <p className="wd-text">{t.text}</p>
              <ul>
                {t.specs.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 04 izbor mesta ---------- */
function WgPlace() {
  return (
    <section id="mesto" className="wd-sec wd-sec--dark" aria-labelledby="wg-place-title">
      <div className="wd-wrap">
        <Head id="wg-place-title" eyebrow="03 · Lokacija" title={PLACE.title} lead={PLACE.intro} />
        <div className="wg-rules">
          {PLACE.rules.map((r) => (
            <div key={r.t} className="wg-rule wd-rv">
              <p className="wg-rule-n">{r.n}</p>
              <h3>{r.t}</h3>
              <p className="wd-text">{r.d}</p>
            </div>
          ))}
        </div>
        <p className="wg-note wd-rv">{PLACE.note}</p>
      </div>
    </section>
  );
}

/* ---------- 05 kopani bunar — prstenovi tonu korak po korak ---------- */
const RINGS = 7;
const RING_H = 48;

function WgDug() {
  const root = useRef(null);

  useGSAP(
    () => {
      const el = root.current;
      const reveal = revealOnScroll(el, ".wd-rv");
      const mm = gsap.matchMedia();
      const parts = el.querySelectorAll("[data-s]");

      const setStep = (step) => {
        el.dataset.step = step;
        parts.forEach((n) => n.classList.toggle("is-on", Number(n.dataset.s) <= step));
      };
      const last = DUG_STEPS.length - 1;

      mm.add(MQ.desktop, () => {
        setStep(0);
        ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "+=280%",
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => setStep(Math.min(last, Math.floor(self.progress * DUG_STEPS.length))),
        });
      });
      mm.add(MQ.mobile, () => setStep(last));
      mm.add("(prefers-reduced-motion: reduce)", () => setStep(last));

      return () => {
        reveal.revert();
        mm.revert();
      };
    },
    { scope: root },
  );

  // koji prsten se pojavljuje u kom koraku
  const ringStep = (i) => (i === 0 ? 0 : i <= 2 ? 1 : i <= 4 ? 2 : 3);

  return (
    <section ref={root} id="kopani" className="wd-sec wd-layers wg-dug" data-step="0" aria-labelledby="wg-dug-title">
      <div className="wd-wrap wd-layers-grid">
        <div className="wd-layers-copy">
          <p className="wd-eyebrow wd-rv">04 · Korak po korak</p>
          <h2 id="wg-dug-title" className="wd-h2 wd-rv">
            Kako se kopa <em>kopani bunar</em>
          </h2>
          <ol className="wd-layer-list">
            {DUG_STEPS.map((s, i) => (
              <li key={s.title} className="wd-layer" data-i={i} style={{ "--c": "#ffcc00" }}>
                <span className="wg-step-n" aria-hidden="true">
                  {pad(i + 1)}
                </span>
                <div>
                  <h3>{s.title}</h3>
                  <p className="wd-text">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="wd-section-art" aria-hidden="true">
          <svg viewBox="0 0 600 520">
            {/* tlo */}
            {ROWS.map((r) => (
              <rect key={r.key} x="0" y={r.y} width="600" height={r.key === "voda" ? 520 - r.y : r.h} fill={r.color} opacity=".85" />
            ))}
            {/* jama — raste zajedno sa prstenovima */}
            {Array.from({ length: RINGS }, (_, i) => (
              <rect key={i} x="222" y={GROUND + i * RING_H} width="156" height={RING_H} fill="#15212d" className="wg-part" data-s={ringStep(i)} />
            ))}
            {/* voda u bunaru */}
            <rect x="236" y={GROUND + RINGS * RING_H - 90} width="128" height="90" fill="#9ea5a9" className="wg-part wg-water" data-s="3" />
            {/* šljunak na dnu */}
            <g className="wg-part" data-s="4">
              <rect x="236" y={GROUND + RINGS * RING_H - 22} width="128" height="22" fill="#aeaca7" />
              {Array.from({ length: 14 }, (_, i) => (
                <circle key={i} cx={244 + i * 9} cy={GROUND + RINGS * RING_H - 11 + (i % 2) * 5} r="4" fill="#807e7b" />
              ))}
            </g>
            {/* prstenovi */}
            {Array.from({ length: RINGS }, (_, i) => (
              <g key={i} className="wg-part wg-ring" data-s={ringStep(i)}>
                <rect x="222" y={GROUND + i * RING_H} width="14" height={RING_H - 2} fill="#bab8b3" />
                <rect x="364" y={GROUND + i * RING_H} width="14" height={RING_H - 2} fill="#bab8b3" />
                {/* spojevi — žuto od 3. koraka */}
                <rect x="218" y={GROUND + i * RING_H + RING_H - 4} width="164" height="4" className="wg-part wg-joint" data-s="2" />
              </g>
            ))}
            {/* glinena brava, ploča i poklopac */}
            <g className="wg-part" data-s="5">
              <path d={`M170 ${GROUND} L222 ${GROUND} L222 ${GROUND + 70} L196 ${GROUND + 70}z`} fill="#8b3a22" />
              <path d={`M430 ${GROUND} L378 ${GROUND} L378 ${GROUND + 70} L404 ${GROUND + 70}z`} fill="#8b3a22" />
              <rect x="150" y={GROUND - 12} width="300" height="12" fill="#9ea5a9" />
              <rect x="214" y={GROUND - 52} width="172" height="40" fill="#bab8b3" />
              <rect x="206" y={GROUND - 62} width="188" height="12" rx="3" fill="#ffcc00" />
            </g>
            {/* oznake */}
            <text x="584" y={GROUND + RINGS * RING_H - 30} textAnchor="end" className="wd-svg-label wg-part" data-s="3">
              Voda
            </text>
            <text x="584" y={GROUND + 60} textAnchor="end" className="wd-svg-label wg-part" data-s="5">
              Glinena brava
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}

/* ---------- 06 bušeni bunar — burgija ide do vode dok se skroluje ---------- */
function WgDrill() {
  const root = useRef(null);
  const depthRef = useRef(null);

  useGSAP(
    () => {
      const el = root.current;
      const reveal = revealOnScroll(el, ".wd-rv");
      const mm = gsap.matchMedia();

      // aktivan sloj i dubina prate vrh burgije
      const setStep = (p) => {
        const tip = GROUND + BIT_TRAVEL * p;
        let step = 0;
        while (step < ROWS.length - 1 && tip >= ROWS[step + 1].y) step++;
        const r = ROWS[step];
        const t = Math.min(1, (tip - r.y) / r.h);
        el.dataset.step = step;
        if (depthRef.current)
          depthRef.current.textContent = Math.round(DEPTHS[step] + t * (DEPTHS[step + 1] - DEPTHS[step]));
      };
      const done = () => {
        el.dataset.step = LAYERS.length - 1;
        if (depthRef.current) depthRef.current.textContent = MAX_DEPTH;
      };

      mm.add(MQ.desktop, () => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "+=260%",
              pin: true,
              scrub: 0.7,
              anticipatePin: 1,
              onUpdate: (self) => setStep(self.progress),
            },
          })
          .fromTo(".wd-bore", { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 1, duration: 1 }, 0)
          .fromTo(".wd-bit", { y: 0 }, { y: BIT_TRAVEL, duration: 1 }, 0)
          .fromTo(".wd-rise", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.25 }, 0.9)
          .fromTo(".wd-drop", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.03, duration: 0.15 }, 1.05);
      });

      mm.add(MQ.mobile, () => {
        done();
        gsap
          .timeline({ scrollTrigger: { trigger: ".wd-section-art", start: "top 75%", once: true } })
          .fromTo(".wd-bore", { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 1, duration: 1.6, ease: "power2.inOut" })
          .fromTo(".wd-bit", { y: 0 }, { y: BIT_TRAVEL, duration: 1.6, ease: "power2.inOut" }, 0)
          .fromTo(".wd-rise", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.5 })
          .fromTo(".wd-drop", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.3 });
      });

      mm.add("(prefers-reduced-motion: reduce)", done);

      return () => {
        reveal.revert();
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="buseni" className="wd-sec wd-layers" data-step="0" aria-labelledby="wg-drill-title">
      <div className="wd-wrap wd-layers-grid">
        <div className="wd-layers-copy">
          <p className="wd-eyebrow wd-rv">05 · Bušeni bunar</p>
          <h2 id="wg-drill-title" className="wd-h2 wd-rv">
            Kako bušilica <em>stiže do vode</em>
          </h2>
          <ol className="wd-layer-list">
            {LAYERS.map((l, i) => (
              <li key={l.key} className="wd-layer" data-i={i} style={{ "--c": l.color }}>
                <span className="wd-layer-dot" aria-hidden="true" />
                <div>
                  <h3>
                    {l.name} <small>{l.depth}</small>
                  </h3>
                  <p className="wd-text">{l.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="wd-section-art" aria-hidden="true">
          <div className="wd-depth">
            <span ref={depthRef}>0</span>
            <small>m dubine</small>
          </div>
          <svg viewBox="0 0 600 520">
            <defs>
              <pattern id="wg-grain" width="16" height="16" patternUnits="userSpaceOnUse">
                <circle cx="4" cy="4" r="1.7" fill="#0b0b0c" opacity=".2" />
                <circle cx="12" cy="11" r="1.2" fill="#0b0b0c" opacity=".15" />
              </pattern>
            </defs>
            {ROWS.map((r) => (
              <g key={r.key}>
                <rect x="0" y={r.y} width="600" height={r.key === "voda" ? 520 - r.y : r.h} fill={r.color} />
                <rect x="0" y={r.y} width="600" height={r.key === "voda" ? 520 - r.y : r.h} fill="url(#wg-grain)" />
              </g>
            ))}
            <path
              d="M0 446 q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0"
              fill="none"
              stroke="#9ea5a9"
              strokeWidth="3"
              opacity=".7"
            />
            <rect className="wd-bore" x="282" y={GROUND} width="36" height="360" fill="#15212d" />
            <rect className="wd-bore" x="291" y={GROUND} width="18" height="360" fill="#f4f1ea" />
            <rect className="wd-rise" x="291" y={GROUND} width="18" height="360" fill="#9ea5a9" />
            <g className="wd-bit">
              <path d={`M286 ${GROUND - 6} h28 l-14 22z`} fill="#ffcc00" />
            </g>
            <rect x="200" y="92" width="200" height="28" rx="4" fill="#ffcc00" />
            <rect x="216" y="72" width="66" height="20" rx="3" fill="#cea502" />
            <path d="M282 92 L300 6 L318 92" fill="none" stroke="#ffcc00" strokeWidth="9" strokeLinejoin="round" />
            <path d="M289 58 h22 M285 80 h30 M294 34 h12" stroke="#ffcc00" strokeWidth="5" />
            <circle cx="228" cy="120" r="13" fill="#0b0b0c" stroke="#ffcc00" strokeWidth="4" />
            <circle cx="372" cy="120" r="13" fill="#0b0b0c" stroke="#ffcc00" strokeWidth="4" />
            <g fill="#9ea5a9">
              <path className="wd-drop" d="M420 60 q10 17 0 25 q-10 -8 0 -25z" />
              <path className="wd-drop" d="M455 30 q8 13 0 19 q-8 -6 0 -19z" />
              <path className="wd-drop" d="M170 50 q9 15 0 22 q-9 -7 0 -22z" />
              <path className="wd-drop" d="M140 20 q7 12 0 17 q-7 -5 0 -17z" />
            </g>
            {ROWS.map((r, i) => (
              <text key={r.key} className="wd-svg-label" data-i={i} x="584" y={r.y + 24} textAnchor="end">
                {r.name}
              </text>
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}

/* ---------- 07 greške ---------- */
function WgMistakes() {
  return (
    <section id="greske" className="wd-sec wd-sec--paper" aria-labelledby="wg-mist-title">
      <div className="wd-wrap">
        <Head
          id="wg-mist-title"
          eyebrow="06 · Iskustvo sa terena"
          title="Šest grešaka"
          em="koje najviše koštaju"
          lead="Ovo su stvari koje viđamo kad nas pozovu da „popravimo“ tuđ bunar. Većina se ne može ispraviti bez kopanja novog."
        />
        <ol className="wg-mistakes">
          {MISTAKES.map((m, i) => (
            <li key={m.t} className="wg-mistake wd-rv">
              <span className="wg-x" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <h3>{m.t}</h3>
              <p className="wd-text">{m.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- 08 održavanje ---------- */
function WgCare() {
  return (
    <section id="odrzavanje" className="wd-sec wd-sec--dark" aria-labelledby="wg-care-title">
      <div className="wd-wrap wg-split">
        <Head
          id="wg-care-title"
          eyebrow="07 · Posle kopanja"
          title="Održavanje i"
          em="kvalitet vode"
          lead="Dobro napravljen bunar traži malo pažnje, ali je ta pažnja razlika između bistre vode i mulja."
        />
        <ul className="wg-care">
          {CARE.map((c) => (
            <li key={c.t} className="wd-rv">
              <h3>{c.t}</h3>
              <p className="wd-text">{c.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- 09 česta pitanja ---------- */
function WgFaq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="pitanja" className="wd-sec" aria-labelledby="wg-faq-title">
      <div className="wd-wrap wd-faq">
        <Head id="wg-faq-title" eyebrow="08 · Pitanja" title="Česta pitanja" em="o kopanju bunara" />
        <div className="wd-qa-list">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="wd-qa wd-rv" data-open={isOpen || undefined}>
                <h3>
                  <button
                    type="button"
                    id={`wg-qa-b-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`wg-qa-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span>{f.q}</span>
                    <span className="wd-qa-ico" aria-hidden="true" />
                  </button>
                </h3>
                <div id={`wg-qa-${i}`} className="wd-qa-a" role="region" aria-labelledby={`wg-qa-b-${i}`}>
                  <div>
                    <p className="wd-text">{f.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- 10 poziv na kraju — vodi na uslugu ---------- */
/* Snimak se pušta sam (bez zvuka) samo dok je na ekranu. */
function WgFieldVideo() {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.4 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      src={bunarVideo}
      poster={bunarPoster}
      muted
      loop
      playsInline
      controls
      preload="none"
      aria-label="Snimak: bušenje bunara u dvorištu"
    />
  );
}

function WgCta() {
  return (
    <section className="wg-cta" aria-labelledby="wg-cta-title">
      <div className="wd-wrap wg-cta-in">
        <div>
          <p className="wd-eyebrow">Ne želite sami?</p>
          <h2 id="wg-cta-title" className="wd-h2">
            Mi kopamo i bušimo <em>bunare.</em>
          </h2>
          <p className="wd-lead">
            Dolazimo na teren, kažemo vam koji bunar ima smisla za vaš plac i koliko košta — obilazak je besplatan.
          </p>
        </div>
        <div className="wg-cta-actions">
          <Link className="wd-btn wd-btn--y" to="/busenje-bunara/">
            Pogledajte uslugu bušenja bunara →
          </Link>
          <a className="wd-btn wd-btn--line" href={`tel:${PHONE}`}>
            Pozovite {PHONE_LABEL}
          </a>
        </div>
      </div>
      <div className="wd-wrap wg-cta-media">
        <figure>
          <WgFieldVideo />
          <figcaption>Bušenje bunara u dvorištu — snimak sa našeg terena</figcaption>
        </figure>
        <figure>
          <img src={bunarFoto} alt="Garnitura za bušenje bunara postavljena u dvorištu" loading="lazy" decoding="async" />
          <figcaption>Garnitura staje i u manje dvorište</figcaption>
        </figure>
      </div>
    </section>
  );
}

function WellGuide() {
  const root = useRef(null);

  // naslov taba i opis za Google — samo dok je ova stranica otvorena
  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());
    return () => {
      alive = false;
    };
  }, []);

  // pojavljivanje teksta za sekcije bez sopstvene animacije
  useGSAP(
    () => {
      const sections = gsap.utils.toArray(".wd-sec:not(.wd-layers)", root.current);
      const mms = sections.map((s) => revealOnScroll(s, ".wd-rv"));
      return () => mms.forEach((m) => m.revert());
    },
    { scope: root },
  );

  return (
    <main ref={root} className="wd wg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
      <ReadProgress />
      <article>
        <WgHero />
        <WgBefore />
        <WgTypes />
        <WgPlace />
        <WgDug />
        <WgDrill />
        <WgMistakes />
        <WgCare />
        <WgFaq />
      </article>
      <WgCta />
    </main>
  );
}

export default WellGuide;
