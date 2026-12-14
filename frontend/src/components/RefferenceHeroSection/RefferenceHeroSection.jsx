import { useEffect, useId, useMemo, useRef, useState } from "react";
import "./RefferenceHeroSection.css";
// Prave slike: ista kuća pre i posle tamponiranja (src/assets/radovi/)
import imgP3Pre from "../../assets/radovi/ravnanje-oko-kuce.jpg?w=1400&format=webp";
import imgP3Posle from "../../assets/radovi/tampon-ispred-kuce.jpg?w=1400&format=webp";

/* =========================================================
   PODACI — sve ovo su PRIMERI.
   Zameni ih svojim pravim poslovima, obriši one koji ne odgovaraju,
   a slike stavi u /public/images/reference/ (npr. p1-pre.jpg, p1-posle.jpg).
   ========================================================= */

const project = (id, category, title, year, location, machine, extra = {}) => ({
  id,
  category,
  title,
  year,
  location,
  machine,
  duration: "[TRAJANJE]",
  volume: "[OBIM]",
  description:
    "[Kratak opis posla: kakav je bio teren, šta je urađeno i kako.]",
  before: `/images/reference/${id}-pre.jpg`,
  after: `/images/reference/${id}-posle.jpg`,
  ...extra,
});

const PROJECTS = [
  project(
    "p1",
    "Iskop",
    "Iskop temelja za porodičnu kuću",
    "2026",
    "[MESTO 1]",
    "Bager guseničar",
    {
      description:
        "[Opiši posao detaljnije: kakav je bio teren, šta je klijent tražio, kako ste organizovali iskop i odvoz.]",
      tasks: [
        "Iskop temelja po projektu",
        "Utovar i odvoz zemlje",
        "Nivelisanje dna iskopa",
      ],
    },
  ),
  project(
    "p2",
    "Rušenje",
    "Rušenje stare kuće i čišćenje placa",
    "2026",
    "[MESTO 2]",
    "Bager guseničar",
  ),
  project(
    "p3",
    "Tamponiranje",
    "Plato od tampona ispred nove kuće",
    "2026",
    "[MESTO 1]",
    "Mini bager",
    {
      description:
        "Teren oko nove kuće posle gradnje bio je razrovan i blatnjav. Poravnali smo ga, razastrli tampon ispred kuće i garaže i nabili ga, pa je sada spreman za parking.",
      featured: true, // jedini projekat sa pravim slikama pre/posle
      before: imgP3Pre,
      after: imgP3Posle,
    },
  ),
  project(
    "p4",
    "Uređenje terena",
    "Nivelisanje dvorišta i nasipanje humusa",
    "2026",
    "[MESTO 3]",
    "Mini bager",
  ),
  project(
    "p5",
    "Kanali i drenaža",
    "Kopanje kanala za vodovod i kanalizaciju",
    "2026",
    "[MESTO 2]",
    "Rovokopač",
  ),
  project(
    "p6",
    "Iskop",
    "Iskop za bazen",
    "2026",
    "[MESTO 4]",
    "Bager guseničar",
  ),
  project(
    "p7",
    "Tamponiranje",
    "Izrada kolskog prilaza od tampona",
    "2025",
    "[MESTO 1]",
    "Valjak",
  ),
  project(
    "p8",
    "Iskop",
    "Iskop podruma",
    "2025",
    "[MESTO 5]",
    "Bager guseničar",
  ),
  project(
    "p9",
    "Rušenje",
    "Rušenje pomoćnih objekata",
    "2025",
    "[MESTO 3]",
    "Rovokopač",
  ),
  project(
    "p10",
    "Uređenje terena",
    "Uklanjanje panjeva i raščišćavanje placa",
    "2025",
    "[MESTO 6]",
    "Rovokopač",
  ),
  project(
    "p11",
    "Kanali i drenaža",
    "Drenaža oko kuće",
    "2025",
    "[MESTO 4]",
    "Mini bager",
  ),
  project(
    "p12",
    "Tamponiranje",
    "Podloga za proizvodnu halu",
    "2025",
    "[MESTO 2]",
    "Valjak",
  ),
  project(
    "p13",
    "Iskop",
    "Iskop za septičku jamu",
    "2025",
    "[MESTO 6]",
    "Rovokopač",
  ),
  project(
    "p14",
    "Rušenje",
    "Razbijanje betonske ploče i odvoz šuta",
    "2025",
    "[MESTO 1]",
    "Bager guseničar",
  ),
  project(
    "p15",
    "Uređenje terena",
    "Priprema terena za travnjak",
    "2024",
    "[MESTO 3]",
    "Mini bager",
  ),
  project(
    "p16",
    "Kanali i drenaža",
    "Čišćenje i produbljivanje kanala",
    "2024",
    "[MESTO 5]",
    "Bager guseničar",
  ),
  project(
    "p17",
    "Tamponiranje",
    "Nasipanje i sabijanje poljskog puta",
    "2024",
    "[MESTO 6]",
    "Valjak",
  ),
  project(
    "p18",
    "Iskop",
    "Iskop za temelje ograde",
    "2024",
    "[MESTO 4]",
    "Mini bager",
  ),
  project(
    "p19",
    "Prevoz materijala",
    "Odvoz zemlje sa gradilišta",
    "2024",
    "[MESTO 2]",
    "Kiper",
  ),
  project(
    "p20",
    "Prevoz materijala",
    "Dovoz i razastiranje šljunka",
    "2024",
    "[MESTO 5]",
    "Kiper",
  ),
];

