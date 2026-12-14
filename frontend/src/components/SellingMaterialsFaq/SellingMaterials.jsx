import { useId, useState } from "react";
import "./SellingMaterialsFaq.css";
import { PHONE, PHONE_LABEL } from "../../data/contact";

// Sve u [UGLASTIM ZAGRADAMA] zameni svojim podacima.
const FAQ = [
  {
    category: "Materijal",
    question: "Koja je razlika između tampona i šljunka?",
    answer:
      "Tampon je mešavina sitnih i krupnih zrna koja se dobro sabija, pa služi kao čvrsta podloga za puteve, platoe, parkinge i temelje. Separisani šljunak ima zrna slične veličine i koristi se za beton, drenažu i nasipanje staza.",
  },
  {
    category: "Materijal",
    question: "Šta da uzmem za podlogu ispod behaton ploča?",
    answer:
      "Najčešće tampon kao noseći sloj, a preko njega tanak sloj sejanca na koji se slažu ploče. Recite nam površinu i izračunaćemo količinu oba materijala.",
  },
  {
    category: "Materijal",
    question: "Koji pesak je za malter, a koji za beton?",
    answer:
      "Za malter, estrih i zidanje koristi se rečni pesak 0–4 mm. Za beton se pesak kombinuje sa šljunkom krupnijih frakcija. Recite nam za šta vam je beton i predložićemo pravu mešavinu.",
  },
  {
    category: "Materijal",
    question: "Kako da izračunam koliko mi materijala treba?",
    answer:
      "Pomnožite dužinu i širinu površine u metrima sa debljinom sloja u metrima. Na primer, plato 10 × 5 m sa slojem od 20 cm je 10 × 5 × 0,2 = 10 m³. Naručite oko 10% više zbog sabijanja i rasipanja, ili nas pozovite pa ćemo izračunati umesto vas.",
  },
  {
    category: "Dostava",
    question: "Koliko materijala staje u jedan kamion?",
    answer:
      "Imamo više kipera različite nosivosti (MAN i Mercedes Atego), pa za svaku količinu šaljemo odgovarajući kamion. Veće količine dovozimo u više tura, a cenu dostave dobijate unapred za ukupnu količinu.",
  },
  {
    category: "Dostava",
    question: "Da li je dostava uključena u cenu?",
    answer:
      "Cene u ponudi su sa utovarom. Dostava se računa prema udaljenosti i količini, i tačan iznos znate pre isporuke.",
  },
  {
    category: "Dostava",
    question: "Koliko brzo možete da dovezete materijal?",
    answer:
      "Rok dogovaramo pri porudžbini i najčešće je to već za nekoliko dana. Za hitne porudžbine pozovite nas telefonom, pa ćemo pokušati da isporučimo isti dan.",
  },
  {
    category: "Dostava",
    question: "Da li kamion može da priđe mom placu?",
    answer:
      "Kiperu je potreban dovoljno širok i čvrst prilaz, i prostor za istovar bez niskih kablova i grana iznad, jer se sanduk podiže. Ako niste sigurni, pošaljite nam sliku prilaza na Viber ili WhatsApp.",
  },
  {
    category: "Dostava",
    question: "Da li možete i da razastrete i sabijete materijal?",
    answer:
      "Da, uz dostavu možemo da razastremo i sabijemo materijal našom mehanizacijom. Recite nam to pri narudžbini da uračunamo u ponudu.",
  },
  {
    category: "Plaćanje",
    question: "Da li prodajete i manje količine?",
    answer:
      "[MINIMALNA KOLIČINA — npr. prodajemo od 1 m³, uz dostavu po dogovoru].",
  },
  {
    category: "Plaćanje",
    question: "Kako se plaća?",
    answer:
      "[NAČINI PLAĆANJA — npr. gotovinom pri isporuci, karticom ili preko računa za firme].",
  },
];

const CATEGORIES = ["Sve", ...new Set(FAQ.map((item) => item.category))];

function PlusIcon() {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

function FaqItem({ item, number, isOpen, onToggle, baseId }) {
  const buttonId = `${baseId}-q-${number}`;
  const panelId = `${baseId}-a-${number}`;

  return (
    <div className={`faq-item${isOpen ? " is-open" : ""}`}>
      <h3 className="faq-item-heading">
        <button
          type="button"
          id={buttonId}
          className="faq-item-button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className="faq-item-number" aria-hidden="true">
            {String(number).padStart(2, "0")}
          </span>
          <span className="faq-item-question">{item.question}</span>
          <span className="faq-item-icon">
            <PlusIcon />
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className="faq-item-panel"
        hidden={!isOpen}
      >
        <div className="faq-item-panel-inner">
          <p>{item.answer}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Sekcija "Česta pitanja" sa filterom po temama.
 * phone: broj telefona za dugme "Pozovite nas".
 */
export default function FaqSection({ items = FAQ, phone = PHONE_LABEL }) {
  const baseId = useId();
  const [category, setCategory] = useState("Sve");
  const [openQuestion, setOpenQuestion] = useState(items[0]?.question ?? null);

  const visible =
    category === "Sve"
      ? items
      : items.filter((item) => item.category === category);

  return (
    <section
      id="cesta-pitanja"
      className="faq"
      aria-labelledby={`${baseId}-heading`}
    >
      <div className="faq-top-stripe" aria-hidden="true" />

      <div className="faq-container">
        {/* Leva kolona */}
        <aside className="faq-side">
          <span className="faq-eyebrow">Pitanja</span>
          <h2 id={`${baseId}-heading`}>
            Česta
            <br />
            <span>pitanja</span>
          </h2>
          <p className="faq-side-text">
            Sve što treba da znate o materijalu, dostavi i plaćanju. Ako ne
            nađete odgovor, pozovite nas i pomoći ćemo vam da izaberete pravi
            materijal i količinu.
          </p>

          <div className="faq-contact-card">
            <span className="faq-contact-label">Niste našli odgovor?</span>
            <a
              href={`tel:${PHONE}`}
              className="faq-contact-phone"
            >
              <PhoneIcon />
              {phone}
            </a>
            <span className="faq-contact-note">
              Dostupni i na Viber-u i WhatsApp-u
            </span>
          </div>
        </aside>

        {/* Desna kolona */}
        <div className="faq-main">
          <div className="faq-filters" role="group" aria-label="Teme pitanja">
            {CATEGORIES.map((name) => (
              <button
                key={name}
                type="button"
                className="faq-filter"
                aria-pressed={category === name}
                onClick={() => setCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="faq-list">
            {visible.map((item) => {
              const number = items.indexOf(item) + 1;
              const isOpen = openQuestion === item.question;
              return (
                <FaqItem
                  key={item.question}
                  item={item}
                  number={number}
                  baseId={baseId}
                  isOpen={isOpen}
                  onToggle={() =>
                    setOpenQuestion(isOpen ? null : item.question)
                  }
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
