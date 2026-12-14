// Jedno mesto gde se GSAP i pluginovi registruju za sekcije „Nasipanje puta“.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Uslovi za gsap.matchMedia(): animacije samo kad korisnik nije tražio manje pokreta
export const MQ = {
  desktop: "(min-width: 901px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 900px) and (prefers-reduced-motion: no-preference)",
};

/* Elementi .pr-rv (ili drugi selektor — koristi ga i stranica „Bušenje bunara“) se pojavljuju odozdo kad uđu u ekran (u grupama, sa malim zakašnjenjem).
   Poziva se UNUTAR useGSAP, pa se sve samo očisti pri napuštanju stranice. */
export function revealOnScroll(root, selector = ".pr-rv") {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const els = gsap.utils.toArray(selector, root);
    gsap.set(els, { autoAlpha: 0, y: 40 });
    ScrollTrigger.batch(els, {
      start: "top 88%",
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.09,
          overwrite: true,
        }),
    });
  });
  return mm;
}

export { gsap, ScrollTrigger, useGSAP };
