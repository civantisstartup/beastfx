import { createFileRoute } from "@tanstack/react-router";

import { ClientField } from "@/components/frame/ClientField";
import { TextPage } from "@/components/frame/TextPage";

const title = "Privacy: Beast FX";
const description =
  "Privacy on the Beast FX website: browser preferences, external links and live data from MQL5, loaded only when you choose to load it.";

export const Route = createFileRoute("/privacy")({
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

const SECTIONS = [
  {
    title: "Who is responsible",
    body: (
      <>
        <ClientField label="Legal entity" />
        <ClientField label="Address" />
        <ClientField label="Contact for privacy requests" />
      </>
    ),
  },
  {
    title: "What this site keeps in your browser",
    body: "One choice: motion on or off, when you use the switch in the footer. It stays in your browser.",
  },
  {
    title: "Live data from MQL5",
    body: "The live widget of an account loads from MQL5 only after you press “Load live data from MQL5”. Until then, MQL5 receives nothing from this site about you.",
  },
  {
    title: "Hosting, logs and your rights",
    body: <ClientField label="Hosting provider, server logs, retention and rights" />,
  },
];

function Page() {
  return <TextPage title="Privacy" sections={SECTIONS} />;
}
