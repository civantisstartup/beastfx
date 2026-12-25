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
import { type Account, accountUrl, longDate, noteOf, sinceOf } from "@/content/facts";
import { percent, wonOf } from "@/lib/accounts";
import { usd } from "@/lib/format";

import { MonthBars } from "./MonthBars";

/** One account on /live, full width: a dated record, with its reading date and the link to the account. */
export function AccountRow({ account, calm }: { account: Account; calm: boolean }) {
  const { t, f, lang } = useCopy();
  const note = accountNote(account, t, f);
  return (
    <li className="acct">
      <div className="acct-main">
        <h3 className="t-subtitle">{accountName(account, t)}</h3>
        <dl className="facts">
          <div>
            <dt className="t-small ash">
              {t("Growth since {month}", { month: accountSince(account, f) })}
            </dt>
            <dd className="t-data">{f.percent(account.growth, digitsOf(account.growth), true)}</dd>
          </div>
          <div>
            <dt className="t-small ash">
              <Translated>Max drawdown</Translated>
            </dt>
            <dd className="t-data">{f.percent(account.drawdown, digitsOf(account.drawdown))}</dd>
          </div>
          <div>
            <dt className="t-small ash">
              <Translated>Trades won</Translated>
            </dt>
            <dd className="t-data">{accountWon(account, t, f)}</dd>
          </div>
          <div>
            <dt className="t-small ash">
              <Translated>Started with</Translated>
            </dt>
            <dd className="t-data">{f.money(account.start, moneyDigits(account.start))}</dd>
          </div>
        </dl>
        <p className="t-small ash acct-note">
          {note ? `${note} ` : ""}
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
      </div>
      <MonthBars account={account} calm={calm} />
    </li>
  );
}
