import { useRef, useState } from "react";
import { Picture } from "../FromLandToHouseShared/shared";
import useReveal from "../FromLandToHouseShared/useReveal";
import imgBefore from "../../assets/images/pexels-hermaion-12164798.jpg?w=800;1300;1900&format=webp;jpg&as=picture";
import imgAfter from "../../assets/images/pexels-rstephens-33404224.jpg?w=800;1300;1900&format=webp;jpg&as=picture";
import "./FromLandToHouseBeforeAfter.css";

const NOTES = [
  { k: "Pre", t: "Rastinje, neravan teren, humus i šut — plac na koji ne može da se postavi ni oplata." },
  { k: "Tokom", t: "Iskop po koti, odvoz zemlje, tampon i rovovi za priključke. Bez gomila na placu." },
  { k: "Posle", t: "Zatrpano oko temelja, isplanirano dvorište, vraćen humus — spremno za travu i stazu." },
];

/* 04 — Pre i posle: slajder koji se vuče mišem, prstom ili strelicama */
export default function FromLandToHouseBeforeAfter() {
  const ref = useReveal();
  const boxRef = useRef(null);
  const dragging = useRef(false);
  const [pos, setPos] = useState(50);

  const fromEvent = (e) => {
    const r = boxRef.current.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
  };
  const onDown = (e) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    fromEvent(e);
  };
  const onMove = (e) => dragging.current && fromEvent(e);
  const onUp = () => (dragging.current = false);

  return (
    <section
      ref={ref}
      className="flh-section flh-section--sand flh-ba"
      aria-labelledby="flh-ba-title"
    >
      <div className="flh-wrap">
        <header className="flh-head">
          <div>
            <p className="flh-eyebrow flh-reveal">
              <b>04</b> Pre i posle
            </p>
            <h2 id="flh-ba-title" className="flh-h2 flh-reveal" style={{ "--d": 1 }}>
              Povucite liniju.
              <br />
              <em>Vidite razliku.</em>
            </h2>
          </div>
          <p className="flh-lead flh-reveal" style={{ "--d": 2 }}>
            Isti posao, dva trenutka. Levo je plac kakav nam stiže, desno je
            dvorište kakvo ostavljamo kad se kuća završi.
          </p>
        </header>

        <div
          ref={boxRef}
          className="flh-ba-box flh-reveal"
          style={{ "--pos": `${pos}%` }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <Picture
            className="flh-ba-img flh-ba-after"
            picture={imgAfter}
            alt="Posle: završena kuća i isplanirano dvorište"
            sizes="(max-width: 1360px) 100vw, 1320px"
          />
          <div className="flh-ba-clip">
            <Picture
              className="flh-ba-img flh-ba-before"
              picture={imgBefore}
              alt="Pre: neuređen plac koji se čisti bagerom"
              sizes="(max-width: 1360px) 100vw, 1320px"
            />
          </div>

          <span className="flh-ba-tag flh-ba-tag--l" aria-hidden="true">
            Pre
          </span>
          <span className="flh-ba-tag flh-ba-tag--r" aria-hidden="true">
            Posle
          </span>

          <div className="flh-ba-handle" aria-hidden="true">
            <span>
              <i />
              <i />
            </span>
          </div>
          <input
            className="flh-ba-range"
            type="range"
            min="0"
            max="100"
            step="1"
            value={Math.round(pos)}
            onChange={(e) => setPos(+e.target.value)}
            aria-label="Pomerite liniju između slike pre i posle"
          />
        </div>

        <ol className="flh-ba-notes">
          {NOTES.map((n, i) => (
            <li key={n.k} className="flh-reveal" style={{ "--d": i }}>
              <b>{n.k}</b>
              <p>{n.t}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