// Upiši SAMO prave izjave klijenata (npr. prepisane iz Google recenzija).
// Ako obrišeš sve, sekcija se sama sakrije.
const TESTIMONIALS = [
  {
    quote:
      "[Prava izjava klijenta — prepiši tačno ono što je rekao ili napisao.]",
    name: "[IME I PREZIME]",
    place: "[MESTO]",
    job: "[VRSTA POSLA]",
  },
  {
    quote:
      "[Prava izjava klijenta — prepiši tačno ono što je rekao ili napisao.]",
    name: "[IME I PREZIME]",
    place: "[MESTO]",
    job: "[VRSTA POSLA]",
  },
  {
    quote:
      "[Prava izjava klijenta — prepiši tačno ono što je rekao ili napisao.]",
    name: "[IME I PREZIME]",
    place: "[MESTO]",
    job: "[VRSTA POSLA]",
  },
];

const GOOGLE_REVIEWS_URL = "#"; // [LINK KA TVOJIM GOOGLE RECENZIJAMA]

const STEPS = [
  {
    title: "Poziv i opis posla",
    text: "Kažete nam šta treba da se uradi i gde. Može i slika terena na Viber ili WhatsApp.",
  },
  {
    title: "Izlazak na teren",
    text: "Dolazimo, pogledamo prilaz, tlo i obim posla, i predložimo najbolje rešenje.",
  },
  {
    title: "Ponuda i termin",
    text: "Dobijate cenu i rok pre početka radova, bez naknadnih iznenađenja.",
  },
  {
    title: "Izvođenje radova",
    text: "Dolazimo sa pravom mašinom za taj posao i radimo po dogovoru.",
  },
  {
    title: "Čišćenje i predaja",
    text: "Odvezemo višak zemlje ili šuta i predamo vam uredan teren.",
  },
];

const PAGE_SIZE = 6;

/* =========================================================
   Pomoćne funkcije
   ========================================================= */

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

// true kada element prvi put uđe u ekran
function useInView(threshold = 0.3) {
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

// broj koji se "odbrojava" od 0 do cilja
function CountUp({ value, start }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!start) return undefined;
    if (prefersReducedMotion()) {
      setShown(value);
      return undefined;
    }
    let frame;
    const begin = performance.now();
    const duration = 1400;
    const tick = (now) => {
      const progress = Math.min(1, (now - begin) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, start]);

  return <>{shown}</>;
}

