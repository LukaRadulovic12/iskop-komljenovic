import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import "./BelgradeMap.css";
import { HQ, LOCATIONS } from "./BelgradeLocations"; // tačno ime fajla (veliko B) — na Linux hostingu je bitno
import LocationPhotos from "./LocationPhotos";

/* Podloga mape: OpenStreetMap, bez API ključa. Tamna je preko CSS filtera (.bm--tint).
   Atribucija mora da ostane vidljiva. */
const OSM_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSM_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> saradnici';

/* ---------- pomoćne funkcije ---------- */
function distance(a, b) {
  const dx =
    (a.lng - b.lng) * Math.cos(((a.lat + b.lat) / 2) * (Math.PI / 180));
  const dy = a.lat - b.lat;
  return Math.sqrt(dx * dx + dy * dy);
}

function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function useCountUp(target, start, duration = 1600) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      setValue(target);
      return;
    }
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(eased * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, start, duration]);
  return value;
}

const HQ_SVG = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 24h15v-6H9l-3 3H3z"/><path d="M12 18v-5h5l1 5"/><path d="M17 13l6-7 5 6"/><path d="M28 12l-2 6h-5"/><circle cx="7" cy="27" r="2"/><circle cx="15" cy="27" r="2"/></svg>`;

/* =========================================================
   Komponenta
   ========================================================= */
