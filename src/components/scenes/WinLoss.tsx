import { moneyDigits } from "@/lib/localized";
import { useCopy, digitsOf, copyDate } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import type { CSSProperties } from "react";

import { RiskLine } from "@/components/frame/RiskLine";
import { accounts, accountUrl, longDate, robots } from "@/content/facts";
import { usd } from "@/lib/format";

const mine = accounts.filter((a) => a.robot === "unstoppable-portfolio");
const setup = robots[2].rows.find(([label]) => label === "Setup")?.[1];
const LENS = "M0 50 Q 25 0 50 50 Q 25 100 0 50 Z";

/** /unstoppable-portfolio: for each account, average win and average loss as two lenses drawn to the same scale. */
export function WinLoss() {
  const { t, f } = useCopy();
  return (
    <>
      <section className="winloss gutter" aria-labelledby="winloss-title">
        <h3 id="winloss-title" className="t-title">
          <Translated>Small losses. Bigger wins.</Translated>
        </h3>
        <ul className="winloss-list">
          <Translated>
            {mine.map((a) => {
              const loss = Math.abs(a.avgLoss);
              return (
                <li key={a.id}>
                  <div className="winloss-pair" aria-hidden="true">
                    <svg
                      viewBox="0 0 50 100"
                      preserveAspectRatio="none"
                      className="winloss-win"
                      style={{ "--h": 1 } as CSSProperties}
                    >
                      <path d={LENS} />
                    </svg>
                    <svg
                      viewBox="0 0 50 100"
                      preserveAspectRatio="none"
                      className="winloss-loss"
                      style={{ "--h": loss / a.avgWin } as CSSProperties}
                    >
                      <path d={LENS} />
                    </svg>
                  </div>
                  <dl className="facts">
                    <div>
                      <dt className="t-small ash">
                        <Translated>Average win</Translated>
                      </dt>
                      <dd className="t-data">{f.money(a.avgWin, moneyDigits(a.avgWin))}</dd>
                    </div>
                    <div>
                      <dt className="t-small ash">
                        <Translated>Average loss</Translated>
                      </dt>
                      <dd className="t-data">{f.money(loss, moneyDigits(loss))}</dd>
                    </div>
                  </dl>
                  <p className="t-small ash">
                    {a.name}.{" "}
                    <a
                      className="link"
                      href={accountUrl(a.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Translated>Open the live account</Translated>
                    </a>
                  </p>
                </li>
              );
            })}
          </Translated>
        </ul>
        <p className="t-lead winloss-text">
          <Translated>
            It wins fewer than half of its trades. It does not need more: so far, its average win is
            1.5 to 2.3 times its average loss.
          </Translated>
        </p>
        <p className="t-small ash">
          {t("Read on MQL5 on {date}.", { date: copyDate(mine[0].read, f) })}
        </p>
        <RiskLine />
      </section>
      <section className="onechart gutter" aria-labelledby="onechart-title">
        <h3 id="onechart-title" className="t-title">
          <Translated>Runs from one chart</Translated>
        </h3>
        <p className="t-lead">
          <Translated>{setup}</Translated>
        </p>
      </section>
    </>
  );
}
