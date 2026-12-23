import type { CSSProperties } from "react";

import { RiskLine } from "@/components/frame/RiskLine";
import { accounts, accountUrl, asOf, longDate, robots } from "@/content/facts";
import { usd } from "@/lib/format";
import { useFresh } from "@/lib/fresh";

const mine = accounts.filter((a) => a.robot === "unstoppable-portfolio");
const setup = robots[2].rows.find(([label]) => label === "Setup")?.[1];
const LENS = "M0 50 Q 25 0 50 50 Q 25 100 0 50 Z";

/** /unstoppable-portfolio: for each account, average win and average loss as two lenses drawn to the same scale. */
export function WinLoss() {
  const fresh = useFresh();
  return (
    <>
      <section className="winloss gutter" aria-labelledby="winloss-title">
        <h3 id="winloss-title" className="t-title">
          Small losses. Bigger wins.
        </h3>
        <ul className="winloss-list">
          {mine.map((a) => {
            const loss = Math.abs(a.avgLoss);
            return (
              <li key={a.id}>
                {fresh ? (
                  <>
                    <div className="winloss-pair" aria-hidden="true">
                      <svg viewBox="0 0 50 100" preserveAspectRatio="none" className="winloss-win" style={{ "--h": 1 } as CSSProperties}>
                        <path d={LENS} />
                      </svg>
                      <svg viewBox="0 0 50 100" preserveAspectRatio="none" className="winloss-loss" style={{ "--h": loss / a.avgWin } as CSSProperties}>
                        <path d={LENS} />
                      </svg>
                    </div>
                    <dl className="facts">
                      <div>
                        <dt className="t-small ash">Average win</dt>
                        <dd className="t-data">{usd(a.avgWin)}</dd>
                      </div>
                      <div>
                        <dt className="t-small ash">Average loss</dt>
                        <dd className="t-data">{usd(loss)}</dd>
                      </div>
                    </dl>
                  </>
                ) : null}
                <p className="t-small ash">
                  {a.name}.{" "}
                  <a className="link" href={accountUrl(a.id)} target="_blank" rel="noopener noreferrer">
                    Open the live account
                  </a>
                </p>
              </li>
            );
          })}
        </ul>
        {fresh ? (
          <>
            <p className="t-lead winloss-text">
              It wins fewer than half of its trades. It does not need more: so far, its average win is 1.5 to 2.3 times
              its average loss.
            </p>
            <p className="t-small ash">Read on MQL5 on {longDate(asOf)}.</p>
          </>
        ) : null}
        <RiskLine />
      </section>
      <section className="onechart gutter" aria-labelledby="onechart-title">
        <h3 id="onechart-title" className="t-title">
          Runs from one chart
        </h3>
        <p className="t-lead">{setup}</p>
      </section>
    </>
  );
}
