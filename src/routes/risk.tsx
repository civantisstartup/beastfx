import { createFileRoute } from "@tanstack/react-router";

import { EmptyPage } from "@/components/frame/EmptyPage";

const title = "Risk: Beast FX";
const description =
  "Trading gold, forex and CFDs is risky and you can lose all of your capital. Past results do not predict future results. Read the risks.";

export const Route = createFileRoute("/risk")({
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
  return <EmptyPage title="Risk" />;
}
