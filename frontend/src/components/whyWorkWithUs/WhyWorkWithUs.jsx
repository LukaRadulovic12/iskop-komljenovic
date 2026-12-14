import { useEffect, useRef, useState } from "react";
import "../HomeShared/HomeShared.css";
import "./WhyWorkWithUs.css";
import { PHONE, PHONE_LABEL } from "../../data/contact";

// Prave fotografije sa terena (iste kao u galeriji)
import imgKamioni from "../../assets/radovi/kamioni-i-bager.jpg?w=1200&format=webp";
import imgRavnanje from "../../assets/radovi/ravnanje-oko-kuce.jpg?w=1200&format=webp";
import imgJama from "../../assets/radovi/iskop-jame.jpg?w=1200&format=webp";
import imgTemelj from "../../assets/radovi/iskop-temelja-ograde.jpg?w=1200&format=webp";
import imgPlato from "../../assets/radovi/nasut-plato.jpg?w=1200&format=webp";
import imgMiniBager from "../../assets/radovi/mini-bager-iskop-dvoriste.jpg?w=1200&format=webp";
import imgPrilaz from "../../assets/radovi/bager-prilaz-kuci.jpg?w=1200&format=webp";
import imgTampon from "../../assets/radovi/tampon-ispred-kuce.jpg?w=1200&format=webp";

// Osam razloga — svaki ide uz pravu fotografiju posla.
const RAZLOZI = [
  {
    naslov: "Sopstvene mašine, ne iznajmljene",
    tekst:
      "Bageri, mini bageri i kamioni kiperi su naši. Ne čekamo da se tuđa mašina oslobodi — dolazimo kad smo rekli i radimo dok posao nije gotov.",
    slika: imgKamioni,
    opis: "Kamioni i bager na putu do gradilišta",
  },
  {
    naslov: "Završavamo u dogovorenom roku",
    tekst:
      "Rok upisujemo u pismenu ponudu. Majstori za temelj, zidari i betonjerka ne stoje i ne čekaju na nas.",
    slika: imgRavnanje,
    opis: "Ravnanje terena oko nove kuće",
  },
  {
    naslov: "Bezbedno za ljude oko mašine",
    tekst:
      "Ekipa radi u HTZ opremi i pazi na sve koji su na placu — radnike, vas, decu i komšije. Bezbednost ide pre brzine.",
    slika: imgJama,
    opis: "Iskop jame",
  },
  {
    naslov: "Merimo pre nego što kopamo",
    tekst:
      "Pre prvog zahvata kašikom obeležavamo trasu i dubinu i proveravamo gde prolaze instalacije. Greška u zemlji skupo košta, zato je sprečavamo na početku.",
    slika: imgTemelj,
    opis: "Iskop temelja za ogradu",
  },
  {
    naslov: "Urađeno kako treba, ne na brzinu",
    tekst:
      "Ravno dno iskopa, dobro nabijen nasip, uredne ivice. Svaki posao radimo kao da gradimo za sebe.",
    slika: imgPlato,
    opis: "Nasut plato za parking",
  },
  {
    naslov: "Savetujemo šta i kojim redom",
    tekst:
      "Ne morate da znate struku. Kažemo vam redosled radova, koja mašina i koji materijal vam trebaju — i šta vam ne treba.",
    slika: imgMiniBager,
    opis: "Mini bager u dvorištu",
  },
  {
    naslov: "Jedan broj, jedna odgovorna osoba",
    tekst:
      "Javljamo se na telefon, vlasnik lično dolazi na obilazak i dogovor važi. Ne morate da zovete tri firme za jedan posao.",
    slika: imgPrilaz,
    opis: "Priprema prilaza kući",
  },
  {
    naslov: "Proveren materijal, dovezen na plac",
    tekst:
      "Šljunak, pesak, tampon i zemlju za nasipanje dovozimo našim kamionima — onoliko koliko vam treba, tamo gde vam treba.",
    slika: imgTampon,
    opis: "Tamponski sloj ispred nove kuće",
  },
];

const dva = (n) => String(n).padStart(2, "0");

/* POČETNA — Zašto sarađivati sa nama */
function WhyWorkWithUs() {
  const listRef = useRef(null);
  const [aktivan, setAktivan] = useState(0);

  // Koja tačka je na sredini ekrana → ta fotografija se prikazuje levo.
  useEffect(() => {
    const items = listRef.current?.querySelectorAll("[data-razlog]");
    if (!items?.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setAktivan(Number(e.target.dataset.razlog));
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="zasto-mi" className="hm ww" aria-labelledby="ww-title">
      <div className="hm-wrap">
        <header className="ww-head">
          <h2 id="ww-title" className="ww-title">
            Osam razloga da pozovete <em>baš nas</em>
          </h2>
          <p className="ww-lead">
            Porodična firma sa sopstvenim mašinama. Bez velikih reči — evo šta
            tačno dobijate kad nas pozovete.
          </p>
        </header>

        <div className="ww-grid">
          {/* levo: fotografija koja prati tačku koju čitate */}
          <figure className="ww-stage" aria-hidden="true">
            <div className="ww-frame">
              {RAZLOZI.map((r, i) => (
                <img
                  key={r.naslov}
                  src={r.slika}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="ww-photo"
                  data-on={i === aktivan ? "" : undefined}
                  data-past={i < aktivan ? "" : undefined}
                />
              ))}
            </div>
            <figcaption className="ww-cap">
              <span className="ww-count">
                <b>{dva(aktivan + 1)}</b> / {dva(RAZLOZI.length)}
              </span>
              <span className="ww-cap-text">{RAZLOZI[aktivan].opis}</span>
            </figcaption>
            <ol className="ww-ticks">
              {RAZLOZI.map((r, i) => (
                <li key={r.naslov} data-on={i <= aktivan ? "" : undefined} />
              ))}
            </ol>
          </figure>

          {/* desno: osam razloga */}
          <ol ref={listRef} className="ww-list">
            {RAZLOZI.map((r, i) => (
              <li
                key={r.naslov}
                data-razlog={i}
                className="ww-item"
                data-on={i === aktivan ? "" : undefined}
              >
                <span className="ww-num" aria-hidden="true">
                  {i + 1}
                </span>
                <div className="ww-body">
                  <h3>{r.naslov}</h3>
                  <p>{r.tekst}</p>
                  <figure className="ww-inline">
                    <img src={r.slika} alt={r.opis} loading="lazy" decoding="async" />
                    <figcaption>{r.opis}</figcaption>
                  </figure>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="ww-cta">
          <p>
            Imate plac i posao za bager?
            <br />
            <strong>Obilazak i procena su besplatni.</strong>
          </p>
          <div className="ww-cta-actions">
            <a className="ww-btn" href="#kontakt">
              Zakažite obilazak
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
            <a className="ww-phone" href={`tel:${PHONE}`}>
              ili pozovite <b>{PHONE_LABEL}</b>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default WhyWorkWithUs;
