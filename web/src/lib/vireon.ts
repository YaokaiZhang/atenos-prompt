/**
 * The Vireon case, scripted from the organisers' data pack (case "today": 23 Nov 2026).
 * Every name, figure and date shown here is taken from, or consistent with, the pack's
 * files; record names point at the file (and row) each line rests on.
 */

export type ActorId =
  | "ceo" | "cfo" | "board" | "cco" | "sdir" | "sellers" | "sea" | "coo" | "plant" | "evp" | "staff"
  | "tariff" | "asking" | "brindle" | "rush" | "quiet" | "harbor" | "kest" | "tanjong";

export type EvidenceKind = "measured" | "contract" | "rule" | "past" | "guess";
export type Evidence = { kind: EvidenceKind; text: string };

export const EVIDENCE_LABEL: Record<EvidenceKind, string> = {
  measured: "measured",
  contract: "contract",
  rule: "company rule",
  past: "past case",
  guess: "guess",
};

/* ---------- the records each party is learned from ---------- */

export type RecordOrigin = "internal" | "customer" | "public";
export type RecordId = string;

export type Doc = {
  file: string;
  /** Where it was read from. */
  source: string;
  date: string;
  origin: RecordOrigin;
  /** The lines the party relies on, quoted. */
  excerpt: string;
};

