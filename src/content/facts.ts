// facts.ts: the single source of truth. Every number on the site comes from here.
// Sources: MQL5 pages read on 22 December 2026 (evening), My AI Gold User Guide 3.00, developer review of 21 December 2026.
export const asOf = "2026-12-22";

export const links = {
  profile: "https://www.mql5.com/en/users/darksidefx",
  seller: "https://www.mql5.com/en/users/darksidefx/seller",
  group: "https://www.mql5.com/en/messages/01e8a2074442dd01",
  telegram: "https://t.me/beast_trade_fx",
  discord: "https://discord.gg/Grpyhmdmeb", // owners only, the purchase is checked on entry
  email: "darksidefx777@gmail.com",
};

/** One small line on /live and in the "Start" section until the date passes, then it disappears by itself. */
export const notice = { until: "2027-01-05", text: "Vitalii’s advice until 5 January: pause every robot. Holiday markets are thin and hard to predict." };

export const robots = [
  { slug: "my-ai-gold", name: "My AI Gold", world: "gold", metal: "yellow", url: "https://www.mql5.com/en/market/product/194000",
    price: 899.95, rentYear: 499.95, rating: 4.47, reviews: 37, demoDownloads: 14441, activations: 15,
    version: "3.0", updated: "2026-12-15", released: "2026-09-04",
    market: "Gold (XAUUSD) only", timeframe: "H1", platforms: "MetaTrader 5. Also sold for MetaTrader 4.",
    mt4: { url: "https://www.mql5.com/en/market/product/206833", price: 499.95 },
    deposit: [["Recommended", "$1,000 or more, and never less than the step of your risk preset"]],
    judge: "3 to 4 months",
    rows: [
      ["Every trade", "A stop loss and a take profit from the moment it opens. No grid, no averaging down."],
      ["Weekend", "Closes its trades on Friday at 19:30 server time. Any weekday can be switched off."],
      ["Small accounts", "Below $1,000 it holds one trade at a time, two with the Original Logic."],
      ["Several strategies", "One chart and one Magic Number for each, on the Conservative or PROP preset, with $2,000 or more."],
      ["Recovery", "Off by default. When on, the trades after a loss keep that trade’s size until the loss is recovered."],
      ["Account", "Hedging, raw spread or ECN recommended. Smallest position 0.01 lot."],
      ["Leverage", "From 1:20 for PROP and Conservative, 1:50 up to Moderate, 1:100 up to High, 1:200 and above for every preset."],
      ["Runs on", "A VPS is recommended. It works day and night, five days a week."],
      ["Manual", "In 14 languages, with 70 ready-made presets."],
    ] },
  { slug: "the-invincible", name: "The Invincible", world: "ember", metal: "rose", url: "https://www.mql5.com/en/market/product/199923",
    price: 399.95, rentYear: 250, rating: 5, reviews: 6, demoDownloads: 3318, activations: 15,
    version: "1.23", updated: "2026-11-03", released: "2026-10-29",
    market: "Gold (XAUUSD) only", timeframe: "M30", platforms: "MetaTrader 5",
    deposit: [["Low risk", "$2,000 or more"], ["Normal risk", "$500"], ["High risk", "$300 or less"]],
    judge: "3 to 4 months",
    rows: [
      ["Every trade", "One position at a time, with its stop loss and its take profit already set."],
      ["Distances", "The stop can sit up to twice as far as the target."],
      ["Never", "No martingale, no grid, no hedging, no recovery."],
      ["Account", "Raw spread or ECN recommended, on a VPS."],
    ] },
  { slug: "unstoppable-portfolio", name: "Unstoppable Portfolio", world: "volt", metal: "white", url: "https://www.mql5.com/en/market/product/210620",
    price: 399, rentYear: 299, rating: null, reviews: 0, demoDownloads: 336, activations: 15,
    version: "1.11", updated: "2026-12-01", released: "2026-12-01",
    market: "11 markets", timeframe: "One EURUSD H1 chart runs everything", platforms: "MetaTrader 5",
    markets: ["USDJPY", "EURJPY", "CADJPY", "GBPJPY", "GBPUSD", "XAUUSD", "NAS100", "DE40", "US30", "JP225", "BTCUSD"],
    deposit: [["Full portfolio", "$3,000 or more"], ["Minimum, with fewer strategies", "$500"]],
    judge: "6 to 12 months",
    rows: [
      ["Style", "Momentum. It wins fewer than half of its trades and aims for wins larger than its losses: 1.5 to 2.3 times larger on its live accounts so far."],
      ["Markets", "USDJPY, EURJPY, CADJPY, GBPJPY, GBPUSD, gold, NAS100, DE40, US30, JP225, Bitcoin."],
      ["AI", "None, on purpose."],
      ["Setup", "Open one EURUSD H1 chart, attach the robot, choose the risk and the markets."],
    ] },
] as const;

