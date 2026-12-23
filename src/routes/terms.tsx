import { createFileRoute } from "@tanstack/react-router";

import { EmptyPage } from "@/components/frame/EmptyPage";

const title = "Terms: Beast FX";
const description =
  "Terms of the Beast FX website. Beast FX sells software through MQL5. It does not manage money and does not give investment advice.";

export const Route = createFileRoute("/terms")({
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
  return <EmptyPage title="Terms" />;
}
