import { StrictMode } from "react";
import App from "./App.jsx";
import Navigation from "./components/navigation/Navigation.jsx";
import RouteSeo from "./components/Seo/RouteSeo.jsx";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop.jsx";

// Isto stablo na serveru (prerender pri buildu) i u pregledaču (hydrateRoot).
// Ruter se dodaje spolja: BrowserRouter u main.jsx, StaticRouter u entry-server.jsx.
export default function Root() {
  return (
    <StrictMode>
      <ScrollToTop />
      <RouteSeo />
      <Navigation />
      <App />
    </StrictMode>
  );
}
