import { useEffect, useRef, useState, useCallback } from "react";
import "./ContactCards.css";
import {
  PHONE,
  PHONE_LABEL,
  PHONE_INTL,
  EMAIL,
  ADDRESS_STREET,
  ADDRESS_CITY,
  MAPS_URL,
  WORK_HOURS,
} from "../../data/contact";

/* ---------- Ikonice (inline SVG, bez dodatnih biblioteka) ---------- */
const Icon = {
  phone: (p) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    </svg>
  ),
  chat: (p) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      <path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.5z" />
    </svg>
  ),
  mail: (p) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M22 6l-10 7L2 6" />
    </svg>
  ),
  copy: (p) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
  ),
  check: (p) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      <path className="kc-check-path" d="M20 6L9 17l-5-5" />
    </svg>
  ),
  arrow: (p) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  ),
  arrowUpRight: (p) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      <path d="M7 17L17 7M8 7h9v9" />
    </svg>
  ),
  excavator: (p) => (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      <path d="M3 24h15v-6H9l-3 3H3z" />
      <path d="M12 18v-5h5l1 5" />
      <g className="kc-arm">
        <path d="M17 13l6-7 5 6" />
        <path d="M28 12l-2 6h-5" />
      </g>
      <circle cx="7" cy="27" r="2" />
      <circle cx="15" cy="27" r="2" />
    </svg>
  ),
};

/* ---------- Kopiranje u clipboard sa povratnom porukom ---------- */
function useCopy(timeout = 1800) {
  const [copied, setCopied] = useState(null);
  const timer = useRef();

  const copy = useCallback(
    async (key, text) => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        /* ako clipboard nije dostupan, i dalje prikazujemo potvrdu */
      }
      setCopied(key);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), timeout);
    },
    [timeout],
  );

  useEffect(() => () => clearTimeout(timer.current), []);
  return [copied, copy];
}

/* ---------- Ulazna animacija kad sekcija uđe u ekran ---------- */
function useInView(options = { threshold: 0.25 }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return [ref, inView];
}

/* ---------- Svetlo koje prati kursor ---------- */
function trackPointer(e) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

