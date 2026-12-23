import { createFileRoute } from "@tanstack/react-router";

import { NotFound } from "@/components/frame/NotFound";
import { PageError } from "@/components/frame/PageError";
import { shareMeta } from "@/lib/share";
import { Convergence } from "@/components/scenes/Convergence";
import { RobotPage } from "@/components/scenes/RobotPage";
import { WinLoss } from "@/components/scenes/WinLoss";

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
      ...shareMeta(),
    ],
  }),
  component: Page,
  errorComponent: PageError,
  notFoundComponent: NotFound,
});

function Page() {
  return (
    <RobotPage
      slug="unstoppable-portfolio"
      intro={{
        metalName: "Unstoppable",
        hook: "Eleven markets at once.",
        lead: "Thirteen momentum strategies, run from a single EURUSD chart. No AI, on purpose.",
      }}
      scenes={
        <>
          <Convergence />
          <WinLoss />
        </>
      }
    />
  );
}
