import "./PriceOfExcavationOfFundationContent.css";
import { useEffect, useId, useRef, useState } from "react";

/*
  Delovi članka "Cena iskopa temelja", od "Ukratko" do "Česta pitanja"
  (bez kalkulatora i bez okvirnih cena, koje su posebne sekcije).

  Možeš da koristiš sve odjednom:
    <PriceOfExcavationOfFundationArticle />
  ili svaki deo posebno, pa između njih ubaciš svoje sekcije:
    import { ArticleSummary, ArticlePricingMethods, ... } from "...";

  Sve u [UGLASTIM ZAGRADAMA] zameni svojim podacima.
*/

const PRICE_PER_CUBIC = "od 1.000"; // usklađeno sa data/cenovnik.js

const PRICING_METHODS = [
  {
    name: "Po m³",
    highlight: true,
    text: "Plaća se zapremina iskopa: dužina × širina × dubina. Najjasnije, jer se ukupna cena zna unapred.",
    note: "Najčešće za temelje.",
  },
  {
    name: "Po satu",
    text: "Plaća se vreme rada mašine. Kad obim ne može tačno da se izmeri unapred, na primer kod nepravilnih i sitnih poslova.",
  },
  {
    name: "Paušalno",
    text: "Jedna cena za ceo posao, dogovorena posle izlaska na teren. Sve uključeno, bez naknadnog računanja.",
  },
];

const EXAMPLE_STEPS = [
  { label: "1 · Ukupna dužina temelja", value: "L = 44 + 12 = 56 m" },
  { label: "2 · Širina × dubina (projekat)", value: "0,60 m × 1,00 m" },
  { label: "3 · Zapremina iskopa", value: "V = 56 × 0,6 × 1,0 = 33,6 m³" },
  { label: "4 · Zemlja za odvoz (+25%)", value: "≈ 42 m³ → 5 tura po 10 m³" },
];

const FACTORS = [
  {
    title: "Vrsta tla",
    text: "Glina i kamenito tlo kopaju se sporije od zemlje i peska, a kamen može da traži hidraulični čekić.",
  },
  {
    title: "Prilaz placu",
    text: "Uzak prilaz znači manju mašinu i duži rad. Kamion za odvoz mora da priđe blizu iskopa.",
  },
  {
    title: "Dubina i oblik",
    text: "Dublji i uži iskopi traže precizniji rad i više ručne dorade u uglovima.",
  },
  {
    title: "Odvoz zemlje",
    text: "Da li zemlja ostaje na placu ili se vozi, i koliko je daleko deponija.",
  },
  {
    title: "Podzemna voda",
    text: "Ako se iskop puni vodom, potrebno je pumpanje, a rad je sporiji.",
  },
  {
    title: "Teren u padu",
    text: "Na kosom placu iskop je na jednoj strani dublji, pa je i zapremina veća.",
  },
];

const EXTRAS = [
  {
    title: "Iskolčenje temelja",
    text: "Radi ga geometar po projektu i najčešće ga plaća investitor.",
  },
  {
    title: "Dolazak mašine",
    text: "Bager guseničar se doprema kamionom, pa je dovoz poseban trošak.",
  },
  {
    title: "Odvoz na veću daljinu",
    text: "Kad je deponija daleko, svaka tura košta više.",
  },
  {
    title: "Razbijanje kamena i betona",
    text: "Stari temelji, ploče i stene traže hidraulični čekić.",
  },
  {
    title: "Pumpanje vode",
    text: "Ako se pojavi podzemna voda ili iskop napuni kiša.",
  },
  {
    title: "Zatrpavanje i nasipanje",
    text: "Vraćanje zemlje oko temelja i tampon ispod ploče su poseban posao.",
  },
];

const TIPS = [
  {
    title: "Ostavite zemlju na placu",
    text: "Deo zemlje vam treba za zatrpavanje oko temelja i nivelaciju dvorišta. Manje tura odvoza znači nižu cenu.",
  },
  {
    title: "Iskolčite teren pre dolaska",
    text: "Mašina i rukovalac ne čekaju geometra, pa ne plaćate vreme stajanja.",
  },
  {
    title: "Pripremite prilaz",
    text: "Sklonite vozila, materijal i niske grane. Kamion treba da priđe što bliže iskopu.",
  },
  {
    title: "Spojite više poslova",
    text: "Iskop, odvoz, zatrpavanje i tampon u jednom dolasku mašine koštaju manje nego svaki posebno.",
  },
  {
    title: "Kopajte po suvom",
    text: "Posle kiše rad je sporiji i prljaviji. Par suvih dana pre iskopa uštedi sate rada.",
  },
];

