import { useLanguage, type T, type Lang, formats } from "./beast/languages";
const NAMES = [
  "Beast FX",
  "Vitalii Kosov",
  "My AI Gold",
  "The Invincible",
  "Unstoppable Portfolio",
  "Unstoppable",
  "Most Wanted",
  "My AI Gold 3.0",
  "Original Logic",
  "Modified Logic",
  "Updated Logic",
  "Best Patterns Only",
  "Drawdown Guard",
  "PROP",
  "MQL5",
  "MetaTrader",
  "Telegram",
  "MetaTrader 5",
  "MetaTrader 4",
];
export const protectedCopy = (s: string) =>
  NAMES.includes(s) ||
  (s !== "AI" && /^(?:[A-Z][A-Z0-9]{1,10}(?:, H1)?|\d{2}|[^\s]+@[^\s]+)$/.test(s)) ||
  /^(StockBench:|LiveTradeBench:|TradeTrap:|LLM Trading Agents Earn Beta)/.test(s);
export type F = ReturnType<typeof formats>;
const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );
export function copyDate(s: string, f: F): string {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (iso)
    return f
      .date(+iso[1], +iso[2], +iso[3])
      .replace(
        /(\d+)\u00a0(January|February|March|April|May|June|July|August|September|October|November|December) /,
        "$1 $2 ",
      );
  const date = /^(\d+) (\w+) (\d{4})$/.exec(s);
  if (date && MONTHS.includes(date[2]))
    return copyDate(
      `${date[3]}-${String(MONTHS.indexOf(date[2]) + 1).padStart(2, "0")}-${String(date[1]).padStart(2, "0")}`,
      f,
    );
  const month = /^(\w+) (\d{4})$/.exec(s);
  if (month && MONTHS.includes(month[1])) return f.month(+month[2], MONTHS.indexOf(month[1]) + 1);
  return s;
}
export function localizedText(s: string, t: T, f: F, lang: Lang): string {
  if (!s.trim() || protectedCopy(s)) return s;
  const amount = /^\$([\d,.]+) or (more|less)$/.exec(s);
  if (amount)
    return t(`{amount} or ${amount[2]}`, { amount: f.money(+amount[1].replace(/,/g, "")) });
  const range = /^(\d{4}) to (\d{4})$/.exec(s);
  if (range) return t("{from} to {to}", { from: range[1], to: range[2] });
  const date = copyDate(s, f);
  if (date !== s) return date;
  if (/^\d{4}$/.test(s)) return s;
  if (/^\$[\d,.]+$/.test(s)) return f.money(+s.slice(1).replace(/,/g, ""), s.includes(".") ? 2 : 0);
  return t(s);
}
/** Protect product/market names before handing a sentence to the supplied translator. */
export function useCopy() {
  const { t: raw, f, lang } = useLanguage();
  const t: T = (s, vars) => (vars ? raw(s, vars) : localizedText(s, raw, f, lang));
  return { t, f, lang };
}

export const digitsOf = (n: number) =>
  Math.min(6, (String(Math.abs(n)).split(".")[1] ?? "").length);
export const signedNumber = (n: number, f: F) => `${n > 0 ? "+" : ""}${f.number(n, digitsOf(n))}`;
import {
  type Account,
  type Strategy,
  asOf,
  bestMonthOf,
  presets,
  winRatioOf,
} from "@/content/facts";
import type { Robot } from "./format";
export const accountName = (a: Account, t: T) =>
  a.name === a.broker
    ? a.broker
    : `${a.name
        .split(", ")
        .map((n) => (protectedCopy(n) ? n : t(n)))
        .join(", ")}, ${a.broker}`;
export const accountSince = (a: Account, f: F) => f.month(+a.first.slice(0, 4), +a.first.slice(5));
export const accountWon = (a: Account, t: T, f: F) =>
  t("{n} of {total}", {
    n: f.number(Math.round((a.trades * a.won) / 100)),
    total: f.number(a.trades),
  });
