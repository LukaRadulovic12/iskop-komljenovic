import "./PricesOfExcavationOfFundationPricesSection.css";
import { useEffect, useId, useRef, useState } from "react";

/*
  Sekcija "Okvirne cene".

  CENE: upiši broj u "price" (bez PDV-a, u dinarima), npr. price: 1500.
  Dok je price: null, na kartici piše [CENA].
  Prekidač "Sa PDV-om" sam dodaje 20% na upisane brojeve.
*/

const VAT = 0.2; // PDV 20%
const VALID_FROM = "decembra 2026."; // od kada važe cene

const PRICES = [
  {
    id: "iskop",
    variant: "featured",
    tag: "Najčešće",
    title: "Mašinski iskop temelja",
    unit: "m³",
    price: 1000,
    fromPrice: true, // ispred cene piše "od"
    text: "Za trakaste temelje i temeljne ploče, po iskolčenju geometra. Računa se zapremina iskopa.",
    includes: [
      "Iskop po merama iz projekta",
      "Ravnanje dna iskopa",
      "Utovar zemlje u kiper",
      "Rukovalac mašine",
    ],
    icon: "excavator",
    // primer računa u kartici (kuća 10 × 12 m, trakasti temelji)
    example: { label: "Primer: kuća 10 × 12 m", volume: 33.6 },
  },
  {
    id: "sat",
    variant: "dark",
    title: "Rad bagera",
    unit: "sat",
    price: 5000, fromPrice: true,
    text: "Za poslove čiji obim ne može tačno da se izmeri unapred.",
    includes: [
      "Rukovalac uključen",
      "Minimalno 3 sata rada",
      "Pogodno za sitne i nepravilne iskope",
    ],
    icon: "clock",
  },
  {
    id: "odvoz",
    variant: "light",
    title: "Odvoz zemlje kiperom",
    unit: "tura",
    price: 10500, fromPrice: true,
    text: "Šaljemo kiper odgovarajuće nosivosti. Cena zavisi od udaljenosti deponije.",
    includes: ["Utovar na placu", "Prevoz do deponije", "Istovar"],
    icon: "truck",
  },
  {
    id: "dolazak",
    variant: "light",
    title: "Dolazak i odlazak mašine",
    unit: "paušal",
    price: 6500, fromPrice: true,
    text: "Dovoz mašine na plac i povratak. Zavisi od udaljenosti.",
    includes: ["Prevoz mašine kamionom", "Besplatno u krugu od 10 km"],
    icon: "route",
  },
  {
    id: "dorada",
    variant: "stripe",
    title: "Ručna dorada",
    unit: "m³",
    price: 3500, fromPrice: true,
    text: "Uglovi iskopa i delovi pored instalacija gde mašina ne sme.",
    includes: ["Čišćenje uglova", "Iskop pored cevi i kablova"],
    icon: "shovel",
  },
  {
    id: "zatrpavanje",
    variant: "outline",
    title: "Zatrpavanje oko temelja",
    unit: "m³",
    price: 650, fromPrice: true,
    text: "Vraćanje zemlje oko temelja posle betoniranja.",
    includes: ["Zatrpavanje u slojevima", "Grubo ravnanje terena"],
    icon: "layers",
  },
];

const TERMS = [
  { label: "Cene važe od", value: VALID_FROM },
  { label: "Izlazak na teren", value: "[besplatan / cena]" },
  { label: "Za firme", value: "posebna ponuda" },
  { label: "Plaćanje", value: "[gotovina / račun]" },
];

/* ---------- Ikonice ---------- */

const ICONS = {
  excavator: (
    <>
      <path d="M2 19h12" />
      <circle cx="5" cy="19" r="2" />
      <circle cx="11" cy="19" r="2" />
      <path d="M3 17v-5h7l2 5" />
      <path d="M10 12l4-6 6 3-2 4h-3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  truck: (
    <>
      <rect x="1" y="7" width="13" height="10" rx="1" />
      <path d="M14 10h4l4 4v3h-8z" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </>
  ),
  route: (
    <>
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="5" r="2" />
      <path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7" />
    </>
  ),
  shovel: (
    <>
      <path d="M14 4l6 6" />
      <path d="M17 7l-7 7" />
      <path d="M10 14l-4 1-3 5 5-3 1-4z" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>
  ),
  check: <path d="M20 6L9 17l-5-5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};

function Icon({ name, size = 24, strokeWidth = 2 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

/* ---------- Pomoćno ---------- */

function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || inView) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [inView, threshold]);
  return [ref, inView];
}

function priceText(price, withVat) {
  if (price === null || price === undefined) return "[CENA]";
  const value = withVat ? price * (1 + VAT) : price;
  return Math.round(value).toLocaleString("sr-RS");
}

/* ---------- Kartica ---------- */

