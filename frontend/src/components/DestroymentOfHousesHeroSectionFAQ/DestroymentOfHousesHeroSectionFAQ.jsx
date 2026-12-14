/**
 * Utisci — traka sa utiscima klijenata za dno hero sekcije (40vh).
 *
 * Upotreba:
 *
 *   import Utisci from "./Utisci";
 *
 *   <section style={{ position: "relative", minHeight: "100vh" }}>
 *     ...tvoj hero sadržaj...
 *     <Utisci />
 *   </section>
 *
 * Hero mora da ima `position: relative`, jer se komponenta po defaultu
 * lepi za njegovo dno (position: absolute; bottom: 0).
 * Ako je želiš u normalnom toku stranice, prosledi `absolute={false}`.
 *
 * Stilovi su u Utisci.css — drži ga u istom folderu kao ovaj fajl.
 * Ne koristi hookove, pa radi i kao Next.js Server Component.
 */

import "./DestroymentOfHousesHeroSectionFAQ.css";

// PRIMER — zameni ovo stvarnim utiscima svojih klijenata pre objavljivanja.
export const PRIMER_UTISAKA = [
  {
    name: "Jelena Marković",
    role: "Beograd",
    rating: 5,
    text: "Sve je bilo dogovoreno jasno i završeno pre roka. Retko naiđeš na nekoga ko se ovako drži dogovora.",
  },
  {
    name: "Nikola Stanković",
    role: "Novi Sad",
    rating: 5,
    text: "Brz odgovor, korektna cena i nula iznenađenja na kraju. Preporučio sam ih već dvojici prijatelja.",
  },
  {
    name: "Milica Đorđević",
    role: "Niš",
    rating: 5,
    text: "Imala sam gomilu pitanja i na svako sam dobila strpljiv i konkretan odgovor.",
  },
  {
    name: "Stefan Ilić",
    role: "Kragujevac",
    rating: 4,
    text: "Kvalitet odličan, isporuka je kasnila dan, ali su me sami obavestili i izvinili se. Takav odnos se pamti.",
  },
  {
    name: "Ana Petrović",
    role: "Subotica",
    rating: 5,
    text: "Treći put sarađujemo i svaki put je jednako dobro. To mi je najveća preporuka.",
  },
  {
    name: "Marko Jovanović",
    role: "Čačak",
    rating: 5,
    text: "Od prvog poziva do kraja sve je teklo bez stresa. Tačno ono što sam tražio.",
  },
];

const STAR_PATH =
  "M12 2.6l2.83 5.74 6.33.92-4.58 4.47 1.08 6.3L12 17.05l-5.66 2.98 1.08-6.3L2.84 9.26l6.33-.92L12 2.6z";

function Star() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={STAR_PATH} fill="currentColor" />
    </svg>
  );
}

function Stars({ value, size, label }) {
  const pct = (Math.max(0, Math.min(5, value)) / 5) * 100;
  const five = [0, 1, 2, 3, 4].map((i) => <Star key={i} />);
  return (
    <span
      className="ut-stars"
      role="img"
      aria-label={label}
      style={{ "--ut-star-size": `${size}px` }}
    >
      <span className="ut-stars-row ut-stars-off">{five}</span>
      <span className="ut-stars-row ut-stars-on" style={{ width: `${pct}%` }}>
        {five}
      </span>
    </span>
  );
}

function initials(name = "") {
  const parts = name.trim().split(/\s+/);
  return (
    (parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")
  ).toUpperCase();
}

function hue(name = "") {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  // boja avatara — uvek iz palete sajta
  return ["var(--boja-plava)", "var(--boja-braon)", "var(--boja-plava-tamna)", "var(--boja-braon-tamna)"][h % 4];
}

// 1 recenzija, 2–4 recenzije, 5+ recenzija (11–14 → recenzija)
function recenzijaLabel(n) {
  const d = n % 10;
  const dd = n % 100;
  if (d >= 2 && d <= 4 && !(dd >= 12 && dd <= 14)) return "recenzije";
  return "recenzija";
}

function Item({ t }) {
  const r = t.rating ?? 5;
  return (
    <figure className="ut-item">
      <Stars value={r} size={14} label={`Ocena ${r} od 5`} />
      <blockquote className="ut-quote">
        <p>„{t.text}”</p>
      </blockquote>
      <figcaption className="ut-author">
        {t.avatar ? (
          <img
            className="ut-avatar"
            src={t.avatar}
            alt=""
            width="32"
            height="32"
            loading="lazy"
          />
        ) : (
          <span
            className="ut-avatar"
            aria-hidden="true"
            style={{ "--ut-hue": hue(t.name) }}
          >
            {initials(t.name)}
          </span>
        )}
        <span className="ut-who">
          <span className="ut-name">{t.name}</span>
          {t.role && <span className="ut-role">{t.role}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

export default function DestroymentOfHousesHeroSectionFAQ({
  testimonials = PRIMER_UTISAKA, // [{ name, role?, rating?, text, avatar? }]
  rating = 4.9, // prosečna ocena (0–5)
  reviewCount = 1284, // ukupan broj recenzija
  source = "na Google-u", // dopuna uz broj recenzija; "" da se ne prikaže
  recommendPercent = 98, // null da se sakrije
  reviewsHref, // link ka svim recenzijama (opciono)
  theme = "dark", // "dark" za tamne/foto hero sekcije, "light" za svetle
  scrim = true, // gradijent iza teksta radi čitljivosti preko slike
  absolute = true, // lepi se za dno roditelja (hero mora imati position: relative)
  secondsPerItem = 7, // brzina trake: manje = brže
  className = "",
  style,
}) {
  if (!testimonials?.length) return null;

  const fmtRating = new Intl.NumberFormat("sr-Latn-RS", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(rating);
  const fmtCount = new Intl.NumberFormat("sr-Latn-RS", {
    useGrouping: "always",
  }).format(reviewCount);

  // Traka mora biti šira od ekrana da bi petlja bila bez praznine.
  const loop = [];
  while (loop.length < 8) loop.push(...testimonials);

  const classes = [
    "ut-root",
    theme === "light" ? "ut-light" : "",
    scrim ? "" : "ut-plain",
    absolute ? "ut-abs" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={classes} style={style} aria-label="Utisci klijenata">
      <div className="ut-summary">
        <div className="ut-score">
          <span className="ut-score-num" aria-hidden="true">
            {fmtRating}
          </span>
          <span className="ut-score-meta">
            <Stars
              value={rating}
              size={18}
              label={`Prosečna ocena ${fmtRating} od 5`}
            />
            <span className="ut-score-count">
              {fmtCount} {recenzijaLabel(reviewCount)}
              {source ? ` ${source}` : ""}
            </span>
          </span>
        </div>

        {recommendPercent != null && (
          <p className="ut-recommend">
            <strong>{recommendPercent}%</strong> klijenata nas preporučuje
          </p>
        )}

        {reviewsHref && (
          <a className="ut-link" href={reviewsHref}>
            Pročitaj sve recenzije
          </a>
        )}
      </div>

      <div className="ut-marquee">
        <div
          className="ut-track"
          style={{ "--ut-duration": `${loop.length * secondsPerItem}s` }}
        >
          <div className="ut-group">
            {loop.map((t, i) => (
              <Item key={i} t={t} />
            ))}
          </div>
          <div className="ut-group" aria-hidden="true">
            {loop.map((t, i) => (
              <Item key={i} t={t} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
