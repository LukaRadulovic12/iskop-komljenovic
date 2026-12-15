import "./Navigation.css";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { PHONE } from "../../data/contact";
import { withSlash } from "../../data/seo";

// TODO: upiši pravi broj telefona (međunarodni format, bez razmaka)

/*
 * Stavke navigacije. Stavka sa "children" je padajući meni
 * (na desktopu se otvara ispod, na telefonu kao poseban ekran sa "NAZAD").
 */
const LINKS = [
  { to: "/", label: "POČETNA" },
  { to: "/o-nama/", label: "O NAMA" },
  { to: "/kontakt/", label: "KONTAKT" },
  { to: "/galerija/", label: "GALERIJA" },
  { to: "/mehanizacija/", label: "MEHANIZACIJA" },
  {
    id: "zemljani-radovi",
    label: "ZEMLJANI RADOVI",
    children: [
      { to: "/zemljani-radovi/", label: "ZEMLJANI RADOVI" },
      { to: "/cena-iskopa-temelja/", label: "CENA ISKOPA TEMELJA" },
      { to: "/od-placa-do-kuce/", label: "OD PLACA DO KUĆE" },
      { to: "/nasipanje-puta/", label: "NASIPANJE PUTA" },
      { to: "/rusenje-kuca/", label: "RUŠENJE KUĆA" },
      { to: "/iskop-bazena/", label: "ISKOP BAZENA" },
      { to: "/lupanje-betona/", label: "LUPANJE BETONA" },
      { to: "/prodaja-materijala/", label: "PRODAJA MATERIJALA" },
      { to: "/usluge-i-ponude/", label: "USLUGE I PONUDE" },
    ],
  },
  {
    id: "busenje-bunara",
    label: "BUŠENJE BUNARA",
    children: [
      { to: "/busenje-bunara/", label: "BUŠENJE BUNARA" },
      { to: "/cena-iskopa-bunara/", label: "CENA ISKOPA BUNARA" },
      { to: "/kako-se-kopa-bunar/", label: "KAKO SE KOPA BUNAR" },
    ],
  },
  { to: "/reference/", label: "REFERENCE" },
  { to: "/cenovnik-i-ponude/", label: "CENOVNIK" },
];

/* Podešavanja veličine teksta (u pikselima) */
const MIN_DESKTOP_FONT = 22; // ako linkovi u jednom redu ne mogu biti bar ovoliki -> probaj dva reda
const MIN_TWO_ROW_FONT = 21; // ako ni u dva reda ne mogu biti bar ovoliki -> hamburger
const MAX_NAV_HEIGHT = 0.17; // traka na desktopu nikad viša od 17% visine ekrana (17vh)
const MAX_DESKTOP_FONT = 60; // najveći tekst linkova na ogromnim ekranima
const MAX_MENU_FONT = 150; // najveći tekst u otvorenom meniju
const SAFETY = 0.97; // mala rezerva da se ništa ne seče

function PhoneIcon() {
  return (
    <svg className="call-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z"
      />
    </svg>
  );
}

function Caret() {
  return (
    <svg className="nav-caret" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 9l7 7 7-7"
      />
    </svg>
  );
}

