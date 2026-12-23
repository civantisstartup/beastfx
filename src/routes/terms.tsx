import { createFileRoute } from "@tanstack/react-router";

import { ClientField } from "@/components/frame/ClientField";
import { TextPage } from "@/components/frame/TextPage";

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

const SECTIONS = [
  {
    title: "Who runs this site",
    body: (
      <>
        <ClientField label="Legal entity" />
        <ClientField label="Address" />
        <ClientField label="Contact" />
      </>
    ),
  },
  { title: "What is sold, and where", body: "Beast FX sells software through MQL5. Nothing is sold on this site: every buy or demo button opens the product page on MQL5." },
  { title: "Terms of use", body: <ClientField label="Terms of use of this site" /> },
  { title: "Trademarks", body: "MetaTrader and MQL5 are trademarks of MetaQuotes Ltd, which is not affiliated with Beast FX." },
];

function Page() {
  return <TextPage title="Terms" sections={SECTIONS} />;
}