export default function BelgradeMap({
  hq = HQ,
  locations = LOCATIONS,
  showRoutes = true,
  tileUrl = OSM_URL, // ako jednog dana uzmeš ključ od nekog servisa, ovde ubaci njegov URL
  tileAttribution = OSM_ATTR,
  darken = tileUrl === OSM_URL, // zatamni svetlu podlogu
}) {
  const [introRef, introIn] = useInView(0.25);
  const [mapWrapRef, mapIn] = useInView(0.3);
  const mapEl = useRef(null);
  const mapRef = useRef(null);
  const LRef = useRef(null);
  const markersRef = useRef([]);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(null);
  const [selected, setSelected] = useState(null); // naselje čije se slike prikazuju

  /* grupisanje po opštinama */
  const opstine = useMemo(() => {
    const map = new Map();
    locations.forEach((l) => map.set(l.opstina, (map.get(l.opstina) || 0) + 1));
    return [...map.entries()].map(([name, count]) => ({ name, count }));
  }, [locations]);

  const naseljaCount = useCountUp(locations.length, introIn);
  const opstineCount = useCountUp(opstine.length, introIn, 1200);

  /* ---------- inicijalizacija Leaflet mape ---------- */
  useEffect(() => {
    let cancelled = false;
    let map;

    import("leaflet").then(({ default: L }) => {
      if (cancelled || !mapEl.current) return;
      LRef.current = L;

      map = L.map(mapEl.current, {
        zoomControl: false,
        scrollWheelZoom: false,
        zoomSnap: 0.25,
      });
      L.control
        .zoom({
          position: "topright",
          zoomInTitle: "Uvećaj",
          zoomOutTitle: "Umanji",
        })
        .addTo(map);
      L.tileLayer(tileUrl, { attribution: tileAttribution, maxZoom: 19 }).addTo(
        map,
      );

      // točkić za zum tek kad korisnik klikne na mapu (da ne „zarobi“ skrol stranice)
      map.on("click", () => map.scrollWheelZoom.enable());
      map.on("mouseout", () => map.scrollWheelZoom.disable());

      const all = L.latLngBounds([
        [hq.lat, hq.lng],
        ...locations.map((l) => [l.lat, l.lng]),
      ]);
      map.fitBounds(all, { padding: [70, 70] });
      map._allBounds = all;

      // linije od sedišta do svakog naselja
      if (showRoutes) {
        locations.forEach((l) => {
          L.polyline(
            [
              [hq.lat, hq.lng],
              [l.lat, l.lng],
            ],
            { className: "bm-route", interactive: false, weight: 1.2 },
          ).addTo(map);
        });
      }

      // pinovi — padaju redom, od najbližeg ka najdaljem
      const maxD = Math.max(...locations.map((l) => distance(hq, l)));
      markersRef.current = locations.map((l) => {
        const delay = Math.round(500 + (distance(hq, l) / maxD) * 1800);
        const hasPhotos = l.photos?.length > 0;
        const icon = L.divIcon({
          className: `bm-icon${hasPhotos ? " has-photos" : ""}`,
          html: `<span class="bm-pin" style="--d:${delay}ms"><span class="bm-pin-ring"></span><span class="bm-pin-dot"></span>${hasPhotos ? `<span class="bm-pin-count">${l.photos.length}</span>` : ""}</span>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        });
        const marker = L.marker([l.lat, l.lng], {
          icon,
          title: l.name,
          alt: l.name,
          riseOnHover: true,
        }).addTo(map);
        marker.bindTooltip(
          `<strong>${l.name}</strong><span>${l.opstina} · ${hasPhotos ? "kliknite za slike" : "kliknite"}</span>`,
          {
            className: "bm-tip",
            direction: "top",
            offset: [0, -12],
          },
        );
        marker.on("click", () => {
          setSelected(l);
          map.flyTo([l.lat, l.lng], Math.max(map.getZoom(), 13), {
            duration: 1,
          });
        }); // (Leaflet i Enter na fokusiranoj tački pretvara u klik)
        return { marker, opstina: l.opstina };
      });

      // glavni pin — sedište
      const hqIcon = L.divIcon({
        className: "bm-icon bm-icon--hq",
        html: `<span class="bm-hq"><span class="bm-hq-wave"></span><span class="bm-hq-wave"></span><span class="bm-hq-wave"></span><span class="bm-hq-core">${HQ_SVG}</span></span>`,
        iconSize: [72, 72],
        iconAnchor: [36, 36],
      });
      L.marker([hq.lat, hq.lng], {
        icon: hqIcon,
        zIndexOffset: 1000,
        title: `${hq.name} – ${hq.label}`,
      })
        .addTo(map)
        .bindTooltip(`<small>${hq.label}</small>${hq.name}`, {
          permanent: true,
          direction: "right",
          offset: [30, 0],
          className: "bm-tip bm-tip--hq",
        });

      mapRef.current = map;
      setReady(true);
    });

    return () => {
      cancelled = true;
      if (map) map.remove();
      mapRef.current = null;
      markersRef.current = [];
    };
  }, [hq, locations, showRoutes, tileUrl, tileAttribution]);

  /* ---------- filter po opštini ---------- */
  useEffect(() => {
    const map = mapRef.current;
    const L = LRef.current;
    if (!ready || !map || !L) return;

    markersRef.current.forEach(({ marker, opstina }) => {
      const el = marker.getElement();
      if (!el) return;
      el.classList.toggle("is-dim", !!active && opstina !== active);
      el.classList.toggle("is-active", !!active && opstina === active);
    });

    if (!active) {
      map.flyToBounds(map._allBounds, { padding: [70, 70], duration: 1.2 });
      return;
    }
    const pts = markersRef.current
      .filter((m) => m.opstina === active)
      .map((m) => m.marker.getLatLng());
    if (pts.length === 1) map.flyTo(pts[0], 14, { duration: 1.2 });
    else
      map.flyToBounds(L.latLngBounds(pts), {
        padding: [110, 110],
        maxZoom: 14,
        duration: 1.2,
      });
  }, [active, ready]);

  const pick = useCallback(
    (name) => {
      setActive((cur) => (cur === name ? null : name));
      mapWrapRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },
    [mapWrapRef],
  );

  const flyHome = () => {
    setActive(null);
    mapRef.current?.flyTo([hq.lat, hq.lng], 13, { duration: 1.4 });
  };

  const directions = `https://www.google.com/maps/dir/?api=1&destination=${hq.lat},${hq.lng}`;

  return (
    <section
      className={`bm ${darken ? "bm--tint" : ""} ${introIn ? "bm--intro-in" : ""} ${mapIn ? "bm--map-in" : ""}`}
      aria-label="Gde smo radili"
    >
      {/* ---------- UVOD (50vh) ---------- */}
      <div ref={introRef} className="bm-intro">
        <div className="bm-intro-top">
          <div className="bm-copy">
            <p className="bm-eyebrow bm-reveal" style={{ "--r": 0 }}>
              <span aria-hidden="true" />
              Gde smo radili
            </p>
            <h2 className="bm-title bm-reveal" style={{ "--r": 1 }}>
              Ceo Beograd.
              <br />
              <em>Iz Stare Pazove.</em>
            </h2>
            <p className="bm-text bm-reveal" style={{ "--r": 2 }}>
              Od centra grada do prigradskih naselja: svaki žuti pin je mesto
              gde je naša mašina već kopala.
            </p>
          </div>

          <div className="bm-stats">
            <div className="bm-stat bm-reveal" style={{ "--r": 2 }}>
              <span className="bm-stat-num">{naseljaCount}</span>
              <span className="bm-stat-label">naselja</span>
            </div>
            <div className="bm-stat bm-reveal" style={{ "--r": 3 }}>
              <span className="bm-stat-num">{opstineCount}</span>
              <span className="bm-stat-label">opština</span>
            </div>
            <div className="bm-stat bm-stat--hq bm-reveal" style={{ "--r": 4 }}>
              <span className="bm-stat-pin" aria-hidden="true" />
              <span className="bm-stat-label">
                Sedište
                <strong>{hq.name}</strong>
              </span>
            </div>
          </div>
        </div>

        <div
          className="bm-chips bm-reveal"
          style={{ "--r": 5 }}
          role="group"
          aria-label="Prikaži opštinu na mapi"
        >
          <button
            type="button"
            className={`bm-chip ${!active ? "is-on" : ""}`}
            aria-pressed={!active}
            onClick={() => setActive(null)}
          >
            Sve opštine
          </button>
          {opstine.map((o) => (
            <button
              key={o.name}
              type="button"
              className={`bm-chip ${active === o.name ? "is-on" : ""}`}
              aria-pressed={active === o.name}
              onClick={() => pick(o.name)}
            >
              {o.name}
              <span className="bm-chip-count">{o.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ---------- MAPA (100vh) ---------- */}
      <div ref={mapWrapRef} className="bm-mapwrap">
        <div
          ref={mapEl}
          className="bm-map"
          role="region"
          aria-label="Mapa Beograda sa lokacijama radova"
        />
        <div className="bm-fade" aria-hidden="true" />

        <div className="bm-hqcard">
          <span
            className="bm-hqcard-icon"
            dangerouslySetInnerHTML={{ __html: HQ_SVG }}
          />
          <div className="bm-hqcard-text">
            <span className="bm-hqcard-label">{hq.label}</span>
            <span className="bm-hqcard-name">{hq.name}</span>
          </div>
          <div className="bm-hqcard-actions">
            <button
              type="button"
              className="bm-btn bm-btn--ghost"
              onClick={flyHome}
            >
              Prikaži
            </button>
            <a
              href={directions}
              target="_blank"
              rel="noreferrer"
              className="bm-btn"
            >
              Kako do nas
            </a>
          </div>
        </div>

        <div className="bm-legend" aria-hidden="true">
          <span>
            <i className="bm-legend-hq" /> Sedište
          </span>
          <span>
            <i className="bm-legend-pin" /> Završeni radovi
          </span>
        </div>

        <p className="bm-hint">Kliknite na žutu tačku da vidite slike radova</p>

        {selected && (
          <LocationPhotos location={selected} onClose={() => setSelected(null)} />
        )}
      </div>
    </section>
  );
}