function PriceCard({ item, withVat, index }) {
  const baseId = useId();
  const [open, setOpen] = useState(item.variant === "featured");
  const isFeatured = item.variant === "featured";
  const hasPrice = item.price !== null && item.price !== undefined;

  return (
    <article
      className={`poe-prices-card poe-prices-card--${item.variant} poe-prices-card--${item.id}`}
      style={{ "--poe-delay": `${index * 90}ms` }}
    >
      <div className="poe-prices-card-top">
        <span className="poe-prices-icon">
          <Icon name={item.icon} size={isFeatured ? 34 : 26} />
        </span>
        {item.tag && <span className="poe-prices-tag">{item.tag}</span>}
        <span className="poe-prices-num" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <h3 className="poe-prices-card-title">{item.title}</h3>

      <div className="poe-prices-amount">
        {item.fromPrice && <span className="poe-prices-from">od</span>}
        <span
          className={`poe-prices-value${hasPrice ? "" : " is-placeholder"}`}
          key={String(withVat)}
        >
          {priceText(item.price, withVat)}
        </span>
        <span className="poe-prices-unit">din / {item.unit}</span>
      </div>

      <p className="poe-prices-text">{item.text}</p>

      {item.example && (
        <div className="poe-prices-example">
          <span className="poe-prices-example-label">{item.example.label}</span>
          <span className="poe-prices-example-line">
            {item.example.volume.toLocaleString("sr-RS")} m³ ×{" "}
            {priceText(item.price, withVat)} din ≈{" "}
            <strong>
              {hasPrice
                ? `${Math.round(item.example.volume * item.price * (withVat ? 1 + VAT : 1)).toLocaleString("sr-RS")} din`
                : "[UKUPNO] din"}
            </strong>
          </span>
          <a href="#kalkulator">Izračunajte za svoje mere</a>
        </div>
      )}

      {item.includes?.length > 0 && (
        <div className="poe-prices-more">
          {!isFeatured && (
            <button
              type="button"
              className="poe-prices-toggle"
              aria-expanded={open}
              aria-controls={`${baseId}-list`}
              onClick={() => setOpen((v) => !v)}
            >
              Šta je uključeno
              <span className="poe-prices-toggle-icon">
                <Icon name="plus" size={18} strokeWidth={2.6} />
              </span>
            </button>
          )}
          <ul
            id={`${baseId}-list`}
            className="poe-prices-includes"
            hidden={!open}
          >
            {item.includes.map((line) => (
              <li key={line}>
                <span className="poe-prices-check">
                  <Icon name="check" size={14} strokeWidth={3} />
                </span>
                {line}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

/* ---------- Sekcija ---------- */

function PriceOfExcavationOfFundationPricesSection() {
  const baseId = useId();
  const [withVat, setWithVat] = useState(false);
  const [gridRef, inView] = useInView(0.12);

  return (
    <section
      id="price-of-excavation-of-fundation-prices-section-container"
      className="poe-prices"
      aria-labelledby={`${baseId}-title`}
    >
      <div className="poe-prices-inner">
        {/* Naslov */}
        <header className="poe-prices-head">
          <div className="poe-prices-head-text">
            <span className="poe-prices-eyebrow">Cenovnik</span>
            <h2 id={`${baseId}-title`} className="poe-prices-title">
              Okvirne <span>cene</span>
            </h2>
            <p className="poe-prices-lead">
              Naše trenutne cene za poslove koji se najčešće javljaju kod iskopa
              temelja. Tačnu cenu za vaš plac dajemo posle izlaska na teren.
            </p>
          </div>

          <div className="poe-prices-controls">
            <span className="poe-prices-small" id={`${baseId}-vat`}>
              Prikaz cena
            </span>
            <div
              className="poe-prices-switch"
              role="group"
              aria-labelledby={`${baseId}-vat`}
            >
              <button
                type="button"
                aria-pressed={!withVat}
                onClick={() => setWithVat(false)}
              >
                Bez PDV-a
              </button>
              <button
                type="button"
                aria-pressed={withVat}
                onClick={() => setWithVat(true)}
              >
                Sa PDV-om
              </button>
            </div>
          </div>
        </header>

        {/* Kartice */}
        <div
          ref={gridRef}
          className={`poe-prices-grid${inView ? " is-visible" : ""}`}
        >
          {PRICES.map((item, i) => (
            <PriceCard key={item.id} item={item} index={i} withVat={withVat} />
          ))}
        </div>

        {/* Uslovi, kao otcepljeni račun */}
        <aside className="poe-prices-ticket" aria-label="Uslovi">
          <div className="poe-prices-ticket-stub">
            <span className="poe-prices-small">Napomena</span>
            <strong>
              {withVat
                ? "Cene su prikazane sa PDV-om (20%)."
                : "Cene su prikazane bez PDV-a."}
            </strong>
          </div>
          <dl className="poe-prices-terms">
            {TERMS.map((t) => (
              <div key={t.label}>
                <dt>{t.label}</dt>
                <dd>{t.value}</dd>
              </div>
            ))}
          </dl>
          <a href="/kontakt/" className="poe-prices-cta">
            Tačna cena za vaš plac
            <Icon name="arrow" size={22} strokeWidth={2.4} />
          </a>
        </aside>
      </div>
    </section>
  );
}

export default PriceOfExcavationOfFundationPricesSection;