const FAQ = [
  {
    q: "Da li je cena iskopa sa PDV-om?",
    a: "[Napiši da li su cene u tekstu sa PDV-om ili bez, i da li izdajete račun.]",
  },
  {
    q: "Koliko duboko se kopaju temelji za kuću?",
    a: "Dubinu određuje projekat. Temelji moraju da budu ispod dubine do koje se zemlja smrzava, a kod nas se zato najčešće kopa oko 80 cm do 1 m, nekad i dublje zavisno od tla.",
  },
  {
    q: "Plaća li se dolazak mašine i za mali posao?",
    a: "Dovoz mašine je poseban trošak bez obzira na veličinu posla. Kod većih iskopa on je mali deo ukupne cene, a kod malih se više oseti. Cenu prevoza mašine zato uvek pišemo posebno u ponudi, da tačno znate koliko košta.",
  },
  {
    q: "Da li je potreban geometar?",
    a: "Za temelje objekta najčešće da. Geometar po projektu obeležava gde tačno idu temelji, a mi kopamo po tom iskolčenju.",
  },
  {
    q: "Šta ako se naiđe na vodu ili kamen?",
    a: "Zaustavimo se i dogovorimo sa vama dalje: pumpanje vode ili razbijanje kamena. Ako to menja cenu, dogovaramo je pre nego što nastavimo.",
  },
  {
    q: "Koliko unapred treba zakazati iskop?",
    a: "Najbolje je javiti se nekoliko dana ranije, a u sezoni (proleće i leto) i ranije. Tačan termin dogovaramo pri obilasku terena.",
  },
];

const AUTHOR = {
  name: "Iskop Komljenović",
  text: "Porodična firma za zemljane radove u Beogradu i okolini — tekst su napisali ljudi koji sami rade iskope.",
};

/* ---------- Pomoćno ---------- */

const pad = (n) => String(n).padStart(2, "0");

// Sekcija se blago pojavi kad uđe u ekran
function useReveal() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || shown) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shown]);
  return [ref, shown ? " is-shown" : ""];
}

function SectionHead({ number, kicker, title, id }) {
  return (
    <div className="poe-art-head">
      <span className="poe-art-kicker">
        § {number} — {kicker}
      </span>
      <h2 id={id} className="poe-art-h2">
        {title}
      </h2>
    </div>
  );
}

