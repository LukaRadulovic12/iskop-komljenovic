import { useEffect, useRef, useState } from "react";
// Prave slike naših mašina i alata (src/assets/radovi/)
import imgTb235 from "../../assets/radovi/takeuchi-tb235.jpg?w=1400&format=webp";
import imgMan from "../../assets/radovi/kiper-man.jpg?w=1400&format=webp";
import imgBunar from "../../assets/radovi/garnitura-za-bunar.jpg?w=1400&format=webp";
import imgPloca from "../../assets/radovi/vibro-ploca-prilaz.jpg?w=1400&format=webp";
import imgCekic from "../../assets/radovi/cekic-hidraulicni.jpg?w=1400&format=webp";
import imgKasike from "../../assets/radovi/kasike-na-terenu.jpg?w=1400&format=webp";
import imgKasikaUska from "../../assets/radovi/kasika-uska.jpg?w=1400&format=webp";
import imgKasikaSiroka from "../../assets/radovi/kasika-siroka.jpg?w=1400&format=webp";
// TB260 — natpis se vidi na slici. TB245, TB145 i Ategoi: NAJSLIČNIJE slike dok ne slikate prave.
import imgTb260 from "../../assets/radovi/mini-bager-utovar-zemlje.jpg?w=1400&format=webp";
import imgTb245 from "../../assets/radovi/mini-bager-ravnjaca.jpg?w=1400&format=webp";
import imgTb145 from "../../assets/radovi/mini-bager-dvoriste.jpg?w=1400&format=webp";
import imgAtego1618 from "../../assets/radovi/kamion-i-bager-na-livadi.jpg?w=1400&format=webp";
import imgAtego1324 from "../../assets/radovi/kamioni-i-bager.jpg?w=1400&format=webp";
import imgAtego1226 from "../../assets/radovi/ravnanje-placa-kamioni.jpg?w=1400&format=webp";
import "./MachineryMachinerySection.css";

/**
 * Dve sekcije, kartice po dve u redu preko cele širine ekrana:
 *   <Mehanizacija />  — kartice mašina
 *   <Prikljucci />    — kartice alata (priključaka za bager)
 *
 * Sve što treba da promeniš je u nizovima MASINE i PRIKLJUCCI ispod.
 * Nova slika: ubaci je u src/assets/radovi/, dodaj import gore i upiši je u "slika".
 * Kartica bez slike (slika: null ili putanja koja ne postoji) prikazuje šrafuru.
 * Podaci sa [ ] i kartice označene kao PRIMER treba proveriti i upisati prave vrednosti.
 */

