/** Five gates, twelve sparks. Eleven die on the way: 3 at the first gate, then 2, 3, 2 and 1. One goes through. */
export const GATES = 5;
/** The gate where each spark dies, in launch order. null: it passes all five. The last one launched is the one. */
export const SPARKS: (number | null)[] = [0, 1, 0, 2, 3, 0, 2, 1, 4, 2, 3, null];

/** Along the path, 0 to 1: where each gate stands, and where the surviving spark becomes a candle. */
export const gateAt = (g: number) => 0.14 + g * 0.15;
export const CANDLE_AT = 0.9;

const GAP = 0.066;
const TRIP = 0.22;
/** When spark k is launched, as a share of the scroll. */
export const launchAt = (k: number) => k * GAP;
/** When spark k reaches a place on the path. */
const reachAt = (k: number, place: number) => launchAt(k) + (place / CANDLE_AT) * TRIP;
/** When the one spark has become a candle. */
export const CANDLE_FROM = reachAt(SPARKS.length - 1, CANDLE_AT);

export type Spark = { at: number; light: number; dead: boolean };

/** Where spark k is at a share p of the scroll, and how bright. A dead spark fades where it died. */
export function sparkAt(k: number, p: number): Spark {
  const dies = SPARKS[k];
  const end = dies === null ? CANDLE_AT : gateAt(dies);
  const run = ((p - launchAt(k)) / TRIP) * CANDLE_AT;
  if (run <= 0) return { at: 0, light: 0, dead: false };
  if (run < end) return { at: run, light: 1, dead: false };
  const since = (run - end) / CANDLE_AT;
  return { at: end, light: dies === null ? 1 : Math.max(0, 1 - since * 9), dead: dies !== null };
}

/** How open gate g is at p: it opens while a spark passes, and stays shut when one dies in front of it. */
export function gateOpen(g: number, p: number): number {
  let open = 0;
  SPARKS.forEach((dies, k) => {
    if (dies !== null && dies <= g) return;
    const d = (p - reachAt(k, gateAt(g))) / 0.03;
    if (d > -0.4 && d < 1.6) open = Math.max(open, 1 - Math.abs(d - 0.3) / 1.3);
  });
  return Math.max(0, open);
}

/** How many sparks have passed all five gates at p. */
export const passed = (p: number) => SPARKS.filter((dies, k) => dies === null && sparkAt(k, p).at > gateAt(GATES - 1)).length;