export const RECORDS: Record<RecordId, Doc> = {
  /* internal: Vireon's own records */
  meeting: { file: "meetings.csv · tariff-response", source: "Leadership meetings", date: "26 Oct 2026", origin: "internal", excerpt: "US tariff response. Attendees: Sales director, CEO, CFO, CCO. Decide how US prices answer the higher tariff." },
  decHold: { file: "decisions.csv · hold-us-prices", source: "Decision log", date: "15 Jul 2026", origin: "internal", excerpt: "Hold US list prices. Tripwire fired: 15% on 21 Oct. Response (hold, surcharge or US assembly) still open." },
  decRenew: { file: "decisions.csv · renew-service-contracts", source: "Decision log", date: "30 Jun 2026", origin: "internal", excerpt: "Renew US service contracts at list price, no discounts. Revisit under 90%. Condition met: 84% on 16 Oct." },
  proposal: { file: "decisions.csv · spearhead-southeast-asia", source: "Decision log", date: "Nov 2026", origin: "internal", excerpt: "Proposed by the sales director: invest the €6M 2027 spearhead budget in Southeast Asia, not the US." },
  budget: { file: "spearhead_budget.csv", source: "Spearhead proposal", date: "Nov 2026", origin: "internal", excerpt: "Sales team expansion €2.5M · Distributors and service €1.5M · Marketing €1.2M · Application engineering €0.8M" },
  payBonus: { file: "incentive_plan_2027.csv · Sales leadership bonus", source: "2027 incentive plan", date: "Nov 2026", origin: "internal", excerpt: "Sales director: annual bonus weighted 60% on US bookings growth through Harbor Ridge, 40% on group growth." },
  payAccel: { file: "incentive_plan_2027.csv · New-market accelerator", source: "2027 incentive plan", date: "Nov 2026", origin: "internal", excerpt: "Regional sales teams: 1.5× commission applies only to bookings in North America." },
  payHires: { file: "incentive_plan_2027.csv · Southeast Asia new hires", source: "2027 incentive plan", date: "Nov 2026", origin: "internal", excerpt: "New hires in Southeast Asia: no commission in the first six months. Flat quotas, no accelerator." },
  payLtip: { file: "incentive_plan_2027.csv · Executive long-term incentive", source: "2027 incentive plan", date: "Nov 2026", origin: "internal", excerpt: "Shares vest only when the Americas reach 25% of group revenue by end of 2028. Southeast Asia does not count." },
  payReview: { file: "incentive_plan_2027.csv · Review", source: "2027 incentive plan", date: "Nov 2026", origin: "internal", excerpt: "Reviewed each December; changed only at the start of a fiscal year." },
  hours: { file: "brno_assembly_hours_weekly.csv", source: "Brno plant", date: "23 Nov 2026", origin: "internal", excerpt: "US-order hours a week: 410 (19 Oct) · 372 · 368 · 376 planned (23 Nov). Fitters on US orders: 12 → 10. Needed: 400." },
  dash: { file: "instrument_readings.csv · brno-assembly-hours", source: "Leadership dashboard", date: "19 Oct 2026", origin: "internal", excerpt: "Last reading: 410 hours a week. Status: holding." },
  resign: { file: "events_log.csv · 25 Sep 2026", source: "Event log", date: "25 Sep 2026", origin: "internal", excerpt: "Two Brno separator fitters resign. They leave on 6 and 20 Nov." },
  orders: { file: "us_separator_orders_open.csv", source: "Open orders", date: "23 Nov 2026", origin: "internal", excerpt: "11 open US orders, €6.2M. Tariff at 15%: +€620k. The 4 asking for protection: €2.3M of orders, +€225k." },
  renewals: { file: "us_service_contract_renewals.csv", source: "Service contracts", date: "23 Nov 2026", origin: "internal", excerpt: "Refused a discount at renewal: 6 · let service lapse: 5 · 1 more still open. Next due: Brindlemoor 4 Dec (€108k/yr), Rushholt 20 Dec (€183k/yr)." },
  renewQ: { file: "us_service_renewals_quarterly.csv", source: "Renewal report", date: "16 Oct 2026", origin: "internal", excerpt: "Q2 2026: 17 of 18 renewed (94%). Q3 2026: 16 of 19 (84%)." },
  pipeline: { file: "us_pipeline_deals.csv", source: "Harbor Ridge pipeline", date: "21 Nov 2026", origin: "internal", excerpt: "Oct 2026 lead-time losses: 4, three to Keelson Metering. Apr 2026: Brindlemoor buys from Tallgrass on lead time." },
  lostPrice: { file: "us_lost_deals_price_share_monthly.csv", source: "Harbor Ridge pipeline", date: "4 Nov 2026", origin: "internal", excerpt: "Lost on price: 30% in October. Trailing 12 months: 43%." },
  followups: { file: "follow_ups.csv", source: "Leadership weekly", date: "28 Oct 2026", origin: "internal", excerpt: "Tariff exposure by order, due 25 Oct: in progress. Call the 3 lapsed accounts, due 28 Oct: in progress." },
  /* earlier months, read by the tests on the past */
  lostEarly: { file: "us_lost_deals_price_share_monthly.csv", source: "Distributor pipeline", date: "Jun 2026", origin: "internal", excerpt: "Lost on price: 43% in Jan – Mar 2026 (13 of 30), 46% in Apr – Jun (16 of 35). The top reason every quarter." },
  renewEarly: { file: "us_service_renewals_quarterly.csv", source: "Renewal report", date: "Jun 2026", origin: "internal", excerpt: "Q1 2026: 15 of 16 renewed (94%). Q2 2026: 17 of 18 (94%)." },
  lapseFeb: { file: "us_service_contract_renewals.csv · SC-US-036", source: "Service contracts", date: "19 Feb 2026", origin: "internal", excerpt: "Customer asked for a discount, was refused, and let its €140k service contract lapse." },
  lostMar: { file: "us_pipeline_deals.csv · HR-2026-0293", source: "Distributor pipeline", date: "27 Mar 2026", origin: "internal", excerpt: "Key customer: €397k separator order lost to a rival on price." },
  lostApr: { file: "us_pipeline_deals.csv · HR-2026-0298", source: "Distributor pipeline", date: "2 Apr 2026", origin: "internal", excerpt: "Key customer: €233k of pumps lost to a rival on slow delivery." },
  priceIndex: { file: "price_position_monthly.csv · US dosing pumps", source: "Price position", date: "Jun 2026", origin: "internal", excerpt: "Rival price index: 101.5 → 103.5 in March 2026. Flat at 103.5 since." },
  dealsMay: { file: "deals_closed_monthly.csv · US 2026-05", source: "Distributor pipeline", date: "May 2026", origin: "internal", excerpt: "Deals lost in May 2026: 5 on price, 5 on slow delivery." },
  pumps: { file: "harbor_ridge_monthly.csv", source: "Distributor", date: "Jun 2026", origin: "customer", excerpt: "Dosing pumps sold: 939 in Jan – Mar 2026 (1,065 a year earlier), 917 in Apr – Jun (1,136)." },
  separators: { file: "us_equipment_margin_monthly.csv · Separators", source: "Equipment sales", date: "Jun 2026", origin: "internal", excerpt: "Apr – Jun 2026: 9 separators, €5.19M. A year earlier: 8, €4.46M." },
  headcount: { file: "headcount_monthly.csv", source: "Headcount", date: "Jun 2026", origin: "internal", excerpt: "US field team: 29, no hires in Jan – Mar 2026. Brno factory: 379 → 377 in Apr – Jun (13 joined, 15 left)." },
  shipped: { file: "events_log.csv · 31 Oct 2026", source: "Event log", date: "31 Oct 2026", origin: "internal", excerpt: "US separator shipments pulled forward before the 15% tariff: 5 units in October, none in November." },

  /* customers and distributor */
  asks: { file: "events_log.csv · 22 Oct 2026", source: "Harbor Ridge report", date: "22 Oct 2026", origin: "customer", excerpt: "Four of the eleven open separator customers ask for price protection, Brindlemoor and Rushholt among them." },
  rebates: { file: "harbor_ridge_monthly.csv", source: "Harbor Ridge", date: "Nov 2026", origin: "customer", excerpt: "3% growth rebate: €32k in Q2 2025, €0 in every other quarter. US volume down year on year since." },
  harborTerms: { file: "company_profile.csv · Harbor Ridge", source: "Distribution terms", date: "2026", origin: "customer", excerpt: "23% commission on list value, plus a 3% rebate on US volume growth, paid from the international growth budget." },

  /* public sources */
  tariff: { file: "tariff_schedule.csv", source: "US trade bulletin", date: "21 Oct 2026", origin: "public", excerpt: "EU-made separators: 5% → 15% from 1 Nov 2026." },
  rivals: { file: "events_log.csv · competitors", source: "Public · rival moves", date: "May 2026", origin: "public", excerpt: "Jul 2025: Tallgrass and Keelson raise list prices ~1.5%. Mar 2026: local US makers raise ~2%. May 2026: Tallgrass offers 8-week lead times." },
  seaRival: { file: "events_log.csv · Feb 2026", source: "Public · rival moves", date: "Feb 2026", origin: "public", excerpt: "A regional pump maker opens a service centre in Ho Chi Minh City." },
  odds: { file: "us_tariffs_end_probability_daily.csv", source: "Public · prediction market", date: "23 Nov 2026", origin: "public", excerpt: "Odds US tariffs on EU goods end within 12 months: 27% today, 32% at most this year." },
};

