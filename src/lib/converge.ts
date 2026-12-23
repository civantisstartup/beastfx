import { robots } from "@/content/facts";

import { type CandleOptions, HOUR } from "./beast/candles";
import type { RiverOptions } from "./beast/rivers";

/** The markets of Unstoppable Portfolio, in the order of facts. */
export const MARKETS: readonly string[] = robots.flatMap((r) =>
  "markets" in r ? [...r.markets] : [],
);
const VOLT = "#5b97ff";

/** The eleven lines. On a computer they run from left to right; on a phone the picture turns by 90 degrees. */
export const RIVERS: Record<"wide" | "tall", RiverOptions> = {
  wide: {
    count: MARKETS.length,
    world: VOLT,
    vertical: false,
    span: [0.09, 0.84],
    from: 0,
    meet: 0.6,
    out: 0.68,
    cross: 0.455,
  },
  tall: {
    count: MARKETS.length,
    world: VOLT,
    vertical: true,
    span: [0.065, 0.935],
    from: 0.165,
    meet: 0.47,
    out: 0.535,
    cross: 0.5,
  },
};

/** The chart frame, in shares of the stage. */
export const FRAME = {
  wide: { left: 0.68, right: 0.03, top: 0.24, height: 0.43 },
  tall: { left: 0.04, right: 0.04, top: 0.535, height: 0.23 },
};

/** On a phone the names sit in two staggered rows, at these shares of the height. */
export const NAME_ROWS = [0.1, 0.132];

/** The EURUSD chart inside the frame: fourteen candles, the first eleven on a phone. */
export const hourCandles = (phone: boolean): CandleOptions => ({
  series: phone ? HOUR.slice(0, 11) : HOUR,
  world: VOLT,
  x: [0.03, 0.97],
  y: (v) => 0.88 - ((v - 30) / 54) * 0.76,
});
