import { useState } from "react";
import "./DestroymentOfHousesFAQ.css";

// 1) PODACI — pitanja dodajete/menjate samo ovde
const PITANJA = [
  {
    pitanje: "Da li mi treba dozvola za rušenje kuće?",
    odgovor:
      "U većini slučajeva uklanjanje objekta mora da se prijavi ili odobri u opštini, a pravila zavise od vrste objekta. Kad dođemo na procenu, kažemo vam šta važi za vaš slučaj i pomažemo oko papira.",
  },
  {
    pitanje: "Koliko traje rušenje jedne kuće?",
    odgovor:
      "Zavisi od veličine, materijala i prilaza placu. Tačan rok dobijate posle izlaska na teren — napisan u ponudi, zajedno sa cenom.",
  },
  {
    pitanje: "Kako se formira cena?",
    odgovor:
      "Gledamo kvadraturu, materijal, spratnost, prilaz za mašine i količinu šuta. Ponudu dobijate stavku po stavku: rušenje, utovar, odvoz i ravnanje placa.",
  },
  {
    pitanje: "Ko isključuje struju, vodu i gas?",
    odgovor:
      "Priključke isključuju nadležni distributeri, na zahtev vlasnika. Mi vam kažemo kojim redom to ide i termin rušenja usklađujemo sa njima.",
  },
  {
    pitanje: "Šta je sa komšijama i prašinom?",
    odgovor:
      "Rušimo kontrolisano, od krova ka temelju, i kvasimo vodom da se prašina ne širi. Kad je objekat uz komšijski zid, prelazimo na mini bager i ručni rad.",
  },
  {
    pitanje: "Možete li posle rušenja da pripremite plac za gradnju?",
    odgovor:
      "To nam je osnovni posao. Posle rušenja radimo iskop za temelje, nasipanje tampona i ravnanje — ista ekipa, iste mašine.",
  },
];

export default function DestroymentOfHousesFAQ() {
  // 2) STANJE — broj otvorenog pitanja (0 = prvo), null = sva zatvorena
  const [otvoreno, setOtvoreno] = useState(0);

  return (
    <section id="destroyment-of-houses-faq-section-container">
      <h2 id="destroyment-of-houses-faq-title">Pitanja sa svakog placa</h2>

      <div id="destroyment-of-houses-faq-list">
        {PITANJA.map((p, i) => {
          const jeOtvoreno = otvoreno === i;
          return (
            <div
              key={i}
              className={
                "destroyment-of-houses-faq-item" +
                (jeOtvoreno ? " is-open" : "")
              }
            >
              {/* 3) KLIK — otvara ovo pitanje, ili ga zatvara ako je već otvoreno */}
              <button
                type="button"
                className="destroyment-of-houses-faq-question"
                aria-expanded={jeOtvoreno}
                aria-controls={`faq-odgovor-${i}`}
                onClick={() => setOtvoreno(jeOtvoreno ? null : i)}
              >
                <span className="destroyment-of-houses-faq-number">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="destroyment-of-houses-faq-text">
                  {p.pitanje}
                </span>
                <span
                  className="destroyment-of-houses-faq-icon"
                  aria-hidden="true"
                >
                  +
                </span>
              </button>

              <div
                id={`faq-odgovor-${i}`}
                className="destroyment-of-houses-faq-answer"
              >
                <div>
                  <p>{p.odgovor}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
