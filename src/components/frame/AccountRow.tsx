import { type Account, accountUrl, asOf, longDate, noteOf, sinceOf } from "@/content/facts";
import { percent, wonOf } from "@/lib/accounts";
import { usd } from "@/lib/format";

import { LiveWidget } from "./LiveWidget";
import { MonthBars } from "./MonthBars";

/** One account on /live, full width. Stale figures hide; the link and the widget button stay. */
export function AccountRow({ account, fresh, calm }: { account: Account; fresh: boolean; calm: boolean }) {
  const note = noteOf(account);
  return (
    <li className="acct">
      <div className="acct-main">
        <h3 className="t-subtitle">{account.name === account.broker ? account.broker : `${account.name}, ${account.broker}`}</h3>
        <dl className="facts">
          {fresh ? (
            <>
              <div>
                <dt className="t-small ash">Growth since {sinceOf(account)}</dt>
                <dd className="t-data">{percent(account.growth)}</dd>
              </div>
              <div>
                <dt className="t-small ash">Max drawdown</dt>
                <dd className="t-data">{account.drawdown}%</dd>
              </div>
              <div>
                <dt className="t-small ash">Trades won</dt>
                <dd className="t-data">{wonOf(account)}</dd>
              </div>
            </>
          ) : null}
          <div>
            <dt className="t-small ash">Started with</dt>
            <dd className="t-data">{usd(account.start)}</dd>
          </div>
        </dl>
        <p className="t-small ash acct-note">
          {note ? `${note} ` : ""}
          {fresh ? `Read on MQL5 on ${longDate(asOf)}. ` : ""}
          <a className="link" href={accountUrl(account.id)} target="_blank" rel="noopener noreferrer">
            Open the live account
          </a>
        </p>
        <LiveWidget account={account} />
      </div>
      {fresh ? <MonthBars account={account} calm={calm} /> : null}
    </li>
  );
}
