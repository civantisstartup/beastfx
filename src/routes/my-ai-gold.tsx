import { createFileRoute } from "@tanstack/react-router";

import { NotFound } from "@/components/frame/NotFound";
import { PageError } from "@/components/frame/PageError";
import { shareMeta } from "@/lib/share";
import { FiveGates } from "@/components/scenes/FiveGates";
import { GoldBite } from "@/components/scenes/GoldBite";
import { GoldGuard } from "@/components/scenes/GoldGuard";
import { GoldHunt } from "@/components/scenes/GoldHunt";
import { GoldWall } from "@/components/scenes/GoldWall";
import { RobotPage } from "@/components/scenes/RobotPage";
import { StudyExam } from "@/components/scenes/StudyExam";
import { Versions } from "@/components/scenes/Versions";

const title = "My AI Gold: gold trading robot for MetaTrader";
const description =
  "My AI Gold hunts one thing: gold, on the one-hour chart. Ten strategies, seven risk levels, and limits that you set. Free demo on MQL5.";

export const Route = createFileRoute("/my-ai-gold")({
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
      slug="my-ai-gold"
      intro={{
        metalName: "My AI Gold",
        phoneLines: ["My AI", "Gold"],
        hook: "Hunts one thing.",
        lead: "Gold, on the one-hour chart. Ten strategies, seven risk levels, and limits that you set.",
      }}
      scenes={
        <>
          <GoldWall />
          <FiveGates />
          <GoldHunt />
          <GoldBite />
          <GoldGuard />
        </>
      }
      afterLive={<StudyExam />}
      beforeEnd={<Versions />}
    />
  );
}
