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
  /** What the AI is reading before it writes this answer. */
  reads?: string;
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
    n: 1, title: "A US tariff", date: "21–26 Oct", flow: "The world moves, the company responds", order: "out-in",
    outside: [{ who: "tariff", text: "A new US tariff hits Vireon's pumps.", tone: "angry", date: "21 Oct", reads: "Reading the tariff notice" }],
    inside: [
      { who: "ceo", text: "I met the CFO and both sales heads. We decided to hold our list prices.", carry: "on-time", date: "26 Oct", reads: "Reading the 26 Oct meeting notes" },
      { who: "coo", text: "I own the ship dates, but I wasn't in that meeting.", carry: "not-at-all", ev: { kind: "measured", text: "26 Oct meeting notes" }, reads: "Checking who was in the room" },
      { who: "evp", text: "I own the renewals, and I wasn't there either.", carry: "not-at-all", reads: "Checking who was in the room" },
    ],
    breaks: [{ id: "B1", text: "The people who own ship dates and renewals were left out of the tariff decision." }],
  },
  {
    n: 2, title: "Four customers ask for a deal", date: "22 Oct", flow: "Customers react, the company responds", order: "out-in",
    outside: [{ who: "asking", text: "We hold €2.3M of the €6.2M in open US orders. We are asking for price protection.", tone: "ask", date: "22 Oct", ev: { kind: "measured", text: "open orders" }, reads: "Reading the customers' emails" }],
    inside: [
      { who: "sdir", text: "The requests are sitting with my team. Our follow-up is 29 days overdue.", carry: "late", reads: "Reading the sales follow-up log" },
      { who: "cco", text: "We haven't answered. In practice, that means no protection.", carry: "not-at-all", reads: "Reading past answers to price requests" },
    ],
    breaks: [{ id: "B2", text: "€2.3M of customer requests are going unanswered." }],
  },
  {
    n: 3, title: "The plant", date: "November", flow: "Inside the company", order: "in-out",
    inside: [
      { who: "coo", text: "Two plant workers left. Our weekly US assembly hours fell to 372, then 368.", carry: "partly", reads: "Reading the weekly plant hours" },
      { who: "ceo", text: "My dashboard still shows 410 hours. That figure is from 19 Oct.", carry: "late", ev: { kind: "measured", text: "dashboard, 19 Oct" }, reads: "Checking the dashboard's last update" },
    ],
    outside: [],
    breaks: [{ id: "B3", text: "Nobody connects the late ship dates to the customers asking for a deal." }],
  },
  {
    n: 4, title: "Renewals", date: "4 and 20 Dec", flow: "The company acts, customers react", order: "in-out",
    inside: [
      { who: "evp", text: "Our standing rule is to renew at full list price. So Brindlemoor and Rushholt renew at list.", carry: "opposite", ev: { kind: "rule", text: "renew at list price" }, reads: "Reading the services rules" },
    ],
    outside: [
      { who: "brindle", text: "We asked for a better price and heard nothing. Then we got a full-price renewal.", tone: "angry", date: "4 Dec", reads: "Reading Brindlemoor's past emails" },
      { who: "rush", text: "Same for us: no answer, then full price.", tone: "angry", date: "20 Dec", reads: "Reading Rushholt's contract" },
    ],
    breaks: [{ id: "B4", text: "Two teams give the same customers two different answers." }],
  },
  {
    n: 5, title: "The December pay review", date: "December", flow: "Inside the company", order: "in-out", key: true,
    inside: [
      { who: "sdir", text: "I wrote the Southeast Asia plan. But 60% of my bonus depends on US growth.", carry: "opposite", ev: { kind: "rule", text: "2027 pay plan" }, reads: "Reading the 2027 pay plan" },
      { who: "cco", text: "Our higher commission is paid only on North American sales.", carry: "opposite", reads: "Reading the commission rules" },
      { who: "ceo", text: "Executive shares vest only if the Americas reach 25% of revenue. Southeast Asia doesn't count.", carry: "opposite", reads: "Reading the share plan" },
    ],
    outside: [],
    breaks: [{ id: "B5", text: "The Southeast Asia plan would be run by people who are paid to grow the US." }],
  },
];

export const BREAK_TEXT: Record<string, string> = Object.fromEntries(ROUNDS.flatMap((r) => r.breaks.map((b) => [b.id, b.text])));

/* ---------- the ranking flip ---------- */

export type OptionKey = "A" | "B" | "C";
export const OPTION_NAME: Record<OptionKey, string> = {
  A: "Lead with Southeast Asia",
  B: "Lead with the US, assemble there sooner",
  C: "Split between the two",
};

export type RankStage = {
  key: "paper" | "real" | "rule";
  label: string;
  order: OptionKey[];
  note: Partial<Record<OptionKey, { text: string; tone: "break" | "settle" | "maybe" | "ash" }>>;
};

export const RANK_STAGES: RankStage[] = [
  { key: "paper", label: "On paper", order: ["A", "B", "C"], note: { A: { text: "It has the best market case.", tone: "ash" } } },
  {
    key: "real", label: "Through Vireon", order: ["C", "B", "A"],
    note: { A: { text: "It drops: the people running it are paid to grow the US.", tone: "break" }, C: { text: "It moves up to first.", tone: "maybe" }, B: { text: "It holds if the plant keeps up.", tone: "maybe" } },
  },
  {
    key: "rule", label: "Plus one change", order: ["A", "B", "C"],
    note: { A: { text: "It is first again: pay now backs it.", tone: "settle" }, B: { text: "It holds if the plant keeps up.", tone: "maybe" }, C: { text: "It has the most open questions (4).", tone: "maybe" } },
  },
];

