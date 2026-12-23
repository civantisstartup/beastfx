import { strategies, type Strategy } from "@/content/facts";

/** facts.ts: 10 pips = $1 on the gold price. */
const PIPS = 10;
const dollars = (pips: number) => pips / PIPS;

/** The tallest target and the deepest stop of the ten strategies: one scale for every drawing. */
export const TRADE_SPAN = {
  up: Math.max(...strategies.map((s) => dollars(s.target ?? 0))),
  down: Math.max(...strategies.map((s) => dollars(s.stop ?? 0))),
};

export type Trade = {
  /** false when target and stop follow volatility: no fixed value, they breathe. */
  fixed: boolean;
  /** Dollars on the gold price. For a breathing trade, the height it breathes around. */
  target: number;
  stop: number;
  /** Price in dollars above the entry, step after step, up to the target. */
  price: number[];
  /** The trailing stop under each step, null until it starts. Empty when there is none. */
  trail: (number | null)[];
};

const CLIMB = [0, 0.22, 0.12, 0.4, 0.3, 0.58, 0.5, 0.8, 0.7, 1];

export function tradeOf(s: Strategy): Trade {
  const fixed = s.target !== null && s.stop !== null;
  const target = dollars(s.target ?? 300);
  const stop = dollars(s.stop ?? 400);
  const price = CLIMB.map((f) => f * target);
  const m = s.trailing?.match(/From (\d+) pips, (\d+) behind/);
  // "Original trailing" gives no distances: it is drawn from the first step, half a target behind
  const from = m ? dollars(+m[1]) : 0.2 * target;
  const gap = m ? dollars(+m[2]) : 0.5 * target;
  let level: number | null = null;
  const trail = s.trailing
    ? price.map((p) => {
        if (p >= from) level = Math.max(level ?? -stop, p - gap);
        return level;
      })
    : [];
  return { fixed, target, stop, price, trail };
}

/** The row "Ends when". */
export function endsWhen(s: Strategy): string {
  if (s.target === null || s.stop === null) return "Target and stop follow gold’s volatility, with a cap on the stop";
  return `Gold moves $${dollars(s.target)} the right way, or $${dollars(s.stop)} the wrong way`;
}