const MASINE = [
  // ----- Takeuchi mini bageri -----
  {
    naziv: "Mini bager",
    model: "Takeuchi TB235",
    slika: imgTb235,
    opis: "Radi u dvorištu, pored kuće i ograde. Na njega kačimo i hidraulični čekić za razbijanje betona.",
    podaci: [
      ["Proizvođač", "Takeuchi"],
      ["Model", "TB235"],
      ["Alat", "Kašike, čekić"],
    ],
    tagovi: ["Dvorišta", "Temelji", "Lupanje betona"],
  },
  {
    naziv: "Mini bager",
    model: "Takeuchi TB260",
    slika: imgTb260,
    opis: "Najjači od naših Takeuchija. Za temelje, podrume i bazene, a i dalje prolazi tamo gde veliki bager ne može.",
    podaci: [
      ["Proizvođač", "Takeuchi"],
      ["Model", "TB260"],
      ["Alat", "Kašike, čekić"],
    ],
    tagovi: ["Temelji", "Podrumi", "Bazeni"],
  },
  {
    naziv: "Mini bager",
    model: "Takeuchi TB245",
    slika: imgTb245,
    opis: "Za iskope u dvorištu, kanale i utovar zemlje u kamion.",
    podaci: [
      ["Proizvođač", "Takeuchi"],
      ["Model", "TB245"],
      ["Alat", "Kašike, čekić"],
    ],
    tagovi: ["Dvorišta", "Kanali", "Utovar"],
  },
  {
    naziv: "Mini bager",
    model: "Takeuchi TB145",
    slika: imgTb145,
    opis: "Prolazi kroz kapiju i radi pored kuće i ograde, bez oštećenja okoline.",
    podaci: [
      ["Proizvođač", "Takeuchi"],
      ["Model", "TB145"],
      ["Alat", "Kašike, čekić"],
    ],
    tagovi: ["Dvorišta", "Priključci", "Septičke jame"],
  },

  // ----- Kiperi -----
  {
    naziv: "Kiper kamion",
    model: "MAN",
    slika: imgMan,
    opis: "Doveze tucanik, šljunak i pesak, a odveze iskopanu zemlju i šut.",
    podaci: [
      ["Proizvođač", "MAN"],
      ["Namena", "Dovoz i odvoz"],
    ],
    tagovi: ["Odvoz zemlje", "Šljunak", "Pesak"],
  },
  {
    naziv: "Kiper kamion",
    model: "Mercedes Atego 1618",
    slika: imgAtego1618,
    opis: "Odvoz zemlje i šuta i dovoz tucanika, šljunka i peska — bez čekanja na spoljne prevoznike.",
    podaci: [
      ["Ukupna masa", "16 t"],
      ["Snaga", "180 KS"],
    ],
    tagovi: ["Odvoz zemlje", "Šljunak", "Pesak"],
  },
  {
    naziv: "Kiper kamion",
    model: "Mercedes Atego 1324",
    slika: imgAtego1324,
    opis: "Dovoz materijala na plac i odvoz iskopane zemlje.",
    podaci: [
      ["Ukupna masa", "13 t"],
      ["Snaga", "240 KS"],
    ],
    tagovi: ["Tampon", "Tucanik", "Odvoz"],
  },
  {
    naziv: "Kiper kamion",
    model: "Mercedes Atego 1226",
    slika: imgAtego1226,
    opis: "Prevoz materijala i mašina do gradilišta.",
    podaci: [
      ["Ukupna masa", "12 t"],
      ["Snaga", "260 KS"],
    ],
    tagovi: ["Prevoz", "Materijal"],
  },

  // ----- Kamion sa garniturom (babom) za bunare -----
  {
    naziv: "Kamion sa garniturom za bunare",
    model: "Bušenje i kopanje",
    slika: imgBunar,
    opis: "Bušilica je na kamionu, pa dolazi pravo na plac i buši bunar na licu mesta.",
    podaci: [
      ["Smeštaj", "Na kamionu"],
      ["Namena", "Bušenje bunara"],
    ],
    tagovi: ["Bunari", "Voda"],
  },
];

// ALAT — priključci za bagere
const PRIKLJUCCI = [
  {
    naziv: "Hidraulični čekić",
    model: "Za Takeuchi bagere",
    slika: imgCekic,
    opis: "Razbija beton, asfalt i kamen. Za rušenje ploča, temelja, stepenika i starih betonskih staza.",
    podaci: [
      ["Namena", "Beton, asfalt, kamen"],
      ["Mašina", "Takeuchi TB235"],
    ],
    tagovi: ["Rušenje", "Beton"],
  },
  {
    naziv: "Kašike za kopanje",
    model: "30 – 120 cm",
    slika: imgKasike,
    opis: "Uska kašika za kanale i cevi, široka za brz iskop.",
    podaci: [
      ["Širine", "30 / 60 / 120 cm"],
      ["Mašina", "Svi bageri"],
    ],
    tagovi: ["Kanali", "Iskop"],
  },
  {
    naziv: "Uska kašika",
    model: "Sa zubima",
    slika: imgKasikaUska,
    opis: "Kopa uske kanale za vodu, struju i kanalizaciju i temelje ograda, bez viška iskopa.",
    podaci: [
      ["Namena", "Kanali, temelji ograda"],
      ["Mašina", "Mini bager"],
    ],
    tagovi: ["Kanali", "Ograde"],
  },
  {
    naziv: "Planirna kašika",
    model: "Bez zuba",
    slika: imgKasikaSiroka,
    opis: "Ravna ivica bez zuba — za kosine, planiranje i čišćenje dna iskopa.",
    podaci: [
      ["Namena", "Ravnanje, kosine"],
      ["Mašina", "Mini bager"],
    ],
    tagovi: ["Kosine", "Ravnanje"],
  },
  {
    naziv: "Vibro ploča",
    model: "Za nabijanje",
    slika: imgPloca,
    opis: "Nabija tucanik i tampon sloj po sloj, da se prilaz, staza ili temelj ne sležu.",
    podaci: [
      ["Namena", "Nabijanje"],
      ["Za", "Prilaze, temelje"],
    ],
    tagovi: ["Tampon", "Prilazi", "Staze"],
  },
  {
    naziv: "Rijper",
    model: "Riper zub",
    slika: "/images/prikljucci/rijper.jpg",
    opis: "Rastresa tvrdu zemlju, glinu i korenje pre kopanja.",
    podaci: [
      ["Namena", "Tvrdo tlo"],
      ["Mašina", "Takeuchi bageri"],
    ],
    tagovi: ["Glina", "Korenje"],
  },
  {
    naziv: "Hidraulična burgija",
    model: "Ø 20 – 60 cm",
    slika: "/images/prikljucci/burgija.jpg",
    opis: "Precizne rupe za stubove ograda, temelje i sadnice.",
    podaci: [
      ["Prečnici", "20 – 60 cm"],
      ["Mašina", "Mini bager"],
    ],
    tagovi: ["Ograde", "Stubovi"],
  },
  {
    naziv: "Sortirni grajfer",
    model: "Rotacioni",
    slika: "/images/prikljucci/grajfer.jpg",
    opis: "Hvata, sortira i utovara šut, kamen i drvo posle rušenja.",
    podaci: [
      ["Rotacija", "360°"],
      ["Mašina", "Takeuchi bageri"],
    ],
    tagovi: ["Šut", "Sortiranje"],
  },
];

