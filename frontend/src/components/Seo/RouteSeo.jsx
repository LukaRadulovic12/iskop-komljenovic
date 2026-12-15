import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SITE_URL, NOT_FOUND, pageFor, pageUrl, businessJsonLd } from "../../data/seo";

/* ------------------------------------------------------------
   Menja <title>, opis, canonical i Open Graph tagove pri svakoj
   promeni stranice. Tekstovi su u src/data/seo.js.
   (Pri buildu iste vrednosti se upisuju i u HTML svake stranice —
   vidi vite.config.js — pa ih vide i roboti koji ne pokreću JS.)
   ------------------------------------------------------------ */

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function RouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = pageFor(pathname);
    const { title, description } = page ?? NOT_FOUND;
    const url = page ? pageUrl(page.path) : `${SITE_URL}${pathname}`;

    document.title = title;
    setMeta("name", "description", description);
    setMeta("name", "robots", page ? "index, follow" : "noindex, follow");
    setLink("canonical", url);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
  }, [pathname]);

  // podaci o firmi — jednom, za ceo sajt
  useEffect(() => {
    if (document.getElementById("ld-firma")) return;
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.id = "ld-firma";
    s.textContent = JSON.stringify(
      businessJsonLd(),
    );
    document.head.appendChild(s);
  }, []);

  return null;
}

export default RouteSeo;
