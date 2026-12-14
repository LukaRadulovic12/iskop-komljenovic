import { useEffect, useRef, useState } from "react";
import "./PavingTheRoadMenu.css";

/*
  Fiksna traka na dnu ekrana (30vh, tamni gradijent) koja pokazuje u kom poglavlju smo.

  Upotreba: <ChapterBar /> stavite jednom, na kraj stranice (posle footera).
  "id" u listi ispod mora da bude isti kao id sekcije na stranici, npr. <section id="mehanizacija">.
*/
const DEFAULT_CHAPTERS = [
  { id: "pocetak", label: "Početak" },
  { id: "usluge", label: "Asfalt i podloga" },
  { id: "proces", label: "Od prvog poziva do ugradnje" },
  { id: "mehanizacija", label: "Potrebna mehanizacija" },
  { id: "pitanja", label: "Često postavljana pitanja" },
  { id: "kontakt", label: "Upitnik" },
];

const clamp = (v) => Math.max(0, Math.min(1, v));

export default function PavingTheRoadMenu({
  chapters = DEFAULT_CHAPTERS,
  hideWhenVisible = "footer", // traka se skloni kad se ovaj element vidi (null = nikad)
  probe = 0.35, // poglavlje postaje aktivno kad mu vrh pređe 35% visine ekrana
}) {
  const barRef = useRef(null);
  const [active, setActive] = useState(0);
  const [endOn, setEndOn] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    let raf = 0,
      last = -1;

    const measure = () => {
      raf = 0;
      const line = window.innerHeight * probe;
      let idx = 0,
        p = 0;
      chapters.forEach((c, i) => {
        const el = document.getElementById(c.id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= line) {
          idx = i;
          p = clamp((line - r.top) / r.height);
        }
      });
      if (idx !== last) {
        last = idx;
        setActive(idx);
      }
      barRef.current?.style.setProperty("--chb-p", p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // Sklanja se na kraju stranice
    const io = new IntersectionObserver((e) => setEndOn(e[0].isIntersecting));
    const end = hideWhenVisible && document.querySelector(hideWhenVisible);
    if (end) io.observe(end);

    // Sklanja se dok se kuca u formu (na telefonu bi inače pokrila polja)
    const isField = (t) =>
      t instanceof Element && t.matches("input, textarea, select");
    const onIn = (e) => {
      if (isField(e.target)) setTyping(true);
    };
    const onOut = (e) => {
      if (isField(e.target)) setTyping(false);
    };
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io.disconnect();
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, [chapters, hideWhenVisible, probe]);

  const go = (i) => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const behavior = reduce ? "auto" : "smooth";
    if (i === 0) window.scrollTo({ top: 0, behavior });
    else document.getElementById(chapters[i].id)?.scrollIntoView({ behavior });
  };

  const isLast = active === chapters.length - 1;
  const next = isLast ? 0 : active + 1;
  const hidden = endOn || typing;
  const tab = hidden ? -1 : 0;

  return (
    <nav
      className={hidden ? "chb chb--off" : "chb"}
      aria-label="Poglavlja"
      aria-hidden={hidden}
    >
      <div className="chb__in">
        <div className="chb__top">
          <p className="chb__title">
            <span className="chb__num">
              {active + 1} / {chapters.length}
            </span>
            <span className="chb__name">{chapters[active].label}</span>
          </p>
          <button
            type="button"
            className="chb__next"
            onClick={() => go(next)}
            tabIndex={tab}
          >
            <span className="chb__lbl">
              {isLast ? "Na početak" : `Sledeće: ${chapters[next].label}`}
            </span>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
              style={{ transform: isLast ? "rotate(-90deg)" : "rotate(90deg)" }}
            >
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </button>
        </div>
        <ol className="chb__bar" ref={barRef}>
          {chapters.map((c, i) => (
            <li
              key={c.id}
              className={
                i === active ? "chb__on" : i < active ? "chb__done" : undefined
              }
            >
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === active ? "location" : undefined}
                tabIndex={tab}
              >
                <span className="chb__trk">
                  <i />
                </span>
                <span className="chb__lbl">{c.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
