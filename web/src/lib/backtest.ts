/**
 * The backtest, shared by the landing page and the demo so both tell the same story:
 * before looking ahead, Undertow is given only the records up to 30 Jun 2026, plays
 * July to November forward, and is scored on how many real reactions it matched.
 * Every "actual" is a row in the organisers' data pack.
 */
import type { ActorId, RecordId } from "./vireon";

export const BACKTEST = {
  replayed: "Jul – Nov 2026",
  recordsTo: "records frozen at 30 Jun",
};

export type BacktestReaction = { round: number; who: ActorId; label: string; predicted: string; actual: string; hit: boolean; rec: RecordId };

/** The three replayed events. */
export const BACKTEST_EVENTS: Record<number, string> = { 1: "Renewals and factory", 2: "US tariff", 3: "Customers ask for old prices" };

export const BACKTEST_REACTIONS: BacktestReaction[] = [
  { round: 1, who: "evp", label: "Summer renewals fall under 90%", predicted: "Under 90%", actual: "84% (16 of 19)", hit: true, rec: "renewQ" },
  { round: 1, who: "plant", label: "Factory hours fall under 400", predicted: "Under 400 h", actual: "368 h a week", hit: true, rec: "hours" },
  { round: 1, who: "ceo", label: "Leaders’ factory figure isn’t updated", predicted: "Not updated", actual: "Still 410 h", hit: true, rec: "dash" },
  { round: 1, who: "sellers", label: "Price stays the top reason deals are lost", predicted: "Over 40% of losses", actual: "Fell to 30%", hit: false, rec: "lostPrice" },
  { round: 2, who: "ceo", label: "Tariff decided by 4 people", predicted: "Small group", actual: "4 in the room", hit: true, rec: "meeting" },
  { round: 2, who: "coo", label: "Operations left out of tariff talks", predicted: "Not invited", actual: "Not invited", hit: true, rec: "meeting" },
  { round: 2, who: "evp", label: "Services left out of tariff talks", predicted: "Not invited", actual: "Not invited", hit: true, rec: "meeting" },
  { round: 2, who: "asking", label: "Customers order early to beat the tariff", predicted: "Order early", actual: "5 in Oct, 0 in Nov", hit: true, rec: "shipped" },
  { round: 3, who: "asking", label: "4 customers ask to keep old prices", predicted: "They ask", actual: "4 of 11 asked", hit: true, rec: "asks" },
  { round: 3, who: "sdir", label: "Requests sit unanswered", predicted: "No answer", actual: "Still open", hit: true, rec: "decHold" },
  { round: 3, who: "harbor", label: "Distributor tells the other 7", predicted: "Tells them", actual: "No sign yet", hit: false, rec: "asks" },
];

export const BACKTEST_MATCHED = BACKTEST_REACTIONS.filter((r) => r.hit).length;
export const BACKTEST_MISSES = BACKTEST_REACTIONS.filter((r) => !r.hit);
export const BACKTEST_ROUNDS = [1, 2, 3];
