import { type CandleOptions, GUARD, halve } from "./beast/candles";

/** Where the dashed limit sits, as a share of the stage height. */
export const GUARD_LIMIT = 0.8;
/** Where in the scroll the last candle closes on the limit, and the eye shuts. */
export const GUARD_TOUCH = 0.62;
/** Where in the scroll the first candle starts. */
export const GUARD_FROM = 0.04;

/** Height of an account value on the stage: 0 is the limit. */
export const guardY = (phone: boolean) => (v: number) =>
  GUARD_LIMIT - (v / 250) * (phone ? 0.46 : 0.52);

/** Drawdown Guard: the account in candles, across the whole stage. */
export const guardCandles = (phone: boolean): CandleOptions => ({
  series: phone ? halve(GUARD) : GUARD,
  world: "#f2b544",
  x: [0, 1],
  y: guardY(phone),
});