export type Account = {
  id: number; robot: (typeof robots)[number]["slug"]; name: string; broker: string; server: string; start: number; balance: number; equity: number;
  growth: number; drawdown: number; trades: number; won: number; profitFactor: number | null; avgWin: number; avgLoss: number;
  first: string; months: number[]; read: string; note?: string;
};
/** months: monthly growth in %, oldest first, starting at `first`. read: the day these figures were read on MQL5. A fixed, dated record: nothing is loaded live. */
export const accounts: Account[] = [
  { id: 2390451, robot: "my-ai-gold", name: "Low risk", broker: "IC Markets", server: "ICMarketsSC-MT5-3", start: 10000, balance: 10812.29, equity: 10812.29, growth: 8.12, drawdown: 10.4, trades: 57, won: 73.68, profitFactor: 1.26, avgWin: 92.49, avgLoss: -204.83, first: "2026-09", months: [8.09, 6.09, 4.06, -9.39], read: "2026-12-22", note: "Original Logic until 17 December 2026, Updated Logic since." },
  { id: 2397617, robot: "my-ai-gold", name: "High risk", broker: "Vantage", server: "VantageMarkets-Live 4", start: 300, balance: 425.24, equity: 425.24, growth: 41.75, drawdown: 32.6, trades: 53, won: 75.47, profitFactor: 1.24, avgWin: 16.41, avgLoss: -40.85, first: "2026-09", months: [0.66, 54.05, 26.91, -27.97], read: "2026-12-22", note: "Original Logic until 17 December 2026, Updated Logic since." },
  { id: 2389616, robot: "my-ai-gold", name: "High risk, Original Logic", broker: "Weltrade", server: "Weltrade-Live", start: 300, balance: 1564.43, equity: 1095.75, growth: 421.48, drawdown: 76.3, trades: 149, won: 75.16, profitFactor: 1.09, avgWin: 142.19, avgLoss: -396.25, first: "2026-05", months: [30.04, 56.75, 69.77, 122.02, 89.39, 37.64, 5.45, -75.31], read: "2026-12-22" },
  { id: 2404605, robot: "my-ai-gold", name: "Updated Logic", broker: "Weltrade", server: "Weltrade-Live", start: 5000, balance: 5000, equity: 5000, growth: 0, drawdown: 0, trades: 0, won: 0, profitFactor: null, avgWin: 0, avgLoss: 0, first: "2026-12", months: [], read: "2026-12-22", note: "Opened on 17 December 2026. No trade yet." },
  { id: 2396871, robot: "the-invincible", name: "High risk", broker: "Weltrade", server: "Weltrade-Live", start: 300, balance: 821.79, equity: 821.79, growth: 173.93, drawdown: 41.6, trades: 124, won: 83.06, profitFactor: 1.39, avgWin: 18.06, avgLoss: -63.73, first: "2026-06", months: [6.96, 24.65, 72.09, 9.59, 31.68, -32.68, 22.91], read: "2026-12-22" },
  { id: 2397761, robot: "the-invincible", name: "Conservative risk", broker: "IC Trading", server: "CapitalPointTrading-MT5-4", start: 2000, balance: 1709.83, equity: 1709.83, growth: -14.51, drawdown: 14.5, trades: 32, won: 65.62, profitFactor: 0.54, avgWin: 16.3, avgLoss: -57.5, first: "2026-11", months: [-3.49, -11.41], read: "2026-12-22" },
  { id: 2385993, robot: "unstoppable-portfolio", name: "Fusion Markets", broker: "Fusion Markets", server: "FusionMarkets-Live", start: 421.48, balance: 651.8, equity: 651.02, growth: 55.55, drawdown: 15.4, trades: 672, won: 44.34, profitFactor: 1.2, avgWin: 4.68, avgLoss: -3.11, first: "2026-08", months: [17.19, 25.97, 15.26, 0.76, -9.28], read: "2026-12-22" },
  { id: 2401030, robot: "unstoppable-portfolio", name: "IC Markets", broker: "IC Markets", server: "CapitalPointTrading-MT5-4", start: 5000, balance: 5214.79, equity: 5205.07, growth: 4.32, drawdown: 8.6, trades: 364, won: 35.16, profitFactor: 1.07, avgWin: 26.5, avgLoss: -13.47, first: "2026-10", months: [0.7, 9.88, -5.72], read: "2026-12-22" },
  { id: 2401032, robot: "unstoppable-portfolio", name: "RoboForex", broker: "RoboForex", server: "RoboForex-ECN", start: 600, balance: 658.5, equity: 658.26, growth: 10.12, drawdown: 15.5, trades: 220, won: 32.72, profitFactor: 1.14, avgWin: 6.93, avgLoss: -2.96, first: "2026-10", months: [-2.18, 26.67, -11.13], read: "2026-12-22" },
];
export const accountUrl = (id: number) => `https://www.mql5.com/en/signals/${id}`;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** The account that stands for a robot, or for the whole site: the highest growth among those whose drawdown stayed under 50%. */
export const strongest = (robot?: Account["robot"]) =>
  accounts.filter((a) => a.trades > 0 && a.drawdown < 50 && (!robot || a.robot === robot)).reduce((x, y) => (y.growth > x.growth ? y : x));
