/**
 * The Vireon case, scripted. Vireon is a fictional mid-size industrial pump
 * maker with its plant in Brno (Czechia). All names, figures and dates are simulated.
 */

export type ActorId =
  | "ceo" | "cfo" | "cco" | "sdir" | "coo" | "evp"
  | "tariff" | "asking" | "brindle" | "rush" | "harbor" | "quiet";

export type Actor = { id: ActorId; name: string; short: string; side: "inside" | "outside" };

export const ACTORS: Actor[] = [
  { id: "ceo", name: "CEO", short: "CEO", side: "inside" },
  { id: "cfo", name: "CFO", short: "CFO", side: "inside" },
  { id: "cco", name: "Head of sales", short: "Head of sales", side: "inside" },
  { id: "evp", name: "Head of services", short: "Services", side: "inside" },
  { id: "coo", name: "Head of operations", short: "Operations", side: "inside" },
  { id: "sdir", name: "Sales director", short: "Sales director", side: "inside" },
  { id: "tariff", name: "US tariff", short: "US tariff", side: "outside" },
  { id: "brindle", name: "Brindlemoor", short: "Brindlemoor", side: "outside" },
  { id: "asking", name: "4 US customers", short: "4 customers", side: "outside" },
  { id: "quiet", name: "7 other customers", short: "7 others", side: "outside" },
  { id: "rush", name: "Rushholt", short: "Rushholt", side: "outside" },
  { id: "harbor", name: "The distributor (Harbor Ridge)", short: "Distributor", side: "outside" },
];

export const actor = (id: ActorId) => ACTORS.find((a) => a.id === id)!;

/** Who was at the 26 Oct tariff meeting. */
export const IN_ROOM: ActorId[] = ["ceo", "cfo", "cco", "sdir"];

export type EvidenceKind = "measured" | "contract" | "rule" | "past" | "guess";
export type Evidence = { kind: EvidenceKind; text: string };

export const EVIDENCE_LABEL: Record<EvidenceKind, string> = {
  measured: "measured",
  contract: "contract",
  rule: "company rule",
  past: "past case",
  guess: "guess",
};

/** How the company carried something out. */
export type Carry = "on-time" | "late" | "partly" | "not-at-all" | "opposite";

export type Reaction = {
  who: ActorId;
  text: string;
  carry?: Carry;
  tone?: "calm" | "angry" | "ask";
  date?: string;
  ev?: Evidence;
};

export type Break = { id: string; text: string };

export type Round = {
  n: number;
  title: string;
  date: string;
  flow: string;
  /** Which lane reacts first. */
  order: "out-in" | "in-out";
  inside: Reaction[];
  outside: Reaction[];
  breaks: Break[];
  key?: boolean;
};

export const MOVE = {
  title: "Make Southeast Asia the lead growth market",
  short: "Southeast Asia first",
  open: 33,
};

export const ROUNDS: Round[] = [
  {
    n: 1, title: "A US tariff", date: "21–26 Oct", flow: "world → company", order: "out-in",
    outside: [{ who: "tariff", text: "A US tariff lands on Vireon's pumps.", tone: "angry", date: "21 Oct" }],
    inside: [
      { who: "ceo", text: "Meets the CFO and both sales heads. Decision: hold list prices.", carry: "on-time", date: "26 Oct" },
      { who: "coo", text: "Not in the room, though he owns the ship dates.", carry: "not-at-all", ev: { kind: "measured", text: "26 Oct meeting notes" } },
      { who: "evp", text: "Not in the room, though she owns the renewals.", carry: "not-at-all" },
    ],
    breaks: [{ id: "B1", text: "Ship dates and renewals left out of the tariff decision" }],
  },
  {
    n: 2, title: "Four customers ask", date: "22 Oct", flow: "outside → inside", order: "out-in",
    outside: [{ who: "asking", text: "Ask for price protection on €2.3M of the €6.2M open US orders.", tone: "ask", date: "22 Oct", ev: { kind: "measured", text: "open orders" } }],
    inside: [
      { who: "sdir", text: "The asks sit in sales. A follow-up is 29 days overdue.", carry: "late" },
      { who: "cco", text: "No answer means no protection.", carry: "not-at-all" },
    ],
    breaks: [{ id: "B2", text: "€2.3M of customer asks, unanswered" }],
  },
  {
    n: 3, title: "The plant", date: "November", flow: "inside", order: "in-out",
    inside: [
      { who: "coo", text: "Two fitters leave. Weekly US assembly hours fall to 372, then 368.", carry: "partly" },
      { who: "ceo", text: "Leadership's dashboard still says 410 hours, a figure from 19 Oct.", carry: "late", ev: { kind: "measured", text: "dashboard, 19 Oct" } },
    ],
    outside: [],
    breaks: [{ id: "B3", text: "Nobody links late ship dates to the customer asks" }],
  },
  {
    n: 4, title: "Renewals", date: "4 and 20 Dec", flow: "inside → outside", order: "in-out",
    inside: [
      { who: "evp", text: "Renews two service contracts, Brindlemoor and Rushholt, at full list price.", carry: "opposite", ev: { kind: "rule", text: "renew at list price" } },
    ],
    outside: [
      { who: "brindle", text: "Gets a double “no”: silence on protection, then a full-price renewal.", tone: "angry", date: "4 Dec" },
      { who: "rush", text: "The same double “no”.", tone: "angry", date: "20 Dec" },
    ],
    breaks: [{ id: "B4", text: "Two desks, two answers, same customers" }],
  },
  {
    n: 5, title: "The December pay review", date: "December", flow: "inside", order: "in-out", key: true,
    inside: [
      { who: "sdir", text: "Wrote the Southeast Asia plan. 60% of his bonus is on US growth.", carry: "opposite", ev: { kind: "rule", text: "2027 pay plan" } },
      { who: "cco", text: "Higher commission is paid only in North America.", carry: "opposite" },
      { who: "ceo", text: "Executive shares vest only if the Americas reach 25% of revenue. Southeast Asia doesn't count.", carry: "opposite" },
    ],
    outside: [],
    breaks: [{ id: "B5", text: "The Southeast Asia plan would be run by people paid to grow the US" }],
  },
];

