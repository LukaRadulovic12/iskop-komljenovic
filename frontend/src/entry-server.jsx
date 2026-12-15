import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import Root from "./Root.jsx";

// Pri buildu (scripts/prerender.mjs): HTML stranice za datu putanju.
// prerender čeka da se učitaju sve lazy() stranice, pa je u HTML-u pravi tekst.
export async function render(url) {
  const { prelude } = await prerenderToNodeStream(
    <StaticRouter location={url}>
      <Root />
    </StaticRouter>,
  );
  let html = "";
  for await (const chunk of prelude) html += chunk;
  return html;
}
