import { useEffect, useRef } from "react";

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * Jedan pre/posle slajder.
 * - sam se pomera levo-desno (autoPlay)
 * - staje kad korisnik pređe mišem, prevuče ili koristi tastaturu
 * - posle `resumeAfter` ms nastavlja sam od mesta gde je korisnik stao
 * - pomera se samo dok je vidljiv na ekranu
 * - poštuje "smanji animacije" podešavanje sistema
 */
export default function BeforeAfterSlider({
  before,
  after,
  beforeAlt = "Pre",
  afterAlt = "Posle",
  beforeLabel = "Pre",
  afterLabel = "Posle",
  initialPosition = 50, // početni položaj linije u %
  autoPlay = true,
  cycle = 7, // sekundi za jedan ceo krug levo-desno
  range = 32, // koliko daleko od sredine ide linija (u %)
  resumeAfter = 2500, // ms do ponovnog samostalnog pomeranja; null = nikad
  offset = 0, // pomak faze u sekundama, da slajderi ne idu svi u isto vreme
  aspectRatio, // npr. "16 / 9"; podrazumevano 3 / 2 iz CSS-a
}) {
  const rootRef = useRef(null);
  const handleRef = useRef(null);
  const pos = useRef(initialPosition);
  const pausedUntil = useRef(0);
  const dragging = useRef(false);
  const hovering = useRef(false);

  // Menja položaj direktno preko CSS promenljive — bez re-rendera, glatko i na 60fps.
  const setPos = (value) => {
    pos.current = clamp(value, 0, 100);
    rootRef.current?.style.setProperty("--ba-pos", `${pos.current}%`);
    handleRef.current?.setAttribute(
      "aria-valuenow",
      String(Math.round(pos.current)),
    );
  };

  const hold = () => {
    pausedUntil.current = Infinity;
  };
  const release = () => {
    pausedUntil.current =
      resumeAfter == null ? Infinity : performance.now() + resumeAfter;
  };

  // Početni položaj
  useEffect(() => {
    setPos(initialPosition);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Automatsko pomeranje
  useEffect(() => {
    const root = rootRef.current;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!autoPlay || reduceMotion || !root) return;

    const speed = (2 * Math.PI) / cycle;
    let phase = offset * speed;
    let raf = 0;
    let last = 0;
    let wasPaused = false;

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;

      if (now < pausedUntil.current) {
        wasPaused = true;
        return;
      }
      if (wasPaused) {
        // nastavi od mesta gde je korisnik ostavio liniju
        phase = Math.asin(clamp((pos.current - 50) / range, -1, 1));
        wasPaused = false;
      }

      phase += dt * speed;
      const target = 50 + range * Math.sin(phase);
      const follow = 1 - Math.exp(-dt * 4); // meko "hvatanje" mete
      setPos(pos.current + (target - pos.current) * follow);
    };

    const play = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? play() : stop()),
      { threshold: 0.15 },
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, cycle, range, offset]);

  const posFromEvent = (e) => {
    const rect = rootRef.current.getBoundingClientRect();
    return ((e.clientX - rect.left) / rect.width) * 100;
  };

  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragging.current = true;
    hold();
    rootRef.current.classList.add("is-dragging");
    e.currentTarget.setPointerCapture(e.pointerId);
    // Mišem klik skače odmah na mesto; prstom tek kad krene da vuče (da skrol ne pomera liniju)
    if (e.pointerType === "mouse") setPos(posFromEvent(e));
  };

  const onPointerMove = (e) => {
    if (dragging.current) setPos(posFromEvent(e));
  };

  const endDrag = () => {
    if (!dragging.current) return;
    dragging.current = false;
    rootRef.current.classList.remove("is-dragging");
    if (!hovering.current) release();
  };

  const onPointerEnter = (e) => {
    if (e.pointerType !== "mouse") return;
    hovering.current = true;
    hold();
  };

  const onPointerLeave = (e) => {
    if (e.pointerType !== "mouse") return;
    hovering.current = false;
    if (!dragging.current) release();
  };

  const onKeyDown = (e) => {
    const step = e.shiftKey ? 10 : 2;
    const moves = {
      ArrowLeft: -step,
      ArrowDown: -step,
      ArrowRight: step,
      ArrowUp: step,
    };
    if (e.key in moves) setPos(pos.current + moves[e.key]);
    else if (e.key === "Home") setPos(0);
    else if (e.key === "End") setPos(100);
    else return;
    e.preventDefault();
  };

  return (
    <div
      ref={rootRef}
      className="ba-slider"
      style={aspectRatio ? { "--ba-ratio": aspectRatio } : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <div className="ba-layer ba-after">
        <img src={after} alt={afterAlt} draggable={false} loading="lazy" />
        <span className="ba-tag ba-tag--after">{afterLabel}</span>
      </div>

      <div className="ba-layer ba-before">
        <img src={before} alt={beforeAlt} draggable={false} loading="lazy" />
        <span className="ba-tag ba-tag--before">{beforeLabel}</span>
      </div>

      <div className="ba-rail">
        <div className="ba-divider" aria-hidden="true" />
        <div
          ref={handleRef}
          className="ba-handle"
          role="slider"
          tabIndex={0}
          aria-label={`Uporedi: ${beforeLabel} i ${afterLabel}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(initialPosition)}
          onKeyDown={onKeyDown}
          onFocus={hold}
          onBlur={release}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path
              d="M9 6 3 12l6 6M15 6l6 6-6 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.75"
              strokeLinecap="square"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
