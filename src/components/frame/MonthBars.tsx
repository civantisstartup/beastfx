import { type CSSProperties, useEffect, useRef, useState } from "react";

import { type Account, monthsOf } from "@/content/facts";
import { barScale, signed } from "@/lib/accounts";

/**
 * The month bars. A gain is a lit bar in the world colour. A loss is an unlit bar hanging under the line:
 * no hover, no comment. An account with no trade yet is a single closed line of light.
 */
export function MonthBars({ account, calm }: { account: Account; calm: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const months = monthsOf(account);
  const scale = barScale(account.months);
  const lit = scale.bars.filter((b) => b.up).length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setSeen(true), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!months.length) {
    return (
      <div ref={root} className="bars bars-none">
        <span className="bars-rest" />
      </div>
    );
  }

  let up = 0;
  let down = 0;
  return (
    <div ref={root} className={`bars ${seen ? "is-in" : ""} ${calm ? "is-calm" : ""}`}>
      <p className="sr-only-text">
        Monthly growth in percent: {months.map(({ m }, i) => `${m} ${signed(account.months[i])}`).join(", ")}.
      </p>
      <ol className="bars-plot" style={{ "--zero": `${scale.zero * 100}%` } as CSSProperties} aria-hidden="true">
        {scale.bars.map((bar, i) => {
          // lit bars rise from left to right, 70ms apart, then the unlit ones drop
          const delay = bar.up ? up++ * 70 : lit * 70 + 700 + down++ * 70;
          return (
            <li key={months[i].m + i} className={bar.up ? "bar is-lit" : "bar"} style={{ "--size": `${bar.size * 100}%`, "--delay": `${delay}ms` } as CSSProperties}>
              <span className="bar-box" />
              <span className="bar-value">{signed(bar.value)}</span>
            </li>
          );
        })}
      </ol>
      <ol className="bars-months t-small ash" aria-hidden="true">
        {months.map(({ m }, i) => (
          <li key={m + i}>{m}</li>
        ))}
      </ol>
      <p className="t-small ash">Month by month, in %.</p>
    </div>
  );
}