/* ---------- the cast ---------- */

export type Learned = { text: string; kind: EvidenceKind; rec?: RecordId };

export type Actor = {
  id: ActorId;
  name: string;
  short: string;
  side: "inside" | "outside";
  /** What kind of party this is, in plain words. */
  kind: string;
  records: RecordId[];
  learned: Learned[];
  /** A trigger, not a party: shown in the rounds, not in the cast. */
  event?: boolean;
  /** Who answers the dated question when this party has to guess. */
  owner?: string;
};

export const ACTORS: Actor[] = [
  /* inside Vireon */
  { id: "ceo", name: "CEO", short: "CEO", side: "inside", kind: "Leadership",
    records: ["meeting", "dash", "payLtip"],
    learned: [
      { text: "Decided the tariff response with four people in the room.", kind: "measured", rec: "meeting" },
      { text: "Watches a factory figure last updated on 19 Oct.", kind: "measured", rec: "dash" },
      { text: "Gets shares only if the Americas reach 25% of revenue.", kind: "rule", rec: "payLtip" },
    ] },
  { id: "cfo", name: "CFO", short: "CFO", side: "inside", kind: "Finance",
    records: ["meeting", "orders", "odds"],
    learned: [
      { text: "Owns the assumption that the US tariff stays under 10%. It is 15%.", kind: "measured", rec: "tariff" },
      { text: "The tariff adds €620k to the 11 open US orders.", kind: "measured", rec: "orders" },
    ] },
  { id: "board", name: "December pay review", short: "Pay review", side: "inside", kind: "Leadership",
    records: ["payReview", "payLtip"],
    learned: [{ text: "Pay is reviewed each December and holds for the year.", kind: "rule", rec: "payReview" }] },
  { id: "cco", name: "Head of sales", short: "Head of sales", side: "inside", kind: "Sales",
    records: ["decHold", "payAccel", "asks"],
    learned: [
      { text: "Owns the decision to hold US prices. Its warning sign went off on 21 Oct; no response yet.", kind: "measured", rec: "decHold" },
      { text: "The 1.5× commission pays only on North American sales.", kind: "rule", rec: "payAccel" },
    ] },
  { id: "sdir", name: "Sales director", short: "Sales director", side: "inside", kind: "Sales",
    records: ["proposal", "payBonus", "followups"],
    learned: [
      { text: "Wrote the Southeast Asia proposal.", kind: "measured", rec: "proposal" },
      { text: "60% of the bonus depends on US sales growth.", kind: "rule", rec: "payBonus" },
      { text: "The list of orders hit by the tariff, due 25 Oct, is still not done.", kind: "measured", rec: "followups" },
    ] },
  { id: "sellers", name: "Your sales team", short: "Sales team", side: "inside", kind: "Sales",
    records: ["payAccel", "payBonus"],
    learned: [{ text: "Paid 1.5× commission on North American sales only.", kind: "rule", rec: "payAccel" }] },
  { id: "sea", name: "Southeast Asia sales", short: "SE Asia sales", side: "inside", kind: "Sales",
    records: ["payHires", "budget"],
    learned: [
      { text: "New hires earn no commission for their first six months.", kind: "rule", rec: "payHires" },
      { text: "€2.5M of the €6M is for new sales hires.", kind: "measured", rec: "budget" },
    ] },
  { id: "coo", name: "Head of operations", short: "Operations", side: "inside", kind: "Operations",
    records: ["meeting", "hours"],
    learned: [
      { text: "Was not at the 26 Oct tariff meeting.", kind: "measured", rec: "meeting" },
      { text: "Owns the assumption that the factory gives 400 hours a week to US orders.", kind: "rule", rec: "hours" },
    ] },
  { id: "plant", name: "Factory manager", short: "Factory manager", side: "inside", kind: "Operations",
    records: ["hours", "resign"],
    learned: [{ text: "Hours a week on US orders: 372, 368, then 376 planned. 400 needed.", kind: "measured", rec: "hours" }] },
  { id: "evp", name: "Head of services", short: "Services", side: "inside", kind: "Services",
    records: ["decRenew", "renewQ", "meeting"],
    learned: [
      { text: "Renews at full price, no discounts.", kind: "rule", rec: "decRenew" },
      { text: "Renewals fell from 94% to 84% last quarter, below the 90% that calls for a rethink.", kind: "measured", rec: "renewQ" },
    ] },
  { id: "staff", name: "Factory workers", short: "Factory workers", side: "inside", kind: "Employees",
    records: ["resign", "hours"],
    learned: [{ text: "Two workers resigned in September; workers on US orders fell from 12 to 10.", kind: "measured", rec: "hours" }] },

  /* outside */
  { id: "tariff", name: "US tariff on EU-made machines", short: "US tariff", side: "outside", kind: "Event", event: true, records: ["tariff"], learned: [] },
  { id: "asking", name: "4 US customers", short: "4 customers", side: "outside", kind: "Customers",
    records: ["asks", "orders"],
    learned: [{ text: "Asked to keep their old price the day after the tariff news: €2.3M of open orders.", kind: "measured", rec: "asks" }] },
  { id: "brindle", name: "Brindlemoor Regional Water Utility", short: "Brindlemoor", side: "outside", kind: "Customer",
    records: ["asks", "renewals", "pipeline", "orders"],
    learned: [
      { text: "Asked to keep its old price on 22 Oct. Service renewal due 4 Dec, €108k a year.", kind: "measured", rec: "renewals" },
      { text: "Bought from a rival in April because it delivered faster.", kind: "past", rec: "pipeline" },
    ] },
  { id: "rush", name: "Rushholt Produce Packers", short: "Rushholt", side: "outside", kind: "Customer",
    records: ["asks", "renewals"],
    learned: [{ text: "Asked to keep its old price. Service renewal due 20 Dec, €183k a year.", kind: "measured", rec: "renewals" }] },
  { id: "quiet", name: "7 other customers", short: "7 others", side: "outside", kind: "Customers", owner: "Head of sales",
    records: ["orders"],
    learned: [
      { text: "About €4M of open orders, through the same distributor.", kind: "measured", rec: "orders" },
      { text: "No record of how they react to another customer's deal.", kind: "guess" },
    ] },
  { id: "harbor", name: "Harbor Ridge (distributor)", short: "Distributor", side: "outside", kind: "Distributor",
    records: ["harborTerms", "rebates", "asks"],
    learned: [
      { text: "Earns 23% commission, plus a growth bonus that paid €32k in two years.", kind: "measured", rec: "rebates" },
      { text: "Passed on the four requests to keep old prices.", kind: "measured", rec: "asks" },
    ] },
  { id: "kest", name: "Keelson Metering", short: "Keelson", side: "outside", kind: "Rival · US",
    records: ["pipeline", "rivals"],
    learned: [
      { text: "Raised prices along with the market.", kind: "past", rec: "rivals" },
      { text: "Won 3 of the 4 deals Vireon lost on slow delivery in October.", kind: "measured", rec: "pipeline" },
    ] },
  { id: "tanjong", name: "Regional rival, Southeast Asia", short: "Regional rival", side: "outside", kind: "Rival · SE Asia",
    records: ["seaRival"],
    learned: [{ text: "Opened a service centre in Ho Chi Minh City in February.", kind: "measured", rec: "seaRival" }] },
];

