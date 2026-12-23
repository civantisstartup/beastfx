import { longDate } from "@/content/facts";

import { type Robot, usd } from "./format";

/** The fine print of a robot, row by row, built from facts. */
export function specsOf(robot: Robot): [string, string][] {
  const mt4 = "mt4" in robot ? ` For MetaTrader 4: ${usd(robot.mt4.price)}.` : "";
  return [
    ["Market", robot.market],
    ["Timeframe", robot.timeframe],
    ["Platform", robot.platforms],
    ...robot.rows.map(([label, text]): [string, string] => [label, text]),
    ...robot.deposit.map(([label, text]): [string, string] => [`Deposit, ${label.toLowerCase()}`, text]),
    ["Give it time", `Judge it over ${robot.judge}, not over a week.`],
    ["Price", `${usd(robot.price)}, or ${usd(robot.rentYear)} for one year. ${robot.activations} activations.${mt4}`],
    ["Version", `${robot.version}, ${longDate(robot.updated)}`],
  ];
}
