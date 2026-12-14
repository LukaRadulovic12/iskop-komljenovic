/*
 * LotExplorer — zajednički interfejs za 3D scene sa placevima.
 * Samu 3D scenu pravi createWorld, koji se dinamički učitava preko `loadWorld`
 * (heroWorld.js / cityWorld.js) tek kad se sekcija približi ekranu,
 * a ova komponenta crta sve oko nje: naslov, pinove, karticu faze,
 * traku sa fazama, obilazak, učitavanje i pauzu kad scena nije na ekranu.
 */
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import { CONTACT } from "../../data/fromLandToHouse";
import { Arrow, PhoneIcon } from "./shared";
import "./LotExplorer.css";

const pad = (n) => String(n).padStart(2, "0");
const TOUR_MS = 6500;

export default function LotExplorer({
  loadWorld,
  worldOptions,
  phases,
  chapter = "01",
  chapterLabel,
  title,
  lead,
  as: Heading = "h2",
  theme = "day",
  ariaLabel,
  loadingText = "Učitavam 3D scenu",
  id,
}) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const cardRef = useRef(null);
  const railRef = useRef(null);
  const copyRef = useRef(null);
  const worldRef = useRef(null);
  const pinRefs = useRef([]);
  const activeRef = useRef(null);
  const touchRef = useRef(false);
  const leaveTimer = useRef(0);
  const lastUser = useRef(0);
  const swipe = useRef(null);

  const [active, setActive] = useState(null);
  const [status, setStatus] = useState("loading");
  const [progress, setProgress] = useState(0);
  const [errMsg, setErrMsg] = useState("");
  const [touch, setTouch] = useState(false);
  const [tour, setTour] = useState(false);
  const [onScreen, setOnScreen] = useState(false);

  const n = phases.length;
  const tourRef = useRef(false);
  useEffect(() => {
    tourRef.current = tour;
  }, [tour]);

  const choose = useCallback((i, fromUser = true) => {
    if (fromUser) lastUser.current = performance.now();
    clearTimeout(leaveTimer.current);
    activeRef.current = i;
    setActive(i);
  }, []);

  const step = useCallback(
    (d, fromUser = true) =>
      choose(((activeRef.current ?? (d > 0 ? -1 : 0)) + d + n) % n, fromUser),
    [choose, n],
  );

  const scheduleLeave = useCallback(() => {
    if (touchRef.current || tourRef.current) return;
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => {
      activeRef.current = null;
      setActive(null);
    }, 450);
  }, []);

  /* ---------- da li je scena blizu / na ekranu ----------
     near:     scena se pravi tek kad se sekcija približi (ne sve tri odjednom pri otvaranju)
     onScreen: kad nije na ekranu, 3D petlja se pauzira (štedi GPU i bateriju) */
  const [near, setNear] = useState(false);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) {
      setNear(true);
      setOnScreen(true);
      return;
    }
    const nearIo = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          nearIo.disconnect();
        }
      },
      { rootMargin: "60% 0px" },
    );
    const screenIo = new IntersectionObserver(
      ([e]) => setOnScreen(e.isIntersecting),
      { rootMargin: "120px 0px" },
    );
    nearIo.observe(root);
    screenIo.observe(root);
    return () => {
      nearIo.disconnect();
      screenIo.disconnect();
    };
  }, []);

  /* Dimenzije se mere samo pri promeni veličine i promeni kartice —
     ne u svakom frejmu (čitanje layouta svaki frejm usporava stranicu). */
  const dims = useRef({ W: 0, H: 0, railH: 96, cw: 340, ch: 220, cr: null });
  const measure = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const d = dims.current;
    d.W = root.clientWidth;
    d.H = root.clientHeight;
    d.railH = railRef.current ? railRef.current.offsetHeight : 96;
    const copy = copyRef.current;
    d.cr =
      copy && !touchRef.current
        ? {
            l: copy.offsetLeft - 20,
            t: copy.offsetTop - 20,
            r: copy.offsetLeft + copy.offsetWidth + 20,
            b: copy.offsetTop + copy.offsetHeight + 70,
          }
        : null;
  }, []);
  useLayoutEffect(() => {
    const c = cardRef.current;
    if (c) {
      dims.current.cw = c.offsetWidth;
      dims.current.ch = c.offsetHeight;
    }
  }, [active]);

  /* ---------- 3D svet ---------- */
  useEffect(() => {
    if (!near) return;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const mq = window.matchMedia("(max-width:760px), (hover:none)");
    let world = null;
    let ro = null;
    let dead = false;

    const start = (createWorld) => {
      if (dead) return;
      try {
        world = createWorld({
          canvas,
          ...worldOptions,
          onProgress: setProgress,
          onReady: () => setStatus("ready"),
          onError: (e) => {
            setErrMsg(String((e && e.message) || e));
            setStatus("error");
          },
          onFrame: (pins) => {
            const cardEl = cardRef.current;
            const { W, H, railH, cw, ch, cr } = dims.current;
            const act = activeRef.current;
            for (let i = 0; i < pins.length; i++) {
              const p = pins[i];
              const el = pinRefs.current[i];
              if (!el) continue;
              const on = i === act;
              el.style.transform = `translate(${p.x | 0}px,${p.y | 0}px)`;
              // pin koji bi pao preko naslova se sakriva
              const hide =
                !p.vis ||
                (cr && p.x > cr.l && p.x < cr.r && p.y > cr.t && p.y < cr.b);
              el.style.opacity = hide ? 0 : act == null || on ? 1 : 0.45;
              el.style.pointerEvents = hide ? "none" : "";
              if (on && cardEl && !touchRef.current) {
                let cx = p.x + 40;
                let cy = p.y - ch * 0.4;
                if (cx + cw > W - 24) cx = p.x - 40 - cw;
                cx = Math.max(24, Math.min(W - cw - 24, cx));
                cy = Math.max(96, Math.min(H - railH - ch - 20, cy));
                cardEl.style.transform = `translate(${cx | 0}px,${cy | 0}px)`;
              }
            }
          },
        });
      } catch {
        setStatus("nogl");
        return;
      }
      worldRef.current = world;
      const resize = () => {
        touchRef.current = mq.matches;
        setTouch(mq.matches);
        measure();
        world.resize(root.clientWidth, root.clientHeight, mq.matches);
      };
      ro = new ResizeObserver(resize);
      ro.observe(root);
      resize();
      if (activeRef.current != null) world.setActive(activeRef.current);
    };
    loadWorld().then(start, (e) => {
      if (dead) return;
      setErrMsg(String((e && e.message) || e));
      setStatus("error");
    });
    return () => {
      dead = true;
      ro && ro.disconnect();
      world && world.dispose();
      worldRef.current = null;
      clearTimeout(leaveTimer.current);
    };
    // worldOptions je konstantan objekat iz roditelja
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadWorld, near, measure]);

  useEffect(() => {
    worldRef.current && worldRef.current.setActive(active);
  }, [active]);

  useEffect(() => {
    const w = worldRef.current;
    if (w && w.setPaused) w.setPaused(!onScreen);
  }, [onScreen, status]);

  /* ---------- obilazak: telefon uvek, računar na dugme ---------- */
  useEffect(() => {
    if (status === "nogl") {
      if (activeRef.current == null) choose(0, false);
      return;
    }
    if (touch && activeRef.current == null) choose(0, false);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !onScreen || !(tour || touch)) return;
    const id = setInterval(() => {
      if (!tourRef.current && performance.now() - lastUser.current < 14000)
        return;
      step(1, false);
    }, TOUR_MS);
    return () => clearInterval(id);
  }, [status, touch, tour, onScreen, choose, step]);

  const toggleTour = () => {
    if (!tour && activeRef.current == null) choose(0, false);
    setTour(!tour);
  };

  /* ---------- miš, prst, tastatura ---------- */
  const onMove = (e) => {
    if (e.pointerType !== "mouse" || touchRef.current || !worldRef.current)
      return;
    const rc = e.currentTarget.getBoundingClientRect();
    worldRef.current.setPointer(
      ((e.clientX - rc.left) / rc.width) * 2 - 1,
      ((e.clientY - rc.top) / rc.height) * 2 - 1,
    );
    if (tourRef.current) return;
    const i = worldRef.current.pick(e.clientX, e.clientY);
    if (i == null) scheduleLeave();
    else choose(i);
  };
  const onDown = (e) => {
    swipe.current = e.clientX;
  };
  const onUp = (e) => {
    if (swipe.current == null || !worldRef.current) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 40 && (touchRef.current || e.pointerType !== "mouse"))
      step(dx < 0 ? 1 : -1);
    else {
      const i = worldRef.current.pick(e.clientX, e.clientY);
      if (i != null) choose(i);
    }
  };
  const onKey = (e) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };
  const hoverChoose = (e, i) => {
    if (e.pointerType === "mouse" && !touchRef.current && !tourRef.current)
      choose(i);
  };

  const ph = active != null ? phases[active] : null;
  const fill = active == null ? 0 : (active / (n - 1)) * 100;

  return (
    <section
      ref={rootRef}
      id={id}
      className={`flh-lx flh-lx--${theme} ${status === "nogl" ? "is-no3d" : ""} ${
        status === "ready" ? "is-ready" : ""
      }`}
      style={{ "--n": n }}
      aria-label={ariaLabel}
    >
      <canvas
        ref={canvasRef}
        className="flh-lx-canvas"
        tabIndex={0}
        aria-label={`${ariaLabel}. Strelicama levo i desno menjate fazu.`}
        onPointerMove={onMove}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") {
            scheduleLeave();
            worldRef.current && worldRef.current.setPointer(0, 0);
          }
        }}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onKeyDown={onKey}
      />
      <div className="flh-lx-fx" aria-hidden="true">
        <i className="flh-lx-wash" />
        <i className="flh-lx-vig" />
        <i className="flh-lx-frame" />
      </div>

      {/* naslov */}
      <div ref={copyRef} className="flh-lx-copy">
        <p className="flh-lx-chapter">
          <b>{chapter}</b>
          <i />
          <span>{chapterLabel}</span>
        </p>
        <Heading className="flh-lx-title">
          {title.map((line, i) => (
            <span key={i}>{line}</span>
          ))}
        </Heading>
        {lead && <p className="flh-lx-lead">{lead}</p>}
        <div className="flh-lx-ctas">
          <Link className="flh-btn flh-btn--y" to={CONTACT.contactHref}>
            Zatražite ponudu <Arrow />
          </Link>
          <a
            className="flh-btn flh-btn--line"
            href={`tel:${CONTACT.phone}`}
          >
            <PhoneIcon /> {CONTACT.phoneLabel}
          </a>
        </div>
      </div>

      {/* brojač + obilazak (gore desno) */}
      <div className="flh-lx-meter">
        <div className="flh-lx-count" aria-hidden="true">
          <b>{active == null ? "00" : pad(active + 1)}</b>
          <span>/ {pad(n)}</span>
        </div>
        <div className="flh-lx-arrows">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Prethodna faza"
          >
            <Arrow dir="left" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Sledeća faza">
            <Arrow />
          </button>
        </div>
        {!touch && status !== "nogl" && (
          <button
            type="button"
            className={`flh-lx-tour ${tour ? "on" : ""}`}
            onClick={toggleTour}
            aria-pressed={tour}
          >
            <span className="ico" aria-hidden="true" />
            {tour ? "Zaustavi obilazak" : "Pokreni obilazak"}
          </button>
        )}
      </div>

      {/* pinovi iznad placeva */}
      <div className="flh-lx-pins">
        {phases.map((p, i) => (
          <button
            key={i}
            ref={(el) => (pinRefs.current[i] = el)}
            type="button"
            className={`flh-lx-pin ${active === i ? "on" : ""}`}
            aria-label={`Faza ${i + 1}: ${p.short}`}
            onClick={() => choose(i)}
            onPointerEnter={(e) => hoverChoose(e, i)}
          >
            <span className="flag">
              <b>{pad(i + 1)}</b>
              <em>{p.mini}</em>
            </span>
            <span className="stake" />
          </button>
        ))}
      </div>

      {/* kartica izabrane faze */}
      <div
        ref={cardRef}
        className={`flh-lx-card ${ph ? "show" : ""}`}
        role="status"
        aria-live="polite"
        onPointerEnter={() => clearTimeout(leaveTimer.current)}
        onPointerLeave={scheduleLeave}
      >
        {ph && (
          <div className="flh-lx-card-in" key={active}>
            <small>
              <b>Faza {pad(active + 1)}</b> / {pad(n)} · {ph.mini}
            </small>
            <h3>{ph.title}</h3>
            <p>{ph.text}</p>
            <Link to={ph.href}>
              {ph.link} <Arrow size={16} />
            </Link>
          </div>
        )}
      </div>

      {/* učitavanje */}
      {(status === "loading" || status === "error") && (
        <div className={`flh-lx-loader ${status === "error" ? "err" : ""}`}>
          {status === "error" ? (
            <>
              <b>3D scena nije mogla da se učita.</b>
              <small>{errMsg}</small>
            </>
          ) : (
            <>
              <span>
                {loadingText} <b>{Math.round(progress * 100)}%</b>
              </span>
              <i>
                <em style={{ width: `${Math.round(progress * 100)}%` }} />
              </i>
            </>
          )}
        </div>
      )}

      {/* traka sa fazama — „lenjir“ */}
      <nav ref={railRef} className="flh-lx-rail" aria-label="Faze radova">
        <div className="flh-lx-steps">
        <span className="flh-lx-track" aria-hidden="true">
          <span className="flh-lx-fill" style={{ width: `${fill}%` }} />
        </span>
        <ol onPointerLeave={scheduleLeave}>
          {phases.map((p, i) => (
            <li
              key={i}
              className={`${active === i ? "on" : ""} ${
                active != null && i < active ? "done" : ""
              }`}
            >
              <button
                type="button"
                aria-label={`Faza ${i + 1}: ${p.short}`}
                aria-current={active === i ? "step" : undefined}
                onClick={() => choose(i)}
                onPointerEnter={(e) => hoverChoose(e, i)}
              >
                <span className="dot">
                  <span>{i + 1}</span>
                </span>
                <span className="t">{p.short}</span>
                <span className="t m">{p.mini}</span>
              </button>
            </li>
          ))}
        </ol>
        </div>
        <p className="flh-lx-hint" aria-hidden="true">
          {touch ? "Prevucite prstom za sledeću fazu" : "Pređite mišem preko placa"}
        </p>
      </nav>
    </section>
  );
}
