import { describe, expect, it } from "vitest";

import { robots } from "@/content/facts";
import { GUARD, halve, HOUR, SHOT } from "@/lib/beast/candles";
import { lane } from "@/lib/beast/rivers";
import { FRAME, hourCandles, MARKETS, RIVERS } from "@/lib/converge";
import { GUARD_LIMIT, guardCandles } from "@/lib/guard";
import { SHOT_AT, shotCandles, shotY } from "@/lib/shot";

describe("The Invincible, one shot", () => {
  it("draws the stop at twice the distance of the target", () => {
    expect(SHOT_AT.entryX).toBe(0.3);
    expect(SHOT_AT.entryY).toBe(0.33);
    expect(SHOT_AT.targetY).toBeCloseTo(0.14, 9);
    expect(SHOT_AT.stopY).toBeCloseTo(0.71, 9);
    expect(SHOT_AT.stop).toBe(2 * SHOT_AT.target);
  });

  it("goes in where the zones start, holds without reaching the stop, and closes its last candle on the target", () => {
    for (const phone of [false, true]) {
      const o = shotCandles(phone);
      const past = o.past ?? 0;
      // the entry is the close of the last dim candle, at 30% from the left
      expect(o.series[past - 1][3]).toBe(0);
      expect(o.x[0] + (past / o.series.length) * (o.x[1] - o.x[0])).toBeCloseTo(SHOT_AT.entryX, 9);
      expect(o.y(0)).toBe(SHOT_AT.entryY);
      for (const c of o.series) expect(o.y(c[2])).toBeLessThan(SHOT_AT.stopY);
      for (const c of o.series.slice(0, -1)) expect(o.y(c[1])).toBeGreaterThan(SHOT_AT.targetY);
      expect(shotY(o.series[o.series.length - 1][3])).toBeCloseTo(SHOT_AT.targetY, 9);
    }
    expect(shotCandles(false).series).toBe(SHOT);
    expect(shotCandles(true).series).toEqual(halve(SHOT));
  });
});

describe("My AI Gold, the limit", () => {
  it("closes its last candle exactly on the dashed line, and never goes under it", () => {
    for (const phone of [false, true]) {
      const o = guardCandles(phone);
      expect(o.series).toHaveLength(phone ? GUARD.length / 2 : GUARD.length);
      expect(o.y(o.series[o.series.length - 1][3])).toBe(GUARD_LIMIT);
      for (const c of o.series) expect(o.y(c[2])).toBeLessThanOrEqual(GUARD_LIMIT);
    }
    expect(GUARD_LIMIT).toBe(0.8);
  });
});

describe("Unstoppable, convergence", () => {
  it("has the eleven markets of the facts, in their order", () => {
    expect(MARKETS).toHaveLength(11);
    expect(MARKETS).toEqual(robots[2].markets);
  });

  it("gives each market its own line, inside the band the lines share", () => {
    for (const o of [RIVERS.wide, RIVERS.tall]) {
      const lanes = MARKETS.map((_, i) => lane(i, o));
      expect(o.count).toBe(11);
      expect(new Set(lanes.map((v) => v.toFixed(4))).size).toBe(11);
      for (const v of lanes) {
        expect(v).toBeGreaterThan(o.span[0]);
        expect(v).toBeLessThan(o.span[1]);
      }
    }
  });

  it("ends the single line where the chart frame begins, at its middle", () => {
    expect(RIVERS.wide.vertical).toBe(false);
    expect(RIVERS.wide.out).toBe(FRAME.wide.left);
    expect(RIVERS.wide.cross).toBeCloseTo(FRAME.wide.top + FRAME.wide.height / 2, 9);
    // on a phone the picture turns by 90 degrees
    expect(RIVERS.tall.vertical).toBe(true);
    expect(RIVERS.tall.out).toBe(FRAME.tall.top);
    expect(RIVERS.tall.cross).toBe(0.5);
    expect(FRAME.tall.left).toBe(FRAME.tall.right);
  });

  it("draws fourteen candles in the frame, eleven on a phone, all inside it", () => {
    expect(hourCandles(false).series).toBe(HOUR);
    expect(hourCandles(true).series).toEqual(HOUR.slice(0, 11));
    const y = hourCandles(false).y;
    for (const c of HOUR) {
      expect(y(c[1])).toBeGreaterThan(0);
      expect(y(c[2])).toBeLessThan(1);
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

describe("the fall through the eye", () => {
  it("is longer, and one unit is still the same distance of scroll", async () => {
    const f = await import("@/lib/fall");
    expect(f.FALL_SCREENS).toBe(8.6);
    expect(f.FALL_UNITS).toBe(165);
    // the five sentences keep their pace: the last screen belongs to the landing
    expect(f.LINES_AT + f.LINES_UNITS).toBeLessThan(f.LANDED_AT);
    expect(f.FALL_SCREENS / f.FALL_UNITS).toBeCloseTo(5.2 / 100, 3);
  });

  it("keeps the five sentences, word for word, and the dive where it was", async () => {
    const f = await import("@/lib/fall");
    expect(f.FALL_LINES.map((l) => l.text)).toEqual([
      "It doesn’t get tired.",
      "It doesn’t get greedy.",
      "It doesn’t get scared.",
      "It waits.",
      "Then it strikes.",
    ]);
    expect([f.DIVE_AT, f.DIVE_UNITS, f.LINES_AT]).toEqual([11, 24, 36]);
    // the sky is already drawn when the pupil starts to open on it, and the eye stops before the first sentence
    expect(f.SCENE_FROM).toBeLessThan(f.DIVE_AT);
    expect(f.EYE_UNTIL).toBe(f.DIVE_AT + f.DIVE_UNITS);
  });
});
