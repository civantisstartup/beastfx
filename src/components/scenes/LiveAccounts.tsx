import { useEffect, useState } from "react";

import { LiveWidget } from "@/components/frame/LiveWidget";
import { MonthBars } from "@/components/frame/MonthBars";
import { Quote } from "@/components/frame/Quote";
import { RiskLine } from "@/components/frame/RiskLine";
import { SlitPicker } from "@/components/frame/SlitPicker";
import { accounts, accountUrl, asOf, featured, longDate, noteOf, sinceOf } from "@/content/facts";
import { accountGroups, figuresFresh, percent } from "@/lib/accounts";
import { robotOf, usd } from "@/lib/format";
import { useMotionOff } from "@/lib/motion";

const GROUPS = accountGroups().filter((g) => g.accounts.length);

/** Chapter 7: the nine live accounts, one open at a time. Growth never stands without its drawdown. */
export function LiveAccounts() {
  const calm = useMotionOff();
  const [id, setId] = useState(featured.home);
  const [fresh, setFresh] = useState(true);
  useEffect(() => setFresh(figuresFresh()), []);
  const account = accounts.find((a) => a.id === id) ?? accounts[0];
  const robot = robotOf(account.robot);
  const note = noteOf(account);

  return (
    <>
      <section id="live" className="live gutter" data-world={robot.world} data-robot={robot.slug} aria-labelledby="live-title">
        <div className="live-copy">
          <h2 id="live-title" className="t-title">
            Your turn to watch.
          </h2>
          <p className="t-lead ash">
            Nine live accounts, run with the developer’s own money and recorded by MQL5, trade by trade. Open any of
            them.
          </p>
          <div className="live-now" aria-live="polite">
            <p className="t-subtitle live-robot">{robot.name}</p>
            <p className="t-body">
              {account.name === account.broker ? account.broker : `${account.name}, ${account.broker}`}
            </p>
            {fresh ? (
              <dl className="facts">
                <div>
                  <dt className="t-small ash">Growth since {sinceOf(account)}</dt>
                  <dd className="t-data">{percent(account.growth)}</dd>
                </div>
                <div>
                  <dt className="t-small ash">Max drawdown</dt>
                  <dd className="t-data">{account.drawdown}%</dd>
                </div>
                <div>
                  <dt className="t-small ash">Trades</dt>
                  <dd className="t-data">{account.trades}</dd>
                </div>
                <div>
                  <dt className="t-small ash">Started with</dt>
                  <dd className="t-data">{usd(account.start)}</dd>
                </div>
              </dl>
            ) : null}
            <p className="t-small ash live-note">
              {note ? `${note} ` : ""}
              {fresh ? `Read on MQL5 on ${longDate(asOf)}. ` : ""}
              <a className="link" href={accountUrl(account.id)} target="_blank" rel="noopener noreferrer">
                Open the live account
              </a>
            </p>
            <LiveWidget key={account.id} account={account} />
          </div>
        </div>
        <div className="live-side">
          <SlitPicker
            name="live-account"
            legend="Live account"
            groups={GROUPS.map((g) => g.accounts.map((a) => ({ value: String(a.id), label: "", hint: `${g.robot.name}, ${a.name}, ${a.broker}` })))}
            captions={GROUPS.map((g) => g.robot.name)}
            worlds={GROUPS.map((g) => g.robot.world)}
            value={String(account.id)}
            onChange={(v) => setId(Number(v))}
          />
          {fresh ? <MonthBars key={account.id} account={account} calm={calm} /> : null}
          <RiskLine />
        </div>
      </section>
      <Quote text="The real question is how these systems perform in actual live trading over an extended period." date="13 December 2026" />
    </>
  );
}
