import { useRef } from "react";
import "./PavingTheRoadNew.css";
import { gsap, ScrollTrigger, useGSAP, MQ, revealOnScroll } from "./gsap";
import { PROCESS } from "../../data/pavingTheRoad";

/*
 * NOVA SEKCIJA — „Od prvog poziva do ugradnje“ (id="proces", poglavlje u donjoj traci)
 * Desktop: sekcija se zakuca, a skrol nadole pomera korake vodoravno;
 * kamion ispod vozi po „putu“ i pokazuje koliko je procesa prošlo.
 * Telefon / bez animacija: obična uspravna lista.
 */
export default function RoadProcess() {
  const root = useRef(null);

  useGSAP(
    () => {
      const el = root.current;
      const reveal = revealOnScroll(el);
      const mm = gsap.matchMedia();

      mm.add(MQ.desktop, () => {
        const track = el.querySelector(".pr-proc-track");
        const view = el.querySelector(".pr-proc-view");
        const distance = () => Math.max(0, track.scrollWidth - view.clientWidth);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => "+=" + distance() * 1.1,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
        tl.to(track, { x: () => -distance() }, 0)
          .fromTo(".pr-truck", { left: "0%" }, { left: "100%" }, 0)
          .fromTo(".pr-road-done", { scaleX: 0 }, { scaleX: 1 }, 0);

        // kartica se „upali“ kad stigne do sredine ekrana
        gsap.utils.toArray(".pr-proc-card", el).forEach((card) => {
          ScrollTrigger.create({
            trigger: card,
            containerAnimation: tl,
            start: "left 55%",
            end: "right 55%",
            toggleClass: "is-on",
          });
        });
        // točkovi kamiona se okreću dok se skroluje
        gsap.to(".pr-truck .wheel", {
          rotation: 360 * 6,
          transformOrigin: "50% 50%",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: () => "+=" + distance() * 1.1, scrub: 0.6, invalidateOnRefresh: true },
        });
      });

      return () => {
        reveal.revert();
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="proces" className="pr pr--dark pr-proc" aria-labelledby="pr-proc-title">
      <div className="pr-wrap">
        <header className="pr-head pr-head--split">
          <div>
            <p className="pr-eyebrow pr-rv">Od prvog poziva do ugradnje</p>
            <h2 id="pr-proc-title" className="pr-title pr-rv">
              Sedam koraka <em>do novog puta.</em>
            </h2>
          </div>
          <p className="pr-lead pr-rv">
            Bez iznenađenja i bez čekanja: tačno znate šta se dešava, ko dolazi i kada je put gotov.
          </p>
        </header>
      </div>

      <div className="pr-proc-view">
        <ol className="pr-proc-track">
          {PROCESS.map((p, i) => (
            <li key={p.title} className="pr-proc-card pr-rv">
              <span className="pr-proc-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{p.title}</h3>
              <p className="pr-text">{p.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="pr-wrap pr-road" aria-hidden="true">
        <div className="pr-road-line">
          <span className="pr-road-done" />
        </div>
        <svg className="pr-truck" viewBox="0 0 120 64" width="96" height="51">
          <path d="M4 12h62v34H4z" fill="#ffcc00" />
          <path d="M8 16l54 0-6 18H14z" fill="#cea502" />
          <path d="M68 22h26l14 14v10H68z" fill="#f4f1ea" />
          <path d="M74 26h17l9 9H74z" fill="#9ea5a9" />
          <g className="wheel" transform="translate(22 50)">
            <circle r="10" fill="#171717" stroke="#ffcc00" strokeWidth="3" />
            <path d="M-6 0H6M0 -6V6" stroke="#ffcc00" strokeWidth="2" />
          </g>
          <g className="wheel" transform="translate(92 50)">
            <circle r="10" fill="#171717" stroke="#ffcc00" strokeWidth="3" />
            <path d="M-6 0H6M0 -6V6" stroke="#ffcc00" strokeWidth="2" />
          </g>
        </svg>
      </div>
    </section>
  );
}