/* ------------------------------------------------------------------ */

function Kartica({ item, index, tip }) {
  const [imaSliku, setImaSliku] = useState(Boolean(item.slika));
  const broj = String(index + 1).padStart(2, "0");

  return (
    <article className="mk-card" style={{ "--i": index }}>
      <div className="mk-media">
        {imaSliku ? (
          <img
            src={item.slika}
            alt={`${item.naziv} — ${item.model}`}
            loading="lazy"
            onError={() => setImaSliku(false)}
          />
        ) : (
          <div className="mk-placeholder" aria-hidden="true">
            <span>{item.naziv}</span>
          </div>
        )}
        <span className="mk-num">{broj}</span>
        <span className="mk-model">{item.model}</span>
      </div>

      <div className="mk-body">
        <h3>{item.naziv}</h3>
        <p className="mk-opis">{item.opis}</p>

        <dl className="mk-specs">
          {item.podaci.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        <ul className="mk-tags">
          {item.tagovi.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        <a className="mk-cta" href="/kontakt/">
          {tip === "masina"
            ? "Pitaj za ovu mašinu"
            : "Pitaj za ovaj priključak"}
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}

// kartice "isplivaju" redom kad sekcija uđe u ekran
function useReveal() {
  const ref = useRef(null);
  const [vidljivo, setVidljivo] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVidljivo(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, vidljivo];
}

function Sekcija({
  id,
  kicker,
  naslov,
  akcenat,
  uvod,
  brojke,
  items,
  tip,
  obrnuto,
}) {
  const [ref, vidljivo] = useReveal();
  return (
    <section
      id={id}
      ref={ref}
      className={`mk-section${obrnuto ? " mk-reverse" : ""}${vidljivo ? " is-visible" : ""}`}
    >
      <header className="mk-intro">
        <span className="mk-kicker">{kicker}</span>
        <h2>
          {naslov} <span className="mk-accent">{akcenat}</span>
        </h2>
        <p>{uvod}</p>
        <ul className="mk-stats">
          {brojke.map(([n, l]) => (
            <li key={l}>
              <strong>{n}</strong>
              <span>{l}</span>
            </li>
          ))}
        </ul>
      </header>

      <div className="mk-grid">
        {items.map((item, i) => (
          <Kartica key={`${item.naziv}-${item.model}`} item={item} index={i} tip={tip} />
        ))}
      </div>
    </section>
  );
}

export function Mehanizacija() {
  return (
    <Sekcija
      id="mehanizacija"
      kicker="Mehanizacija"
      naslov="Mašine za"
      akcenat="svaki teren"
      uvod="Sopstvena mehanizacija, redovno servisirana i sa iskusnim rukovaocima. Od dvorišta do velikih gradilišta."
      brojke={[
        [String(MASINE.length), "mašina"],
        ["24/7", "dostupnost"],
        ["0", "spoljnih prevoznika"],
      ]}
      items={MASINE}
      tip="masina"
    />
  );
}

export function Prikljucci() {
  return (
    <Sekcija
      id="prikljucci"
      kicker="Alat i priključci"
      naslov="Jedna mašina,"
      akcenat="mnogo poslova"
      uvod="Pravi priključak za pravi posao — brže završeno, manje mašina na terenu i niža cena za vas."
      brojke={[
        [String(PRIKLJUCCI.length), "priključaka"],
        ["5 min", "zamena"],
        ["1", "mašina, više poslova"],
      ]}
      items={PRIKLJUCCI}
      tip="prikljucak"
      obrnuto
    />
  );
}

export default function MehanizacijaSekcije() {
  return (
    <>
      <Mehanizacija />
      <Prikljucci />
    </>
  );
}