export function bestMonthOf(a: Account) {
  const i = a.months.indexOf(Math.max(...a.months)), k = +a.first.slice(5) - 1 + i;
  return { value: a.months[i], name: `${MONTHS[k % 12]} ${+a.first.slice(0, 4) + Math.floor(k / 12)}` };
}
export const winningMonthsOf = (a: Account) => a.months.filter((v) => v > 0).length;
export const winRatioOf = (a: Account) => Math.round((a.avgWin / -a.avgLoss) * 10) / 10;
export const monthsOf = (a: Account) => a.months.map((v, i) => ({ m: MONTHS[(+a.first.slice(5) - 1 + i) % 12].slice(0, 3), v }));
export const sinceOf = (a: Account) => `${MONTHS[+a.first.slice(5) - 1]} ${a.first.slice(0, 4)}`;
/** The account's own note, plus its real value when open trades change the picture. MQL5 growth only counts closed trades. */
export const noteOf = (a: Account) => [a.note, a.equity < a.balance * 0.99 && `Open trades included, the account stood at $${a.equity.toLocaleString("en-US")}.`].filter(Boolean).join(" ");
/** 22 December 2026 */
export const longDate = (iso: string) => { const [y, m, d] = iso.split("-"); return `${+d} ${MONTHS[+m - 1]} ${y}`; };

/** Size of the pattern library in each logic of My AI Gold. Each pattern describes the market with 8 measures. */
export const patterns = { original: 713, updated: 141, best: 102, measures: 8 };

/** The ten strategies of My AI Gold (User Guide, section 5). Pips: 10 pips = $1 on the gold price, so a 400-pip stop is $40. */
export const families = {
  original: { name: "Original Logic", text: "The algorithm of the first version, untouched. Up to 2 trades at once, during set hours." },
  modified: { name: "Modified Logic", text: "The original, with extra session and volatility filters. Up to 2 trades at once." },
  updated: { name: "Updated Logic", text: "A stricter entry model with a trend filter, around the clock. Up to 3 trades at once." },
  best: { name: "Best Patterns Only", text: "Only the best signals of the updated model. Fewer trades, up to 3 at once." },
} as const;
export type Strategy = { n: string; family: keyof typeof families; exit: string; target: number | null; stop: number | null; trailing: string | null };
export const strategies: Strategy[] = [
  { n: "01", family: "original", exit: "Target and trailing stop", target: 250, stop: 400, trailing: "Original trailing" },
  { n: "02", family: "modified", exit: "Target and trailing stop", target: 300, stop: 400, trailing: "From 180 pips, 120 behind" },
  { n: "03", family: "updated", exit: "Adapts to volatility", target: null, stop: null, trailing: "From 120 pips, 80 behind" },
  { n: "04", family: "updated", exit: "Classic trailing stop", target: 300, stop: 400, trailing: "From 180 pips, 120 behind" },
  { n: "05", family: "updated", exit: "Fixed target and stop", target: 300, stop: 400, trailing: null },
  { n: "06", family: "updated", exit: "Fixed, larger target", target: 500, stop: 400, trailing: null },
  { n: "07", family: "best", exit: "Adapts to volatility", target: null, stop: null, trailing: "From 120 pips, 80 behind" },
  { n: "08", family: "best", exit: "Classic trailing stop", target: 300, stop: 400, trailing: "From 180 pips, 120 behind" },
  { n: "09", family: "best", exit: "Fixed target and stop", target: 300, stop: 400, trailing: null },
  { n: "10", family: "best", exit: "Fixed, larger target", target: 500, stop: 400, trailing: null },
];
export const defaultStrategy = "05";