function Icon({ name, size = 18 }) {
  const paths = {
    plus: <path d="M12 5v14M5 12h14" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

/* =========================================================
   § 00 Ukratko
   ========================================================= */

export function ArticleSummary() {
  const [ref, cls] = useReveal();
  return (
    <section
      id="ukratko"
      ref={ref}
      className={`poe-art-section poe-art-summary${cls}`}
      aria-labelledby="ukratko-title"
    >
      <div className="poe-art-summary-title">
        <span className="poe-art-kicker poe-art-kicker--light">§ 00</span>
        <h2 id="ukratko-title" className="poe-art-h2 poe-art-h2--light">
          Ukratko
        </h2>
      </div>
      <ol className="poe-art-summary-list">
        <li>
          <span className="poe-art-summary-num">1</span>
          <span>
            Iskop temelja se najčešće plaća <strong>po kubnom metru</strong>.
            Naša cena je{" "}
            <strong className="poe-art-yellow">{PRICE_PER_CUBIC} din/m³</strong>
            .
          </span>
        </li>
        <li>
          <span className="poe-art-summary-num">2</span>
          <span>
            Kuća 10 × 12 m sa trakastim temeljima je oko{" "}
            <strong>34 m³ iskopa</strong> i <strong>5 tura</strong> odvoza.
          </span>
        </li>
        <li>
          <span className="poe-art-summary-num">3</span>
          <span>
            Na cenu najviše utiču{" "}
            <strong>vrsta tla, prilaz i odvoz zemlje</strong>.
          </span>
        </li>
        <li>
          <span className="poe-art-summary-num">4</span>
          <span>
            Najviše uštedite ako zemlja ostane na placu za kasnije zatrpavanje.
          </span>
        </li>
      </ol>
    </section>
  );
}

/* =========================================================
   § 01 Kako se računa cena
   ========================================================= */

export function ArticlePricingMethods() {
  const [ref, cls] = useReveal();
  return (
    <section
      id="obracun"
      ref={ref}
      className={`poe-art-section${cls}`}
      aria-labelledby="obracun-title"
    >
      <SectionHead
        id="obracun-title"
        number="01"
        kicker="Obračun"
        title="Kako se računa cena"
      />
      <p className="poe-art-p">
        Postoje tri uobičajena načina. Za temelje kuće skoro uvek se računa po
        kubiku, jer projekat tačno kaže kolika je dužina, širina i dubina
        iskopa.
      </p>
      <div className="poe-art-rows">
        {PRICING_METHODS.map((m) => (
          <div key={m.name} className="poe-art-row">
            <span className="poe-art-row-name">
              <span className={m.highlight ? "poe-art-marker" : undefined}>
                {m.name}
              </span>
            </span>
            <span className="poe-art-row-text">
              {m.text} {m.note && <strong>{m.note}</strong>}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   § 03 Primer — nacrt
   ========================================================= */

export function ArticleExample() {
  const [ref, cls] = useReveal();
  return (
    <section
      id="primer"
      ref={ref}
      className={`poe-art-section poe-art-section--wide${cls}`}
      aria-labelledby="primer-title"
    >
      <div className="poe-art-narrow">
        <SectionHead
          id="primer-title"
          number="03"
          kicker="Primer iz prakse"
          title="Kuća 10 × 12 m"
        />
        <p className="poe-art-p">
          Prizemna porodična kuća sa trakastim temeljima ispod spoljnih zidova i
          jednog unutrašnjeg nosivog zida. Ovako to izgleda na nacrtu i u
          računu.
        </p>
      </div>

      <div className="poe-art-sheet">
        {/* Crtež */}
        <div className="poe-art-drawing">
          <span className="poe-art-mono-label">Osnova temelja · R 1:100</span>
          <div
            className="poe-art-plan"
            role="img"
            aria-label="Nacrt osnove temelja: pravougaonik 12 sa 10 metara, sa jednim unutrašnjim zidom; traka temelja široka 60 centimetara"
          >
            <div className="poe-art-plan-outer poe-art-hatch" />
            <div className="poe-art-plan-inner" />
            <div className="poe-art-plan-wall poe-art-hatch" />

            <div className="poe-art-dim poe-art-dim--top" aria-hidden="true">
              <span className="poe-art-dim-line" />
              <span className="poe-art-dim-text">12,00</span>
              <span className="poe-art-dim-line" />
            </div>
            <div className="poe-art-dim poe-art-dim--side" aria-hidden="true">
              <span className="poe-art-dim-line" />
              <span className="poe-art-dim-text poe-art-dim-text--vertical">
                10,00
              </span>
              <span className="poe-art-dim-line" />
            </div>

            <span
              className="poe-art-room poe-art-room--left"
              aria-hidden="true"
            >
              Prostorija
            </span>
            <span
              className="poe-art-room poe-art-room--right"
              aria-hidden="true"
            >
              Prostorija
            </span>
            <span className="poe-art-band-label" aria-hidden="true">
              b = 60 cm
            </span>
          </div>
          <div className="poe-art-legend">
            <span>
              <span
                className="poe-art-legend-swatch poe-art-hatch"
                aria-hidden="true"
              />
              Traka temelja
            </span>
            <span>Kote u metrima</span>
          </div>
        </div>

        {/* Proračun */}
        <div className="poe-art-calc">
          <span className="poe-art-mono-label">Proračun</span>
          <ol className="poe-art-steps">
            {EXAMPLE_STEPS.map((s) => (
              <li key={s.label}>
                <span>{s.label}</span>
                <strong>{s.value}</strong>
              </li>
            ))}
          </ol>
          <div className="poe-art-total">
            <span className="poe-art-mono-label poe-art-mono-label--dark">
              Ukupno za primer
            </span>
            <span className="poe-art-total-line">
              33,6 m³ × {PRICE_PER_CUBIC}
              <br />+ 5 tura × 10.500 din
              <br />+ dolazak mašine
            </span>
          </div>
        </div>
      </div>

      <div className="poe-art-narrow poe-art-plate">
        <h3 className="poe-art-h3">A ako je temeljna ploča?</h3>
        <p className="poe-art-p">
          Kod temeljne ploče kopa se cela površina ispod kuće, ali plitko. Za
          istu kuću i iskop od 40 cm to je{" "}
          <strong>10 × 12 × 0,4 = 48 m³</strong>, odnosno oko{" "}
          <strong>6 tura</strong> za odvoz. Iskop je jednostavniji, ali je
          zapremina veća.
        </p>
        <div className="poe-art-compare">
          <div className="poe-art-compare-item">
            <span className="poe-art-mono-label">Trakasti temelji</span>
            <span className="poe-art-compare-num">
              33,6<small> m³</small>
            </span>
            <span className="poe-art-compare-text">
              uži i dublji iskop, više ručne dorade
            </span>
          </div>
          <div className="poe-art-compare-item poe-art-compare-item--dark">
            <span className="poe-art-mono-label poe-art-mono-label--light">
              Temeljna ploča
            </span>
            <span className="poe-art-compare-num">
              48<small> m³</small>
            </span>
            <span className="poe-art-compare-text">
              plitak iskop cele površine, brži rad
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   § 04 Od čega zavisi cena
   ========================================================= */

export function ArticleFactors() {
  const [ref, cls] = useReveal();
  return (
    <section
      id="faktori"
      ref={ref}
      className={`poe-art-section${cls}`}
      aria-labelledby="faktori-title"
    >
      <SectionHead
        id="faktori-title"
        number="04"
        kicker="Uslovi na terenu"
        title="Od čega zavisi cena"
      />
      <p className="poe-art-p">
        Dva iskopa istih mera mogu da koštaju različito. Ovo gledamo kad
        izlazimo na teren:
      </p>
      <div className="poe-art-factors">
        {FACTORS.map((f, i) => (
          <div key={f.title} className="poe-art-factor">
            <span className="poe-art-factor-num">{pad(i + 1)}</span>
            <div>
              <h3 className="poe-art-factor-title">{f.title}</h3>
              <p>{f.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   § 05 Šta nije u ceni
   ========================================================= */

export function ArticleExtras() {
  const [ref, cls] = useReveal();
  return (
    <section
      id="nije-uracunato"
      ref={ref}
      className={`poe-art-section${cls}`}
      aria-labelledby="nije-title"
    >
      <SectionHead
        id="nije-title"
        number="05"
        kicker="Dodatni troškovi"
        title="Šta nije u ceni iskopa"
      />
      <p className="poe-art-p">
        Da ne bude iznenađenja na kraju: ovo se najčešće računa posebno. U našoj
        ponudi uvek piše šta je uključeno.
      </p>
      <ul className="poe-art-extras">
        {EXTRAS.map((x) => (
          <li key={x.title}>
            <span className="poe-art-extra-icon">
              <Icon name="plus" size={16} />
            </span>
            <div className="poe-art-extra-body">
              <strong>{x.title}</strong>
              <span>{x.text}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* =========================================================
   § 06 5 načina da platite manje
   ========================================================= */

export function ArticleTips() {
  const [ref, cls] = useReveal();
  return (
    <section
      id="ustede"
      ref={ref}
      className={`poe-art-section${cls}`}
      aria-labelledby="ustede-title"
    >
      <SectionHead
        id="ustede-title"
        number="06"
        kicker="Saveti"
        title="5 načina da platite manje"
      />
      <ol className="poe-art-tips">
        {TIPS.map((t, i) => (
          <li key={t.title}>
            <span className="poe-art-tip-num" aria-hidden="true">
              {pad(i + 1)}
            </span>
            <div>
              <h3 className="poe-art-tip-title">{t.title}</h3>
              <p>{t.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* =========================================================
   § 08 Česta pitanja + potpis
   ========================================================= */

export function ArticleFaq() {
  const baseId = useId();
  const [open, setOpen] = useState(-1);
  const [ref, cls] = useReveal();

  return (
    <section
      id="pitanja"
      ref={ref}
      className={`poe-art-section${cls}`}
      aria-labelledby="pitanja-title"
    >
      <SectionHead
        id="pitanja-title"
        number="08"
        kicker="Pitanja"
        title="Česta pitanja"
      />
      <div className="poe-art-faq">
        {FAQ.map((item, i) => {
          const isOpen = open === i;
          return (
            <div
              key={item.q}
              className={`poe-art-faq-item${isOpen ? " is-open" : ""}`}
            >
              <h3 className="poe-art-faq-q">
                <button
                  type="button"
                  id={`${baseId}-q${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`${baseId}-a${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                >
                  <span>{item.q}</span>
                  <span className="poe-art-faq-icon">
                    <Icon name="plus" size={20} />
                  </span>
                </button>
              </h3>
              <div
                id={`${baseId}-a${i}`}
                role="region"
                aria-labelledby={`${baseId}-q${i}`}
                hidden={!isOpen}
              >
                <p className="poe-art-faq-a">{item.a}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="poe-art-signature">
        <div className="poe-art-signature-who">
          <span className="poe-art-mono-label">Tekst pripremio</span>
          <strong className="poe-art-signature-name">{AUTHOR.name}</strong>
          <span className="poe-art-signature-text">{AUTHOR.text}</span>
        </div>
        <div className="poe-art-signature-sign">
          <span className="poe-art-signature-line" />
          <span className="poe-art-mono-label">Potpis / pečat</span>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   Sve zajedno, redom
   ========================================================= */

function PriceOfExcavationOfFundationArticle() {
  return ( 
    <div className="poe-art">
      <ArticleSummary />
      <ArticlePricingMethods />
      <ArticleExample />
      <ArticleFactors />
      <ArticleExtras />
      <ArticleTips />
      <ArticleFaq />
    </div>
  );
}

export default PriceOfExcavationOfFundationArticle;
