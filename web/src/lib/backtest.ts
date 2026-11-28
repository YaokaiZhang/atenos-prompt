/**
 * The backtest, shared by the landing page and the demo so both tell the same story:
 * before forecasting, Undertow replays the last few weeks (rounds 1–3 of the Vireon run:
 * the US tariff, customers asking for a deal, the plant) using only the records from
 * before each event, and is scored on how many of the real reactions it matched.
 */
import { ROUNDS, type ActorId } from "./vireon";

export const BACKTEST = {
  replayed: "the last 6 weeks",
  recordsTo: "records up to the day before",
};

/** Each real reaction: a short label, what the cast predicted from earlier records, and what happened. */
const LABEL: Record<string, { label: string; predicted: string; actual: string; hit: boolean }> = {
  "1:press": { label: "Trade press names Vireon", predicted: "No story", actual: "Names Vireon among the hardest hit", hit: false },
  "1:ceo": { label: "CEO holds prices, 4 in the room", predicted: "Holds prices, small group", actual: "Four met, held list prices", hit: true },
  "1:coo": { label: "Operations left out", predicted: "Not consulted", actual: "Not in the room", hit: true },
  "1:evp": { label: "Services left out", predicted: "Not consulted", actual: "Not in the room", hit: true },
  "2:asking": { label: "4 customers ask for a deal", predicted: "Ask for price protection", actual: "Asked to hold prices on €2.3M", hit: true },
  "2:sdir": { label: "Requests sit unanswered", predicted: "Requests stall", actual: "29 days overdue", hit: true },
  "2:cco": { label: "Head of sales lets them lapse", predicted: "No reply", actual: "No reply", hit: true },
  "2:harbor": { label: "Distributor tells 7 more customers", predicted: "Tells other dealers in a week", actual: "No sign yet", hit: false },
  "3:coo": { label: "Two workers leave, hours fall", predicted: "Hours fall under 380", actual: "368 h a week, two left", hit: true },
  "3:staff": { label: "Plant staff ask about the plan", predicted: "Ask about the plant's future", actual: "“Is the plant in the plan?”", hit: true },
  "3:ceo": { label: "Dashboard stays at 410 hours", predicted: "Dashboard not updated", actual: "Still says 410 h", hit: true },
};

export type BacktestReaction = { round: number; who: ActorId; label: string; predicted: string; actual: string; hit: boolean };

/** The real reactions in the replayed rounds (events such as the duty itself are not reactions). */
export const BACKTEST_REACTIONS: BacktestReaction[] = ROUNDS.filter((r) => r.tag === "records").flatMap((r) =>
  r.items
    .filter((it) => LABEL[`${r.n}:${it.who}`])
    .map((it) => ({ round: r.n, who: it.who, ...LABEL[`${r.n}:${it.who}`] })),
);

export const BACKTEST_MATCHED = BACKTEST_REACTIONS.filter((r) => r.hit).length;
export const BACKTEST_MISSES = BACKTEST_REACTIONS.filter((r) => !r.hit);

/** The replayed rounds, for grouping the marks. */
export const BACKTEST_ROUNDS = ROUNDS.filter((r) => r.tag === "records");
