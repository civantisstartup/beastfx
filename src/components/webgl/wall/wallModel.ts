import { patterns } from "@/content/facts";

/** The three sizes of the library: every scale, then the ones the Updated Logic keeps, then the best. */
export const WALL_STAGES = [patterns.original, patterns.updated, patterns.best] as const;

/** 713 is 31 x 23. On a phone the wall stands up. */
export const wallGrid = (phone: boolean) => (phone ? { cols: 23, rows: 31 } : { cols: 31, rows: 23 });

/** Read by the renderer every frame. s: 0 = every scale, 1 = the Updated Logic, 2 = Best Patterns Only. */
export type WallControl = { s: number };

function mulberry(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fixed random order: the scale of rank n is the n-th to stay. */
export function wallRanks(total: number, seed = 713): Uint16Array {
  const rand = mulberry(seed);
  const order = Array.from({ length: total }, (_, i) => i);
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const ranks = new Uint16Array(total);
  order.forEach((scale, rank) => (ranks[scale] = rank));
  return ranks;
}

const smooth = (x: number) => {
  const t = Math.min(Math.max(x, 0), 1);
  return t * t * (3 - 2 * t);
};

/** 1 while a scale is on the wall, 0 once it has sunk into the dark. They go in random order. */
export function aliveAt(rank: number, s: number): number {
  const [all, kept, best] = WALL_STAGES;
  if (rank < best) return 1;
  if (rank < kept) return 1 - smooth((s - 1 - ((rank - best) / (kept - best)) * 0.8) / 0.2);
  return 1 - smooth((s - ((rank - kept) / (all - kept)) * 0.8) / 0.2);
}

export const countAlive = (ranks: Uint16Array, s: number) => ranks.reduce((n, rank) => n + (aliveAt(rank, s) > 0.5 ? 1 : 0), 0);

type Phase = "gap" | "sweep" | "flash" | "open" | "hold" | "close";

/**
 * What every scale does. Original Logic: a line of light reads the list from the top and one scale opens.
 * The two others: every scale left lights up at once, and only the closest one opens.
 */
export function createWallModel(cols: number, rows: number) {
  const total = cols * rows;
  const ranks = wallRanks(total);
  const rand = mulberry(31);
  /** r alive, g light, b open, a one random value per scale */
  const data = new Uint8Array(total * 4);
  for (let i = 0; i < total; i++) data[i * 4 + 3] = Math.floor(rand() * 256);
  let phase: Phase = "gap";
  let wait = 0.6;
  let stage = -1;
  let target = -1;
  let pos = -1;
  let trail = 0;
  let flash = 0;
  let open = 0;

  function pick(s: number) {
    for (let tries = 0; tries < 400; tries++) {
      const i = Math.floor((0.2 + 0.65 * Math.random()) * total);
      const col = i % cols;
      if (col > 1 && col < cols - 2 && aliveAt(ranks[i], s) > 0.99) return i;
    }
    return ranks.indexOf(0);
  }

  function step(dt: number, s: number, still: boolean) {
    const near = Math.round(s);
    const settled = Math.abs(s - near) < 0.02;
    if (!settled || near !== stage) {
      stage = settled ? near : -1;
      phase = "gap";
      wait = 0.45;
    }
    if (still) {
      target = Math.floor(rows * 0.42) * cols + Math.floor(cols * 0.66);
      open = 1;
      trail = 0;
      flash = 0;
    } else {
      if (phase !== "open" && phase !== "hold") open = Math.max(0, open - dt / 0.4);
      if (phase !== "sweep") trail = Math.max(0, trail - dt / 0.6);
      flash = Math.max(0, flash - dt / 0.6);
      if (stage >= 0) {
        if (phase === "gap") {
          wait -= dt;
          if (wait <= 0 && open <= 0) {
            target = pick(s);
            if (stage === 0) {
              phase = "sweep";
              pos = 0;
              trail = 1;
            } else {
              phase = "flash";
              flash = 1;
              wait = 0.5;
            }
          }
        } else if (phase === "sweep") {
          pos += dt * 330;
          if (pos >= target) {
            pos = target;
            phase = "open";
          }
        } else if (phase === "flash") {
          wait -= dt;
          if (wait <= 0) phase = "open";
        } else if (phase === "open") {
          open = Math.min(1, open + dt / 0.5);
          if (open >= 1) {
            phase = "hold";
            wait = stage === 0 ? 1.3 : 1.7;
          }
        } else if (phase === "hold") {
          wait -= dt;
          if (wait <= 0) phase = "close";
        } else {
          phase = "gap";
          wait = 0.7;
        }
      }
    }
    let alive = 0;
    for (let i = 0; i < total; i++) {
      const a = aliveAt(ranks[i], s);
      if (a > 0.5) alive++;
      const swept = trail > 0 && i <= pos ? Math.exp(-(pos - i) / 20) * trail : 0;
      data[i * 4] = a * 255;
      data[i * 4 + 1] = Math.min(1, Math.max(swept, flash * flash * 0.85 * a)) * 255;
      data[i * 4 + 2] = i === target ? open * 255 : 0;
    }
    return { alive, col: target % cols, row: Math.floor(target / cols), open: target < 0 ? 0 : open };
  }

  return { data, step };
}
