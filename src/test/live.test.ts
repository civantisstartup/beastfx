import { describe, expect, it } from "vitest";

import { accounts, bestMonthOf, longDate, notice, robots, sinceOf, strongest, winningMonthsOf } from "@/content/facts";
import { accountGroups, barScale, bestMonthFigure, fourthFigure, MIN_SPAN, noticeShown, percent, signed, sortAccounts, winningMonths } from "@/lib/accounts";
import { lid, lidAt } from "@/lib/lid";

describe("the live accounts", () => {
  it("holds nine accounts, grouped by robot: four, two, three", () => {
    const groups = accountGroups();
    expect(groups.map((g) => g.accounts.length)).toEqual([4, 2, 3]);
    expect(groups.flatMap((g) => g.accounts)).toHaveLength(9);
  });

  it("opens on the strongest account of the site: the highest growth among those whose drawdown stayed under 50%", () => {
    const a = strongest();
    expect(a.id).toBe(2396871);
    expect(sinceOf(a)).toBe("June 2026");
    expect(percent(a.growth)).toBe("+173.93%");
    expect(`${a.drawdown}%`).toBe("41.6%");
    expect(`${a.trades} trades, started with $${a.start}. Read on MQL5 on ${longDate(a.read)}.`).toBe(
      "124 trades, started with $300. Read on MQL5 on 22 December 2026.",
    );
  });

  it("shows for each robot its strongest account, its best month, its fourth figure and its winning months", () => {
    const shown = robots.map((r) => {
      const a = strongest(r.slug);
      const best = bestMonthFigure(a);
      const fourth = fourthFigure(a);
      return [a.id, percent(a.growth), `${a.drawdown}%`, `${best.value}, ${best.under}`, `${fourth.label}: ${fourth.value}, ${fourth.under}`, winningMonths(a)];
    });
    expect(shown).toEqual([
      [2397617, "+41.75%", "32.6%", "+54.05%, October 2026", "Trades won: 75%, 40 of 53", "3 winning months out of 4."],
      [2396871, "+173.93%", "41.6%", "+72.09%, August 2026", "Trades won: 83%, 103 of 124", "6 winning months out of 7."],
      [2385993, "+55.55%", "15.4%", "+25.97%, September 2026", "Average win: 1.5 times, the average loss", "4 winning months out of 5."],
    ]);
    expect(bestMonthOf(strongest()).name).toBe("August 2026");
    expect(winningMonthsOf(strongest())).toBe(6);
  });

  it("never lets an account whose drawdown passed 50% stand for a robot, whatever its growth", () => {
    expect(accounts.find((a) => a.id === 2389616)?.growth).toBe(421.48);
    expect(strongest("my-ai-gold").id).not.toBe(2389616);
  });

  it("lists on /live the strongest account of each robot first, then the others by age, until a sort is chosen", () => {
    const groups = accountGroups().map((g) => sortAccounts(g.accounts).map((a) => a.id));
    expect(groups).toEqual([
      [2397617, 2389616, 2390451, 2404605],
      [2396871, 2397761],
      [2385993, 2401030, 2401032],
    ]);
    expect(sortAccounts(accounts, "age")[0]?.id).toBe(2389616);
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
