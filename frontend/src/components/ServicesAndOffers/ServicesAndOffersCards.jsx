import { useEffect, useMemo, useRef, useState } from "react";
import "./ServicesAndOffersCards.css";

/**
 * UslugeKartice — 20 usluga sa filterom, 3 kartice u redu (red = 80vh).
 * Svaka usluga ima tri obima posla: mali / srednji / veliki, sa okvirnom cenom.
 *
 * Upotreba:  <UslugeKartice />   (ili <UslugeKartice upitnikHref="/kontakt/" />)
 *
 * Sve što menjaš je u nizu USLUGE ispod. Cene su PRIMERI — upiši vaše.
 * Slike: public/images/usluge/<id>.jpg (npr. temelj.jpg). Dok slike nema,
 * kartica prikazuje tamnu "gradilišnu" pozadinu sa brojem.
 */

const KATEGORIJE = [
  { id: "sve", naziv: "Sve usluge" },
  { id: "iskopi", naziv: "Iskopi" },
  { id: "kanali", naziv: "Kanali, priključci i bunari" },
  { id: "teren", naziv: "Teren i dvorište" },
  { id: "rusenje", naziv: "Rušenje i čišćenje" },
  { id: "prevoz", naziv: "Prevoz" },
];

const OBIMI = [
  { id: 0, naziv: "Mali" },
  { id: 1, naziv: "Srednji" },
  { id: 2, naziv: "Veliki" },
];

