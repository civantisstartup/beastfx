import { localizedOffer } from "@/lib/localized";
import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { Link } from "@tanstack/react-router";

import { offerLine, robotOf, type RobotSlug } from "@/lib/format";

/** The offer: the free demo first, one second link, then price, rating and demos with their date. No checkout. */
export function OfferBlock({ slug, second }: { slug: RobotSlug; second: "how" | "buy" }) {
  const { t, f, lang } = useCopy();
  const robot = robotOf(slug);
  return (
    <div className="offer">
      <div className="offer-actions">
        <a className="pill pill-gold" href={robot.url} target="_blank" rel="noopener noreferrer">
          <Translated>Try the free demo</Translated>
        </a>
        {second === "how" ? (
          <Link className="link offer-second" to={`/${robot.slug}` as const}>
            <Translated>See how it works</Translated>
          </Link>
        ) : (
          <a
            className="link offer-second"
            href={robot.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Translated>Buy or rent on MQL5</Translated>
          </a>
        )}
      </div>
      <p className="t-small ash">{localizedOffer(robot, t, f)}</p>
    </div>
  );
}
