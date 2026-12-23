import { createFileRoute } from "@tanstack/react-router";

import { EmptyPage } from "@/components/frame/EmptyPage";

const title = "Unstoppable Portfolio: 13 strategies, 11 markets";
const description =
  "Unstoppable Portfolio runs thirteen momentum strategies on eleven markets from a single EURUSD chart. No AI, on purpose. Free demo on MQL5.";

export const Route = createFileRoute("/unstoppable-portfolio")({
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
  return <EmptyPage title="Unstoppable Portfolio" world="volt" />;
}
