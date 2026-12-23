import { createFileRoute } from "@tanstack/react-router";

import { NotFound } from "@/components/frame/NotFound";
import { PageError } from "@/components/frame/PageError";
import { shareMeta } from "@/lib/share";
import { LiveBoard } from "@/components/scenes/LiveBoard";
import { type Sort, SORTS } from "@/lib/accounts";
import type { RobotSlug } from "@/lib/format";

const title = "Beast FX live accounts, month by month";
const description =
  "Nine live accounts, three robots, different risk levels. MQL5 keeps the score, trade by trade and month by month. Open any of them.";

const SLUGS: RobotSlug[] = ["my-ai-gold", "the-invincible", "unstoppable-portfolio"];

export const Route = createFileRoute("/live")({
  validateSearch: (search: Record<string, unknown>): { robot?: RobotSlug; sort?: Sort } => {
    const robot = SLUGS.find((s) => s === search["robot"]);
    const sort = SORTS.find((s) => s === search["sort"]);
    // no sort until the visitor chooses one: the strongest account of each robot comes first
    return { ...(robot ? { robot } : {}), ...(sort ? { sort } : {}) };
  },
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
  const { robot, sort } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <LiveBoard
      robot={robot}
      sort={sort}
      onRobot={(next) =>
        void navigate({
          to: ".",
          search: (prev) => ({
            ...(prev.sort ? { sort: prev.sort } : {}),
            ...(next ? { robot: next } : {}),
          }),
          replace: true,
          resetScroll: false,
          viewTransition: false,
        })
      }
      onSort={(next) =>
        void navigate({
          to: ".",
          search: (prev) => ({
            ...(prev.robot ? { robot: prev.robot } : {}),
            sort: next,
          }),
          replace: true,
          resetScroll: false,
          viewTransition: false,
        })
      }
    />
  );
}
