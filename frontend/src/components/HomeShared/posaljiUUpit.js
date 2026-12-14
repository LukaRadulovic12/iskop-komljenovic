/* Sekcije početne (kalkulator, provera pristupa) mogu da pošalju tekst
   u „Brzi upit“ (HomeQuickQuote, id="kontakt"): upiše se u napomenu
   i stranica se spusti do forme. */
export const UPIT_DOGADJAJ = "hm-upit-dopuna";

export default function posaljiUUpit(tekst, usluga) {
  window.dispatchEvent(new CustomEvent(UPIT_DOGADJAJ, { detail: { tekst, usluga } }));
  const cilj = document.getElementById("kontakt");
  if (cilj) {
    const glatko = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cilj.scrollIntoView({ behavior: glatko ? "smooth" : "auto", block: "start" });
  }
}
