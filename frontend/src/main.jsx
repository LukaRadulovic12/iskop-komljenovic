import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import Navigation from "./components/navigation/Navigation.jsx";
import RouteSeo from "./components/Seo/RouteSeo.jsx";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop.jsx";
import { BrowserRouter } from "react-router-dom";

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

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <RouteSeo />
      <Navigation />
      <App />
    </BrowserRouter>
  </StrictMode>,
);
