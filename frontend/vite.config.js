import fs from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { imagetools } from "vite-imagetools";
import { PAGES, SITE_URL, SITE_NAME, OG_IMAGE, businessJsonLd } from "./src/data/seo.js";

/* ------------------------------------------------------------
   SEO pri buildu (npm run build):
   - dist/<putanja>/index.html za svaku stranicu iz src/data/seo.js,
     sa pravim <title>, opisom, canonical i Open Graph tagovima.
     Google, Viber, Facebook i AI pretraživači tako vide tačan naslov
     i bez pokretanja JavaScript-a.
   - dist/sitemap.xml i dist/robots.txt
   - dist/404.html (za hosting koji ga podržava)
   Tekst stranica (<body>) u te fajlove upisuje scripts/prerender.mjs,
   poslednji korak npm run build.
   ------------------------------------------------------------ */

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function headFor({ title, description, url, noindex }) {
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="${noindex ? "noindex, follow" : "index, follow"}" />`,
    url ? `<link rel="canonical" href="${url}" />` : "",
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="sr_RS" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    url ? `<meta property="og:url" content="${url}" />` : "",
    `<meta property="og:image" content="${SITE_URL}${OG_IMAGE}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json" id="ld-firma">${JSON.stringify(businessJsonLd()).replace(/</g, "\\u003c")}</script>`,
  ]
    .filter(Boolean)
    .join("\n    ");
}

function seoPages() {
  let outDir = "dist";
  let ssr = false;
  return {
    name: "seo-pages",
    apply: "build",
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir);
      ssr = Boolean(c.build.ssr);
    },
    closeBundle() {
      if (ssr) return; // serverski build (dist-ssr) nema index.html
      const template = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      // izbaci podrazumevani <title> i opis iz index.html, ubaci ih po stranici
      const base = template
        .replace(/<title>[\s\S]*?<\/title>\s*/, "")
        .replace(/<meta\s+name="description"[\s\S]*?\/>\s*/, "");
      const render = (meta) => base.replace("</head>", `  ${headFor(meta)}\n  </head>`);

      for (const p of PAGES) {
        const url = `${SITE_URL}${p.path}`;
        const html = render({ ...p, url });
        const dir = path.join(outDir, p.path);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), html);
      }

      fs.writeFileSync(
        path.join(outDir, "404.html"),
        render({
          title: `Stranica nije pronađena | ${SITE_NAME}`,
          description: "Ova stranica ne postoji.",
          noindex: true,
        }),
      );

      const today = new Date().toISOString().slice(0, 10);
      const sitemap = [
        `<?xml version="1.0" encoding="UTF-8"?>`,
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
        ...PAGES.map(
          (p) =>
            `  <url><loc>${SITE_URL}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority.toFixed(1)}</priority></url>`,
        ),
        `</urlset>`,
        "",
      ].join("\n");
      fs.writeFileSync(path.join(outDir, "sitemap.xml"), sitemap);

      fs.writeFileSync(
        path.join(outDir, "robots.txt"),
        `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
      );
    },
  };
}

/* npm run preview: /kontakt vraća dist/kontakt/index.html (kao Hostinger),
   a ne naslovnu stranu — inače se HTML stranice i React ne poklapaju.
   Nepostojeća putanja dobija dist/404.html. */
function previewPageDirs() {
  return {
    name: "preview-page-dirs",
    configurePreviewServer(server) {
      const outDir = path.resolve(server.config.root, server.config.build.outDir);
      server.middlewares.use((req, _res, next) => {
        const [pathname, query = ""] = req.url.split("?");
        if (!path.extname(pathname) && !pathname.endsWith("/")) {
          const file = path.join(outDir, decodeURIComponent(pathname), "index.html");
          if (fs.existsSync(file)) req.url = `${pathname}/${query ? `?${query}` : ""}`;
          else req.url = "/404.html"; // nepostojeća stranica
        }
        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), imagetools(), seoPages(), previewPageDirs()],
});
