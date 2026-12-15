import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./PricesAndOffersJobsByWorkDone.css";
import { PRICE_GROUPS, PRICE_FACTORS, PRICE_EXAMPLES } from "../../data/cenovnik.js";
import { PHONE, PHONE_LABEL } from "../../data/contact.js";

// Cene se menjaju u src/data/cenovnik.js

const TOTAL = PRICE_GROUPS.reduce((n, g) => n + g.rows.length, 0);

// mala pomoć za pretragu: bez kvačica i velikih slova
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "dj");

function PricesAndOffersJobsByWorkDone() {
  const rootRef = useRef(null);
  const [activeId, setActiveId] = useState(PRICE_GROUPS[0].id);
  const [query, setQuery] = useState("");

  // pretraga po nazivu, napomeni i jedinici
  const groups = useMemo(() => {
    const q = norm(query.trim());
    if (!q) return PRICE_GROUPS;
    return PRICE_GROUPS.map((g) => ({
      ...g,
      rows: g.rows.filter((r) =>
        norm(`${r.name} ${r.note ?? ""} ${r.unit} ${g.label}`).includes(q),
      ),
    })).filter((g) => g.rows.length > 0);
  }, [query]);

  const found = groups.reduce((n, g) => n + g.rows.length, 0);

  // koja kategorija je trenutno na ekranu → osvetli je u meniju
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const blocks = root.querySelectorAll(".pn-group");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveId(e.target.dataset.id);
        });
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    blocks.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, [groups]);

  // ulazak elemenata kad dođu na ekran
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const items = root.querySelectorAll(".pn-reveal:not(.is-in)");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [groups]);

  const jump = (id) => (e) => {
    e.preventDefault();
    document
      .getElementById(`cena-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="prices-and-offers-jobs-by-work-done-container"
      ref={rootRef}
      aria-labelledby="pn-title"
    >
      <div className="pn-hazard" aria-hidden="true" />

      {/* ---------- Naslov ---------- */}
      <header className="pn-head">
        <span className="pn-kicker pn-reveal">Cenovnik 2026</span>
        <h2 id="pn-title" className="pn-title pn-reveal">
          Upoznajte se sa našim <em>okvirnim ponudama</em>
          <span className="pn-title-sub">za dalje informacije pozovite nas</span>
        </h2>
        <div className="pn-head-row pn-reveal">
          <p className="pn-lead">
            Ovde su okvirne cene za sve što radimo — od sata rada mini bagera
            do bušenja bunara i dovoza tampona. Svaka kategorija ima objašnjenje
            šta ulazi u cenu, a šta se plaća posebno, da ne bude iznenađenja na
            kraju posla.
          </p>
          <dl className="pn-stats">
            <div>
              <dt>Stavki</dt>
              <dd>{TOTAL}</dd>
            </div>
            <div>
              <dt>Kategorija</dt>
              <dd>{PRICE_GROUPS.length}</dd>
            </div>
            <div>
              <dt>Procena</dt>
              <dd>0 RSD</dd>
            </div>
          </dl>
        </div>
      </header>

      {/* ---------- Telo: meni levo, cene desno ---------- */}
      <div className="pn-body">
        <aside className="pn-side">
          <label className="pn-search">
            <span className="pn-visually-hidden">Pretraži cenovnik</span>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" />
              <path d="m20 20-4-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              placeholder="Traži: bunar, tampon, čekić…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <nav className="pn-nav" aria-label="Kategorije cenovnika">
            {groups.map((g) => (
              <a
                key={g.id}
                href={`#cena-${g.id}`}
                onClick={jump(g.id)}
                className={activeId === g.id ? "is-active" : undefined}
                aria-current={activeId === g.id ? "true" : undefined}
              >
                <span>{g.label}</span>
                <small>{g.rows.length}</small>
              </a>
            ))}
          </nav>
          <a className="pn-side-call" href={`tel:${PHONE}`}>
            <small>Pozovite za tačnu cenu</small>
            {PHONE_LABEL}
          </a>
        </aside>

        <div className="pn-main">
          {query && (
            <p className="pn-found" role="status">
              {found > 0
                ? `Pronađeno stavki: ${found}`
                : `Nema stavke „${query}“ — pozovite nas, verovatno radimo i to.`}
            </p>
          )}

          {groups.map((g) => {
            const gi = PRICE_GROUPS.findIndex((x) => x.id === g.id);
            return (
              <article
                key={g.id}
                id={`cena-${g.id}`}
                data-id={g.id}
                className="pn-group"
              >
                <header className="pn-group-head pn-reveal">
                  <span className="pn-group-num">
                    {String(gi + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3>{g.title}</h3>
                    <p>{g.intro}</p>
                  </div>
                </header>

                <div className="pn-incl pn-reveal">
                  <div>
                    <h4>U cenu ulazi</h4>
                    <ul>
                      {g.includes.map((t) => (
                        <li key={t} className="is-yes">{t}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4>Plaća se posebno</h4>
                    <ul>
                      {g.excludes.map((t) => (
                        <li key={t} className="is-no">{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <ul className="pn-rows">
                  {g.rows.map((r, i) => (
                    <li
                      key={r.name + r.unit}
                      className="pn-row pn-reveal"
                      style={{ "--i": i % 6 }}
                    >
                      <span className="pn-row-name">
                        {r.name}
                        {r.note && <small>{r.note}</small>}
                      </span>
                      <span className="pn-row-unit">{r.unit}</span>
                      <span className="pn-row-price">{r.price}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>

      {/* ---------- Od čega zavisi cena ---------- */}
      <div className="pn-factors">
        <h3 className="pn-block-title pn-reveal">
          Od čega zavisi <em>konačna cena</em>
        </h3>
        <ol>
          {PRICE_FACTORS.map((f, i) => (
            <li key={f.title} className="pn-reveal" style={{ "--i": i }}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <h4>{f.title}</h4>
              <p>{f.text}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* ---------- Primeri računa ---------- */}
      <div className="pn-examples">
        <h3 className="pn-block-title pn-reveal">
          Primeri <em>računa</em>
        </h3>
        <p className="pn-examples-lead pn-reveal">
          Ovako se sabira cena na stvarnim poslovima. Brojevi su okvirni i
          računati po cenama iz tabele iznad.
        </p>
        <div className="pn-receipts">
          {PRICE_EXAMPLES.map((ex, i) => (
            <figure key={ex.title} className="pn-receipt pn-reveal" style={{ "--i": i }}>
              <figcaption>{ex.title}</figcaption>
              <ul>
                {ex.lines.map(([label, val]) => (
                  <li key={label}>
                    <span>{label}</span>
                    <span>{val}</span>
                  </li>
                ))}
              </ul>
              <p className="pn-receipt-total">
                <span>Ukupno</span>
                <strong>{ex.total}</strong>
              </p>
            </figure>
          ))}
        </div>
      </div>

      {/* ---------- Dno ---------- */}
      <footer className="pn-foot pn-reveal">
        <p>
          * Sve cene su okvirne i važe za Beograd i okolinu. Tačnu
          cenu dajemo pismeno, posle besplatnog obilaska terena.
        </p>
        <div className="pn-foot-actions">
          <a className="pn-btn pn-btn--yellow" href={`tel:${PHONE}`}>
            Pozovite {PHONE_LABEL}
          </a>
          <Link className="pn-btn pn-btn--ghost" to="/kontakt/">
            Zakaži besplatnu procenu <span aria-hidden="true">→</span>
          </Link>
        </div>
      </footer>
    </section>
  );
}

export default PricesAndOffersJobsByWorkDone;
