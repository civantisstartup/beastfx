import { useCopy, signedNumber } from "@/lib/localized";
import { winningMonthsOf } from "@/content/facts";
import { Translated } from "@/components/frame/Translated";
import { type CSSProperties, useEffect, useRef, useState } from "react";

import { type Account, monthsOf } from "@/content/facts";
import { barScale, signed, winningMonths } from "@/lib/accounts";
import { play } from "@/lib/score";

/**
 * The month bars. A gain is a lit bar in the world colour. A loss is an unlit bar hanging under the line:
 * no hover, no comment. An account with no trade yet is a single closed line of light. "tally" adds how many months were won.
 */
export function MonthBars({
  account,
  calm,
  tally = false,
}: {
  account: Account;
  calm: boolean;
  tally?: boolean;
}) {
  const { t, f } = useCopy();
  const month = (i: number) => f.monthShort(((+account.first.slice(5) - 1 + i) % 12) + 1);
  const tallyText = () =>
    t(
      winningMonthsOf(account) === 1
        ? "{won} winning month out of {months}."
        : "{won} winning months out of {months}.",
      { won: f.number(winningMonthsOf(account)), months: f.number(account.months.length) },
    );
  const root = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const months = monthsOf(account);
  const scale = barScale(account.months);
  const lit = scale.bars.filter((b) => b.up).length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setSeen(true),
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // lit bars rise from left to right, 70ms apart, then the unlit ones drop
  let up = 0;
  let down = 0;
  const delays = scale.bars.map((bar) => (bar.up ? up++ * 70 : lit * 70 + 700 + down++ * 70));
  const notes = scale.bars.map((bar, i) => `${delays[i]}:${bar.size}:${bar.up ? 1 : 0}`).join(" ");

  // each month is heard as it rises, at the same time as its bar
  useEffect(() => {
    if (!seen || calm || !notes) return undefined;
    const all = notes.split(" ");
    const timers = all.map((note, i) => {
      const [delay, size, lift] = note.split(":").map(Number);
      const pan = all.length > 1 ? (i / (all.length - 1)) * 2 - 1 : 0;
      return window.setTimeout(() => play((s) => s.bar(size ?? 0, lift === 1, pan)), delay);
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [seen, calm, notes]);

  if (!months.length) {
    return (
      <div ref={root} className="bars bars-none">
        <span className="bars-rest" />
      </div>
    );
  }

  return (
    <div ref={root} className={`bars ${seen ? "is-in" : ""} ${calm ? "is-calm" : ""}`}>
      <p className="sr-only-text">
        {t("Monthly growth in percent: {list}.", {
          list: months
            .map((_, i) => `${month(i)} ${signedNumber(account.months[i], f)}`)
            .join(", "),
        })}
      </p>
      <ol
        className="bars-plot"
        style={{ "--zero": `${scale.zero * 100}%` } as CSSProperties}
        aria-hidden="true"
      >
        {scale.bars.map((bar, i) => {
          const delay = delays[i];
          return (
            <li
              key={months[i].m + i}
              className={bar.up ? "bar is-lit" : "bar"}
              style={{ "--size": `${bar.size * 100}%`, "--delay": `${delay}ms` } as CSSProperties}
            >
              <span className="bar-box" />
              <span className="bar-value">{signedNumber(bar.value, f)}</span>
            </li>
          );
        })}
      </ol>
      <ol className="bars-months t-small ash" aria-hidden="true">
        <Translated>
          {months.map(({ m }, i) => (
            <li key={m + i}>{month(i)}</li>
          ))}
        </Translated>
      </ol>
      <p className="t-small ash">
        <Translated>Month by month, in %.</Translated>
        {tally ? ` ${tallyText()}` : ""}
      </p>
    </div>
  );
}