function countBy(list, key) {
  const counts = {};
  list.forEach((item) => {
    counts[item[key]] = (counts[item[key]] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

/* =========================================================
   Ikonice
   ========================================================= */

const ICONS = {
  pin: (
    <>
      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  machine: (
    <>
      <path d="M2 18h13" />
      <circle cx="5" cy="18" r="2" />
      <circle cx="12" cy="18" r="2" />
      <path d="M3 16V11h8l2 5" />
      <path d="M11 11l4-6 6 3-2 4h-3" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  cube: (
    <>
      <path d="M21 16V8l-9-5-9 5v8l9 5 9-5z" />
      <path d="M3.3 7L12 12l8.7-5M12 22V12" />
    </>
  ),
  check: <path d="M20 6L9 17l-5-5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  left: <path d="M15 18l-6-6 6-6" />,
  right: <path d="M9 18l6-6-6-6" />,
  close: <path d="M18 6L6 18M6 6l12 12" />,
  drag: <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />,
  expand: <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />,
  star: (
    <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
  ),
};

function Icon({ name, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </svg>
  );
}

/* =========================================================
   Klizač PRE / POSLE
   ========================================================= */

function BeforeAfter({ before, after, title, variant }) {
  const [position, setPosition] = useState(50);

  return (
    <div
      className={`ref-ba${variant ? ` ref-ba--${variant}` : ""}`}
      style={{ "--ref-pos": `${position}%` }}
    >
      <img
        className="ref-ba-img"
        src={after}
        alt={`${title}, posle radova`}
        loading="lazy"
      />
      <img
        className="ref-ba-img ref-ba-before"
        src={before}
        alt={`${title}, pre radova`}
        loading="lazy"
      />

      <span className="ref-ba-tag ref-ba-tag--before" aria-hidden="true">
        Pre
      </span>
      <span className="ref-ba-tag ref-ba-tag--after" aria-hidden="true">
        Posle
      </span>

      <div className="ref-ba-handle" aria-hidden="true">
        <span className="ref-ba-knob">
          <Icon name="drag" />
        </span>
      </div>

      <input
        className="ref-ba-range"
        type="range"
        min="0"
        max="100"
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        aria-label={`Uporedi pre i posle: ${title}`}
      />
    </div>
  );
}

/* =========================================================
   Podaci o projektu
   ========================================================= */

function Specs({ project: p }) {
  const specs = [
    { icon: "pin", label: "Lokacija", value: p.location },
    { icon: "machine", label: "Mašina", value: p.machine },
    { icon: "clock", label: "Trajanje", value: p.duration },
    { icon: "cube", label: "Obim", value: p.volume },
  ];

  return (
    <dl className="ref-specs">
      {specs.map((spec) => (
        <div className="ref-spec" key={spec.label}>
          <dt>
            <Icon name={spec.icon} />
            {spec.label}
          </dt>
          <dd>{spec.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Tasks({ tasks }) {
  if (!tasks?.length) return null;
  return (
    <ul className="ref-tasks">
      {tasks.map((task) => (
        <li key={task}>
          <span className="ref-tasks-check">
            <Icon name="check" />
          </span>
          {task}
        </li>
      ))}
    </ul>
  );
}

/* =========================================================
   Istaknuti projekat
   ========================================================= */

function FeaturedProject({ project: p, onOpen }) {
  return (
    <article className="ref-featured">
      <div className="ref-featured-media">
        <BeforeAfter
          before={p.before}
          after={p.after}
          title={p.title}
          variant="large"
        />
      </div>

      <div className="ref-featured-body">
        <div className="ref-meta">
          <span className="ref-badge ref-badge--solid">Istaknuti projekat</span>
          <span className="ref-badge">{p.category}</span>
          <span className="ref-year">{p.year}</span>
        </div>

        <h2 className="ref-featured-title">{p.title}</h2>
        <p className="ref-featured-text">{p.description}</p>
        <Tasks tasks={p.tasks} />
        <Specs project={p} />

        <button type="button" className="ref-open" onClick={onOpen}>
          <Icon name="expand" />
          Pogledaj ceo projekat
        </button>
      </div>
    </article>
  );
}

/* =========================================================
   Kartica projekta
   ========================================================= */

function ProjectCard({ project: p, number, onOpen }) {
  return (
    <article className="ref-card">
      <BeforeAfter before={p.before} after={p.after} title={p.title} />

      <div className="ref-card-body">
        <div className="ref-meta">
          <span className="ref-card-number" aria-hidden="true">
            {String(number).padStart(2, "0")}
          </span>
          <span className="ref-badge">{p.category}</span>
          <span className="ref-year">{p.year}</span>
        </div>

        <h3 className="ref-card-title">{p.title}</h3>

        <div className="ref-card-facts">
          <span>
            <Icon name="pin" size={18} />
            {p.location}
          </span>
          <span>
            <Icon name="machine" size={18} />
            {p.machine}
          </span>
        </div>

        <button
          type="button"
          className="ref-open ref-open--card"
          onClick={onOpen}
        >
          Detalji projekta
          <Icon name="arrow" />
        </button>
      </div>
    </article>
  );
}

/* =========================================================
   Prozor sa detaljima projekta
   ========================================================= */

function ProjectModal({
  project: p,
  position,
  total,
  onClose,
  onPrev,
  onNext,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function handleKeyDown(e) {
    if (e.target.type === "range") return; // strelice tada pomeraju klizač
    if (e.key === "ArrowLeft") onPrev();
    if (e.key === "ArrowRight") onNext();
  }

  return (
    <dialog
      ref={dialogRef}
      className="ref-modal"
      aria-labelledby="ref-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose(); // klik na tamnu pozadinu
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="ref-modal-box">
        <div className="ref-modal-bar">
          <span className="ref-modal-count">
            {String(position).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>
          <div className="ref-modal-nav">
            <button
              type="button"
              className="ref-icon-btn"
              onClick={onPrev}
              aria-label="Prethodni projekat"
            >
              <Icon name="left" size={22} />
            </button>
            <button
              type="button"
              className="ref-icon-btn"
              onClick={onNext}
              aria-label="Sledeći projekat"
            >
              <Icon name="right" size={22} />
            </button>
            <button
              type="button"
              className="ref-icon-btn ref-icon-btn--yellow"
              onClick={onClose}
              aria-label="Zatvori"
            >
              <Icon name="close" size={22} />
            </button>
          </div>
        </div>

        <div className="ref-modal-content">
          <div className="ref-modal-media">
            <BeforeAfter
              key={p.id}
              before={p.before}
              after={p.after}
              title={p.title}
              variant="modal"
            />
          </div>

          <div className="ref-modal-body">
            <div className="ref-meta">
              <span className="ref-badge ref-badge--solid">{p.category}</span>
              <span className="ref-year">{p.year}</span>
            </div>
            <h2 id="ref-modal-title" className="ref-modal-title">
              {p.title}
            </h2>
            <p className="ref-featured-text">{p.description}</p>
            <Tasks tasks={p.tasks} />
            <Specs project={p} />
            <a href="#narudzba" className="ref-modal-cta" onClick={onClose}>
              Zatraži sličan posao
              <Icon name="arrow" />
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}

/* =========================================================
   Sekcija: Gde smo radili + Mašine na projektima
   ========================================================= */

function WhereSection({ projects, headingId }) {
  const [ref, inView] = useInView();
  const locations = countBy(projects, "location");
  const machines = countBy(projects, "machine");
  const maxLocation = Math.max(...locations.map((l) => l.count));
  const maxMachine = Math.max(...machines.map((m) => m.count));

  return (
    <section
      className="ref-section ref-where"
      aria-labelledby={headingId}
      ref={ref}
    >
      <div className="ref-container">
        <div className="ref-section-head">
          <span className="ref-eyebrow">Teren</span>
          <h2 id={headingId} className="ref-h2">
            Gde smo <span>radili</span>
          </h2>
        </div>

        <div className="ref-where-grid">
          <div className="ref-panel">
            <h3 className="ref-panel-title">
              <Icon name="pin" />
              Mesta
            </h3>
            <ul className="ref-cloud">
              {locations.map((l) => (
                <li
                  key={l.name}
                  className="ref-cloud-item"
                  style={{ "--ref-weight": l.count / maxLocation }}
                >
                  {l.name}
                  <span className="ref-cloud-count">{l.count}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="ref-panel">
            <h3 className="ref-panel-title">
              <Icon name="machine" />
              Mašine na projektima
            </h3>
            <ul className="ref-bars">
              {machines.map((m) => (
                <li key={m.name} className="ref-bar">
                  <div className="ref-bar-label">
                    <span>{m.name}</span>
                    <span className="ref-bar-value">
                      {m.count}{" "}
                      {m.count === 1
                        ? "projekat"
                        : m.count < 5
                          ? "projekta"
                          : "projekata"}
                    </span>
                  </div>
                  <div className="ref-bar-track" aria-hidden="true">
                    <div
                      className={`ref-bar-fill${inView ? " is-visible" : ""}`}
                      style={{
                        "--ref-fill": `${(m.count / maxMachine) * 100}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   Sekcija: Kako radimo
   ========================================================= */

function ProcessSection({ headingId }) {
  return (
    <section className="ref-section ref-process" aria-labelledby={headingId}>
      <div className="ref-container">
        <div className="ref-section-head">
          <span className="ref-eyebrow">Postupak</span>
          <h2 id={headingId} className="ref-h2">
            Od poziva do <span>završenog posla</span>
          </h2>
        </div>

        <ol className="ref-steps">
          {STEPS.map((step, index) => (
            <li key={step.title} className="ref-step">
              <span className="ref-step-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* =========================================================
   Sekcija: Utisci klijenata
   ========================================================= */

function TestimonialsSection({ items: allItems, headingId }) {
  // izjave koje još nisu upisane ([Prava izjava…]) se ne prikazuju
  const items = allItems.filter((t) => !String(t.quote).startsWith("["));
  if (!items.length) return null;

  return (
    <section className="ref-section ref-reviews" aria-labelledby={headingId}>
      <div className="ref-container">
        <div className="ref-section-head ref-section-head--row">
          <div>
            <span className="ref-eyebrow">Utisci</span>
            <h2 id={headingId} className="ref-h2">
              Šta kažu <span>klijenti</span>
            </h2>
          </div>
          {GOOGLE_REVIEWS_URL !== "#" && (
            <a href={GOOGLE_REVIEWS_URL} className="ref-reviews-link">
              <Icon name="star" />
              Sve recenzije na Google-u
            </a>
          )}
        </div>

        <ul className="ref-reviews-grid">
          {items.map((t, index) => (
            <li key={index} className="ref-review">
              <span className="ref-review-mark" aria-hidden="true">
                “
              </span>
              <blockquote>
                <p>{t.quote}</p>
              </blockquote>
              <div className="ref-review-person">
                <span className="ref-review-avatar" aria-hidden="true">
                  {t.name.replace(/[^A-Za-zČĆŠŽĐčćšžđ]/g, "").charAt(0) || "•"}
                </span>
                <div>
                  <strong>{t.name}</strong>
                  <span>
                    {t.job} · {t.place}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* =========================================================
   STRANICA
   ========================================================= */

const MARQUEE_WORDS = [
  "Iskop",
  "Rušenje",
  "Tamponiranje",
  "Uređenje terena",
  "Kanali i drenaža",
  "Prevoz materijala",
];

export default function ReferencesPage({
  projects = PROJECTS,
  testimonials = TESTIMONIALS,
}) {
  const baseId = useId();
  const [category, setCategory] = useState("Sve");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [openId, setOpenId] = useState(null);
  const [statsRef, statsInView] = useInView();

  const featured = projects.find((p) => p.featured) ?? projects[0];
  const rest = useMemo(
    () => projects.filter((p) => p !== featured),
    [projects, featured],
  );

  const categories = useMemo(
    () =>
      [{ name: "Sve", count: rest.length }].concat(countBy(rest, "category")),
    [rest],
  );

  const filtered =
    category === "Sve" ? rest : rest.filter((p) => p.category === category);
  const shown = filtered.slice(0, visibleCount);

  // Brojke se računaju iz tvojih projekata
  const locationCount = new Set(projects.map((p) => p.location)).size;
  const machineCount = new Set(projects.map((p) => p.machine)).size;
  const categoryCount = new Set(projects.map((p) => p.category)).size;

  // Prozor sa detaljima: listanje ide kroz istaknuti + trenutno filtrirane projekte
  const modalList = [featured, ...filtered];
  const openIndex = modalList.findIndex((p) => p.id === openId);
  const openProject = openIndex >= 0 ? modalList[openIndex] : null;

  function step(direction) {
    const next = (openIndex + direction + modalList.length) % modalList.length;
    setOpenId(modalList[next].id);
  }

  function pickCategory(name) {
    setCategory(name);
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <main className="ref">
      {/* ===== HERO ===== */}
      <section className="ref-hero" aria-labelledby={`${baseId}-title`}>
        <div className="ref-stripe-bar" aria-hidden="true" />
        <div className="ref-container ref-hero-inner">
          <div className="ref-hero-text">
            <span className="ref-eyebrow">Reference</span>
            <h1 id={`${baseId}-title`}>
              Naš posao
              <br />
              <span>govori</span> za nas
            </h1>
            <p>
              Pogledajte kako su placevi, dvorišta i gradilišta izgledali pre i
              posle nas. Povucite žuti klizač na slici i uporedite.
            </p>
          </div>

          <dl className="ref-stats" ref={statsRef}>
            <div className="ref-stat">
              <dt>Projekata na stranici</dt>
              <dd>
                <CountUp value={projects.length} start={statsInView} />
              </dd>
            </div>
            <div className="ref-stat">
              <dt>Mesta</dt>
              <dd>
                <CountUp value={locationCount} start={statsInView} />
              </dd>
            </div>
            <div className="ref-stat">
              <dt>Vrsta radova</dt>
              <dd>
                <CountUp value={categoryCount} start={statsInView} />
              </dd>
            </div>
            <div className="ref-stat">
              <dt>Vrsta mašina</dt>
              <dd>
                <CountUp value={machineCount} start={statsInView} />
              </dd>
            </div>
          </dl>
        </div>

        <div className="ref-marquee" aria-hidden="true">
          <div className="ref-marquee-track">
            {[0, 1].map((copy) => (
              <span key={copy} className="ref-marquee-group">
                {MARQUEE_WORDS.map((word) => (
                  <span key={word} className="ref-marquee-item">
                    {word}
                    <span className="ref-marquee-dot" />
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ISTAKNUTI PROJEKAT ===== */}
      {featured && (
        <section className="ref-section" aria-label="Istaknuti projekat">
          <div className="ref-container">
            <FeaturedProject
              project={featured}
              onOpen={() => setOpenId(featured.id)}
            />
          </div>
        </section>
      )}

      {/* ===== SVI PROJEKTI ===== */}
      <section className="ref-section" aria-labelledby={`${baseId}-list`}>
        <div className="ref-container ref-list">
          <div className="ref-list-head">
            <div>
              <span className="ref-eyebrow">Projekti</span>
              <h2 id={`${baseId}-list`} className="ref-h2">
                Svi <span>projekti</span>
              </h2>
            </div>

            <div className="ref-filters" role="group" aria-label="Vrsta radova">
              {categories.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  className="ref-filter"
                  aria-pressed={category === c.name}
                  onClick={() => pickCategory(c.name)}
                >
                  {c.name}
                  <span className="ref-filter-count">{c.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ref-grid">
            {shown.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                number={projects.indexOf(p) + 1}
                onOpen={() => setOpenId(p.id)}
              />
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="ref-empty">Još nema projekata u ovoj kategoriji.</p>
          )}

          <div className="ref-list-foot">
            <span className="ref-list-progress">
              Prikazano {Math.min(visibleCount, filtered.length)} od{" "}
              {filtered.length}
            </span>
            <div className="ref-progress-track" aria-hidden="true">
              <div
                className="ref-progress-fill"
                style={{
                  width: `${filtered.length ? (Math.min(visibleCount, filtered.length) / filtered.length) * 100 : 0}%`,
                }}
              />
            </div>
            {visibleCount < filtered.length && (
              <button
                type="button"
                className="ref-more"
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
              >
                Prikaži još projekata
                <span className="ref-more-count">
                  +{Math.min(PAGE_SIZE, filtered.length - visibleCount)}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ===== NOVO: GDE SMO RADILI ===== */}
      <WhereSection projects={projects} headingId={`${baseId}-where`} />

      {/* ===== NOVO: KAKO RADIMO ===== */}
      <ProcessSection headingId={`${baseId}-process`} />

      {/* ===== NOVO: UTISCI KLIJENATA ===== */}
      <TestimonialsSection
        items={testimonials}
        headingId={`${baseId}-reviews`}
      />

      {/* ===== POZIV NA AKCIJU ===== */}
      <section className="ref-cta" aria-labelledby={`${baseId}-cta`}>
        <div className="ref-cta-stripe" aria-hidden="true" />
        <div className="ref-container ref-cta-inner">
          <h2 id={`${baseId}-cta`}>Imate sličan posao?</h2>
          <p>Pošaljite nam sliku terena i dobićete ponudu sa cenom i rokom.</p>
          <a href="#narudzba" className="ref-cta-button">
            Zatraži ponudu
            <Icon name="arrow" />
          </a>
        </div>
        <div className="ref-cta-stripe" aria-hidden="true" />
      </section>

      {openProject && (
        <ProjectModal
          project={openProject}
          position={openIndex + 1}
          total={modalList.length}
          onClose={() => setOpenId(null)}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      )}
    </main>
  );
}
