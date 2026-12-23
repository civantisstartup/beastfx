import { createFileRoute } from "@tanstack/react-router";

import { EmptyPage } from "@/components/frame/EmptyPage";

const title = "The Invincible: gold robot, one trade at a time";
const description =
  "The Invincible trades gold on the thirty-minute chart. One position, one stop, one target. Then it waits for the next setup. Demo on MQL5.";

export const Route = createFileRoute("/the-invincible")({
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
  return <EmptyPage title="The Invincible" world="ember" />;
}
