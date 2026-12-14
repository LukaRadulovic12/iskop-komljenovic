import "../HomeShared/HomeShared.css";
import "./HomeHowWeWork.css";
import useHomeReveal from "../HomeShared/useHomeReveal";

// Šta se dešava posle poziva — četiri koraka.
const KORACI = [
  {
    naslov: "Pozovete ili pošaljete upit",
    tekst: "Kažete nam šta treba i gde je plac. Ako imate projekat ili fotografije, još bolje.",
    kad: "Danas",
  },
  {
    naslov: "Besplatan obilazak",
    tekst: "Dolazimo na teren, gledamo pristup za mašine, tlo i obim posla.",
    kad: "U dogovoreno vreme",
  },
  {
    naslov: "Ponuda sa rokom",
    tekst: "Dobijate pismenu ponudu sa stavkama, cenom i datumom početka. Bez skrivenih troškova.",
    kad: "Posle obilaska",
  },
  {
    naslov: "Radovi i čist teren",
    tekst: "Sopstvena mehanizacija i ekipa. Posle nas ostaje uredan plac, spreman za sledeću fazu.",
    kad: "Po dogovoru",
  },
];

/* NOVA SEKCIJA (početna) — Kako radimo */
function HomeHowWeWork() {
  const ref = useHomeReveal();
  return (
    <section ref={ref} className="hm hm--soft hm-how" aria-labelledby="hm-how-title">
      <div className="hm-wrap">
        <header className="hm-head hm-head--center">
          <p className="hm-eyebrow hm-reveal">Kako radimo</p>
          <h2 id="hm-how-title" className="hm-title hm-reveal" style={{ "--d": 1 }}>
            Od poziva do <em>čistog terena</em>
          </h2>
          <p className="hm-lead hm-reveal" style={{ "--d": 2 }}>
            Četiri jasna koraka, bez nagađanja. Uvek znate šta je sledeće i
            kada.
          </p>
        </header>

        <ol className="hm-how-list">
          {KORACI.map((k, i) => (
            <li key={k.naslov} className="hm-reveal" style={{ "--d": i }}>
              <span className="hm-how-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="hm-how-when">{k.kad}</span>
              <h3>{k.naslov}</h3>
              <p>{k.tekst}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default HomeHowWeWork;
