import { robots } from "@/content/facts";

import type { Point } from "./polyline";

/** The markets of Unstoppable Portfolio, in the order of facts. */
export const MARKETS: readonly string[] = robots.flatMap((r) => ("markets" in r ? [...r.markets] : []));
const N = MARKETS.length;

const clamp = (v: number) => Math.min(Math.max(v, 0), 1);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Each line runs under its name: a share of the height of the field. */
export const rowY = (i: number) => (i + 0.93) / N;
/** Where the lines meet: the row of the middle market. */
export const CENTRE = rowY(Math.floor(N / 2));

export type Rhythm = { freq: number; speed: number; phase: number; amp: number };
/** No two markets move alike. 7, 4 and 3 share nothing with 11, so every value is used once. */
export const rhythmOf = (i: number): Rhythm => ({
  freq: 5 + ((i * 7) % N) * 0.9,
  speed: 0.25 + ((i * 4) % N) * 0.07,
  phase: i * 2.399,
  amp: 0.38 + ((i * 3) % N) * 0.014,
});

export type Conv = {
  /** 0: eleven lines apart. 1: one line. */
  p: number;
  /** How much of the chart frame is drawn. */
  frame: number;
  /** Seconds. */
  t: number;
  phone: boolean;
};

export const frameOf = (phone: boolean) =>
  phone ? { x0: 0.58, x1: 0.94, y0: CENTRE - 0.2, y1: CENTRE + 0.2 } : { x0: 0.6, x1: 0.95, y0: CENTRE - 0.27, y1: CENTRE + 0.27 };

/** The point where the lines have become one. It travels from beyond the right edge towards the centre. */
export const mergeX = (p: number, phone: boolean) => 1.3 - clamp(p) * (1.3 - (phone ? 0.48 : 0.44));
/** How far before that point a line starts to bend. On a phone it starts after the names. */
const bendOf = (phone: boolean) => (phone ? 0.2 : 0.3);

/** Where the lines stop: the right edge, then the right side of the frame. */
export const lineEnd = (c: Conv) => 1 - (1 - frameOf(c.phone).x1) * clamp(c.frame);

/** Height of line i at x, both as shares of the field. */
export function lineY(i: number, x: number, c: Conv): number {
  const r = rhythmOf(i);
  const a = x * r.freq + r.phase + c.t * r.speed;
  const wave = 0.5 * Math.sin(a) + 0.26 * Math.sin(2.3 * a + 1.7 * r.phase) + 0.15 * Math.sin(5.1 * a + 0.5 * r.phase) + 0.09 * Math.sin(11.7 * a + r.phase);
  // flat under its name, alive after it
  const from = c.phone ? 0.24 : 0.1;
  const own = rowY(i) + (r.amp / N) * smooth(from, from + 0.2, x) * wave;
  const f = frameOf(c.phone);
  // inside the frame the single line is a chart
  const chart = 0.55 * Math.sin(x * 38 + c.t * 0.6) + 0.3 * Math.sin(x * 83 + 1 + c.t * 0.9) + 0.15 * Math.sin(x * 17 - c.t * 0.4);
  const one = CENTRE + (f.y1 - f.y0) * 0.3 * clamp(c.frame) * smooth(f.x0, f.x0 + 0.08, x) * chart;
  return own + (one - own) * smooth(mergeX(c.p, c.phone) - bendOf(c.phone), mergeX(c.p, c.phone), x);
}

/** A point of light that runs along line i at the line's own pace: [x, y] as shares of the field. */
export function sparkAt(i: number, c: Conv): [number, number] {
  const r = rhythmOf(i);
  const x = ((c.t * r.speed * 0.16 + r.phase * 0.37) % 1) * lineEnd(c);
  return [x, lineY(i, x, c)];
}

/** Line i in a box of 1000 by 1000, from x = "from" (a share of the width) to where the lines stop. */
export function linePoints(i: number, c: Conv, from = 0, samples = 96): Point[] {
  const end = lineEnd(c);
  const out: Point[] = [];
  for (let s = 0; s <= samples; s++) {
    const x = from + ((end - from) * s) / samples;
    out.push([x * 1000, lineY(i, x, c) * 1000]);
  }
  return out;
}

/** The chart frame, drawn by the line from the point where it enters. */
export function framePoints(phone: boolean): Point[] {
  const f = frameOf(phone);
  const pts: Point[] = [[f.x0, CENTRE], [f.x0, f.y0], [f.x1, f.y0], [f.x1, f.y1], [f.x0, f.y1], [f.x0, CENTRE]];
  return pts.map(([x, y]) => [x * 1000, y * 1000]);
}
