import { createFileRoute } from "@tanstack/react-router";

import { ClientField } from "@/components/frame/ClientField";
import { TextPage } from "@/components/frame/TextPage";

const title = "Privacy: Beast FX";
const description =
  "Privacy on the Beast FX website: the two choices it keeps in your browser, and its links to MQL5, which open the MQL5 website and its own rules.";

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
    body: "Two choices: motion on or off, when you use the switch in the footer, and sound on or off, when you use the sound button. They stay in your browser.",
  },
  {
    title: "Links to MQL5",
    body: "This site loads nothing from MQL5. Its links open the MQL5 website, which has its own rules.",
  },
  {
    title: "Hosting, logs and your rights",
    body: <ClientField label="Hosting provider, server logs, retention and rights" />,
  },
];

function Page() {
  return <TextPage title="Privacy" sections={SECTIONS} />;
}
