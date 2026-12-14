import "./SellingMaterialsCardsSection.css";

// Zameni slike svojim fotografijama (npr. iz /public/images/).
// Cene su sa dovozom do 20 km — iste kao u data/cenovnik.js.
const MATERIALS = [
  {
    id: "pesak",
    name: "Rečni pesak",
    fraction: "0–4 mm",
    description: "Za malter, beton, estrih i zidanje.",
    price: "od 3.400 din/m³",
    image: "/images/pesak.jpg",
  },
  {
    id: "sljunak",
    name: "Separisani šljunak",
    fraction: "4–8 / 8–16 / 16–32 mm",
    description: "Za beton, drenažu i nasipanje staza.",
    price: "od 3.200 din/m³",
    image: "/images/sljunak.jpg",
  },
  {
    id: "tampon",
    name: "Tampon",
    fraction: "0–31,5 / 0–63 mm",
    description: "Čvrsta podloga za puteve, platoe, parkinge i temelje.",
    price: "od 3.100 din/m³",
    image: "/images/tampon.jpg",
  },
  {
    id: "kamen",
    name: "Drobljeni kamen",
    fraction: "8–16 / 16–32 / 32–63 mm",
    description: "Za drenažu, kolske prilaze i zaštitu terena od blata.",
    price: "od 3.500 din/m³",
    image: "/images/kamen.jpg",
  },
  {
    id: "sejanac",
    name: "Sejanac",
    fraction: "0–4 mm",
    description: "Podloga za behaton i ploče, popunjavanje fuga.",
    price: "od 3.000 din/m³",
    image: "/images/sejanac.jpg",
  },
  {
    id: "humus",
    name: "Humus",
    fraction: "Prosejan",
    description: "Plodna zemlja za travnjake, bašte i uređenje dvorišta.",
    price: "od 2.200 din/m³",
    image: "/images/humus.jpg",
  },
];

function ArrowIcon() {
  return (
    <svg
      className="smp-card-button-icon"
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function MaterialCard({ material, index, onOrder }) {
  const number = String(index + 1).padStart(2, "0");

  return (
    <article className="smp-card">
      <div className="smp-card-media">
        <img src={material.image} alt={material.name} loading="lazy" />

        <span className="smp-card-number" aria-hidden="true">
          {number}
        </span>
        <span className="smp-card-fraction">{material.fraction}</span>

        <h3 className="smp-card-title">{material.name}</h3>
      </div>

      <div className="smp-card-stripe" aria-hidden="true" />

      <div className="smp-card-body">
        <p className="smp-card-description">{material.description}</p>

        <div className="smp-card-footer">
          <div className="smp-card-price">
            <span className="smp-card-price-label">Cena</span>
            <span className="smp-card-price-value">
              {material.price}
              <small>din/m³</small>
            </span>
          </div>

          <a
            href="#narudzba"
            className="smp-card-button"
            onClick={() => onOrder?.(material)}
          >
            Naruči
            <ArrowIcon />
          </a>
        </div>
      </div>
    </article>
  );
}

/**
 * Sekcija "Materijali koje prodajemo".
 * onOrder (opciono): dobija izabrani materijal, npr. da ga upišeš u formu za narudžbinu.
 */
export default function MaterialsSection({ materials = MATERIALS, onOrder }) {
  return (
    <section id="materijali" className="smp" aria-labelledby="smp-heading">
      <div className="smp-top-stripe" aria-hidden="true" />

      <div className="smp-container">
        <header className="smp-header">
          <div className="smp-header-text">
            <span className="smp-eyebrow">Ponuda</span>
            <h2 id="smp-heading">
              Materijali
              <br />
              koje <span>prodajemo</span>
            </h2>
          </div>

          <div className="smp-header-side">
            <p>
              Cene su po kubnom metru (m³) sa utovarom. Dostava se računa
              posebno, prema udaljenosti i količini, i cenu znate unapred.
            </p>
            <a href="#narudzba" className="smp-header-link">
              Zatraži ponudu
              <ArrowIcon />
            </a>
          </div>
        </header>

        <div className="smp-grid">
          {materials.map((material, index) => (
            <MaterialCard
              key={material.id}
              material={material}
              index={index}
              onOrder={onOrder}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
