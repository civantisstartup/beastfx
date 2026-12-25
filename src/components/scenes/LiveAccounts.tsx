import { moneyDigits } from "@/lib/localized";
import {
  accountName,
  accountSince,
  accountWon,
  accountNote,
  accountFigures,
  digitsOf,
  copyDate,
} from "@/lib/localized";
import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { MonthBars } from "@/components/frame/MonthBars";
import { Quote } from "@/components/frame/Quote";
import { RiskLine } from "@/components/frame/RiskLine";
import { SlitPicker } from "@/components/frame/SlitPicker";
import { accountUrl, longDate, noteOf, robots, sinceOf, strongest } from "@/content/facts";
import { bestMonthFigure, fourthFigure, percent } from "@/lib/accounts";
import { robotOf, type RobotSlug, usd } from "@/lib/format";
import { useMotionOff } from "@/lib/motion";

const record = (
  <Link to="/live" className="link">
    <Translated>All nine are on the record.</Translated>
  </Link>
);

/**
 * Chapter 7: the strongest live account of each robot, one at a time. Growth never stands without its drawdown.
 * The figures are a dated record. "only" shows one robot's account, without a picker, on that robot's page.
 */
export function LiveAccounts({ only }: { only?: RobotSlug }) {
  const { t, f, lang } = useCopy();
  const calm = useMotionOff();
  const [slug, setSlug] = useState<RobotSlug>(only ?? strongest().robot);
  const account = strongest(slug);
  const robot = robotOf(account.robot);
  const note = accountNote(account, t, f);
  const small = accountFigures(account, t, f);

  return (
    <>
      <section
        id="live"
        className="live gutter"
        data-world={robot.world}
        data-robot={robot.slug}
        aria-labelledby="live-title"
      >
        <div className="live-copy">
          <h2 id="live-title" className="t-title">
            <Translated>Your turn to watch.</Translated>
          </h2>
          {only ? null : (
            <p className="t-lead ash">
              <Translated>
                The strongest live account of each robot, recorded by MQL5, trade by trade.
              </Translated>{" "}
              {record}
            </p>
          )}
          <div className="live-now" aria-live="polite">
            <p className="t-subtitle live-robot">
              <Translated>{robot.name}</Translated>
            </p>
            <p className="t-body">{accountName(account, t)}</p>
            <dl className="facts">
              <div>
                <dt className="t-small ash">
                  {t("Growth since {month}", { month: accountSince(account, f) })}
                </dt>
                <dd className="t-data">
                  {f.percent(account.growth, digitsOf(account.growth), true)}
                </dd>
              </div>
              <div>
                <dt className="t-small ash">
                  <Translated>Max drawdown</Translated>
                </dt>
                <dd className="t-data">
                  {f.percent(account.drawdown, digitsOf(account.drawdown))}
                </dd>
              </div>
              {small.map((figure) => (
                <div key={figure.label}>
                  <dt className="t-small ash">{figure.label}</dt>
                  <dd className="t-data">{figure.value}</dd>
                  <dd className="t-small ash">{figure.under}</dd>
                </div>
              ))}
            </dl>
            <p className="t-small ash live-note">
              {note ? `${note} ` : ""}
              {t("{n} trades, started with {amount}.", {
                n: f.number(account.trades),
                amount: f.money(account.start, moneyDigits(account.start)),
              })}{" "}
              {t("Read on MQL5 on {date}.", { date: copyDate(account.read, f) })}{" "}
              <a
                className="link"
                href={accountUrl(account.id)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Translated>Open the live account</Translated>
              </a>
            </p>
            {only ? <p className="t-small ash">{record}</p> : null}
          </div>
        </div>
        <div className="live-side">
          {only ? null : (
            <SlitPicker
              name="live-account"
              legend="Live account"
              groups={robots.map((r) => [{ value: r.slug, label: "", hint: r.name }])}
              captions={robots.map((r) => r.name)}
              worlds={robots.map((r) => r.world)}
              value={slug}
              onChange={(v) => setSlug(robotOf(v as RobotSlug).slug)}
            />
          )}
          <MonthBars key={account.id} account={account} calm={calm} tally />
          <RiskLine />
        </div>
      </section>
      {only ? null : (
        <Quote
          text="The real question is how these systems perform in actual live trading over an extended period."
          date="13 December 2026"
        />
      )}
    </>
  );
}
