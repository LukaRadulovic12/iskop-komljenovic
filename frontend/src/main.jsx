import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import Root from "./Root.jsx";

// Fotografije koje još nisu ubačene u public/images/ — umesto pokvarene ikonice
// i alt teksta prikazuje se samo podloga kartice. Kad dodaš sliku, sama se pojavi.
document.addEventListener(
  "error",
  (e) => {
    const img = e.target;
    if (img instanceof HTMLImageElement) img.setAttribute("data-missing", "");
  },
  true,
);

const container = document.getElementById("root");
const tree = (
  <BrowserRouter>
    <Root />
  </BrowserRouter>
);

// Posle builda u #root je već HTML stranice (prerender) — React ga samo „oživi“.
// U npm run dev je #root prazan, pa se crta od nule.
if (container.hasChildNodes()) hydrateRoot(container, tree);
else createRoot(container).render(tree);