function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(null); // id otvorenog padajućeg menija
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const navRef = useRef(null);
  const location = useLocation();

  const closeMenu = () => {
    setMenuOpen(false);
    setOpenGroup(null);
  };
  const toggleGroup = (id) => setOpenGroup((g) => (g === id ? null : id));
  const activeGroup = LINKS.find((l) => l.id === openGroup);

  /*
   * Računa NAJVEĆI mogući tekst za trenutni ekran.
   * Sve dimenzije u CSS-u su u "em", pa se širina menja linearno sa
   * veličinom fonta: izmerimo jednom na 20px i preračunamo.
   */
  const fit = useCallback(() => {
    const header = navRef.current;
    if (!header) return;

    const logo = header.querySelector(".nav-logo");
    const burger = header.querySelector("#hamburger-button");
    const menu = header.querySelector(
      "#navigation-container-right-links-container",
    );
    const list = header.querySelector(".nav-main");
    const items = [...list.children];
    const cta = header.querySelector(".nav-cta");
    const BASE = 20;

    const viewW = document.documentElement.clientWidth;
    const viewH = window.innerHeight;

    /*
     * Desktop raspored sa 1 ili 2 reda linkova: vraća najveći font
     * koji staje i u širinu ekrana i u visinu od 15vh.
     * Visina trake je u CSS-u --rows-em × --fs, pa je čitamo odatle.
     */
    const desktopFontFor = (rows) => {
      header.dataset.mode = "desktop";
      header.dataset.rows = String(rows);
      header.style.setProperty("--fs", `${BASE}px`);

      const hs = getComputedStyle(header);
      const padX = parseFloat(hs.paddingLeft) + parseFloat(hs.paddingRight);
      const headerGap = parseFloat(hs.columnGap) || 0;
      const listGap = parseFloat(getComputedStyle(list).columnGap) || 0;
      const menuGap = parseFloat(getComputedStyle(menu).columnGap) || 0;
      const rowsEm = parseFloat(hs.getPropertyValue("--rows-em")) || 3.6;

      const widths = items.map((li) => li.offsetWidth);
      const rowWidth = (from, to) =>
        widths.slice(from, to).reduce((sum, w) => sum + w, 0) +
        listGap * (to - from - 1);

      let linksWidth = rowWidth(0, widths.length);

      if (rows === 2) {
        // podeli linkove tako da oba reda budu što sličnije širine
        let split = 1;
        linksWidth = Infinity;
        for (let k = 1; k < widths.length; k++) {
          const w = Math.max(rowWidth(0, k), rowWidth(k, widths.length));
          if (w < linksWidth) {
            linksWidth = w;
            split = k;
          }
        }
        items.forEach((li, i) => (li.dataset.row = i < split ? "1" : "2"));
      }

      const needed =
        logo.offsetWidth + headerGap + linksWidth + menuGap + cta.offsetWidth;

      const byWidth = ((viewW - padX) / needed) * BASE * SAFETY;
      const byHeight = (viewH * MAX_NAV_HEIGHT) / rowsEm;

      return Math.min(MAX_DESKTOP_FONT, byWidth, byHeight);
    };

    // --- 1) Probaj sve u jednom redu ---
    const oneRowFont = desktopFontFor(1);
    if (oneRowFont >= MIN_DESKTOP_FONT) {
      header.style.setProperty("--fs", `${oneRowFont}px`);
      setMenuOpen(false);
      return;
    }

    // --- 2) Probaj u dva reda ---
    const twoRowFont = desktopFontFor(2);
    if (twoRowFont >= MIN_TWO_ROW_FONT) {
      header.style.setProperty("--fs", `${twoRowFont}px`);
      setMenuOpen(false);
      return;
    }

    // --- 3) Ne staje ni u dva reda -> hamburger + meni preko celog ekrana ---
    header.dataset.mode = "mobile";
    delete header.dataset.rows;
    header.style.setProperty("--logo-fs", `${BASE}px`);
    header.style.setProperty("--mfs", `${BASE}px`);

    const hs2 = getComputedStyle(header);
    const padX2 = parseFloat(hs2.paddingLeft) + parseFloat(hs2.paddingRight);
    const gap2 = parseFloat(hs2.columnGap) || 0;

    // logo: koliko god stane pored hamburgera (CSS ga još ograniči visinom trake)
    const logoSpace = viewW - padX2 - burger.offsetWidth - gap2;
    header.style.setProperty(
      "--logo-fs",
      `${(logoSpace / logo.offsetWidth) * BASE * SAFETY}px`,
    );

    // meni: najveći font za koji i najduži link staje u širinu i svi staju u visinu
    const ms = getComputedStyle(menu);
    const availW =
      viewW - parseFloat(ms.paddingLeft) - parseFloat(ms.paddingRight);
    const availH =
      viewH - parseFloat(ms.paddingTop) - parseFloat(ms.paddingBottom);
    // ako je otvoren podmeni, meri njega (glavna lista je tada sakrivena)
    const shown = menu.querySelector(".nav-sub") || list;
    const contentW = Math.max(shown.offsetWidth, cta.offsetWidth);
    const contentH =
      shown.offsetHeight + (parseFloat(ms.rowGap) || 0) + cta.offsetHeight;

    const menuFont = Math.min(
      MAX_MENU_FONT,
      Math.min(availW / contentW, availH / contentH) * BASE * SAFETY,
    );
    header.style.setProperty("--mfs", `${menuFont}px`);
  }, []);

  // Izračunaj pre prvog prikaza, pa ponovo na promenu veličine i kad se fontovi učitaju
  useLayoutEffect(() => {
    fit();

    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };

    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(fit);
    document.fonts?.addEventListener?.("loadingdone", fit);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      document.fonts?.removeEventListener?.("loadingdone", fit);
    };
  }, [fit]);

  // Visina trake se menja posle skrola, a sadržaj menija kad se otvori podmeni — preračunaj
  useLayoutEffect(() => {
    fit();
  }, [scrolled, openGroup, fit]);

  // Zatvori meni kad se promeni stranica
  useEffect(() => {
    setMenuOpen(false);
    setOpenGroup(null);
  }, [location.pathname]);

  // Padajući meni: zatvori na klik van navigacije ili Escape
  useEffect(() => {
    if (!openGroup) return;
    const onDown = (e) => {
      if (!navRef.current?.contains(e.target)) setOpenGroup(null);
    };
    const onKey = (e) => e.key === "Escape" && setOpenGroup(null);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [openGroup]);

  // Skrol: staklena traka, sakrivanje pri skrolu nadole, traka napretka
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      navRef.current?.style.setProperty(
        "--progress",
        max > 0 ? Math.min(y / max, 1) : 0,
      );
      setScrolled(y > 20);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 200);
        lastY = y;
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Dok je meni otvoren: zaključaj skrol stranice, Escape zatvara meni
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const headerClass = [
    scrolled && "scrolled",
    hidden && !menuOpen && "nav-hidden",
    menuOpen && "menu-is-open",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header id="navigation-container" ref={navRef} className={headerClass}>
      <div id="navigation-container-left-logo-container">
        <Link to="/" className="nav-logo" onClick={closeMenu}>
          ISKOP KOMLJENOVIC
        </Link>
      </div>

      <button
        id="hamburger-button"
        className={menuOpen ? "open" : ""}
        onClick={() => {
          setMenuOpen((o) => !o);
          setOpenGroup(null);
        }}
        aria-label={menuOpen ? "Zatvori meni" : "Otvori meni"}
        aria-expanded={menuOpen}
        aria-controls="navigation-container-right-links-container"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <nav
        id="navigation-container-right-links-container"
        className={[menuOpen && "menu-open", activeGroup && "group-open"]
          .filter(Boolean)
          .join(" ")}
        aria-label="Glavna navigacija"
      >
        <div className="nav-watermark" aria-hidden="true">
          <span>ISKOP • KOMLJENOVIC • ISKOP • KOMLJENOVIC • </span>
          <span>ISKOP • KOMLJENOVIC • ISKOP • KOMLJENOVIC • </span>
        </div>

        <ul className="nav-links nav-main">
          {LINKS.map((link, i) => {
            const index = (
              <span className="nav-link-index">
                {String(i + 1).padStart(2, "0")}
              </span>
            );

            if (!link.children) {
              return (
                <li key={link.to} style={{ "--i": i }}>
                  <NavLink
                    to={link.to}
                    end={link.to === "/"}
                    className="nav-link"
                    onClick={closeMenu}
                  >
                    {index}
                    {link.label}
                  </NavLink>
                </li>
              );
            }

            const isOpen = openGroup === link.id;
            const isActive = link.children.some(
              (c) => withSlash(c.to) === withSlash(location.pathname),
            );

            return (
              <li
                key={link.id}
                className={`nav-group${isOpen ? " open" : ""}`}
                style={{ "--i": i }}
              >
                <button
                  type="button"
                  className={`nav-link nav-group-btn${isActive ? " active" : ""}`}
                  aria-expanded={isOpen}
                  aria-controls={`nav-dd-${link.id}`}
                  onClick={() => toggleGroup(link.id)}
                >
                  {index}
                  {link.label}
                  <Caret />
                </button>

                {/* padajući meni (desktop) */}
                <ul className="nav-dropdown" id={`nav-dd-${link.id}`}>
                  {link.children.map((c) => (
                    <li key={c.to}>
                      <NavLink
                        to={c.to}
                        end
                        className="nav-dropdown-link"
                        onClick={closeMenu}
                      >
                        {c.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>

        {/* podmeni na telefonu: zameni glavnu listu dok je otvoren */}
        {activeGroup && (
          <ul className="nav-links nav-sub" key={activeGroup.id}>
            <li style={{ "--i": 0 }}>
              <button
                type="button"
                className="nav-link nav-back"
                onClick={() => setOpenGroup(null)}
              >
                ← NAZAD
              </button>
            </li>
            {activeGroup.children.map((c, j) => (
              <li key={c.to} style={{ "--i": j + 1 }}>
                <NavLink to={c.to} end className="nav-link" onClick={closeMenu}>
                  <span className="nav-link-index">
                    {String(j + 1).padStart(2, "0")}
                  </span>
                  {c.label}
                </NavLink>
              </li>
            ))}
          </ul>
        )}

        <div className="nav-cta" style={{ "--i": LINKS.length }}>
          <a id="callnowbutton" href={`tel:${PHONE}`} onClick={closeMenu}>
            <PhoneIcon />
            <span>POZOVITE SAD</span>
          </a>
        </div>
      </nav>

      <div className="nav-progress" aria-hidden="true"></div>
    </header>
  );
}

export default Navigation;