// obim: [opis obima, mašine, trajanje, cena od, cena do]   (cene u dinarima)
const USLUGE = [
  // ---------------- ISKOPI ----------------
  {
    id: "temelj",
    kat: "iskopi",
    naziv: "Iskop temelja",
    opis: "Trakasti temelji i iskop za ploču, tačno po iskolčenju i projektu.",
    obimi: [
      [
        "Garaža ili pomoćni objekat, do 15 m³",
        "Bager 3,5 t",
        "1 dan",
        25000,
        45000,
      ],
      [
        "Kuća do 100 m², 15 – 50 m³",
        "Bager 5 t + kamion",
        "1 – 2 dana",
        60000,
        120000,
      ],
      [
        "Veća kuća ili objekat, 50 – 120 m³",
        "Bager 5 t + kamion",
        "2 – 4 dana",
        120000,
        260000,
      ],
    ],
  },
  {
    id: "podrum",
    kat: "iskopi",
    naziv: "Iskop podruma",
    opis: "Masovni iskop sa odvozom zemlje i ravnim dnom za ploču.",
    obimi: [
      [
        "Ostava ili mali podrum, do 40 m³",
        "Bager 5 t + kamion",
        "1 – 2 dana",
        70000,
        120000,
      ],
      [
        "Podrum ispod kuće, 40 – 120 m³",
        "Bager 5 t + kamion",
        "2 – 4 dana",
        130000,
        280000,
      ],
      [
        "Garaža ili veliki podrum, 120+ m³",
        "Bager 5 t + kamion",
        "4+ dana",
        280000,
        550000,
      ],
    ],
  },
  {
    id: "septicka",
    kat: "iskopi",
    naziv: "Septička jama",
    opis: "Iskop za betonsku ili plastičnu septičku jamu, sa zatrpavanjem.",
    obimi: [
      ["Plastična jama do 5 m³", "Bager 3,5 t", "pola dana", 25000, 40000],
      ["Betonska jama 5 – 15 m³", "Bager 5 t", "1 dan", 40000, 65000],
      [
        "Dvokomorna ili velika jama, 15+ m³",
        "Bager 5 t + kamion",
        "1 – 2 dana",
        65000,
        110000,
      ],
    ],
  },
  {
    id: "bazen",
    kat: "iskopi",
    naziv: "Iskop za bazen",
    opis: "Precizan iskop po meri bazena, sa ravnim dnom i odvozom zemlje.",
    obimi: [
      ["Bazen do 4 × 8 m", "Bager 5 t + kamion", "1 – 2 dana", 60000, 110000],
      ["Bazen do 5 × 10 m", "Bager 5 t + kamion", "2 – 3 dana", 110000, 180000],
      [
        "Veliki ili nepravilan bazen",
        "Bager 5 t + kamion",
        "3+ dana",
        180000,
        320000,
      ],
    ],
  },
  {
    id: "cisterna",
    kat: "iskopi",
    naziv: "Cisterna i rezervoar",
    opis: "Iskop za cisternu za vodu, gorivo ili kišnicu, sa zatrpavanjem.",
    obimi: [
      ["Rezervoar do 3 m³", "Bager 3,5 t", "pola dana", 15000, 28000],
      ["Cisterna 3 – 10 m³", "Bager 5 t", "1 dan", 28000, 55000],
      [
        "Velika cisterna 10+ m³",
        "Bager 5 t + kamion",
        "1 – 2 dana",
        55000,
        100000,
      ],
    ],
  },
  {
    id: "saht",
    kat: "iskopi",
    naziv: "Šaht i revizioni otvor",
    opis: "Iskop za šahtove vodomera, revizije i kanalizacione otvore.",
    obimi: [
      ["Jedan šaht do 1,5 m dubine", "Bager 3,5 t", "2 – 3 sata", 13000, 20000],
      [
        "2 – 3 šahta ili dublji iskop",
        "Bager 3,5 t",
        "pola dana",
        20000,
        35000,
      ],
      ["Više šahtova uz kanal", "Bager 3,5 t + kamion", "1 dan", 30000, 55000],
    ],
  },

  // ---------------- KANALI ----------------
  // TODO: proveri cene za bunare (PRIMER)
  {
    id: "bunar",
    kat: "kanali",
    naziv: "Bušenje bunara",
    opis: "Bušeni bunar sa PVC cevima i filterom, do vodonosnog sloja.",
    obimi: [
      ["Upojni bunar za kišnicu, 2 – 4 m", "Bager 3,5 t", "pola dana", 38000, 65000],
      ["Bušeni bunar do 30 m", "Garnitura za bušenje", "1 dan", 100000, 180000],
      ["Bušeni bunar 30 – 80 m", "Garnitura za bušenje", "1 – 2 dana", 180000, 450000],
    ],
  },
  {
    id: "vodovod",
    kat: "kanali",
    naziv: "Kanal za vodovod",
    opis: "Kanal ispod dubine smrzavanja, od priključka do kuće.",
    obimi: [
      ["Do 20 m dužine", "Bager 3,5 t", "pola dana", 12000, 22000],
      ["20 – 60 m dužine", "Bager 3,5 t", "1 dan", 22000, 45000],
      [
        "Preko 60 m ili kroz tvrdo tlo",
        "Bager 5 t",
        "1 – 3 dana",
        45000,
        95000,
      ],
    ],
  },
  {
    id: "kanalizacija",
    kat: "kanali",
    naziv: "Kanalizacioni priključak",
    opis: "Kanal u padu za kanalizaciju, sa zatrpavanjem posle polaganja cevi.",
    obimi: [
      ["Do 15 m dužine", "Bager 3,5 t", "pola dana", 15000, 25000],
      ["15 – 40 m dužine", "Bager 3,5 t", "1 dan", 25000, 50000],
      [
        "Preko 40 m ili dublje od 2 m",
        "Bager 5 t + kamion",
        "1 – 3 dana",
        50000,
        110000,
      ],
    ],
  },
  {
    id: "struja",
    kat: "kanali",
    naziv: "Kanal za struju i optiku",
    opis: "Uzak kanal za kablove, cevi za optiku i rasvetu u dvorištu.",
    obimi: [
      ["Do 30 m dužine", "Bager 3,5 t", "pola dana", 10000, 18000],
      ["30 – 100 m dužine", "Bager 3,5 t", "1 dan", 18000, 38000],
      ["Preko 100 m", "Bager 3,5 t", "2+ dana", 38000, 80000],
    ],
  },
  {
    id: "drenaza",
    kat: "kanali",
    naziv: "Drenaža oko kuće",
    opis: "Iskop oko temelja za drenažne cevi i hidroizolaciju zidova.",
    obimi: [
      ["Jedna strana kuće", "Bager 3,5 t", "1 dan", 20000, 35000],
      [
        "Cela kuća do 100 m²",
        "Bager 3,5 t + kamion",
        "1 – 2 dana",
        40000,
        75000,
      ],
      [
        "Veći objekat ili dubok temelj",
        "Bager 5 t + kamion",
        "2 – 4 dana",
        75000,
        150000,
      ],
    ],
  },
  {
    id: "stubovi",
    kat: "kanali",
    naziv: "Rupe i temelj za ogradu",
    opis: "Rupe za stubove ili trakasti temelj za zidanu ogradu.",
    obimi: [
      ["Do 20 rupa za stubove", "Bager 3,5 t", "pola dana", 10000, 18000],
      ["Trakasti temelj do 40 m", "Bager 3,5 t", "1 dan", 20000, 40000],
      [
        "Ograda oko celog placa",
        "Bager 3,5 t + kamion",
        "1 – 3 dana",
        40000,
        90000,
      ],
    ],
  },

  // ---------------- TEREN ----------------
  {
    id: "ravnanje",
    kat: "teren",
    naziv: "Planiranje i ravnanje terena",
    opis: "Ravnanje placa, kosine i padovi za odvod vode od kuće.",
    obimi: [
      ["Dvorište do 300 m²", "Bager 3,5 t", "1 dan", 20000, 35000],
      ["Plac 300 – 1.000 m²", "Bager 5 t", "1 – 2 dana", 35000, 75000],
      ["Plac preko 1.000 m²", "Bager 5 t", "2+ dana", 75000, 160000],
    ],
  },
  {
    id: "humus",
    kat: "teren",
    naziv: "Skidanje humusa",
    opis: "Skidanje gornjeg sloja pre gradnje, sa odvozom ili deponovanjem.",
    obimi: [
      ["Do 300 m²", "Bager 5 t + kamion", "1 dan", 30000, 50000],
      ["300 – 1.000 m²", "Bager 5 t + kamion", "1 – 2 dana", 50000, 110000],
      ["Preko 1.000 m²", "Bager 5 t + kamion", "2+ dana", 110000, 230000],
    ],
  },
  {
    id: "dvoriste",
    kat: "teren",
    naziv: "Uređenje dvorišta",
    opis: "Priprema terena za travu, staze, cveće i hortikulturu.",
    obimi: [
      ["Manje dvorište do 150 m²", "Bager 3,5 t", "1 dan", 18000, 32000],
      [
        "Dvorište 150 – 500 m²",
        "Bager 3,5 t + kamion",
        "1 – 2 dana",
        32000,
        70000,
      ],
      [
        "Veliko dvorište, 500+ m²",
        "Bager 5 t + kamion",
        "2+ dana",
        70000,
        140000,
      ],
    ],
  },
  {
    id: "prilaz",
    kat: "teren",
    naziv: "Podloga za prilaz i parking",
    opis: "Iskop, tampon i nabijanje podloge pod behaton, beton ili asfalt.",
    obimi: [
      [
        "Staza ili prilaz do 30 m²",
        "Bager 3,5 t + kamion",
        "1 dan",
        30000,
        55000,
      ],
      [
        "Parking za 2 – 3 auta, do 80 m²",
        "Bager 3,5 t + kamion",
        "1 – 2 dana",
        55000,
        110000,
      ],
      [
        "Veliki parking ili put, 80+ m²",
        "Bager 5 t + kamion",
        "2+ dana",
        110000,
        240000,
      ],
    ],
  },

  // ---------------- RUŠENJE ----------------
  {
    id: "rusenje",
    kat: "rusenje",
    naziv: "Rušenje manjih objekata",
    opis: "Rušenje šupa, garaža i pomoćnih objekata sa odvozom šuta.",
    obimi: [
      [
        "Šupa ili nadstrešnica",
        "Bager 3,5 t + kamion",
        "pola dana",
        25000,
        45000,
      ],
      [
        "Garaža ili letnja kuhinja",
        "Bager 5 t + kamion",
        "1 – 2 dana",
        50000,
        110000,
      ],
      [
        "Stara kuća ili veći objekat",
        "Bager 5 t + kamion",
        "2 – 5 dana",
        120000,
        300000,
      ],
    ],
  },
  {
    id: "beton",
    kat: "rusenje",
    naziv: "Vađenje betona",
    opis: "Uklanjanje starih betonskih staza, ploča i temelja.",
    obimi: [
      ["Staza do 15 m²", "Bager 3,5 t + kamion", "pola dana", 20000, 35000],
      [
        "Ploča ili dvorište 15 – 60 m²",
        "Bager 5 t + kamion",
        "1 – 2 dana",
        40000,
        90000,
      ],
      ["Stari temelji, 60+ m²", "Bager 5 t + kamion", "2+ dana", 90000, 200000],
    ],
  },
  {
    id: "panjevi",
    kat: "rusenje",
    naziv: "Vađenje panjeva i raščišćavanje",
    opis: "Vađenje panjeva, korenja i šiblja da plac bude spreman za rad.",
    obimi: [
      ["Do 3 panja", "Bager 3,5 t", "2 – 4 sata", 10000, 20000],
      [
        "3 – 10 panjeva ili zarastao deo placa",
        "Bager 5 t",
        "1 dan",
        20000,
        45000,
      ],
      ["Ceo zarastao plac", "Bager 5 t + kamion", "1 – 3 dana", 45000, 120000],
    ],
  },

  // ---------------- PREVOZ ----------------
  {
    id: "odvoz",
    kat: "prevoz",
    naziv: "Odvoz zemlje i šuta",
    opis: "Utovar bagerom i odvoz na deponiju — plac ostaje čist.",
    obimi: [
      ["1 – 2 ture kamiona", "Bager 3,5 t + kamion", "pola dana", 20000, 35000],
      ["3 – 6 tura", "Bager 5 t + kamion", "1 dan", 35000, 75000],
      ["7+ tura", "Bager 5 t + kamion", "2+ dana", 80000, 180000],
    ],
  },
  {
    id: "dovoz",
    kat: "prevoz",
    naziv: "Dovoz peska, šljunka i tampona",
    opis: "Dovoz materijala na vaš plac, istovar tačno gde vam treba.",
    obimi: [
      ["Jedna tura", "Kamion", "isti dan", 12000, 25000],
      ["2 – 4 ture", "Kamion", "1 dan", 25000, 70000],
      [
        "5+ tura, sa razastiranjem",
        "Kamion + bager 3,5 t",
        "1 – 2 dana",
        70000,
        160000,
      ],
    ],
  },
];

