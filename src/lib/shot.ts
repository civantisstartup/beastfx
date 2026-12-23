import { type CandleOptions, halve, SHOT } from "./beast/candles";

/** The Invincible: the stop is drawn twice as far from the entry as the target (brief, chapter 5). */
export const STOP_RATIO = 2;
const TARGET = 0.19;

/** One trade, in shares of the stage. Heights are counted from the top, so the target sits above the entry. */
export const SHOT_AT = {
  entryX: 0.3,
  entryY: 0.33,
  target: TARGET,
  stop: TARGET * STOP_RATIO,
  targetY: 0.33 - TARGET,
  stopY: 0.33 + TARGET * STOP_RATIO,
  endX: 0.9,
};

/** Height of a price on the stage: 0 is the entry, +130 the target, −260 the stop. */
export const shotY = (v: number) => SHOT_AT.entryY - (v / 130) * SHOT_AT.target;

/** One shot, in candles. The ones before the entry are dimmer. */
export const shotCandles = (phone: boolean): CandleOptions => ({
  series: phone ? halve(SHOT) : SHOT,
  world: "#ff5a2b",
  x: [0, SHOT_AT.endX],
  past: phone ? 3 : 6,
  y: shotY,
});
