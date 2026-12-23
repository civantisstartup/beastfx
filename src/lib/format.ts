import { asOf, longDate, robots } from "@/content/facts";

export type Robot = (typeof robots)[number];
export type RobotSlug = Robot["slug"];

export const robotOf = (slug: RobotSlug): Robot => robots.find((r) => r.slug === slug) ?? robots[0];

/** $899.95, $3,000, $250: cents only when there are some. */
export const usd = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

/** The small line of the offer block, built from facts. No rating when there is none. */
export function offerLine(robot: Robot): string {
  const rated = robot.rating === null ? "" : `Rated ${robot.rating} out of 5 from ${robot.reviews} reviews, `;
  const demos = `${robot.demoDownloads.toLocaleString("en-US")} demos downloaded.`;
  return `${usd(robot.price)}, or ${usd(robot.rentYear)} for one year. ${rated ? rated + demos : demos} MQL5, ${longDate(asOf)}.`;
}
