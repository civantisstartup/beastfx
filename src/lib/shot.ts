import { cutAtX, type Point } from "./polyline";

/** The Invincible: the stop is drawn twice as far from the entry as the target (brief, chapter 5). */
export const STOP_RATIO = 2;
const TARGET = 130;

/** One trade, in a box of 1000 by 1000. y grows downwards, so the target sits above the entry. */
export const SHOT = {
  entryX: 300,
  entryY: 340,
  target: TARGET,
  stop: TARGET * STOP_RATIO,
  targetY: 340 - TARGET,
  stopY: 340 + TARGET * STOP_RATIO,
  endX: 900,
};

/** The price: it comes in from the left, goes in at the entry, hesitates, then touches the target. */
export const SHOT_PRICE: Point[] = [
  [0, 372], [50, 360], [95, 378], [150, 352], [200, 366], [250, 346], [SHOT.entryX, SHOT.entryY],
  [345, 322], [390, 350], [430, 388], [480, 410], [525, 376], [570, 418], [615, 392], [660, 356],
  [700, 330], [740, 344], [790, 290], [835, 262], [865, 272], [SHOT.endX, SHOT.targetY],
];

/** Share of the journey at which it goes in. */
export const SHOT_ENTRY_AT = SHOT.entryX / SHOT.endX;

/** The price line up to a share of its journey. */
export const shotTo = (share: number): Point[] => cutAtX(SHOT_PRICE, share * SHOT.endX);
