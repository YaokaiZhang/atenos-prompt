/**
 * The Vireon case, scripted. Vireon is a fictional mid-size industrial pump
 * maker. All names, figures and dates are simulated.
 */

export type Verdict = "spirals" | "settles" | "conditional" | "no-effect";

export type ActorId =
  | "ceo" | "cfo" | "cco" | "chro" | "coo" | "evp"
  | "halden" | "norrick" | "brindle" | "others" | "kestrel" | "distrib";

export type Actor = { id: ActorId; name: string; short: string; side: "inside" | "outside"; role?: string };

export const ACTORS: Actor[] = [
  { id: "ceo", name: "CEO", short: "CEO", side: "inside" },
  { id: "cfo", name: "CFO", short: "CFO", side: "inside" },
  { id: "cco", name: "Sales chief", short: "Sales", side: "inside" },
  { id: "chro", name: "HR chief", short: "HR", side: "inside" },
  { id: "coo", name: "COO", short: "COO", side: "inside" },
  { id: "evp", name: "EVP Services", short: "Services", side: "inside" },
  { id: "halden", name: "Halden Foods", short: "Halden", side: "outside", role: "food customer" },
  { id: "norrick", name: "Norrick Dairy", short: "Norrick", side: "outside", role: "food customer" },
  { id: "brindle", name: "Brindlemoor", short: "Brindlemoor", side: "outside", role: "service customer" },
  { id: "others", name: "8 other customers", short: "8 others", side: "outside" },
  { id: "kestrel", name: "Kestrel Pumps", short: "Kestrel", side: "outside", role: "rival" },
  { id: "distrib", name: "Distributor", short: "Distributor", side: "outside" },
];

export const actor = (id: ActorId) => ACTORS.find((a) => a.id === id)!;

/** How the mirror carried a fix out. */
export type Carry = "on-time" | "late" | "partly" | "not-at-all" | "opposite";

export type Reaction = {
  who: ActorId;
  text: string;
  /** For inside reactions: how the fix was carried out, and the record that explains it. */
  carry?: Carry;
  why?: string;
  /** For outside reactions. */
  tone?: "calm" | "angry" | "ask";
  date?: string;
};

export type Break = { id: string; text: string };

export type Round = {
  n: number;
  /** The fix (or move) entering this round. */
  fix: { text: string; by: string; date: string };
  inside: Reaction[];
  outside: Reaction[];
  breaks: Break[];
  /** Results of re-checking every break stored so far. */
  recheck: { id: string; pass: boolean }[];
  /** Running cost after this round, in € thousands. */
  cost: number;
  /** Optional: the fix the team will propose next (spiral path). */
  nextFix?: string;
};

export type Run = {
  id: "as-planned" | "weekly";
  label: string;
  rounds: Round[];
  verdict: Verdict;
  cost: number;
  lastDate: string;
  summary: string;
};

export const MOVE = {
  title: "A US tariff hits",
  text: "Two food-industry customers ask for price protection on open orders.",
  teamFix: "Give it to them. It's cheap.",
  planned: 90,
};

export const AS_PLANNED: Run = {
  id: "as-planned",
  label: "As decided: on a call, 26 Nov",
  verdict: "spirals",
  cost: 1240,
  lastDate: "1 Dec",
  summary: "The fix was right. Two desks carried it out in opposite ways in the same week.",
  rounds: [
    {
      n: 1,
      fix: { text: "Price protection for Halden and Norrick", by: "CEO, CFO, Sales chief on a call", date: "26 Nov" },
      inside: [
        { who: "coo", text: "Not on the call. Hears nothing.", carry: "not-at-all", why: "Attendance: 3 of 6 executives" },
        { who: "evp", text: "Not on the call. Service rules unchanged.", carry: "not-at-all", why: "Attendance: 3 of 6 executives" },
        { who: "cco", text: "Sends both letters the same day.", carry: "on-time" },
      ],
      outside: [
        { who: "halden", text: "Accepts. Confirms its 3 open orders.", tone: "calm", date: "27 Nov" },
        { who: "norrick", text: "Accepts. Mentions it at the trade association.", tone: "calm", date: "28 Nov" },
      ],
      breaks: [],
      recheck: [],
      cost: 90,
    },
    {
      n: 2,
      fix: { text: "No new fix. The world moves on.", by: "—", date: "4 Dec" },
      inside: [
        { who: "evp", text: "Renews Brindlemoor's service contract at full list price, tariff added.", carry: "opposite", why: "Standing rule: renew service contracts at list" },
      ],
      outside: [
        { who: "brindle", text: "Hears about Norrick's deal. Asks why it pays full list.", tone: "angry", date: "6 Dec" },
        { who: "others", text: "Three more customers ask for the same protection.", tone: "ask", date: "8 Dec" },
      ],
      breaks: [
        { id: "B1", text: "Two prices, same week: generous on one desk, strict on another" },
        { id: "B2", text: "Protection is spreading by word of mouth" },
      ],
      recheck: [],
      cost: 310,
      nextFix: "Match Brindlemoor's price with a credit note",
    },
    {
      n: 3,
      fix: { text: "Match Brindlemoor with a credit note", by: "CEO and Sales chief", date: "9 Dec" },
      inside: [
        { who: "evp", text: "Issues the credit three weeks late.", carry: "late", why: "Pay: Services bonus tied to contract margin" },
        { who: "coo", text: "Plant plan still based on a 9-week-old report.", carry: "partly", why: "Report age: plant capacity, 9 weeks" },
      ],
      outside: [
        { who: "brindle", text: "Credit is late. Puts the renewal out to tender.", tone: "angry", date: "2 Jan" },
        { who: "kestrel", text: "Offers Brindlemoor a fixed price for two years.", tone: "angry", date: "5 Jan" },
        { who: "others", text: "Six of eight now ask for protection.", tone: "ask", date: "6 Jan" },
      ],
      breaks: [{ id: "B3", text: "A rival is bidding for a lost account" }],
      recheck: [
        { id: "B1", pass: false },
        { id: "B2", pass: false },
      ],
      cost: 780,
      nextFix: "Protection for every customer who asks",
    },
    {
      n: 4,
      fix: { text: "Protection for every customer who asks", by: "CEO", date: "8 Jan" },
      inside: [
        { who: "cfo", text: "Margin target breached. Asks to cap it at Q1.", carry: "partly", why: "Pay: CFO scored on quarterly margin" },
        { who: "coo", text: "Ship dates slip on four orders.", carry: "late", why: "Report age: plant capacity, 9 weeks" },
      ],
      outside: [
        { who: "distrib", text: "Demands the same terms on its stock.", tone: "ask", date: "15 Jan" },
        { who: "brindle", text: "Signs with Kestrel.", tone: "angry", date: "20 Jan" },
      ],
      breaks: [{ id: "B4", text: "Late ship dates on protected orders" }],
      recheck: [
        { id: "B1", pass: false },
        { id: "B2", pass: false },
        { id: "B3", pass: false },
      ],
      cost: 1240,
    },
  ],
};

