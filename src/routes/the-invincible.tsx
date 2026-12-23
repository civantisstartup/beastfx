import { createFileRoute } from "@tanstack/react-router";

import { NotFound } from "@/components/frame/NotFound";
import { PageError } from "@/components/frame/PageError";
import { shareMeta } from "@/lib/share";
import { Instincts } from "@/components/scenes/Instincts";
import { OneShot } from "@/components/scenes/OneShot";
import { RobotPage } from "@/components/scenes/RobotPage";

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
      slug="the-invincible"
      intro={{
        metalName: "The Invincible",
        phoneLines: ["The", "Invincible"],
        hook: "One shot at a time.",
        lead: "Gold, on the thirty-minute chart. One position, one stop, one target. Then it waits for the next setup.",
      }}
      scenes={
        <>
          <OneShot />
          <Instincts />
        </>
      }
    />
  );
}