/* ------------------------------------------------------------------ */

const dinari = new Intl.NumberFormat("sr-RS");
const fmt = (n) => dinari.format(Math.round(n / 500) * 500);

// broj se "odbrojava" do nove vrednosti
function useBrojanje(cilj, trajanje = 450) {
  const [v, setV] = useState(cilj);
  const od = useRef(cilj);
  useEffect(() => {
    const start = performance.now();
    const pocetak = od.current;
    let raf;
    const korak = (t) => {
      const u = Math.min(1, (t - start) / trajanje);
      const e = 1 - (1 - u) ** 3;
      const x = pocetak + (cilj - pocetak) * e;
      setV(x);
      od.current = x;
      if (u < 1) raf = requestAnimationFrame(korak);
    };
    raf = requestAnimationFrame(korak);
    return () => cancelAnimationFrame(raf);
  }, [cilj, trajanje]);
  return v;
}

function Kartica({ u, index, pozicija, globalniObim, upitnikHref }) {
  const [obim, setObim] = useState(globalniObim);
  const [imaSliku, setImaSliku] = useState(true);
  const ref = useRef(null);
  const [vidljiva, setVidljiva] = useState(false);

  useEffect(() => setObim(globalniObim), [globalniObim]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVidljiva(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const [opisObima, masine, trajanje, od, doo] = u.obimi[obim];
  const vOd = useBrojanje(od);
  const vDo = useBrojanje(doo);
  const kategorija = KATEGORIJE.find((k) => k.id === u.kat)?.naziv;
  const href = `${upitnikHref}?posao=${u.id}&obim=${OBIMI[obim].naziv.toLowerCase()}#upitnik`;

  return (
    <article
      ref={ref}
      className={`us-card${vidljiva ? " is-in" : ""}`}
      style={{ "--d": `${(pozicija % 3) * 90}ms` }}
    >
      <div className="us-media">
        {imaSliku ? (
          <img
            src={`/images/usluge/${u.id}.jpg`}
            alt={u.naziv}
            loading="lazy"
            onError={() => setImaSliku(false)}
          />
        ) : (
          <div className="us-ph" aria-hidden="true" />
        )}
        <span className="us-big-num" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="us-cat">{kategorija}</span>
      </div>

      <div className="us-body">
        <h3>{u.naziv}</h3>
        <p className="us-desc">{u.opis}</p>

        <div
          className="us-seg"
          role="tablist"
          aria-label={`Obim posla — ${u.naziv}`}
        >
          {OBIMI.map((o) => (
            <button
              key={o.id}
              type="button"
              role="tab"
              aria-selected={obim === o.id}
              className={obim === o.id ? "is-on" : ""}
              onClick={() => setObim(o.id)}
            >
              {o.naziv}
            </button>
          ))}
          <span
            className="us-seg-pill"
            style={{ "--i": obim }}
            aria-hidden="true"
          />
        </div>

        <dl key={obim} className="us-specs">
          <div>
            <dt>Obim</dt>
            <dd>{opisObima}</dd>
          </div>
          <div>
            <dt>Mašine</dt>
            <dd>{masine}</dd>
          </div>
          <div>
            <dt>Trajanje</dt>
            <dd>{trajanje}</dd>
          </div>
        </dl>

        <div className="us-foot">
          <div className="us-price">
            <span className="us-price-label">Okvirna cena</span>
            <strong>
              {fmt(vOd)} – {fmt(vDo)} <small>RSD</small>
            </strong>
          </div>
          <a
            className="us-cta"
            href={href}
            aria-label={`Pitaj za uslugu: ${u.naziv}`}
          >
            Pitaj <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </article>
  );
}

export default function ServicesAndOffersCards({ upitnikHref = "/kontakt/" }) {
  const [kat, setKat] = useState("sve");
  const [trazi, setTrazi] = useState("");
  const [obim, setObim] = useState(1);

  const broj = useMemo(() => {
    const b = { sve: USLUGE.length };
    USLUGE.forEach((u) => (b[u.kat] = (b[u.kat] || 0) + 1));
    return b;
  }, []);

  const lista = useMemo(() => {
    const q = trazi.trim().toLowerCase();
    return USLUGE.filter(
      (u) =>
        (kat === "sve" || u.kat === kat) &&
        (!q || (u.naziv + " " + u.opis).toLowerCase().includes(q)),
    );
  }, [kat, trazi]);

  return (
    <section id="usluge" className="us">
      <header className="us-head">
        <div>
          <span className="us-kicker">Usluge i ponude</span>
          <h2>
            Sve za zemljane radove <span>na jednom mestu</span>
          </h2>
        </div>
        <p>
          Izaberite uslugu i obim posla — odmah vidite okvirnu cenu, mašine i
          koliko traje.
        </p>
      </header>

      <div className="us-toolbar">
        <div
          className="us-filters"
          role="tablist"
          aria-label="Kategorije usluga"
        >
          {KATEGORIJE.map((k) => (
            <button
              key={k.id}
              type="button"
              role="tab"
              aria-selected={kat === k.id}
              className={`us-chip${kat === k.id ? " is-on" : ""}`}
              onClick={() => setKat(k.id)}
            >
              {k.naziv}
              <span>{broj[k.id] || 0}</span>
            </button>
          ))}
        </div>

        <div className="us-tools">
          <div className="us-global" aria-label="Obim posla za sve kartice">
            <span>Prikaži cene za</span>
            {OBIMI.map((o) => (
              <button
                key={o.id}
                type="button"
                className={obim === o.id ? "is-on" : ""}
                aria-pressed={obim === o.id}
                onClick={() => setObim(o.id)}
              >
                {o.naziv}
              </button>
            ))}
          </div>
          <label className="us-search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input
              type="search"
              placeholder="Pretraži usluge…"
              value={trazi}
              onChange={(e) => setTrazi(e.target.value)}
            />
          </label>
        </div>
      </div>

      {lista.length ? (
        <div className="us-grid" key={kat + trazi}>
          {lista.map((u, i) => (
            <Kartica
              key={u.id}
              u={u}
              index={USLUGE.indexOf(u)}
              globalniObim={obim}
              upitnikHref={upitnikHref}
              pozicija={i}
            />
          ))}
        </div>
      ) : (
        <div className="us-empty">
          <strong>Nema usluge za „{trazi}“</strong>
          <span>Pozovite nas — verovatno radimo i to.</span>
          <button type="button" onClick={() => setTrazi("")}>
            Prikaži sve
          </button>
        </div>
      )}

      <p className="us-note">
        Cene su okvirne i zavise od terena, prilaza, tla i odvoza zemlje. Tačnu
        cenu dajemo posle besplatne procene na terenu.
      </p>
    </section>
  );
}
