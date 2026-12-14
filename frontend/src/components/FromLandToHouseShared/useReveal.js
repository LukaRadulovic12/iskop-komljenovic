import { useEffect, useRef } from "react";

/* Dodaje atribut data-in svim .flh-reveal elementima u kontejneru kad uđu u ekran.
   Namerno atribut, a ne klasa: React prepisuje className kad se stanje promeni
   (npr. is-current u procesu) i obrisao bi dodatu klasu, pa bi element nestao. */
export default function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const els = root.matches(".flh-reveal")
      ? [root, ...root.querySelectorAll(".flh-reveal")]
      : [...root.querySelectorAll(".flh-reveal")];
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
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return ref;
}
