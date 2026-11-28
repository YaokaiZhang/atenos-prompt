/**
 * The Vireon case, scripted. Vireon is a fictional mid-size industrial pump
 * maker with its plant in Brno. All names, figures and dates are simulated.
 */

export type ActorId =
  | "ceo" | "cfo" | "cco" | "sdir" | "coo" | "evp"
  | "tariff" | "asking" | "brindle" | "rush" | "harbor" | "quiet";

export type Actor = { id: ActorId; name: string; short: string; side: "inside" | "outside" };

export const ACTORS: Actor[] = [
  { id: "ceo", name: "CEO", short: "CEO", side: "inside" },
  { id: "cfo", name: "CFO", short: "CFO", side: "inside" },
  { id: "cco", name: "CCO", short: "CCO", side: "inside" },
  { id: "evp", name: "EVP Services", short: "Services", side: "inside" },
  { id: "coo", name: "COO", short: "COO", side: "inside" },
  { id: "sdir", name: "Sales director", short: "Sales dir.", side: "inside" },
  { id: "tariff", name: "US tariff", short: "US tariff", side: "outside" },
  { id: "asking", name: "4 US customers", short: "4 asking", side: "outside" },
  { id: "brindle", name: "Brindlemoor", short: "Brindlemoor", side: "outside" },
  { id: "rush", name: "Rushholt", short: "Rushholt", side: "outside" },
  { id: "quiet", name: "7 customers who haven't asked", short: "7 quiet", side: "outside" },
  { id: "harbor", name: "Harbor Ridge (distributor)", short: "Harbor Ridge", side: "outside" },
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
  ev?: Evidence[];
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
    outside: [{ who: "tariff", text: "A US tariff lands on Vireon's pumps.", tone: "angry", date: "21 Oct", ev: [{ kind: "measured", text: "public notice" }] }],
    inside: [
      { who: "ceo", text: "Tariff meeting with the CFO, CCO and sales director. Default: hold list prices.", carry: "on-time", date: "26 Oct", ev: [{ kind: "measured", text: "26 Oct minutes" }] },
      { who: "coo", text: "Not in the room. Owns Brno's ship dates.", carry: "not-at-all", ev: [{ kind: "measured", text: "26 Oct minutes" }] },
      { who: "evp", text: "Not in the room. Owns the renewals.", carry: "not-at-all", ev: [{ kind: "measured", text: "26 Oct minutes" }] },
    ],
    breaks: [{ id: "B1", text: "Ship dates and renewals left out of the tariff decision" }],
  },
  {
    n: 2, title: "Four customers ask", date: "22 Oct", flow: "outside → inside", order: "out-in",
    outside: [{ who: "asking", text: "Ask for price protection on €2.251M of the €6.2M open US orders.", tone: "ask", date: "22 Oct", ev: [{ kind: "measured", text: "open orders" }] }],
    inside: [
      { who: "sdir", text: "The asks land in sales. The tariff-exposure follow-up is 29 days overdue.", carry: "late", ev: [{ kind: "measured", text: "29 days overdue" }] },
      { who: "cco", text: "No answer means no protection.", carry: "not-at-all", ev: [{ kind: "rule", text: "no answer = no" }] },
    ],
    breaks: [{ id: "B2", text: "€2.251M of asks, unanswered" }],
  },
  {
    n: 3, title: "Brno", date: "November", flow: "inside", order: "in-out",
    inside: [
      { who: "coo", text: "Two fitters leave. US assembly hours fall to 372, then 368.", carry: "partly", ev: [{ kind: "measured", text: "weekly hours" }] },
      { who: "ceo", text: "The dashboard leadership watches still reads “410, holding”, from 19 Oct.", carry: "late", ev: [{ kind: "measured", text: "dashboard, 19 Oct" }] },
    ],
    outside: [],
    breaks: [{ id: "B3", text: "Nobody links ship dates to the price-protection asks" }],
  },
  {
    n: 4, title: "Renewals", date: "4 and 20 Dec", flow: "inside → outside", order: "in-out",
    inside: [
      { who: "evp", text: "Renews Brindlemoor (€108k) and Rushholt (€183k) at list price. The renewal report only arrives mid-January.", carry: "opposite", ev: [{ kind: "rule", text: "renew at list" }, { kind: "contract", text: "renews 4 Dec" }] },
    ],
    outside: [
      { who: "brindle", text: "A double “no”: silence on protection, and a list-price renewal from another desk.", tone: "angry", date: "4 Dec", ev: [{ kind: "contract", text: "renews 4 Dec" }] },
      { who: "rush", text: "The same double “no”.", tone: "angry", date: "20 Dec", ev: [{ kind: "contract", text: "renews 20 Dec" }] },
    ],
    breaks: [{ id: "B4", text: "Two desks, two answers, same customers" }],
  },
  {
    n: 5, title: "The December pay review", date: "December", flow: "inside", order: "in-out", key: true,
    inside: [
      { who: "cco", text: "The 2027 plan pays the 1.5× commission accelerator only in North America.", carry: "opposite", ev: [{ kind: "rule", text: "2027 pay plan" }] },
      { who: "sdir", text: "Wrote the Southeast Asia proposal. 60% of his bonus is on US growth.", carry: "opposite", ev: [{ kind: "rule", text: "2027 pay plan" }] },
      { who: "ceo", text: "Shares vest only if the Americas reach 25% of revenue. Today: 14.4%. Southeast Asia (6.1%) doesn't count.", carry: "opposite", ev: [{ kind: "rule", text: "share plan" }] },
      { who: "cfo", text: "Southeast Asia hires get no commission for six months.", carry: "opposite", ev: [{ kind: "rule", text: "2027 pay plan" }] },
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
  { key: "paper", label: "On paper", order: ["A", "C", "B"], note: { A: { text: "Ranks first", tone: "ash" } } },
  {
    key: "real", label: "Through Vireon", order: ["C", "B", "A"],
    note: { A: { text: "Spirals: run by people paid to grow the US", tone: "break" }, C: { text: "Ranks first", tone: "maybe" }, B: { text: "Conditional on Brno", tone: "maybe" } },
  },
  {
    key: "rule", label: "Plus one rule", order: ["A", "C", "B"],
    note: { A: { text: "Conditional, best ranked", tone: "settle" }, C: { text: "Conditional", tone: "maybe" }, B: { text: "Conditional on Brno", tone: "maybe" } },
  },
];

export const PAY_FACTS = [
  { k: "1.5×", t: "commission accelerator, paid only in North America" },
  { k: "6 months", t: "with no commission for Southeast Asia hires" },
  { k: "25%", t: "Americas share of revenue for shares to vest. Today 14.4%" },
  { k: "60%", t: "of the proposal author's bonus is on US growth" },
];

export const THE_RULE = {
  text: "Pay change signed at the December review",
  detail: "The accelerator also counts Southeast Asia. The share target counts Americas + Southeast Asia: 20.5% today.",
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
      { text: "Offered to the four who asked: their orders ship by 29 Jan. Brno covers them in every case.", tone: "settle", ev: { kind: "measured", text: "weekly hours" } },
      { text: "Played as a move: the seven who haven't asked want the same.", tone: "maybe", ev: { kind: "past", text: "Harbor Ridge customers" } },
      { text: "The gap opens on the March orders. No fitter can be hired and trained in time.", tone: "break", ev: { kind: "contract", text: "fitter notice 6–8 weeks" } },
      { text: "Plant manager: “orders 25% done”. The break jumps to Brindlemoor on 18 Dec, two weeks after its renewal.", tone: "break", ev: { kind: "measured", text: "plant reply" } },
    ],
    verdict: "spirals", verdictText: "Settles for four. Spirals for eleven.",
  },
  {
    id: "protect", title: "Price-protect the two customers who renew in December",
    steps: [
      { text: "Costs €0–114.9k.", tone: "ink" },
      { text: "The seven who haven't asked (€3.949M) ship through Harbor Ridge and can see the deal.", tone: "maybe", ev: { kind: "contract", text: "same distributor" } },
      { text: "If they copy, exposure reaches €620k.", tone: "break" },
      { text: "Whether they copy is a guess: a question for Harbor Ridge before 4 Dec.", tone: "maybe", ev: { kind: "guess", text: "ask Harbor Ridge by 4 Dec" } },
    ],
    verdict: "spirals", verdictText: "Spirals if they copy",
  },
  {
    id: "accel", title: "Change only the accelerator",
    steps: [
      { text: "The accelerator now counts Southeast Asia.", tone: "settle", ev: { kind: "rule", text: "2027 pay plan" } },
      { text: "Re-run: the proposal's author is still paid against his own proposal.", tone: "break", ev: { kind: "rule", text: "60% on US growth" } },
    ],
    verdict: "reopens", verdictText: "Reopens a break",
  },
  {
    id: "both", title: "Change both pay terms, and swap Harbor Ridge's rebate for a fixed fee",
    steps: [
      { text: "Pay now points at Southeast Asia too.", tone: "settle", ev: { kind: "rule", text: "pay change" } },
      { text: "A new chain opens: the distributor's US push weakens.", tone: "maybe" },
      { text: "Its rebates totalled only €32,068 in two years.", tone: "ink", ev: { kind: "measured", text: "rebates, 2 years" } },
    ],
    verdict: "conditional", verdictText: "Settles if Harbor Ridge agrees",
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
  { key: "B", unchanged: { text: "Conditional on Brno", tone: "maybe" }, signed: { text: "Conditional on Brno", tone: "maybe" }, euros: "Protection €0–620k; retention and assembly cost not in the data", last: "About 29 Jan (fitter notice 6–8 weeks)", questions: 3 },
  { key: "C", unchanged: { text: "Conditional", tone: "maybe" }, signed: { text: "Conditional", tone: "maybe" }, euros: "Both", last: "4 Dec", questions: 4 },
];

export const SIGNALS = [
  { name: "Brno weekly US hours", value: "368 h", note: "The real figure. The dashboard still says 410." },
  { name: "Harbor Ridge's other customers", value: "7", note: "€3.949M of orders that could copy any deal." },
  { name: "December pay review agenda", value: "Dec", note: "The only window to change pay until December 2027." },
];
