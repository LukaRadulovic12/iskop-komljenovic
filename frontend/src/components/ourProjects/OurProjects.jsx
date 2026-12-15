import { Link } from "react-router-dom";
import InfiniteCarousel from "../infiniteCarousel/InfiniteCarousel";
import "../HomeShared/HomeShared.css";
import "./OurProjects.css";
import useHomeReveal from "../HomeShared/useHomeReveal";

function OurProjects() {
  const ref = useHomeReveal();
  return (
    <section ref={ref} id="our-projects-container" className="hm" aria-labelledby="our-projects-title">
      <div className="hm-wrap our-projects-head">
        <div>
          <p className="hm-eyebrow hm-reveal">Sa terena</p>
          <h2 id="our-projects-title" className="hm-title hm-reveal" style={{ "--d": 1 }}>
            Naši <em>projekti</em>
          </h2>
          <p className="hm-lead hm-reveal" style={{ "--d": 2 }}>
            Prave fotografije naših mašina i završenih poslova.
          </p>
        </div>
        <Link className="hm-btn hm-btn--line hm-reveal" style={{ "--d": 3 }} to="/galerija/">
          Cela galerija <span aria-hidden="true">→</span>
        </Link>
      </div>
      <InfiniteCarousel />
    </section>
  );
}

export default OurProjects;
