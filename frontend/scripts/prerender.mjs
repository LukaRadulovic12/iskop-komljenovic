/* ------------------------------------------------------------
   Prerender (poslednji korak npm run build):
   u svaki dist/<putanja>/index.html upisuje pravi HTML stranice
   u <div id="root">. Google i AI crawleri (ChatGPT, Claude, Perplexity),
   koji ne pokreću JavaScript, tako vide ceo tekst stranice.
   U pregledaču React taj HTML samo „oživi“ (hydrateRoot u main.jsx).

   Bez Puppeteer-a / headless Chrome-a: stranice crta React u Node-u
   (serverski build iz src/entry-server.jsx → dist-ssr/).
   ------------------------------------------------------------ */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PAGES, withSlash } from "../src/data/seo.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const ssrDir = path.join(root, "dist-ssr");

const { render } = await import(pathToFileURL(path.join(ssrDir, "entry-server.js")).href);

const EMPTY_ROOT = '<div id="root"></div>';

async function fill(file, url) {
  const html = fs.readFileSync(file, "utf8");
  if (!html.includes(EMPTY_ROOT)) throw new Error(`${file}: nema praznog <div id="root">`);
  const body = await render(url);
  fs.writeFileSync(file, html.replace(EMPTY_ROOT, () => `<div id="root">${body}</div>`));
  return body.length;
}

let failed = false;
for (const p of PAGES) {
  const file = path.join(dist, p.path, "index.html");
  try {
    // adresa kao u pregledaču posle preusmerenja: /kontakt/
    const n = await fill(file, withSlash(p.path));
    console.log(`  prerender ${p.path.padEnd(22)} ${(n / 1024).toFixed(1)} kB`);
  } catch (e) {
    failed = true;
    console.error(`  prerender ${p.path} NIJE USPEO:`, e);
  }
}
// 404 stranica (bilo koja nepostojeća putanja daje NotFound)
try {
  await fill(path.join(dist, "404.html"), "/404");
} catch (e) {
  failed = true;
  console.error("  prerender 404.html NIJE USPEO:", e);
}

fs.rmSync(ssrDir, { recursive: true, force: true });
if (failed) process.exit(1);
