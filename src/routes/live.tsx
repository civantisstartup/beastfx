import { createFileRoute } from "@tanstack/react-router";

import { EmptyPage } from "@/components/frame/EmptyPage";

const title = "Beast FX live accounts, month by month";
const description =
  "Nine live accounts, three robots, different risk levels. MQL5 keeps the score, trade by trade and month by month. Open any of them.";

export const Route = createFileRoute("/live")({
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
  return <EmptyPage title="On the record." />;
}
