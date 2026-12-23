import { accounts, bestMonthOf, notice, robots, strongest, winningMonthsOf, winRatioOf } from "@/content/facts";

/** +55.55, −9.39, 0: the digits of facts, a real minus sign, nothing rounded. */
export const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v)}`;
export const percent = (v: number) => `${signed(v)}%`;

/** The nine accounts, robot by robot, in the order of facts. */
export const accountGroups = () => robots.map((robot) => ({ robot, accounts: accounts.filter((a) => a.robot === robot.slug) }));

/** The month bars never cover less than 30 points, so a quiet account looks quiet. */
export const MIN_SPAN = 30;

export type BarScale = {
  /** Points covered from top to bottom. */
  span: number;
  /** Where the zero line sits, as a share of the height, from the top. */
  zero: number;
  /** up: a gain, lit. Otherwise a loss, unlit, hanging under the line. size: a share of the height. */
  bars: { value: number; up: boolean; size: number }[];
};

export function barScale(values: number[]): BarScale {
  const top = Math.max(0, ...values);
  const bottom = Math.min(0, ...values);
  const used = top - bottom;
  const span = Math.max(MIN_SPAN, used);
  return { span, zero: (top + (span - used) / 2) / span, bars: values.map((value) => ({ value, up: value >= 0, size: Math.abs(value) / span })) };
}

/** The holiday notice removes itself after its date. */
export const noticeShown = (now: number) => now <= Date.parse(`${notice.until}T23:59:59Z`);

type AccountLike = (typeof accounts)[number];

/** "42 of 57": trades won, computed from the number of trades and the share won. */
export const wonOf = (a: AccountLike) => `${Math.round((a.trades * a.won) / 100)} of ${a.trades}`;

export const SORTS = ["age", "growth", "drawdown"] as const;
export type Sort = (typeof SORTS)[number];

/**
 * Oldest first, highest growth first, or deepest drawdown first. Until the visitor chooses, the strongest account
 * of each robot comes first, then the others by age.
 */
export function sortAccounts(list: AccountLike[], sort?: Sort): AccountLike[] {
  if (!sort) {
    const first = new Set(robots.map((r) => strongest(r.slug).id));
    return [...list].sort((a, b) => Number(first.has(b.id)) - Number(first.has(a.id)) || a.first.localeCompare(b.first));
  }
  const by: Record<Sort, (a: AccountLike, b: AccountLike) => number> = {
    age: (a, b) => a.first.localeCompare(b.first),
    growth: (a, b) => b.growth - a.growth,
    drawdown: (a, b) => b.drawdown - a.drawdown,
  };
  return [...list].sort(by[sort]);
}

/** How many times larger the average win is than the average loss. */
export const winToLoss = (a: AccountLike) => a.avgWin / Math.abs(a.avgLoss);

/** One figure with the small line under it. */
export type Figure = { label: string; value: string; under: string };

/** "+72.09%", with "August 2026" under it. */
export function bestMonthFigure(a: AccountLike): Figure {
  const best = bestMonthOf(a);
  return { label: "Best month", value: percent(best.value), under: best.name };
}

/**
 * The fourth figure. A robot that wins most of its trades shows them: "83%", "103 of 124". Unstoppable Portfolio
 * wins fewer than half and lives on the size of its wins: "1.5 times", "the average loss".
 */
export const fourthFigure = (a: AccountLike): Figure =>
  a.robot === "unstoppable-portfolio"
    ? { label: "Average win", value: `${winRatioOf(a)} times`, under: "the average loss" }
    : { label: "Trades won", value: `${Math.round(a.won)}%`, under: wonOf(a) };

/** "6 winning months out of 7." */
export const winningMonths = (a: AccountLike) => {
  const won = winningMonthsOf(a);
  return `${won} winning month${won === 1 ? "" : "s"} out of ${a.months.length}.`;
};
