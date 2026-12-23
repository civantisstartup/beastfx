import { describe, expect, it } from "vitest";

import { accounts, featured, notice, sinceOf } from "@/content/facts";
import { accountGroups, barScale, MIN_SPAN, noticeShown, percent, signed } from "@/lib/accounts";
import { lid, lidAt } from "@/lib/lid";

describe("the live accounts", () => {
  it("holds nine accounts, grouped by robot: four, two, three", () => {
    const groups = accountGroups();
    expect(groups.map((g) => g.accounts.length)).toEqual([4, 2, 3]);
    expect(groups.flatMap((g) => g.accounts)).toHaveLength(9);
  });

  it("opens on the featured account with the figures of the facts", () => {
    const a = accounts.find((x) => x.id === featured.home)!;
    expect(sinceOf(a)).toBe("August 2026");
    expect(percent(a.growth)).toBe("+55.55%");
    expect(`${a.drawdown}%`).toBe("15.4%");
    expect(a.trades).toBe(672);
  });

  it("writes a loss with a real minus sign and never rounds", () => {
    expect(signed(-9.39)).toBe("−9.39");
    expect(signed(122.02)).toBe("+122.02");
    expect(signed(0)).toBe("0");
  });
});

describe("the month bars", () => {
  it("never cover less than 30 points", () => {
    for (const a of accounts) expect(barScale(a.months).span).toBeGreaterThanOrEqual(MIN_SPAN);
    expect(barScale([0.7, 9.88, -5.72]).span).toBe(30);
    expect(barScale([122.02, -75.31]).span).toBeCloseTo(197.33, 2);
  });

  it("light the gains, leave the losses unlit under the line, and keep every bar inside the plot", () => {
    for (const a of accounts) {
      const s = barScale(a.months);
      s.bars.forEach((b) => {
        expect(b.up).toBe(b.value >= 0);
        if (b.up) expect(b.size).toBeLessThanOrEqual(s.zero + 1e-9);
        else expect(b.size).toBeLessThanOrEqual(1 - s.zero + 1e-9);
      });
    }
  });
});

describe("the frame", () => {
  it("shows the holiday notice until its date, then removes it", () => {
    expect(noticeShown(Date.parse(`${notice.until}T12:00:00Z`))).toBe(true);
    expect(noticeShown(Date.parse(`${notice.until}T23:59:59Z`) + 1000)).toBe(false);
  });

  it("opens the lens of the menu from nothing to no clipping at all", () => {
    expect(lidAt(1, 80, 4)).toBe("none");
    expect(lidAt(0, 80, 4)).toMatch(/^polygon\(80\.0% 4\.00%/);
    expect(lid(1)).toBe("none");
  });
});