export const BREAK_TEXT: Record<string, string> = Object.fromEntries(ROUNDS.flatMap((r) => r.breaks.map((b) => [b.id, b.text])));

/* ---------- the ranking flip ---------- */

export type OptionKey = "A" | "B" | "C";
export const OPTION_NAME: Record<OptionKey, string> = {
  A: "Southeast Asia lead",
  B: "US-led, assembly forward",
  C: "Split",
};

export type RankStage = {
  key: "paper" | "real" | "rule";
  label: string;
  order: OptionKey[];
  note: Partial<Record<OptionKey, { text: string; tone: "break" | "settle" | "maybe" | "ash" }>>;
};

export const RANK_STAGES: RankStage[] = [
  { key: "paper", label: "On paper", order: ["A", "B", "C"], note: { A: { text: "Ranks first", tone: "ash" } } },
  {
    key: "real", label: "Through Vireon", order: ["C", "B", "A"],
    note: { A: { text: "Drops: run by people paid to grow the US", tone: "break" }, C: { text: "Ranks first", tone: "maybe" }, B: { text: "Conditional on the plant", tone: "maybe" } },
  },
  {
    key: "rule", label: "Plus one rule", order: ["A", "B", "C"],
    note: { A: { text: "Conditional, best ranked", tone: "settle" }, C: { text: "Conditional", tone: "maybe" }, B: { text: "Conditional on the plant", tone: "maybe" } },
  },
];

export const PAY_FACTS = [
  { k: "US only", t: "Higher commission is paid only in North America" },
  { k: "6 months", t: "with no commission for new Southeast Asia hires" },
  { k: "25%", t: "Americas share of revenue needed for executive shares to vest. Today: about 14%" },
  { k: "60%", t: "of the plan author's bonus is on US growth" },
];

export const THE_RULE = {
  text: "Pay change signed at the December review",
  detail: "Higher commission counts Southeast Asia too. The share target counts the Americas plus Southeast Asia: about 20% today.",
  last: "December pay review",
  window: "The only window to change pay until December 2027.",
};

/* ---------- fixes, played back as moves ---------- */

export type FixVerdict = "settles" | "spirals" | "reopens" | "conditional";

export type Fix = {
  id: string;
  title: string;
  steps: { text: string; tone?: "break" | "settle" | "maybe" | "ink"; ev?: Evidence }[];
  verdict: FixVerdict;
  verdictText: string;
  /** For the live sequence: a break marker that moves on a Dec–Mar timeline. */
  timeline?: boolean;
};

