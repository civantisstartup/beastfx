import { presets } from "@/content/facts";

import { usd } from "./format";

const last = presets.length - 1;
const span = (from: number, to: number, i: number) => +(from + ((to - from) * i) / last).toFixed(4);

/** What the eye does at each risk level: from a squint to a wide, burning stare. */
export const biteOf = (i: number) => ({ open: span(0.42, 1, i), pupil: span(0.04, 0.95, i), power: span(0.55, 1.3, i) });

/** On the last level the iris turns to ember. */
export const isLastBite = (i: number) => i === last;

/** "Trades 0.01 lot for every": the step of the preset. */
export const biteStep = (i: number) => usd(presets[i].step);

/** "Position size", compared with the first preset. */
export function biteSize(i: number): string {
  if (i === 0) return "The smallest";
  const times = presets[0].step / presets[i].step;
  return `${Number.isInteger(times) ? times : times.toFixed(1)} times ${presets[0].name}`;
}
