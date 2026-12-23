import { createFileRoute } from "@tanstack/react-router";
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
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PATHS.map((p) => `  <url><loc>${SITE_ORIGIN}${p}</loc></url>`).join("\n")}
</urlset>`;
        return new Response(xml, { headers: { "Content-Type": "application/xml" } });
      },
    },
  },
});