export const actor = (id: ActorId) => ACTORS.find((a) => a.id === id)!;
export const CAST = ACTORS.filter((a) => !a.event);

/** How the company carried something out. */
export type Carry = "on-time" | "late" | "partly" | "not-at-all" | "opposite";

export type Reaction = {
  who: ActorId;
  text: string;
  carry?: Carry;
  tone?: "calm" | "angry" | "ask";
  date?: string;
  ev?: Evidence;
  /** The record the answer rests on. */
  rec?: RecordId;
  /** A second record pointing the same way. */
  also?: RecordId;
  /** What a generic AI persona (no records) would have guessed. The records overrule it. */
  persona?: string;
};

export type Round = {
  n: number;
  title: string;
  date: string;
  items: Reaction[];
};

/** The four rounds played forward from today (23 Nov 2026). */
export const ROUNDS: Round[] = [
  {
    n: 1, title: "Renewals", date: "4 and 20 Dec",
    items: [
      { who: "evp", text: "Our rule: renew at full price.", carry: "opposite", ev: { kind: "rule", text: "Full price, no discounts." }, rec: "decRenew" },
      { who: "brindle", text: "Cancels service. 5 of 6 customers did when refused a discount.", persona: "Grumbles, then renews.", tone: "angry", date: "4 Dec", ev: { kind: "past", text: "Refused a discount: 5 of 6 cancelled." }, rec: "renewals" },
      { who: "rush", text: "Same for us, on 20 Dec.", tone: "angry", date: "20 Dec", ev: { kind: "measured", text: "Renewal due 20 Dec, €183k a year." }, rec: "renewals" },
    ],
  },
  {
    n: 2, title: "Pay plan signed", date: "December",
    items: [
      { who: "sellers", text: "Keeps selling in the US, where they earn 1.5× commission.", persona: "Pushes Southeast Asia, as asked.", carry: "opposite", ev: { kind: "rule", text: "1.5× commission: North America only." }, rec: "payAccel" },
      { who: "sdir", text: "I wrote the plan. 60% of my bonus is US growth.", carry: "opposite", ev: { kind: "rule", text: "Bonus weight on US growth: 60%." }, rec: "payBonus" },
      { who: "board", text: "Pay is set once a year. This runs all of 2027.", tone: "calm", ev: { kind: "rule", text: "Reviewed each December." }, rec: "payReview" },
      { who: "ceo", text: "Our share awards count the Americas only. Asia doesn't count.", carry: "opposite", ev: { kind: "rule", text: "Americas at 25% of revenue." }, rec: "payLtip" },
    ],
  },
  {
    n: 3, title: "Southeast Asia launch", date: "Jan – Feb 2027",
    items: [
      { who: "sea", text: "No commission for the first 6 months. Most candidates say no.", carry: "partly", date: "Jan", ev: { kind: "rule", text: "No commission in the first six months." }, rec: "payHires", also: "budget" },
      { who: "tanjong", text: "We already service customers in Ho Chi Minh City.", tone: "calm", date: "Feb", ev: { kind: "measured", text: "Service centre opened Feb 2026." }, rec: "seaRival" },
      { who: "cco", text: "Top commission still pays on US sales only.", carry: "opposite", ev: { kind: "rule", text: "1.5× counts North America only." }, rec: "payAccel" },
    ],
  },
  {
    n: 4, title: "US orders ship late", date: "Feb – Mar 2027",
    items: [
      { who: "kest", text: "Doesn’t cut prices. Wins when you deliver late.", persona: "Cuts prices to win share.", tone: "angry", date: "Mar", ev: { kind: "measured", text: "Won 3 of 4 deals lost on slow delivery, Oct." }, rec: "pipeline", also: "rivals" },
      { who: "brindle", text: "Our order is late. We ask a rival to quote, like in April.", tone: "angry", date: "Mar", ev: { kind: "past", text: "Bought from a faster rival, Apr 2026." }, rec: "pipeline" },
      { who: "plant", text: "Too few workers: 376 hours a week, March needs 400.", carry: "partly", date: "Feb", ev: { kind: "measured", text: "Weekly hours, 23 Nov." }, rec: "hours" },
      { who: "staff", text: "Workers on US orders: 12 down to 10.", carry: "opposite", ev: { kind: "measured", text: "Two resigned in September." }, rec: "resign" },
      { who: "quiet", text: "Some of us ask for quotes too.", tone: "ask", date: "Mar", ev: { kind: "guess", text: "Ask the head of sales by 18 Dec" } },
    ],
  },
];