export function accountNote(a: Account, t: T, f: F) {
  return [
    a.note ? t(a.note) : "",
    a.equity < a.balance * 0.99
      ? t("Open trades included, the account stood at {amount}.", {
          amount: f.money(a.equity, moneyDigits(a.equity)),
        })
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}
export function accountFigures(a: Account, t: T, f: F) {
  const best = bestMonthOf(a),
    [before, after] = t("{x} times the average loss", { x: "|" }).split("|"),
    value = f.number(winRatioOf(a), digitsOf(winRatioOf(a)));
  const english = after === " times the average loss";
  return [
    {
      label: t("Best month"),
      value: f.percent(best.value, digitsOf(best.value), true),
      under: copyDate(best.name, f),
    },
    a.robot === "unstoppable-portfolio"
      ? {
          label: t("Average win"),
          value: english ? `${value} times` : value,
          under: english ? "the average loss" : `${before ?? ""}${after ?? ""}`.trim(),
        }
      : { label: t("Trades won"), value: f.percent(Math.round(a.won)), under: accountWon(a, t, f) },
  ];
}
export function localizedOffer(r: Robot, t: T, f: F) {
  const price = t("{price}, or {year} for one year.", {
    price: f.money(r.price, moneyDigits(r.price)),
    year: f.money(r.rentYear, moneyDigits(r.rentYear)),
  });
  const rating =
    r.rating === null
      ? t("{demos} demos downloaded.", { demos: f.number(r.demoDownloads) })
      : t("Rated {stars} out of 5 from {reviews} reviews, {demos} demos downloaded.", {
          stars: f.number(r.rating, digitsOf(r.rating)),
          reviews: f.number(r.reviews),
          demos: f.number(r.demoDownloads),
        });
  return `${price} ${rating} MQL5, ${copyDate(asOf, f)}.`;
}
export function localizedEnd(s: Strategy, t: T, f: F) {
  return s.target === null || s.stop === null
    ? t("Target and stop follow gold’s volatility, with a cap on the stop")
    : t("Gold moves {win} the right way, or {loss} the wrong way", {
        win: f.money(s.target / 10),
        loss: f.money(s.stop / 10),
      });
}
export function localizedBite(i: number, t: T, f: F) {
  const times = presets[0].step / presets[i].step;
  return i === 0
    ? t("The smallest")
    : t("{x} times {preset}", {
        x: f.number(times, Number.isInteger(times) ? 0 : 1),
        preset: presets[0].name,
      });
}

export function localizedSpecs(r: Robot, t: T, f: F): [string, string][] {
  return [
    [
      t("Market"),
      r.slug === "unstoppable-portfolio"
        ? t("{n} markets", { n: f.number(r.markets.length) })
        : t(r.market),
    ],
    [t("Timeframe"), protectedCopy(r.timeframe) ? r.timeframe : t(r.timeframe)],
    [t("Platform"), protectedCopy(r.platforms) ? r.platforms : t(r.platforms)],
    ...r.rows.map(([label, text]): [string, string] => [t(label), t(text)]),
    ...r.deposit.map(([label, text]): [string, string] => [
      t(`Deposit, ${label.toLowerCase()}`),
      t(text),
    ]),
    [t("Give it time"), t(`Judge it over ${r.judge}, not over a week.`)],
    [
      t("Price"),
      t("{price}, or {year} for one year. 15 activations.", {
        price: f.money(r.price, moneyDigits(r.price)),
        year: f.money(r.rentYear, moneyDigits(r.rentYear)),
      }) +
        ("mt4" in r
          ? " " +
            t("For MetaTrader 4: {price}.", {
              price: f.money(r.mt4.price, moneyDigits(r.mt4.price)),
            })
          : ""),
    ],
    [t("Version"), `${r.version}, ${copyDate(r.updated, f)}`],
  ];
}

export const moneyDigits = (n: number) => (Number.isInteger(n) ? 0 : 2);
