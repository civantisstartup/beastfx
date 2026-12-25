import { headText } from "@/lib/headText";
import { createFileRoute } from "@tanstack/react-router";

import { TextPage } from "@/components/frame/TextPage";

const title = "Risk: Beast FX";
const description =
  "Trading gold, forex and CFDs is risky and you can lose all of your capital. Past results do not predict future results. Read the risks.";

export const Route = createFileRoute("/risk")({
  head: ({ matches }) => ({
    ...headText(matches, title, description),
    meta: [
      ...headText(matches, title, description).meta,
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

const SECTIONS = [
  {
    title: "Leverage",
    body: "Gold, forex and CFDs are traded with leverage. Leverage makes gains and losses larger than the money you put into a trade. A small move against you can cost a large part of your account.",
  },
  {
    title: "You can lose all of your capital",
    body: "You can lose all of the money in your trading account. Only trade with money you can afford to lose.",
  },
  {
    title: "Past results",
    body: "Past results do not predict future results. The live accounts shown on this site are real, and they include losing months. Simulated results are not real trading.",
  },
  {
    title: "Differences between brokers",
    body: "Results differ from one broker to another: spreads, execution, swaps and trading hours are not the same. Your results will not match the accounts shown on this site.",
  },
  {
    title: "Software faults and connection loss",
    body: "A trading robot is software, and software can contain faults. It does not trade while MetaTrader is closed, while the computer or VPS is off, or while the connection to the broker is lost. Check it regularly.",
  },
  {
    title: "No personal advice",
    body: "Beast FX sells software through MQL5. It does not manage money and does not give investment advice. Nothing on this site takes your own situation into account. The decision to trade, and how much to risk, is yours.",
  },
];

function Page() {
  return (
    <TextPage
      title="Risk"
      lead="Trading gold, forex and CFDs is risky and you can lose all of your capital. Past results do not predict future results."
      sections={SECTIONS}
    />
  );
}
