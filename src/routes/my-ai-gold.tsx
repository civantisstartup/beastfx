import { createFileRoute } from "@tanstack/react-router";

import { EmptyPage } from "@/components/frame/EmptyPage";

const title = "My AI Gold: gold trading robot for MetaTrader";
const description =
  "My AI Gold hunts one thing: gold, on the one-hour chart. Ten strategies, seven risk levels, and limits that you set. Free demo on MQL5.";

export const Route = createFileRoute("/my-ai-gold")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <EmptyPage title="My AI Gold" world="gold" />;
}
