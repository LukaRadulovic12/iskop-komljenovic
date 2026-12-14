import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Lightbox — slika preko celog ekrana.
 * Strelice ← →, Esc za zatvaranje, prevlačenje prstom na telefonu, klik pored slike zatvara.
 */
function Lightbox({ items, index, onChange, onClose, categoryLabel }) {
  const item = items[index];
  const total = items.length;
  const closeRef = useRef(null);
  const touch = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [dir, setDir] = useState(0); // -1 levo, 1 desno (za animaciju)

  const go = (step) => {
    setDir(step);
    setLoaded(false);
    onChange((index + step + total) % total);
  };

  // tastatura
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // zaključaj skrol stranice dok je lightbox otvoren, vrati fokus posle
  useEffect(() => {
    const prevFocus = document.activeElement;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      html.style.overflow = prev;
      prevFocus?.focus?.();
    };
  }, []);

  // unapred učitaj susedne slike
  useEffect(() => {
    if (total < 2) return;
    [items[(index + 1) % total], items[(index - 1 + total) % total]].forEach((it) => {
      const img = new Image();
      img.src = it.src;
    });
  }, [index, items, total]);

  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.current.x;
    const dy = t.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) onClose(); // povuci dole = zatvori
  };

  if (!item) return null;

  return createPortal(
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="lb-top">
        <span className="lb-counter">
          {String(index + 1).padStart(2, "0")} <i>/</i> {String(total).padStart(2, "0")}
        </span>
        <button ref={closeRef} type="button" className="lb-btn lb-close" onClick={onClose} aria-label="Zatvori">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {total > 1 && (
        <button type="button" className="lb-btn lb-nav lb-prev" onClick={() => go(-1)} aria-label="Prethodna">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
      )}

      <figure className="lb-figure" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {!loaded && <div className="lb-spinner" aria-hidden="true" />}
        <img
          key={item.id}
          src={item.src}
          alt={item.alt || item.title}
          className={`lb-img ${loaded ? "is-loaded" : ""}`}
          style={{ "--dir": dir }}
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
        />
        <figcaption className="lb-caption">
          <span className="lb-cat">{categoryLabel(item.category)}</span>
          <strong>{item.title}</strong>
          {(item.location || item.year) && (
            <span className="lb-meta">{[item.location, item.year].filter(Boolean).join(" · ")}</span>
          )}
          {item.description && <p>{item.description}</p>}
        </figcaption>
      </figure>

      {total > 1 && (
        <button type="button" className="lb-btn lb-nav lb-next" onClick={() => go(1)} aria-label="Sledeća">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}
    </div>,
    document.body
  );
}

export default Lightbox;