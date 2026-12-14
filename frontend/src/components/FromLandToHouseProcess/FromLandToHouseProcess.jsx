import { useEffect, useRef, useState } from "react";
import { PROCESS, MACHINES } from "../../data/fromLandToHouse";
import useReveal from "../FromLandToHouseShared/useReveal";
import "./FromLandToHouseProcess.css";

const machineName = Object.fromEntries(MACHINES.map((m) => [m.id, m.name]));
const pad = (n) => String(n).padStart(2, "0");

/* 03 — Proces: vremenska linija koja se puni dok se skroluje */
export default function FromLandToHouseProcess() {
  const sectionRef = useReveal();
  const listRef = useRef(null);
  const [current, setCurrent] = useState(-1);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    /* Linija se puni preko CSS promenljive (bez React render-a na svaki skrol),
       a React se osvežava samo kad se promeni trenutni korak.
       Pozicije koraka se mere jednom (i pri promeni veličine), ne na svaki skrol. */
    let raf = 0;
    let offsets = [];
    let top = 0;
    let height = 1;
    let active = false;
    let last = -2;
    const measure = () => {
      const r = list.getBoundingClientRect();
      top = r.top + window.scrollY;
      height = r.height || 1;
      offsets = [...list.children].map(
        (li) => li.getBoundingClientRect().top + window.scrollY,
      );
    };
    const update = () => {
      raf = 0;
      const mid = window.scrollY + window.innerHeight * 0.55;
      const p = Math.min(1, Math.max(0, (mid - top) / height));
      list.style.setProperty("--fill", p.toFixed(4));
      let cur = -1;
      for (let i = 0; i < offsets.length; i++) if (offsets[i] < mid) cur = i;
      if (cur !== last) {
        last = cur;
        setCurrent(cur);
      }
    };
    const onScroll = () => {
      if (active && !raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    // skrol se prati samo dok je sekcija blizu ekrana
    const io = new IntersectionObserver(
      ([e]) => {
        active = e.isIntersecting;
        if (active) onResize();
      },
      { rootMargin: "50% 0px" },
    );
    io.observe(list);
    const ro = new ResizeObserver(onResize);
    ro.observe(list);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="proces"
      className="flh-section flh-section--ink flh-pr"
      aria-labelledby="flh-pr-title"
    >
      <div className="flh-wrap">
        <header className="flh-head">
          <div>
            <p className="flh-eyebrow flh-reveal">
              <b>03</b> Proces
            </p>
            <h2 id="flh-pr-title" className="flh-h2 flh-reveal" style={{ "--d": 1 }}>
              Osam koraka.
              <br />
              <em>Nula improvizacije.</em>
            </h2>
          </div>
          <p className="flh-lead flh-reveal" style={{ "--d": 2 }}>
            Ovako izgleda put od praznog placa do dvorišta spremnog za travu.
            Trajanje je orijentaciono, za porodičnu kuću — tačan rok dobijate u
            ponudi posle obilaska.
          </p>
        </header>

        <ol ref={listRef} className="flh-pr-list">
          {PROCESS.map((s, i) => (
            <li
              key={s.title}
              className={`flh-reveal ${i <= current ? "is-passed" : ""} ${
                i === current ? "is-current" : ""
              }`}
            >
              <span className="flh-pr-node" aria-hidden="true" />
              <span className="flh-pr-num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <div className="flh-pr-body">
                <h3>
                  <span className="sr">Korak {i + 1}: </span>
                  {s.title}
                </h3>
                <p>{s.text}</p>
              </div>
              <dl className="flh-pr-meta">
                <div>
                  <dt>Trajanje</dt>
                  <dd className="days">{s.days}</dd>
                </div>
                <div>
                  <dt>Mašine</dt>
                  <dd className="chips">
                    {s.machines.length ? (
                      s.machines.map((m) => <span key={m}>{machineName[m]}</span>)
                    ) : (
                      <span className="ghost">Obilazak</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Dobijate</dt>
                  <dd className="get">{s.get}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
