import { describe, expect, it } from "vitest";

import { aliveAt, countAlive, wallGrid, wallRanks } from "@/components/webgl/wall/wallModel";
import { patterns, presets, robots, strategies } from "@/content/facts";
import { biteOf, biteSize, biteStep, isLastBite } from "@/lib/bite";
import { offerLine } from "@/lib/format";
import { endsWhen, tradeOf } from "@/lib/trade";

const strategy = (n: string) => strategies.find((s) => s.n === n)!;

describe("the wall of scales", () => {
  it("has exactly 713 scales, on a desktop and on a phone", () => {
    for (const phone of [false, true]) {
      const { cols, rows } = wallGrid(phone);
      expect(cols * rows).toBe(713);
      expect(cols * rows).toBe(patterns.original);
    }
  });

  it("keeps 713, then 141, then 102", () => {
    const ranks = wallRanks(713);
    expect(new Set(ranks).size).toBe(713);
    expect(countAlive(ranks, 0)).toBe(713);
    expect(countAlive(ranks, 1)).toBe(141);
    expect(countAlive(ranks, 2)).toBe(102);
  });

  it("never brings a scale back once it has sunk", () => {
    const ranks = wallRanks(713);
    for (const rank of ranks) expect(aliveAt(rank, 1.6)).toBeLessThanOrEqual(aliveAt(rank, 0.4));
  });
});

describe("the ten strategies", () => {
  it("says when a fixed trade ends, in dollars on the gold price", () => {
    expect(endsWhen(strategy("05"))).toBe("Gold moves $30 the right way, or $40 the wrong way");
    expect(endsWhen(strategy("06"))).toBe("Gold moves $50 the right way, or $40 the wrong way");
  });

  it("gives no fixed value to the two that follow volatility", () => {
    for (const n of ["03", "07"]) {
      expect(endsWhen(strategy(n))).toBe(
        "Target and stop follow gold’s volatility, with a cap on the stop",
      );
      expect(tradeOf(strategy(n)).fixed).toBe(false);
    }
  });

  it("draws a $50 target taller than a $30 one, and a trailing stop only when there is one", () => {
    expect(tradeOf(strategy("06")).target).toBe(50);
    expect(tradeOf(strategy("05")).target).toBe(30);
    expect(tradeOf(strategy("05")).trail).toEqual([]);
    const trail = tradeOf(strategy("04")).trail;
    expect(trail[0]).toBeNull();
    expect(trail.at(-1)).toBe(18);
  });
});

describe("the risk dial", () => {
  it("opens the eye from a squint to a wide stare", () => {
    expect(biteOf(0)).toEqual({ open: 0.42, pupil: 0.04, power: 0.55 });
    expect(biteOf(presets.length - 1)).toEqual({ open: 1, pupil: 0.95, power: 1.3 });
    expect(isLastBite(6)).toBe(true);
    expect(isLastBite(5)).toBe(false);
  });

  it("gives the step and the position size of each preset", () => {
    expect(presets.map((_, i) => biteStep(i))).toEqual([
      "$3,000",
      "$2,500",
      "$1,500",
      "$1,000",
      "$750",
      "$500",
      "$300",
    ]);
    expect(presets.map((_, i) => biteSize(i))).toEqual([
      "The smallest",
      "1.2 times PROP",
      "2 times PROP",
      "3 times PROP",
      "4 times PROP",
      "6 times PROP",
      "10 times PROP",
    ]);
  });
});

describe("the offer block", () => {
  it("is built from facts, with no rating when there is none", () => {
    expect(offerLine(robots[0])).toBe(
      "$899.95, or $499.95 for one year. Rated 4.47 out of 5 from 37 reviews, 14,441 demos downloaded. MQL5, 22 December 2026.",
    );
    expect(offerLine(robots[2])).toBe(
      "$399, or $299 for one year. 336 demos downloaded. MQL5, 22 December 2026.",
    );
  });
});

describe("the heartbeat of the sound switch", () => {
  it("quickens with every step of the risk dial", async () => {
    const { beatGap, bpmOf, REST_BPM, TOP_BPM } = await import("@/lib/pulse");
    expect(bpmOf(0)).toBe(REST_BPM);
    expect(bpmOf(presets.length - 1)).toBe(TOP_BPM);
    for (let i = 1; i < presets.length; i++) {
      expect(bpmOf(i)).toBeGreaterThan(bpmOf(i - 1));
      expect(beatGap(i)).toBeLessThan(beatGap(i - 1));
    }
  });
});
