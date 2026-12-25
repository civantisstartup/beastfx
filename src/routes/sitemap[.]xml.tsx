import { createFileRoute } from "@tanstack/react-router";
import { LANGS, htmlLang, withLang } from "@/lib/beast/languages";
import { SITE_ORIGIN } from "@/lib/share";

/** Public pages at the published address; no fabricated modification dates. */
const PATHS = [
  "/",
  "/my-ai-gold",
  "/the-invincible",
  "/unstoppable-portfolio",
  "/live",
  "/risk",
  "/terms",
  "/privacy",
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PATHS.flatMap((p) => LANGS.map((l) => `  <url><loc>${SITE_ORIGIN}${withLang(l.code, p)}</loc>${LANGS.map((a) => `<xhtml:link rel="alternate" hreflang="${htmlLang(a.code)}" href="${SITE_ORIGIN}${withLang(a.code, p)}"/>`).join("")}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${p}"/></url>`)).join("\n")}
</urlset>`;
        return new Response(xml, { headers: { "Content-Type": "application/xml" } });
      },
    },
  },
});