/** How many reactions overruled the generic persona guess. */
export const OVERRULED = ROUNDS.reduce((n, r) => n + r.items.filter((it) => it.persona).length, 0);

/* ---------- open questions: priced, owned and dated ---------- */

/**
 * "check": cheap to answer and could change the decision.
 * "insure": nobody can know it in time, so hedge it.
 */
export type CruxKind = "check" | "insure";

export type Crux = {
  id: string;
  /** The question, in plain words. */
  q: string;
  /** What knowing (or hedging) it is worth, in € thousands. */
  worth: number;
  /** How that figure is built, from the pack's figures. Shown on hover. */
  basis: string;
  kind: CruxKind;
  /** Who asks, and who they ask. */
  owner: string;
  ask?: string;
  by: string;
  effort?: string;
  ifYes: string;
  ifNo: string;
  /** For "insure": the hedge. */
  hedge?: string;
  /** What each answer adds to the verdict. */
  verdict?: { yes: string; no: string };
  options: OptionKey[];
};

/** The decision meeting the desk counts down to. */
export const DECISION_DAY = "Thursday";

export const OPEN_QUESTIONS: Crux[] = [
  {
    id: "copy", q: "Will the 7 other customers want the same price deal?", worth: 505,
    basis: "The tariff adds €620k across all 11 open orders, against €115k for the two customers renewing in December.",
    kind: "check", owner: "Head of sales", ask: "the distributor", by: "2 Dec",
    ifYes: "Promise delivery dates, not lower prices", ifNo: "Give the 2 December renewals their discount (€115k)",
    verdict: { yes: "promise delivery dates, not lower prices", no: "give the 2 December renewals their discount" },
    options: ["A", "B", "C"],
  },
  {
    id: "fee", q: "Will the distributor take a flat fee instead of a growth bonus?", worth: 320,
    basis: "About €4M of the open orders ship through the distributor. Its growth bonus paid €32k in two years.",
    kind: "check", owner: "Head of sales", ask: "the distributor", by: "2 Dec",
    ifYes: "Pay a flat fee", ifNo: "Keep the growth bonus",
    verdict: { yes: "pay the distributor a fixed fee", no: "keep the distributor's growth bonus" },
    options: ["A", "C"],
  },
  {
    id: "follow", q: "Would the 7 follow your key customer to a rival?", worth: 410,
    basis: "Your key customer plus the 7 others: about €4.6M of open orders.",
    kind: "insure", owner: "Head of sales", by: "18 Dec",
    ifYes: "Losing one account becomes losing eight", ifNo: "Only the key customer is at risk",
    hedge: "Ship the key customer's order first (due 18 Dec). No cost.",
    options: ["A", "B", "C"],
  },
  {
    id: "staff", q: "Can the factory staff the March orders?", worth: 280,
    basis: "The factory gives 376 hours a week to US orders; 400 are needed. Four orders ship in March.",
    kind: "check", owner: "Head of operations", ask: "factory manager", by: "29 Jan",
    ifYes: "Promise March ship dates", ifNo: "Move March orders to the Finnish plant",
    options: ["B", "C"],
  },
  {
    id: "stay", q: "Will the factory workers stay?", worth: 250,
    basis: "Workers on US orders fell from 12 to 10 since September.",
    kind: "insure", owner: "Head of operations", by: "15 Jan",
    ifYes: "March orders ship on time", ifNo: "Orders slip, renewals fall",
    hedge: "Retention bonus for the 10 workers on US orders.",
    options: ["B"],
  },
];

