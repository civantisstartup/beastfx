import { presets } from "@/content/facts";

const last = presets.length - 1;

/** Heartbeats per minute at each risk level: resting on the first, racing on the last. */
export const REST_BPM = 52;
export const TOP_BPM = 132;
export const bpmOf = (level: number) =>
  Math.round(REST_BPM + ((TOP_BPM - REST_BPM) * Math.min(Math.max(level, 0), last)) / last);

/** Seconds from one beat to the next. */
export const beatGap = (level: number) => 60 / bpmOf(level);
