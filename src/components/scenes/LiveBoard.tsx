import { copyDate } from "@/lib/localized";
import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { AccountRow } from "@/components/frame/AccountRow";
import { Footer } from "@/components/frame/Footer";
import { HeaderOver } from "@/components/frame/HeaderOver";
import { Notice } from "@/components/frame/Notice";
import { RiskLine } from "@/components/frame/RiskLine";
import { Slit } from "@/components/frame/Slit";
import { asOf, longDate } from "@/content/facts";
import { accountGroups, type Sort, sortAccounts, SORTS } from "@/lib/accounts";
import type { RobotSlug } from "@/lib/format";
import { useMotionOff } from "@/lib/motion";

const SORT_NAMES: Record<Sort, string> = { age: "Age", growth: "Growth", drawdown: "Drawdown" };

type Props = {
  robot: RobotSlug | undefined;
  sort: Sort | undefined;
  onRobot: (robot: RobotSlug | undefined) => void;
  onSort: (sort: Sort) => void;
};

/** /live: one full-width row per account, grouped by robot in its world colour. */
export function LiveBoard({ robot, sort, onRobot, onSort }: Props) {
  const { t, f, lang } = useCopy();
  const calm = useMotionOff();
  const groups = accountGroups();
  return (
    <>
      <HeaderOver />
      <main className="board">
        <div className="board-head gutter">
          <h1 className="t-title">
            <Translated>On the record.</Translated>
          </h1>
          <p className="t-lead ash">
            {t(
              "Nine live accounts, three robots, different risk levels. MQL5 keeps the score, read here on {date}.",
              { date: copyDate(asOf, f) },
            )}
          </p>
          <Notice />
          <div className="board-tools">
            <div className="slits" role="group" aria-label={t("Show one robot")}>
              {groups.map(({ robot: r }) => (
                <button
                  key={r.slug}
                  type="button"
                  className={`slit-opt board-filter ${robot === r.slug ? "is-on" : ""}`}
                  data-world={r.world}
                  aria-pressed={robot === r.slug}
                  onClick={() => onRobot(robot === r.slug ? undefined : r.slug)}
                >
                  <Slit />
                  <span className="slit-label">
                    <Translated>{r.name}</Translated>
                  </span>
                </button>
              ))}
            </div>
            <fieldset className="sort">
              <legend className="t-small ash">
                <Translated>Sort by</Translated>
              </legend>
              {SORTS.map((s) => (
                <label key={s}>
                  <input
                    type="radio"
                    name="sort"
                    value={s}
                    checked={sort === s}
                    onChange={() => onSort(s)}
                  />
                  <span>
                    <Translated>{SORT_NAMES[s]}</Translated>
                  </span>
                </label>
              ))}
            </fieldset>
          </div>
        </div>
        {groups
          .filter((g) => !robot || g.robot.slug === robot)
          .map((g) => (
            <section
              key={g.robot.slug}
              className="board-group gutter"
              data-world={g.robot.world}
              data-robot={g.robot.slug}
              aria-labelledby={`board-${g.robot.slug}`}
            >
              <h2 id={`board-${g.robot.slug}`} className="t-subtitle board-robot">
                <Translated>{g.robot.name}</Translated>
              </h2>
              <ul className="acct-list">
                {sortAccounts(g.accounts, sort).map((a) => (
                  <AccountRow key={a.id} account={a} calm={calm} />
                ))}
              </ul>
            </section>
          ))}
        <div className="board-end gutter">
          <p className="t-lead">
            <Translated>
              High-risk accounts start small and take big positions: they show how far it can go,
              both ways. Low-risk accounts start with more and take small positions. Give any of
              them months, not days.
            </Translated>
          </p>
          <RiskLine />
        </div>
      </main>
      <Footer />
    </>
  );
}