/** Open questions, most valuable first. */
export const CRUX_BY_WORTH = [...OPEN_QUESTIONS].sort((a, b) => b.worth - a.worth);
/** The two calls to make before the decision: the most valuable "check" items. */
export const CRUX_TOP = CRUX_BY_WORTH.filter((c) => c.kind === "check").slice(0, 2);
export const CRUX_REST = CRUX_BY_WORTH.filter((c) => !CRUX_TOP.includes(c));

/** A question not worth a call: knowing the answer would not change Thursday's choice. */
export const NOT_WORTH = [
  {
    q: "Will the tariff end?", tag: "Stop debating",
    line: "Your plan works either way.",
    basis: "Worth €0 to know. Betting markets give it 27% today, 32% at most this year, and the plan is already reviewed if the tariff falls below 5%.",
    rec: "odds" as RecordId,
  },
];

/* ---------- the options ---------- */

export type OptionKey = "A" | "B" | "C";
export const OPTION_NAME: Record<OptionKey, string> = {
  A: "Lead with Southeast Asia",
  B: "Lead with the US, build there sooner",
  C: "Split between the two",
};

/* ---------- fixes, each played out again ---------- */

export type FixVerdict = "settles" | "spirals" | "reopens" | "conditional";

export type Fix = {
  id: string;
  title: string;
  verdict: FixVerdict;
  /** For the live sequence: a break marker that moves on a Dec–Mar timeline. */
  timeline?: boolean;
};