/* ---------- Komponenta ---------- */
export default function ContactCards({
  phone = PHONE_LABEL,
  viber = PHONE,
  whatsapp = PHONE_INTL,
  email = EMAIL,
  street = ADDRESS_STREET,
  city = ADDRESS_CITY,
  mapsUrl = MAPS_URL,
  hours = WORK_HOURS,
}) {
  const [ref, inView] = useInView();
  const [copied, copy] = useCopy();
  const tel = phone === PHONE_LABEL ? PHONE : phone.replace(/[^\d+]/g, "");

  return (
    <section
      ref={ref}
      className={`kc ${inView ? "kc--in" : ""}`}
      aria-labelledby="kc-title"
    >
      <header className="kc-intro">
        <p className="kc-eyebrow">Kontakt</p>
        <h2 id="kc-title">
          Pozovite, pišite <span>ili pošaljite slike terena.</span>
        </h2>
        <p className="kc-lead">
          Javite se kako vam je najlakše. Vlasnik lično odgovara i dolazi na obilazak.
        </p>
      </header>
      <div className="kc-grid">
        {/* 01 — TELEFON */}
        <article
          className="kc-card kc-card--phone"
          style={{ "--i": 0 }}
          onPointerMove={trackPointer}
        >
          <span className="kc-hazard" aria-hidden="true" />
          <Icon.excavator className="kc-bg-excavator" />
          <header className="kc-head">
            <span className="kc-label">01 — Telefon</span>
            <span className="kc-badge">
              <span className="kc-dot" aria-hidden="true" />
              Najbrži odgovor
            </span>
          </header>

          <div className="kc-body">
            <a href={`tel:${tel}`} className="kc-value kc-value--xl">
              {phone}
            </a>
            <span className="kc-sub">{hours}</span>
          </div>

          <div className="kc-actions">
            <a href={`tel:${tel}`} className="kc-btn kc-btn--dark">
              <Icon.phone className="kc-ico kc-ring" />
              Pozovi
            </a>
            <button
              type="button"
              className={`kc-btn kc-btn--ghost ${copied === "phone" ? "is-done" : ""}`}
              onClick={() => copy("phone", phone)}
              aria-live="polite"
            >
              {copied === "phone" ? (
                <Icon.check className="kc-ico" />
              ) : (
                <Icon.copy className="kc-ico" />
              )}
              {copied === "phone" ? "Kopirano" : "Kopiraj"}
            </button>
          </div>
        </article>

        {/* 02 — VIBER / WHATSAPP */}
        <article
          className="kc-card kc-card--dark"
          style={{ "--i": 1 }}
          onPointerMove={trackPointer}
        >
          <header className="kc-head">
            <span className="kc-label">02 — Poruke</span>
            <span className="kc-icon-box kc-bubble">
              <Icon.chat />
              <span className="kc-typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </span>
          </header>

          <div className="kc-body">
            <h3 className="kc-title">Pošaljite slike terena</h3>
            <span className="kc-sub">
              Fotografišite plac ili dvorište i pošaljite na Viber ili WhatsApp. Sa slikom brže
              procenimo posao i cenu.
            </span>
          </div>

          <div className="kc-actions kc-actions--stack">
            <a
              href={`viber://chat?number=%2B${viber.replace(/\D/g, "")}`}
              className="kc-btn kc-btn--viber"
            >
              Viber <Icon.arrow className="kc-ico kc-slide" />
            </a>
            <a
              href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="kc-btn kc-btn--wa"
            >
              WhatsApp <Icon.arrow className="kc-ico kc-slide" />
            </a>
          </div>
        </article>

        {/* 03 — EMAIL */}
        <article
          className="kc-card kc-card--dark"
          style={{ "--i": 2 }}
          onPointerMove={trackPointer}
        >
          <header className="kc-head">
            <span className="kc-label">03 — Email</span>
            <span className="kc-icon-box kc-envelope">
              <Icon.mail />
            </span>
          </header>

          <div className="kc-body">
            <span className="kc-sub">Ponude i dokumentacija</span>
            <a href={`mailto:${email}`} className="kc-value kc-value--md">
              {email}
            </a>
          </div>

          <div className="kc-actions">
            <a
              href={`mailto:${email}`}
              className="kc-btn kc-btn--light kc-grow"
            >
              Pišite nam
            </a>
            <button
              type="button"
              className={`kc-btn kc-btn--icon ${copied === "mail" ? "is-done" : ""}`}
              onClick={() => copy("mail", email)}
              aria-label={
                copied === "mail" ? "Email kopiran" : "Kopiraj email adresu"
              }
            >
              {copied === "mail" ? (
                <Icon.check className="kc-ico" />
              ) : (
                <Icon.copy className="kc-ico" />
              )}
            </button>
          </div>
        </article>

        {/* 04 — ADRESA */}
        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="kc-card kc-card--dark kc-card--map"
          style={{ "--i": 3 }}
          onPointerMove={trackPointer}
        >
          <div className="kc-map" aria-hidden="true">
            <svg
              viewBox="0 0 400 300"
              preserveAspectRatio="none"
              className="kc-roads"
            >
              <path
                className="kc-road"
                d="M0 210 C90 170 150 240 230 185 S350 130 400 160"
              />
              <path className="kc-road kc-road--thin" d="M140 0 L185 300" />
              <path className="kc-road kc-road--thin" d="M0 80 L400 110" />
              <path className="kc-route" d="M40 250 C120 220 150 160 200 150" />
            </svg>
            <span className="kc-pin">
              <span className="kc-pin-head" />
              <span className="kc-pin-shadow" />
              <span className="kc-pin-ring" />
            </span>
          </div>

          <div className="kc-map-info">
            <header className="kc-head">
              <span className="kc-label">04 — Baza</span>
              <span className="kc-round">
                <Icon.arrowUpRight className="kc-ico" />
              </span>
            </header>
            <div className="kc-body">
              <span className="kc-title kc-title--addr">
                {street && (
                  <>
                    {street}
                    <br />
                  </>
                )}
                {city}
              </span>
              <span className="kc-link">Otvori u mapama</span>
            </div>
          </div>
        </a>
      </div>
    </section>
  );
}
