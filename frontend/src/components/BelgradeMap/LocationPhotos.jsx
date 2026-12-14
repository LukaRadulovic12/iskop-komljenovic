import { useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------
   Prozor sa slikama jednog naselja — otvara se klikom na tačku na mapi.
   Slike se dodaju u BelgradeLocations.js (polje photos), a fajlovi
   idu u public/lokacije/.
   ------------------------------------------------------------ */

const toPhoto = (p) => {
  const item = typeof p === "string" ? { src: p } : p;
  const src = /^(\/|https?:)/.test(item.src) ? item.src : `/lokacije/${item.src}`;
  return { src, opis: item.opis || "" };
};

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13.5" r="3.8" />
    </svg>
  );
}

export default function LocationPhotos({ location, onClose }) {
  const photos = (location.photos || []).map(toPhoto);
  const [index, setIndex] = useState(0);
  const closeRef = useRef(null);
  const count = photos.length;
  const current = photos[Math.min(index, count - 1)];

  // novo naselje → prva slika
  const [shownFor, setShownFor] = useState(location);
  if (shownFor !== location) {
    setShownFor(location);
    setIndex(0);
  }

  useEffect(() => {
    closeRef.current?.focus();
  }, [location]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (count > 1 && e.key === "ArrowRight") setIndex((i) => (i + 1) % count);
      if (count > 1 && e.key === "ArrowLeft") setIndex((i) => (i - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, onClose]);

  const go = (d) => setIndex((i) => (i + d + count) % count);

  return (
    <aside className="bm-photos" role="dialog" aria-labelledby="bm-photos-title">
      <header className="bm-photos-head">
        <div>
          <p className="bm-photos-kicker">{location.opstina}</p>
          <h3 id="bm-photos-title">{location.name}</h3>
        </div>
        <button ref={closeRef} type="button" className="bm-photos-close" onClick={onClose} aria-label="Zatvori slike">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      {count === 0 ? (
        <div className="bm-photos-empty">
          <CameraIcon />
          <p>Slike sa ovog mesta uskoro.</p>
          <span>Radili smo u naselju {location.name}. Fotografije dodajemo uskoro.</span>
        </div>
      ) : (
        <>
          <figure className="bm-photos-main">
            <img key={current.src} src={current.src} alt={current.opis || `Naš rad — ${location.name}`} decoding="async" />
            {count > 1 && (
              <>
                <button type="button" className="bm-photos-nav bm-photos-nav--prev" onClick={() => go(-1)} aria-label="Prethodna slika">
                  ‹
                </button>
                <button type="button" className="bm-photos-nav bm-photos-nav--next" onClick={() => go(1)} aria-label="Sledeća slika">
                  ›
                </button>
              </>
            )}
            <figcaption>
              {current.opis && <span>{current.opis}</span>}
              {count > 1 && (
                <span className="bm-photos-counter">
                  {index + 1} / {count}
                </span>
              )}
            </figcaption>
          </figure>

          {count > 1 && (
            <ul className="bm-photos-thumbs">
              {photos.map((p, i) => (
                <li key={p.src}>
                  <button
                    type="button"
                    className={i === index ? "is-on" : ""}
                    onClick={() => setIndex(i)}
                    aria-label={`Slika ${i + 1}`}
                    aria-current={i === index}
                  >
                    <img src={p.src} alt="" loading="lazy" decoding="async" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </aside>
  );
}
