import { type Account, accountUrl, longDate, noteOf, sinceOf } from "@/content/facts";
import { percent, wonOf } from "@/lib/accounts";
import { usd } from "@/lib/format";

import { MonthBars } from "./MonthBars";

/** One account on /live, full width: a dated record, with its reading date and the link to the account. */
export function AccountRow({ account, calm }: { account: Account; calm: boolean }) {
  const note = noteOf(account);
  return (
    <li className="acct">
      <div className="acct-main">
        <h3 className="t-subtitle">{account.name === account.broker ? account.broker : `${account.name}, ${account.broker}`}</h3>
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
                <dt className="t-small ash">Trades won</dt>
                <dd className="t-data">{wonOf(account)}</dd>
              </div>
          <div>
            <dt className="t-small ash">Started with</dt>
            <dd className="t-data">{usd(account.start)}</dd>
          </div>
        </dl>
        <p className="t-small ash acct-note">
          {note ? `${note} ` : ""}
          Read on MQL5 on {longDate(account.read)}.{" "}
          <a className="link" href={accountUrl(account.id)} target="_blank" rel="noopener noreferrer">
            Open the live account
          </a>
        </p>
      </div>
      <MonthBars account={account} calm={calm} />
    </li>
  );
}
