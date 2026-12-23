import type { RobotSlug } from "./format";

/** The shape of the canvas on a computer, width over height. */
export const WIDE_RATIO = 7.2;

/** How each name is cast in gold: one line on a computer, two on a phone, and the shape of the phone canvas. */
export const CAST: Record<
  RobotSlug,
  { wide: [string]; phone: [string, string]; phoneRatio: number }
> = {
  "my-ai-gold": { wide: ["MY AI GOLD"], phone: ["MY AI", "GOLD"], phoneRatio: 1.95 },
  "the-invincible": { wide: ["THE INVINCIBLE"], phone: ["THE", "INVINCIBLE"], phoneRatio: 2.9 },
  "unstoppable-portfolio": { wide: ["UNSTOPPABLE"], phone: ["UNSTOP", "PABLE"], phoneRatio: 2.35 },
};

/** The name a robot goes by where its full name does not fit. */
export const SHORT_NAME: Partial<Record<RobotSlug, string>> = { "unstoppable-portfolio": "Unstoppable" };
