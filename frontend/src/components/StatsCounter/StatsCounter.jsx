import { useEffect, useRef, useState } from "react";
import "./StatsCounter.css";

// Ovde menjaš brojke i tekst
const STATS = [
  { from: 100, to: 1000, suffix: "+", label: "Završenih projekata" },
  { from: 0, to: 20, suffix: "", label: "Godina iskustva" },
  { from: 100, to: 500, suffix: "+", label: "Urađenih puteva" },
];

const DURATION = 2200; // trajanje brojanja u ms

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const format = (n) => n.toLocaleString("sr-RS"); // 1000 → 1.000

function Counter({ from, to, suffix, start, delay }) {
  const [value, setValue] = useState(from);

  useEffect(() => {
    if (!start) return;
    let raf;
    let startTime;
    const timeout = setTimeout(() => {
      const tick = (now) => {
        if (!startTime) startTime = now;
        const t = Math.min((now - startTime) / DURATION, 1);
        setValue(Math.round(from + (to - from) * easeOutCubic(t)));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(raf);
    };
  }, [start, from, to, delay]);

  return (
    <span className="stats-number">
      {format(value)}
      <span className="stats-suffix">{suffix}</span>
    </span>
  );
}

/**
 * Props:
 *   stats   – opcioni niz brojki (podrazumevano STATS)
 *   compact – manja verzija bez pozadine, za ubacivanje u hero preko videa
 */
function StatsCounter({ stats = STATS, compact = false }) {
  const ref = useRef(null);
  const [start, setStart] = useState(false);

  // brojanje kreće tek kad sekcija dođe na ekran (samo jednom)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStart(true);
          io.disconnect();
        }
      },
      { threshold: compact ? 0.1 : 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [compact]);

  return (
    <section
      className={`stats-section ${compact ? "stats-section--compact" : ""} ${start ? "is-visible" : ""}`}
      ref={ref}
    >
      <div className="stats-grid">
        {stats.map((s, i) => (
          <div className="stats-item" key={s.label} style={{ transitionDelay: `${i * 150}ms` }}>
            <Counter {...s} start={start} delay={i * 150} />
            <span className="stats-line" />
            <span className="stats-label">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default StatsCounter;