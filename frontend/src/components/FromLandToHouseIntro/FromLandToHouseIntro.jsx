import { PILLARS, PROCESS, MACHINES } from "../../data/fromLandToHouse";
import { Picture } from "../FromLandToHouseShared/shared";
import useReveal from "../FromLandToHouseShared/useReveal";
import imgClearing from "../../assets/radovi/ravnanje-placa-kamioni.jpg?w=560;900;1300&format=webp;jpg&as=picture";
import imgFoundation from "../../assets/radovi/temelj-tampon-vibro-ploca.jpg?w=420;700&format=webp;jpg&as=picture";
import "./FromLandToHouseIntro.css";

/* 02 — Jedan izvođač, ceo put */
export default function FromLandToHouseIntro() {
  const ref = useReveal();
  const facts = [
    { n: String(PROCESS.length).padStart(2, "0"), t: "koraka od praznog placa do dvorišta" },
    { n: String(MACHINES.length).padStart(2, "0"), t: "vrsta mašina za svaku fazu" },
    { n: "01", t: "ponuda, jedan rok, jedan račun" },
  ];

  return (
    <section ref={ref} className="flh-section flh-in" aria-labelledby="flh-in-title">
      <div className="flh-wrap flh-in-grid">
        <div className="flh-in-copy">
          <p className="flh-eyebrow flh-reveal">
            <b>02</b> Jedan izvođač
          </p>
          <h2 id="flh-in-title" className="flh-h2 flh-reveal" style={{ "--d": 1 }}>
            Jedan poziv.
            <br />
            <em>Ceo put</em> do kuće.
          </h2>
          <p className="flh-lead flh-reveal" style={{ "--d": 2 }}>
            Gradnja se najčešće ne zaglavi na zidovima, nego na zemlji: bager ne
            stiže, kamion kasni, iskop je dublji nego što treba. Zato sve
            zemljane radove radi ista ekipa — od iskolčenja do poslednjeg
            ravnanja dvorišta.
          </p>

          <dl className="flh-in-facts flh-reveal" style={{ "--d": 3 }}>
            {facts.map((f) => (
              <div key={f.t}>
                <dt>{f.n}</dt>
                <dd>{f.t}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flh-in-media flh-reveal" style={{ "--d": 2 }}>
          <figure className="flh-in-photo flh-in-photo--a">
            <Picture
              picture={imgClearing}
              alt="Kamion i bager na isplaniranom placu"
              sizes="(max-width: 900px) 90vw, 40vw"
            />
            <figcaption>
              <b>±0,00</b> Prazan plac
            </figcaption>
          </figure>
          <figure className="flh-in-photo flh-in-photo--b">
            <Picture
              picture={imgFoundation}
              alt="Nabijanje tampona u iskopanom temelju"
              sizes="(max-width: 900px) 50vw, 22vw"
            />
            <figcaption>
              <b>−1,20</b> Iskop temelja
            </figcaption>
          </figure>
          <span className="flh-in-level" aria-hidden="true" />
        </div>
      </div>

      <ol className="flh-wrap flh-in-pillars">
        {PILLARS.map((p, i) => (
          <li key={p.k} className="flh-reveal" style={{ "--d": i }}>
            <span className="k">{p.k}</span>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