export const FIXES: Fix[] = [
  { id: "ship", title: "Promise a ship date instead of cutting the price", timeline: true, verdict: "spirals" },
  { id: "protect", title: "Keep the old price for the two customers who renew in December", verdict: "spirals" },
  { id: "accel", title: "Change only the commission rule", verdict: "reopens" },
  { id: "both", title: "Change both pay terms, and pay the distributor a flat fee instead of a growth bonus", verdict: "conditional" },
];

/* ---------- what the team leaves with ---------- */

type Tone = "break" | "maybe" | "settle";

export const OPTIONS_TABLE: { key: OptionKey; unchanged: { text: string; tone: Tone }; signed: { text: string; tone: Tone }; last: string }[] = [
  { key: "A", unchanged: { text: "Fails", tone: "break" }, signed: { text: "Ranks first", tone: "settle" }, last: "December pay review" },
  { key: "B", unchanged: { text: "Only if the factory keeps up", tone: "maybe" }, signed: { text: "Only if the factory keeps up", tone: "maybe" }, last: "29 Jan" },
  { key: "C", unchanged: { text: "Holds, with conditions", tone: "maybe" }, signed: { text: "Holds, with conditions", tone: "maybe" }, last: "4 Dec" },
];

/** Signals that trigger a pre-agreed action. None is owned by the plan's author (the sales director). */
export const TRIPWIRES: { signal: string; owner: string; action: string; rec: RecordId }[] = [
  { signal: "Key customer asks a rival to quote", owner: "CEO", action: "Calls them that week", rec: "pipeline" },
  { signal: "Factory under 300 hours a week", owner: "Head of operations", action: "Moves March orders to the Finnish plant", rec: "hours" },
  { signal: "Southeast Asia hiring behind plan by March", owner: "CFO", action: "Pauses the €2.5M hiring budget", rec: "budget" },
];

/* ---------- the records read for this run ---------- */

/** Rows read from the pack's files (all 31, headers excluded). */
export const SOURCE_FILES = 2717;
