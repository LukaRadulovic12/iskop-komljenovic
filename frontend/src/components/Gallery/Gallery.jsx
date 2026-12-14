import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, GALLERY } from "../../data/gallery";
import Lightbox from "./Lightbox";
import "./Gallery.css";

const PAGE_SIZE = 12; // koliko slika se prikaže na početku i na svaki klik "Učitaj još"

const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

/** Jedna slika u mreži. Pojavljuje se blago kad dođe na ekran. */
function GalleryItem({ item, index, onOpen }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      className={`gal-item ${visible ? "is-visible" : ""} ${loaded ? "is-loaded" : ""}`}
      style={{ transitionDelay: `${(index % 3) * 80}ms` }}
      onClick={() => onOpen(index)}
      aria-label={`Otvori: ${item.title}`}
    >
      {failed ? (
        <div className="gal-fallback">
          <span>{item.title}</span>
        </div>
      ) : (
        <img
          src={item.thumb || item.src}
          alt={
            item.alt ||
            `${item.title}${item.location ? ` — ${item.location}` : ""}`
          }
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
      <div className="gal-overlay">
        <span className="gal-cat">{categoryLabel(item.category)}</span>
        <span className="gal-title">{item.title}</span>
        {(item.location || item.year) && (
          <span className="gal-meta">
            {[item.location, item.year].filter(Boolean).join(" · ")}
          </span>
        )}
        <span className="gal-zoom" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
          </svg>
        </span>
      </div>
    </button>
  );
}

function GallerySection({
  title = "Naši radovi",
  subtitle = "Izaberite kategoriju i kliknite na sliku za veći prikaz.",
}) {
  const [filter, setFilter] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [openIndex, setOpenIndex] = useState(null);

  // broj slika po kategoriji (za brojčiće na filterima)
  const counts = useMemo(() => {
    const c = { all: GALLERY.length };
    GALLERY.forEach((g) => (c[g.category] = (c[g.category] || 0) + 1));
    return c;
  }, []);

  const filtered = useMemo(
    () =>
      filter === "all" ? GALLERY : GALLERY.filter((g) => g.category === filter),
    [filter],
  );
  const shown = filtered.slice(0, limit);

  const changeFilter = (id) => {
    setFilter(id);
    setLimit(PAGE_SIZE);
  };

  // prikaži samo kategorije koje imaju bar jednu sliku
  const cats = CATEGORIES.filter((c) => c.id === "all" || counts[c.id]);

  return (
    <section className="gal-section">
      <header className="gal-header">
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </header>

      <div className="gal-filters" role="tablist" aria-label="Kategorije">
        {cats.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={filter === c.id}
            className={`gal-filter ${filter === c.id ? "is-active" : ""}`}
            onClick={() => changeFilter(c.id)}
          >
            {c.label}
            <span className="gal-count">{counts[c.id] || 0}</span>
          </button>
        ))}
      </div>

      {/* key={filter} → mreža se ponovo animira pri promeni filtera */}
      <div className="gal-grid" key={filter}>
        {shown.map((item, i) => (
          <GalleryItem
            key={item.id}
            item={item}
            index={i}
            onOpen={setOpenIndex}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="gal-empty">Još nema slika u ovoj kategoriji.</p>
      )}

      {limit < filtered.length && (
        <div className="gal-more">
          <button type="button" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
            Učitaj još <span>({filtered.length - limit})</span>
          </button>
        </div>
      )}

      {openIndex !== null && (
        <Lightbox
          items={filtered}
          index={openIndex}
          onChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
          categoryLabel={categoryLabel}
        />
      )}
    </section>
  );
}

export default GallerySection;
