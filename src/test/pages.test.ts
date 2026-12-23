import { describe, expect, it } from "vitest";

import { accounts, robots } from "@/content/facts";
import { sortAccounts, winToLoss, wonOf } from "@/lib/accounts";
import { CANDLE_FROM, GATES, gateAt, gateOpen, passed, SPARKS, sparkAt } from "@/lib/gates";
import { specsOf } from "@/lib/specs";

describe("the five gates", () => {
  it("launches twelve sparks and kills eleven: 3, 2, 3, 2 and 1", () => {
    expect(SPARKS).toHaveLength(12);
    expect(Array.from({ length: GATES }, (_, g) => SPARKS.filter((d) => d === g).length)).toEqual([3, 2, 3, 2, 1]);
  });

  it("lets exactly one spark through all five", () => {
    expect(SPARKS.filter((d) => d === null)).toHaveLength(1);
    for (let p = 0; p <= 1.0001; p += 0.005) expect(passed(p)).toBeLessThanOrEqual(1);
    expect(passed(0)).toBe(0);
    expect(passed(1)).toBe(1);
    expect(CANDLE_FROM).toBeLessThan(1);
    SPARKS.forEach((dies, k) => {
      const end = sparkAt(k, 1);
      if (dies === null) expect(end.light).toBe(1);
      else expect([end.at, end.light, end.dead]).toEqual([gateAt(dies), 0, true]);
    });
  });

  it("opens a gate only for a spark that passes it", () => {
    // nothing dies after the last gate except the one that passes: it opens once
    let opened = 0;
    let was = false;
    for (let p = 0; p <= 1; p += 0.002) {
      const now = gateOpen(GATES - 1, p) > 0.5;
      if (now && !was) opened++;
      was = now;
    }
    expect(opened).toBe(1);
  });
});

describe("/live and the specs", () => {
  it("counts the trades won from the facts", () => {
    expect(wonOf(accounts[0])).toBe("42 of 57");
  });

  it("sorts by growth, by drawdown and by age", () => {
    expect(sortAccounts(accounts, "growth")[0].growth).toBe(421.48);
    expect(sortAccounts(accounts, "drawdown")[0].drawdown).toBe(76.3);
    expect(sortAccounts(accounts, "age")[0].first).toBe("2026-05");
    expect(sortAccounts(accounts, "age")).toHaveLength(9);
  });

  it("finds average wins 1.5 to 2.3 times larger than average losses on Unstoppable", () => {
    const ratios = accounts.filter((a) => a.robot === "unstoppable-portfolio").map(winToLoss);
    expect(Math.min(...ratios).toFixed(1)).toBe("1.5");
    expect(Math.max(...ratios).toFixed(1)).toBe("2.3");
  });

  it("writes price, time and version from the facts", () => {
    const rows = new Map(specsOf(robots[0]));
    expect(rows.get("Price")).toBe("$899.95, or $499.95 for one year. 15 activations. For MetaTrader 4: $499.95.");
    expect(rows.get("Give it time")).toBe("Judge it over 3 to 4 months, not over a week.");
    expect(rows.get("Version")).toBe("3.0, 15 December 2026");
    expect(new Map(specsOf(robots[2])).get("Give it time")).toBe("Judge it over 6 to 12 months, not over a week.");
  });
});