/** The seven risk presets (User Guide, section 4): the robot trades 0.01 lot for every `step` dollars of balance. */
export const presets = [
  { name: "PROP", step: 3000, text: "For prop-firm challenges. Always one trade at a time." },
  { name: "Conservative", step: 2500, text: "Protecting the account comes first. This is the default." },
  { name: "Low", step: 1500, text: "Cautious growth." },
  { name: "Normal", step: 1000, text: "Balanced." },
  { name: "Moderate", step: 750, text: "Higher return, higher drawdown." },
  { name: "High", step: 500, text: "Only if you understand that this is very high risk." },
  { name: "Aggressive", step: 300, text: "Maximum risk. The whole deposit can be lost." },
];
export const defaultPreset = 1;

/** Simulated results of strategy 05, from the developer's own simulator. Never shown above live results, never on the home page. */
export const simulated = {
  label: "Simulated on past prices. Not real trading.",
  periods: [
    { years: "2016 to 2022", role: "The patterns were found and selected here", trades: 809, profitFactor: 1.59 },
    { years: "2023 to 2025", role: "Patterns frozen. Exits and the trend filter were compared here", trades: 365, profitFactor: 1.92 },
    { years: "2026", role: "Control year. Used for neither patterns nor initial thresholds", trades: 108, profitFactor: 1.77 },
  ],
  notes: [ // shown under "Test notes", closed by default
    "Gold rose strongly from 2023 to 2025, and buy trades produced almost all of this strategy's profit. Another market may give weaker results.",
    "The updated logic had two losing years in the simulation: 2018 and 2019.",
    "On 2023 to 2026 history, the original logic earned more, with a smaller drawdown. That is why it is still inside.",
    "Best Patterns Only was also selected on 2015 to 2025 results. For it, only 2026 is an independent test.",
  ],
};

export const timeline = [
  { date: "2023", title: "Most Wanted", text: "An early experiment that plugged ChatGPT into a trading robot. His conclusion: chatbots are not made for this." },
  { date: "April 2026", title: "First live test", text: "The algorithm behind My AI Gold starts running on a live account." },
  { date: "4 September 2026", title: "My AI Gold", text: "Released on MQL5." },
  { date: "29 October 2026", title: "The Invincible", text: "A second gold robot, with its own entry logic." },
  { date: "1 December 2026", title: "Unstoppable Portfolio", text: "Thirteen momentum strategies on eleven markets. No AI." },
  { date: "15 December 2026", title: "My AI Gold 3.0", text: "Ten strategies, seven risk presets, Drawdown Guard. The original logic stays inside, untouched." },
];

export const versions = [ // My AI Gold
  ["3.0", "15 December 2026", "Ten strategies in one menu, stricter entry model with a trend filter, fixed, trailing or adaptive exits, seven risk presets, Drawdown Guard, small-account protection."],
  ["1.91", "4 December 2026", "Weekday filter, forced close before news, rule for accounts shared with other robots, optional lot recovery (off by default)."],
  ["1.82", "21 October 2026", "Lot calculation fixes, manual limit on simultaneous trades, prop-firm preset, next lot size shown on the panel."],
  ["1.71", "9 October 2026", "Panel scales with the screen, adjustable Wednesday close before the triple swap."],
  ["1.62", "4 October 2026", "Information panel, Wednesday close, automatic GMT offset."],
];
