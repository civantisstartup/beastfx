import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import type { CSSProperties } from "react";

import type { Strategy } from "@/content/facts";
import { TRADE_SPAN, tradeOf } from "@/lib/trade";

/** One scale for all ten: the tallest target and the deepest stop fill 88% of the height. */
const UNIT = 88 / (TRADE_SPAN.up + TRADE_SPAN.down);
const ENTRY = 6 + TRADE_SPAN.up * UNIT;
const X0 = 5;
const X1 = 78;

const steps = (values: (number | null)[]) => {
  let d = "";
  values.forEach((v, i) => {
    if (v === null) return;
    const x = X0 + ((X1 - X0) * i) / (values.length - 1);
    const y = (ENTRY - v * UNIT).toFixed(2);
    d += d ? `H${x.toFixed(2)}V${y}` : `M${x.toFixed(2)} ${y}`;
  });
  return d && `${d}H${X1 + 7}`;
};

/** One trade drawn to scale: entry, target zone lit, stop zone unlit, the price climbing in steps. */
export function TradeDrawing({ strategy }: { strategy: Strategy }) {
  const { t, f } = useCopy();
  const trade = tradeOf(strategy);
  const trail = steps(trade.trail);
  const style = {
    "--entry": `${ENTRY}%`,
    "--target": `${trade.target * UNIT}%`,
    "--stop": `${trade.stop * UNIT}%`,
  } as CSSProperties;
  return (
    <div
      className={`trade ${trade.fixed ? "" : "is-breathing"}`}
      style={style}
      data-target={trade.fixed ? trade.target : "breathing"}
      aria-hidden="true"
    >
      <div className="trade-zone trade-target">
        <span className="t-small">
          {trade.fixed ? t("Target {amount}", { amount: f.money(trade.target) }) : t("Target")}
        </span>
      </div>
      <div className="trade-zone trade-stop">
        <span className="t-small">
          {trade.fixed ? t("Stop {amount}", { amount: f.money(trade.stop) }) : t("Stop")}
        </span>
      </div>
      <div className="trade-entry">
        <span className="t-small">
          <Translated>Entry</Translated>
        </span>
      </div>
      <svg className="trade-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
        {trail ? <path key={`t${strategy.n}`} className="trade-trail" d={trail} /> : null}
        <path key={`p${strategy.n}`} className="trade-price" d={steps(trade.price)} />
      </svg>
    </div>
  );
}
