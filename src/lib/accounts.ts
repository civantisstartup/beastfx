import { accounts, asOf, isFresh, notice, robots } from "@/content/facts";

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

/** Performance figures older than 14 days hide themselves. */
export const figuresFresh = () => isFresh(asOf);

/** The holiday notice removes itself after its date. */
export const noticeShown = (now: number) => now <= Date.parse(`${notice.until}T23:59:59Z`);

type AccountLike = (typeof accounts)[number];

/** "42 of 57": trades won, computed from the number of trades and the share won. */
export const wonOf = (a: AccountLike) => `${Math.round((a.trades * a.won) / 100)} of ${a.trades}`;

export const SORTS = ["age", "growth", "drawdown"] as const;
export type Sort = (typeof SORTS)[number];

/** Oldest first, highest growth first, or deepest drawdown first. */
export function sortAccounts(list: AccountLike[], sort: Sort): AccountLike[] {
  const by: Record<Sort, (a: AccountLike, b: AccountLike) => number> = {
    age: (a, b) => a.first.localeCompare(b.first),
    growth: (a, b) => b.growth - a.growth,
    drawdown: (a, b) => b.drawdown - a.drawdown,
  };
  return [...list].sort(by[sort]);
}

/** How many times larger the average win is than the average loss. */
export const winToLoss = (a: AccountLike) => a.avgWin / Math.abs(a.avgLoss);
