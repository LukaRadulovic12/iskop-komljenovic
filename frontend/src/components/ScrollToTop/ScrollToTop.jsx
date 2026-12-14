import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

/* ------------------------------------------------------------
   Pri svakoj promeni stranice vraća prikaz na vrh.
   Ako link ima #sidro (npr. "/#kontakt"), ide na tu sekciju.
   ------------------------------------------------------------ */
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useLayoutEffect(() => {
    if (hash) {
      // sačekaj da se stranica iscrta (stranice se učitavaju lenjo)
      let tries = 0;
      const id = setInterval(() => {
        const el = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (el || ++tries > 20) {
          clearInterval(id);
          el?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
      return () => clearInterval(id);
    }
    // "instant" da ne bi išlo klizanjem kroz celu staru stranicu
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    return undefined;
  }, [pathname, hash]);

  return null;
}

export default ScrollToTop;