export const PAY_FACTS = [
  { k: "US only", t: "The higher commission is paid only on North American sales." },
  { k: "6 months", t: "New Southeast Asia hires get no commission for their first six months." },
  { k: "25%", t: "Executive shares vest only if the Americas reach 25% of revenue. They are at about 14% today." },
  { k: "60%", t: "The plan's author has 60% of his bonus tied to US growth." },
];

export const THE_RULE = {
  text: "Sign a pay change at the December review",
  detail: "The higher commission also counts Southeast Asia. The share target counts the Americas plus Southeast Asia, about 20% today.",
  last: "December pay review",
  window: "It is the only chance to change pay until December 2027.",
};

/* ---------- fixes, each rehearsed again ---------- */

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
    id: "ship", title: "Promise a ship date instead of cutting the price", timeline: true,
    steps: [
      { text: "Offered to the four customers who asked, their orders ship by 29 Jan. The plant can cover them.", tone: "settle" },
      { text: "But the seven other customers hear about it and want the same promise.", tone: "maybe" },
      { text: "That opens a gap on the March orders. No new worker can be hired and trained in time.", tone: "break", ev: { kind: "contract", text: "notice period 6–8 weeks" } },
      { text: "The plant manager says the orders are “25% done”. The problem moves up to Brindlemoor on 18 Dec, two weeks after its renewal.", tone: "break" },
    ],
    verdict: "spirals", verdictText: "Settles for four customers. Spirals for all eleven.",
  },
  {
    id: "protect", title: "Protect the price for the two customers who renew in December",
    steps: [
      { text: "It costs up to €115k.", tone: "ink" },
      { text: "Seven other customers, with about €4M of orders, buy through the same distributor. They can see the deal.", tone: "maybe" },
      { text: "If they ask for the same, the exposure grows to €620k.", tone: "break" },
      { text: "Whether they will is a guess. So it becomes a question for the distributor.", tone: "maybe", ev: { kind: "guess", text: "ask the distributor by 4 Dec" } },
    ],
    verdict: "spirals", verdictText: "Spirals if the others copy it",
  },
  {
    id: "accel", title: "Change only the commission rule",
    steps: [
      { text: "The higher commission now counts Southeast Asia too.", tone: "settle" },
      { text: "On a re-run, the plan's author is still paid against his own plan.", tone: "break", ev: { kind: "rule", text: "60% of bonus on US growth" } },
    ],
    verdict: "reopens", verdictText: "The blind spot comes back",
  },
  {
    id: "both", title: "Change both pay terms, and pay the distributor a fixed fee instead of a rebate",
    steps: [
      { text: "Pay now rewards Southeast Asia growth too.", tone: "settle" },
      { text: "But a new chain starts: the distributor pushes US sales less hard.", tone: "maybe" },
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
  { key: "A", unchanged: { text: "Fails: the team is paid to grow the US", tone: "break" }, signed: { text: "Ranks best, with conditions", tone: "settle" }, euros: "Protection €0–620k + pay change ~€32–80k a year", last: "4 Dec and the December pay review", questions: 3 },
  { key: "B", unchanged: { text: "Holds if the plant keeps up", tone: "maybe" }, signed: { text: "Holds if the plant keeps up", tone: "maybe" }, euros: "Protection €0–620k. Retention and assembly costs aren’t in the data.", last: "About 29 Jan (hiring takes 6–8 weeks’ notice)", questions: 3 },
  { key: "C", unchanged: { text: "Holds, with conditions", tone: "maybe" }, signed: { text: "Holds, with conditions", tone: "maybe" }, euros: "Both sets of costs", last: "4 Dec", questions: 4 },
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
    a: "The proposal makes Southeast Asia the lead market.",
    b: "The 2027 pay plan rewards US growth.",
    sources: ["2027 pay plan · 4 rows", "growth proposal"],
    round: 5, breakId: "B5",
  },
  {
    kind: "stale", label: "Stale number", means: "A figure leadership watches that nobody updated",
    title: "The plant figure is five weeks old",
    a: "The dashboard shows 410 hours a week, from 19 Oct.",
    b: "The latest weeks were 372 hours, then 368.",
    sources: ["leadership dashboard", "weekly plant hours"],
    round: 3, breakId: "B3",
  },
  {
    kind: "collision", label: "Collision", means: "Two decisions hit the same customer within weeks",
    title: "Full-price renewals hit customers who asked for a deal",
    a: "Brindlemoor and Rushholt are asking for a better price.",
    b: "Services will renew them at full list price on 4 and 20 Dec.",
    sources: ["customer asks · 22 Oct", "rule: renew at list"],
    round: 4, breakId: "B4",
  },
  {
    kind: "owner", label: "Missing owner", means: "The person who carries it out wasn’t there",
    title: "Nobody who owns ship dates or renewals was in the room",
    a: "The tariff decision was made on 26 Oct.",
    b: "The heads of operations and services weren’t there.",
    sources: ["26 Oct meeting notes"],
    round: 1, breakId: "B1",
  },
];

export const CHECK_BY_BREAK: Record<string, Check> = Object.fromEntries(CHECKS.map((c) => [c.breakId, c]));
export const CHECK_LINE = "The check finds the conflict. The rehearsal shows what it costs.";
