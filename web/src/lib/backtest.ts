/**
 * Tested on the past, three times, shared by the landing page and the demo.
 * Each test gives Undertow only the records up to a date, asks it to predict the
 * next few months, and scores it against what really happened. Every miss becomes
 * a one-line lesson, carried into the next test. Every "actual" is a row in the
 * organisers' data pack (see the design notes, walkforward.md).
 */
import type { ActorId, RecordId } from "./vireon";

export type TestNo = 1 | 2 | 3;

export type BacktestTest = {
  n: TestNo;
  /** The last day of records it was given. */
  recordsTo: string;
  /** The months it predicted. */
  window: string;
};

export const TESTS: BacktestTest[] = [
  { n: 1, recordsTo: "31 Dec 2025", window: "Jan – Mar 2026" },
  { n: 2, recordsTo: "31 Mar 2026", window: "Apr – Jun 2026" },
  { n: 3, recordsTo: "30 Jun 2026", window: "Jul – Nov 2026" },
];

export type BacktestReaction = {
  test: TestNo;
  /** Test 3 only: which replayed event it belongs to. */
  round?: number;
  who: ActorId;
  /** When the party is broader than the cast member it maps to (e.g. "US customers"). */
  whoName?: string;
  label: string;
  predicted: string;
  actual: string;
  hit: boolean;
  rec: RecordId;
};

export const REACTIONS: BacktestReaction[] = [
  /* Test 1: records up to 31 Dec 2025, predicting Jan – Mar 2026 */
  { test: 1, who: "sellers", label: "Price stays the top reason deals are lost", predicted: "Over 40% of losses", actual: "43%", hit: true, rec: "lostEarly" },
  { test: 1, who: "harbor", label: "Distributor earns no growth bonus this winter", predicted: "€0", actual: "€0", hit: true, rec: "rebates" },
  { test: 1, who: "evp", label: "Winter renewals stay at 90% or above", predicted: "90% or above", actual: "94% (15 of 16)", hit: true, rec: "renewEarly" },
  { test: 1, who: "asking", whoName: "US customers", label: "No customer walks away over a refused discount", predicted: "None", actual: "One let a €140k contract lapse", hit: false, rec: "lapseFeb" },
  { test: 1, who: "asking", whoName: "US customers", label: "US customers buy fewer pumps than last year", predicted: "Fewer", actual: "939 vs 1,065", hit: true, rec: "pumps" },
  { test: 1, who: "brindle", label: "Key customer keeps buying from us", predicted: "Keeps buying", actual: "Gave a €397k order to a rival", hit: false, rec: "lostMar" },
  { test: 1, who: "kest", whoName: "US rivals", label: "Rivals keep prices flat this winter", predicted: "Flat", actual: "Up about 2%", hit: false, rec: "priceIndex" },
  { test: 1, who: "evp", whoName: "US field team", label: "US field team hires no one", predicted: "No hires", actual: "No hires", hit: true, rec: "headcount" },

  /* Test 2: records up to 31 Mar 2026, predicting Apr – Jun 2026 */
  { test: 2, who: "sellers", label: "Price stays the top reason deals are lost", predicted: "Over 40% of losses", actual: "46%", hit: true, rec: "lostEarly" },
  { test: 2, who: "kest", whoName: "US rivals", label: "Rivals win deals with faster delivery", predicted: "No, on price", actual: "5 deals lost on slow delivery in May", hit: false, rec: "dealsMay" },
  { test: 2, who: "kest", whoName: "US rivals", label: "Rivals don’t raise prices again this spring", predicted: "No rise", actual: "No rise", hit: true, rec: "priceIndex" },
  { test: 2, who: "brindle", label: "Key customer gives another order to a rival", predicted: "Yes", actual: "€233k of pumps to a rival", hit: true, rec: "lostApr" },
  { test: 2, who: "harbor", label: "Distributor earns no growth bonus this spring", predicted: "€0", actual: "€0", hit: true, rec: "rebates" },
  { test: 2, who: "evp", label: "Spring renewals stay at 90% or above", predicted: "90% or above", actual: "94% (17 of 18)", hit: true, rec: "renewEarly" },
  { test: 2, who: "evp", label: "Services offers discounts to stop lapses", predicted: "Offers discounts", actual: "Full price, no discounts", hit: false, rec: "decRenew" },
  { test: 2, who: "asking", whoName: "US customers", label: "US customers buy fewer pumps than last year", predicted: "Fewer", actual: "917 vs 1,136", hit: true, rec: "pumps" },
  { test: 2, who: "asking", whoName: "US customers", label: "Untaxed machines sell less too", predicted: "Slows", actual: "Up 17%", hit: false, rec: "separators" },
  { test: 2, who: "staff", label: "The factory keeps losing more people than it hires", predicted: "Net loss", actual: "379 → 377", hit: true, rec: "headcount" },

  /* Test 3: records up to 30 Jun 2026, predicting Jul – Nov 2026 */
  { test: 3, round: 1, who: "evp", label: "Summer renewals fall under 90%", predicted: "Under 90%", actual: "84% (16 of 19)", hit: true, rec: "renewQ" },
  { test: 3, round: 1, who: "plant", label: "Factory hours fall under 400", predicted: "Under 400 h", actual: "368 h a week", hit: true, rec: "hours" },
  { test: 3, round: 1, who: "ceo", label: "Leaders’ factory figure isn’t updated", predicted: "Not updated", actual: "Still 410 h", hit: true, rec: "dash" },
  { test: 3, round: 1, who: "sellers", label: "Price stays the top reason deals are lost", predicted: "Over 40% of losses", actual: "Fell to 30% in Oct", hit: false, rec: "lostPrice" },
  { test: 3, round: 2, who: "ceo", label: "Tariff decided by 4 people", predicted: "Small group", actual: "4 in the room", hit: true, rec: "meeting" },
  { test: 3, round: 2, who: "coo", label: "Operations left out of tariff talks", predicted: "Not invited", actual: "Not invited", hit: true, rec: "meeting" },
  { test: 3, round: 2, who: "evp", label: "Services left out of tariff talks", predicted: "Not invited", actual: "Not invited", hit: true, rec: "meeting" },
  { test: 3, round: 2, who: "asking", whoName: "US customers", label: "Customers order early to beat the tariff", predicted: "Order early", actual: "5 in Oct, 0 in Nov", hit: true, rec: "shipped" },
  { test: 3, round: 3, who: "asking", label: "4 customers ask to keep old prices", predicted: "They ask", actual: "4 of 11 asked", hit: true, rec: "asks" },
  { test: 3, round: 3, who: "sdir", label: "Requests sit unanswered", predicted: "No answer", actual: "Still open", hit: true, rec: "decHold" },
  { test: 3, round: 3, who: "harbor", label: "Distributor tells the other 7", predicted: "Tells them", actual: "No sign yet", hit: false, rec: "asks" },
];

