import { Link } from "@tanstack/react-router";

import { offerLine, robotOf, type RobotSlug } from "@/lib/format";

/** The offer: the free demo first, one second link, then price, rating and demos with their date. No checkout. */
export function OfferBlock({ slug, second }: { slug: RobotSlug; second: "how" | "buy" }) {
  const robot = robotOf(slug);
  return (
    <div className="offer">
      <div className="offer-actions">
        <a className="pill pill-gold" href={robot.url} target="_blank" rel="noopener noreferrer">
          Try the free demo
        </a>
        {second === "how" ? (
          <Link className="link offer-second" to={`/${robot.slug}` as const}>
            See how it works
          </Link>
        ) : (
          <a className="link offer-second" href={robot.url} target="_blank" rel="noopener noreferrer">
            Buy or rent on MQL5
          </a>
        )}
      </div>
      <p className="t-small ash">{offerLine(robot)}</p>
    </div>
  );
}