export const WEEKLY: Run = {
  id: "weekly",
  label: "One change: decide it at the 1 Dec weekly",
  verdict: "settles",
  cost: 180,
  lastDate: "1 Dec",
  summary: "All six executives in the room. One published rule, applied by every desk.",
  rounds: [
    {
      n: 1,
      fix: { text: "Price protection, as a published rule for every tariff-hit order", by: "All six executives, weekly meeting", date: "1 Dec" },
      inside: [
        { who: "evp", text: "Pauses the list-price renewal rule for tariff-hit accounts.", carry: "on-time", why: "In the room" },
        { who: "coo", text: "Confirms ship dates against this week's plant hours.", carry: "on-time", why: "In the room" },
        { who: "cco", text: "Sends the rule to all eleven customers.", carry: "on-time" },
      ],
      outside: [
        { who: "halden", text: "Accepts.", tone: "calm", date: "2 Dec" },
        { who: "norrick", text: "Accepts.", tone: "calm", date: "2 Dec" },
      ],
      breaks: [],
      recheck: [],
      cost: 120,
    },
    {
      n: 2,
      fix: { text: "No new fix. The world moves on.", by: "—", date: "4 Dec" },
      inside: [
        { who: "evp", text: "Renews Brindlemoor under the published rule.", carry: "on-time", why: "Rule paused on 1 Dec" },
      ],
      outside: [
        { who: "brindle", text: "Renews. No complaint.", tone: "calm", date: "4 Dec" },
        { who: "others", text: "Two ask. Both already covered by the rule.", tone: "calm", date: "8 Dec" },
      ],
      breaks: [],
      recheck: [
        { id: "B1", pass: true },
        { id: "B2", pass: true },
      ],
      cost: 180,
    },
    {
      n: 3,
      fix: { text: "No new fix needed.", by: "—", date: "Jan" },
      inside: [{ who: "coo", text: "All protected orders ship on time.", carry: "on-time" }],
      outside: [{ who: "kestrel", text: "No opening. Stays out.", tone: "calm" }],
      breaks: [],
      recheck: [
        { id: "B1", pass: true },
        { id: "B2", pass: true },
        { id: "B3", pass: true },
        { id: "B4", pass: true },
      ],
      cost: 180,
    },
  ],
};

export const BREAK_TEXT: Record<string, string> = {
  B1: "Two prices, same week",
  B2: "Protection spreads by word of mouth",
  B3: "Rival bids for a lost account",
  B4: "Late ship dates on protected orders",
};

export type Option = {
  key: "A" | "B" | "C" | "D";
  name: string;
  verdict: Verdict;
  verdictText: string;
  cost: string;
  lastDate: string;
  note: string;
  /** Open problems per round, for the small chart. */
  series: number[];
};

export const OPTIONS: Option[] = [
  { key: "A", name: "Surcharge all 11 orders", verdict: "spirals", verdictText: "Spirals", cost: "€1.4M+", lastDate: "—", note: "Customers' boards meet in December. Two put orders on hold.", series: [1, 2, 4, 6, 9] },
  { key: "B", name: "Hold list price", verdict: "settles", verdictText: "Settles, costly", cost: "€620k", lastDate: "15 Dec", note: "Vireon absorbs the tariff. Nobody else moves.", series: [1, 1, 0, 0, 0] },
  { key: "C", name: "Move assembly to the US", verdict: "no-effect", verdictText: "Doesn't touch these orders", cost: "€4.1M capex", lastDate: "Q2", note: "Right for 2027. These 11 orders ship before it exists.", series: [1, 1, 1, 1, 1] },
  { key: "D", name: "Ship-date rule for all 11, after a retention offer for plant fitters", verdict: "conditional", verdictText: "Settles, if the plant has the hours", cost: "€260k", lastDate: "1 Dec", note: "Holds only if the fitters stay. The retention offer buys the hours.", series: [1, 2, 1, 0, 0] },
];

export const SIGNALS = [
  { name: "Plant weekly hours", value: "352 h", target: "needs 376 h", level: 352 / 376 },
  { name: "Customers' board agendas", value: "2 of 11", target: "mention the tariff", level: 0.4 },
  { name: "Renewal asks", value: "1 this week", target: "alarm at 3", level: 0.33 },
];