export const FIXES: Fix[] = [
  {
    id: "ship", title: "A guaranteed ship date instead of a price cut", timeline: true,
    steps: [
      { text: "Offered to the four who asked: their orders ship by 29 Jan. The plant can cover them.", tone: "settle" },
      { text: "Played as a move: the seven others want the same.", tone: "maybe" },
      { text: "The gap opens on the March orders. No fitter can be hired and trained in time.", tone: "break", ev: { kind: "contract", text: "fitter notice 6–8 weeks" } },
      { text: "The plant manager: “orders 25% done”. The break jumps to Brindlemoor on 18 Dec, two weeks after its renewal.", tone: "break" },
    ],
    verdict: "spirals", verdictText: "Settles for four. Spirals for eleven.",
  },
  {
    id: "protect", title: "Price-protect the two customers who renew in December",
    steps: [
      { text: "Costs up to €115k.", tone: "ink" },
      { text: "The seven others (about €4M of orders) buy through the same distributor and can see the deal.", tone: "maybe" },
      { text: "If they copy, exposure reaches €620k.", tone: "break" },
      { text: "Whether they copy is a guess, so it becomes a question for the distributor.", tone: "maybe", ev: { kind: "guess", text: "ask the distributor by 4 Dec" } },
    ],
    verdict: "spirals", verdictText: "Spirals if they copy",
  },
  {
    id: "accel", title: "Change only the commission rule",
    steps: [
      { text: "Higher commission now counts Southeast Asia too.", tone: "settle" },
      { text: "Re-run: the plan's author is still paid against his own plan.", tone: "break", ev: { kind: "rule", text: "60% of bonus on US growth" } },
    ],
    verdict: "reopens", verdictText: "Reopens a blind spot",
  },
  {
    id: "both", title: "Change both pay terms, and pay the distributor a fixed fee instead of a rebate",
    steps: [
      { text: "Pay now points at Southeast Asia too.", tone: "settle" },
      { text: "A new chain opens: the distributor pushes US sales less hard.", tone: "maybe" },
      { text: "Its rebates came to only about €32k in two years.", tone: "ink", ev: { kind: "measured", text: "rebates, 2 years" } },
    ],
    verdict: "conditional", verdictText: "Settles if the distributor agrees",
  },
];

/* ---------- what the team leaves with ---------- */

export const OPTIONS_TABLE: {
  key: OptionKey;
  unchanged: { text: string; tone: "break" | "maybe" | "settle" };
  signed: { text: string; tone: "break" | "maybe" | "settle" };
  euros: string;
  last: string;
  questions: number;
}[] = [
  { key: "A", unchanged: { text: "Spirals: paid against it", tone: "break" }, signed: { text: "Conditional, best ranked", tone: "settle" }, euros: "Protection €0–620k + pay change ~€32–80k a year", last: "4 Dec and the December pay review", questions: 3 },
  { key: "B", unchanged: { text: "Conditional on the plant", tone: "maybe" }, signed: { text: "Conditional on the plant", tone: "maybe" }, euros: "Protection €0–620k; retention and assembly cost not in the data", last: "About 29 Jan (fitter notice 6–8 weeks)", questions: 3 },
  { key: "C", unchanged: { text: "Conditional", tone: "maybe" }, signed: { text: "Conditional", tone: "maybe" }, euros: "Both", last: "4 Dec", questions: 4 },
];

export const SIGNALS = [
  { name: "Weekly US hours at the plant", value: "368 h", note: "The real figure. The dashboard still says 410." },
  { name: "The distributor's other customers", value: "7", note: "About €4M of orders that could copy any deal." },
  { name: "December pay review agenda", value: "Dec", note: "The only window to change pay until December 2027." },
];

/* ---------- step 1: check the records against each other ---------- */

export type CheckKind = "contradiction" | "stale" | "collision" | "owner";

export type Check = {
  kind: CheckKind;
  /** General name of the check, true for any company. */
  label: string;
  /** What this kind of check looks for, in general words. */
  means: string;
  /** What it found in Vireon's records. */
  title: string;
  /** The two records that disagree. */
  a: string;
  b: string;
  sources: string[];
  /** The round where the rehearsal shows what it costs, and that round's blind spot. */
  round: number;
  breakId: string;
};

export const CHECKS: Check[] = [
  {
    kind: "contradiction", label: "Contradiction", means: "Two documents that can’t both hold",
    title: "The pay plan pulls against the proposal",
    a: "Proposal: Southeast Asia leads",
    b: "Pay plan: rewards US growth",
    sources: ["2027 pay plan · 4 rows", "growth proposal"],
    round: 5, breakId: "B5",
  },
  {
    kind: "stale", label: "Stale number", means: "A figure leadership watches that nobody updated",
    title: "The plant figure is 5 weeks old",
    a: "Dashboard: 410 h a week, from 19 Oct",
    b: "Latest weeks: 372 h, then 368 h",
    sources: ["leadership dashboard", "weekly plant hours"],
    round: 3, breakId: "B3",
  },
  {
    kind: "collision", label: "Collision", means: "Two decisions hit the same customer within weeks",
    title: "Renewals land on customers asking for a deal",
    a: "Brindlemoor, Rushholt ask for a price deal",
    b: "Services renews them at list: 4 and 20 Dec",
    sources: ["customer asks · 22 Oct", "rule: renew at list"],
    round: 4, breakId: "B4",
  },
  {
    kind: "owner", label: "Missing owner", means: "The person who carries it out wasn’t there",
    title: "Ship dates and renewals had no one in the room",
    a: "26 Oct: the tariff decision",
    b: "Not there: heads of operations, services",
    sources: ["26 Oct meeting notes"],
    round: 1, breakId: "B1",
  },
];

export const CHECK_BY_BREAK: Record<string, Check> = Object.fromEntries(CHECKS.map((c) => [c.breakId, c]));
export const CHECK_LINE = "The check finds the conflict. The rehearsal shows what it costs.";
