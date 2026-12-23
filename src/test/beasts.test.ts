import { describe, expect, it } from "vitest";

import { robots } from "@/content/facts";
import { type Conv, CENTRE, lineY, MARKETS, rhythmOf, rowY } from "@/lib/converge";
import { SHOT, SHOT_PRICE, shotTo } from "@/lib/shot";

describe("The Invincible, one shot", () => {
  it("draws the stop at twice the distance of the target", () => {
    const target = SHOT.entryY - SHOT.targetY;
    const stop = SHOT.stopY - SHOT.entryY;
    expect(target).toBeGreaterThan(0);
    expect(stop).toBe(2 * target);
  });

  it("goes in at the entry, holds without reaching the stop, and touches the target only at the end", () => {
    expect(SHOT_PRICE).toContainEqual([SHOT.entryX, SHOT.entryY]);
    for (const [, y] of SHOT_PRICE) expect(y).toBeLessThan(SHOT.stopY);
    for (const [, y] of SHOT_PRICE.slice(0, -1)) expect(y).toBeGreaterThan(SHOT.targetY);
    expect(shotTo(1).at(-1)).toEqual([SHOT.endX, SHOT.targetY]);
  });
});

describe("Unstoppable, convergence", () => {
  const apart: Conv = { p: 0, frame: 0, t: 1.7, phone: false };
  const one: Conv = { p: 1, frame: 1, t: 1.7, phone: false };

  it("has the eleven markets of the facts, in their order", () => {
    expect(MARKETS).toHaveLength(11);
    expect(MARKETS).toEqual(robots[2].markets);
  });

  it("gives each market its own row and its own rhythm", () => {
    const ids = MARKETS.map((_, i) => i);
    expect(new Set(ids.map((i) => lineY(i, 0, apart).toFixed(4))).size).toBe(11);
    ids.forEach((i) => expect(lineY(i, 0, apart)).toBeCloseTo(rowY(i), 6));
    for (const key of ["freq", "speed", "amp"] as const)
      expect(new Set(ids.map((i) => rhythmOf(i)[key].toFixed(4))).size).toBe(11);
  });

  it("keeps the lines apart at first, and makes them one at the end", () => {
    for (const phone of [false, true]) {
      const far = MARKETS.map((_, i) => lineY(i, 0.9, { ...apart, phone }));
      expect(Math.max(...far) - Math.min(...far)).toBeGreaterThan(0.7);
      for (const x of [0.5, 0.62, 0.8]) {
        const ys = MARKETS.map((_, i) => lineY(i, x, { ...one, phone }));
        expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(1e-9);
      }
      expect(lineY(0, 0.5, { ...one, phone })).toBeCloseTo(CENTRE, 6);
    }
  });
});

describe("the names cast in gold", () => {
  it("gives each robot its alloy, its lines and its shapes", async () => {
    const { CAST, WIDE_RATIO } = await import("@/lib/cast");
    const { robots } = await import("@/content/facts");
    expect(robots.map((r) => r.metal)).toEqual(["yellow", "rose", "white"]);
    expect(WIDE_RATIO).toBe(7.2);
    expect(CAST["my-ai-gold"]).toEqual({
      wide: ["MY AI GOLD"],
      phone: ["MY AI", "GOLD"],
      phoneRatio: 1.95,
    });
    expect(CAST["the-invincible"]).toEqual({
      wide: ["THE INVINCIBLE"],
      phone: ["THE", "INVINCIBLE"],
      phoneRatio: 2.9,
    });
    expect(CAST["unstoppable-portfolio"]).toEqual({
      wide: ["UNSTOPPABLE"],
      phone: ["UNSTOP", "PABLE"],
      phoneRatio: 2.35,
    });
  });
});
