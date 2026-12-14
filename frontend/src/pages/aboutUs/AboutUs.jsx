import { useEffect, useRef } from "react";
import {
  AbHero,
  AbTicker,
  AbStory,
  AbTimeline,
  AbValues,
  AbDay,
  AbTeam,
  AbFleet,
  AbServices,
  AbPromise,
  AbFaq,
  AbCta,
} from "./AboutUsSections";
import "./AboutUs.css";

/*
 * O NAMA
 * uvod → traka → priča → kako smo rasli → vrednosti → jedan dan na gradilištu
 * → tim → mehanizacija → usluge → šta dobijate → pitanja → poziv
 * Svi tekstovi: src/data/aboutUs.js
 * (Stara 3D „Spline“ hero sekcija je uklonjena sa ove stranice.)
 */
function AboutUs() {
  const ref = useRef(null);

  // na ovoj stranici dozvoli skrolovanje (i sticky kolone), a vrati staro kad se ode sa nje
  useEffect(() => {
    const els = [document.documentElement, document.body, document.getElementById("root")];
    const old = els.map((el) => [el.style.overflow, el.style.height]);
    els.forEach((el) => {
      el.style.overflow = "visible";
      el.style.overflowX = "clip"; // seče višak sa strane, a ne kvari sticky (za razliku od hidden)
      el.style.height = "auto";
    });
    return () => {
      els.forEach((el, i) => {
        el.style.overflow = old[i][0];
        el.style.height = old[i][1];
      });
    };
  }, []);

  // pojavljivanje na skrol: atribut data-in (React ne dira atribute koje ne poznaje)
  useEffect(() => {
    const els = [...ref.current.querySelectorAll(".ab-reveal")];
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.setAttribute("data-in", ""));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <main ref={ref} className="ab">
        <AbHero />
        <AbTicker />
        <AbStory />
        <AbTimeline />
        <AbValues />
        <AbDay />
        <AbTeam />
        <AbFleet />
        <AbServices />
        <AbPromise />
        <AbFaq />
        <AbCta />
      </main>
    </>
  );
}

export default AboutUs;