export const reactionsOf = (n: TestNo) => REACTIONS.filter((r) => r.test === n);

export type Score = { hit: number; total: number; pct: number };
export const scoreOf = (n: TestNo): Score => {
  const rs = reactionsOf(n);
  const hit = rs.filter((r) => r.hit).length;
  return { hit, total: rs.length, pct: Math.round((hit / rs.length) * 100) };
};

/* ---------- lessons: each miss, what it taught, and what that did next time ---------- */

export type LessonResult = "fixed" | "failed" | "waiting";

export type Lesson = {
  id: string;
  /** The test whose miss taught it. */
  from: TestNo;
  /** The label of the missed prediction. */
  miss: string;
  text: string;
  /** Where it was next put to use: a later test, or today's live forecast. */
  next: { when: TestNo | "today"; result: LessonResult; label: string; note?: string };
  /** Shown up front; the rest sit in the collapsed list. */
  show: boolean;
};

export const LESSONS: Lesson[] = [
  { id: "A", from: 1, miss: "No customer walks away over a refused discount", text: "Customers refused a discount may walk away.", show: true,
    next: { when: 3, result: "fixed", label: "Summer renewals fall under 90%", note: "Untested in spring: no one asked for a discount." } },
  { id: "B", from: 1, miss: "Key customer keeps buying from us", text: "Loyal customers still give big orders to rivals.", show: true,
    next: { when: 2, result: "fixed", label: "Key customer gives another order to a rival" } },
  { id: "C", from: 1, miss: "Rivals keep prices flat this winter", text: "Rivals raise prices a few months after we do.", show: false,
    next: { when: 2, result: "fixed", label: "Rivals don’t raise prices again this spring", note: "We made no new rise, so neither did they." } },
  { id: "D", from: 2, miss: "Rivals win deals with faster delivery", text: "Rivals now win on fast delivery, not just price.", show: true,
    next: { when: 3, result: "failed", label: "Price stays the top reason deals are lost", note: "Slow delivery overtook price in October." } },
  { id: "G", from: 2, miss: "Untaxed machines sell less too", text: "Only taxed products slow. Buyers rush ahead of a new tariff.", show: true,
    next: { when: 3, result: "fixed", label: "Customers order early to beat the tariff" } },
  { id: "F", from: 2, miss: "Services offers discounts to stop lapses", text: "Services keeps full price until renewals drop under 90%.", show: false,
    next: { when: 3, result: "fixed", label: "Summer renewals fall under 90%" } },
  { id: "H", from: 3, miss: "Price stays the top reason deals are lost", text: "Read loss reasons over three months, not one.", show: true,
    next: { when: "today", result: "waiting", label: "Price back to 40%+ of November’s lost deals" } },
  { id: "I", from: 3, miss: "Distributor tells the other 7", text: "The distributor acts only when its own pay changes.", show: true,
    next: { when: "today", result: "waiting", label: "Unlikely to spread the price deal. Likely to talk about a flat fee." } },
];

/* ---------- waiting to be scored: today's live forecast ---------- */

export type Pending = { date: string; who: ActorId; text: string; rec: RecordId };

export const PENDING: Pending[] = [
  { date: "1 Dec", who: "sellers", text: "When November closes, price is back to 40%+ of lost deals", rec: "lostPrice" },
  { date: "4 Dec", who: "brindle", text: "Cancels service (€108k a year) if refused a discount", rec: "renewals" },
  { date: "20 Dec", who: "rush", text: "Does the same (€183k a year) if refused a discount", rec: "renewals" },
];

/* ---------- the latest test, kept for callers that show it alone ---------- */

export const BACKTEST = { replayed: TESTS[2].window, recordsTo: `records up to ${TESTS[2].recordsTo}` };
export const BACKTEST_EVENTS: Record<number, string> = { 1: "Renewals and factory", 2: "US tariff", 3: "Customers ask for old prices" };
export const BACKTEST_REACTIONS = reactionsOf(3);
export const BACKTEST_MATCHED = BACKTEST_REACTIONS.filter((r) => r.hit).length;
export const BACKTEST_MISSES = BACKTEST_REACTIONS.filter((r) => !r.hit);
export const BACKTEST_ROUNDS = [1, 2, 3];
