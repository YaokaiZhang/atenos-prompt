/**
 * The Vireon case, scripted. Vireon is a fictional mid-size industrial pump
 * maker with its plant in Brno (Czechia). All names, figures and dates are simulated.
 */

export type ActorId =
  | "ceo" | "cfo" | "board" | "cco" | "sdir" | "sellers" | "coo" | "plant" | "evp" | "staff"
  | "tariff" | "asking" | "brindle" | "rush" | "quiet" | "harbor" | "kest" | "tanjong" | "upb" | "partner" | "press";

export type EvidenceKind = "measured" | "contract" | "rule" | "past" | "guess";
export type Evidence = { kind: EvidenceKind; text: string };

export const EVIDENCE_LABEL: Record<EvidenceKind, string> = {
  measured: "measured",
  contract: "contract",
  rule: "company rule",
  past: "past case",
  guess: "guess",
};

/* ---------- the records each agent is built from ---------- */

export type RecordOrigin = "internal" | "customer" | "public";
export type RecordId = string;

export type Doc = {
  file: string;
  /** Where it was read from. */
  source: string;
  date: string;
  origin: RecordOrigin;
  /** The lines the agent relies on, quoted. */
  excerpt: string;
};

export const RECORDS: Record<RecordId, Doc> = {
  /* internal: Vireon's own records */
  min1026: { file: "ExCo_minutes_2026-10-26_tariff.docx", source: "SharePoint · ExCo", date: "26 Oct 2026", origin: "internal", excerpt: "Present: CEO, CFO, Head of Sales, Sales Director. Decision: hold US list prices through Q1 2027." },
  dash: { file: "Leadership_dashboard_wk42.pdf", source: "SharePoint · Leadership", date: "19 Oct 2026", origin: "internal", excerpt: "US assembly capacity: 410 h/week. Last updated 19 Oct." },
  hours: { file: "SAP_PP_weekly_hours_wk44-47.xlsx", source: "SAP · Brno plant", date: "23 Nov 2026", origin: "internal", excerpt: "US assembly · wk46: 372.0 h · wk47: 368.0 h · leavers (assembly, Oct): 2" },
  proposal: { file: "Growth_proposal_SEA_v3.pptx", source: "SharePoint · Strategy", date: "9 Nov 2026", origin: "internal", excerpt: "Owner: Sales Director. Make Southeast Asia the lead growth market from 2027, through a local partner. Launch price: 8% under the incumbent's list." },
  comp: { file: "Sales_comp_plan_2027_draft.xlsx", source: "Workday · HR", date: "3 Nov 2026", origin: "internal", excerpt: "Row 14 · Sales Director · bonus weight: US revenue growth 60% · Row 22 · Accelerator 1.5× · regions: North America · Row 31 · New hires, SEA: commission from month 7" },
  ltip: { file: "LTIP_2025-27_terms.pdf", source: "Company secretary", date: "Mar 2025", origin: "internal", excerpt: "§4.2 Shares vest only if Americas revenue is at least 25% of group revenue in FY2027." },
  paycom: { file: "Board_calendar_2026-27.pdf", source: "Company secretary", date: "Jan 2026", origin: "internal", excerpt: "Pay committee: one meeting a year (December). Plans approved there run until the next December." },
  crmtasks: { file: "CRM_tasks_export_2026-11-26.csv", source: "Salesforce", date: "26 Nov 2026", origin: "internal", excerpt: "Price-protection request ×4 · owner: US sales · due 29 Oct · status: Open" },
  crm2024: { file: "CRM_cases_2024_price_rise.csv", source: "Salesforce", date: "Apr 2024", origin: "internal", excerpt: "Protection requests: 5 · closed with no reply: 3 · renewed anyway: 5" },
  discounts: { file: "CRM_discounts_US_2025-Q4.csv", source: "Salesforce", date: "Jan 2026", origin: "internal", excerpt: "Average US discount · weeks 1–10: 6.1% · last 3 weeks of Q4: 11.2%" },
  finmemo: { file: "Finance_memo_2025-01-09_discounts.pdf", source: "SharePoint · Finance", date: "9 Jan 2025", origin: "internal", excerpt: "From today, any discount above 8% needs CFO approval. Reason: Q4 margin." },
  cycle: { file: "Deal_cycle_Q4-2024_Q1-2025.xlsx", source: "Salesforce", date: "Apr 2025", origin: "internal", excerpt: "Median days to close · Q4 2024: 31 · Q1 2025: 43" },
  svcrules: { file: "Services_standing_rules_v4.pdf", source: "ServiceNow · policies", date: "Jun 2025", origin: "internal", excerpt: "§3.2 Renewals are issued at the current list price. Exceptions need Head of Services sign-off." },
  svclog: { file: "Service_response_renewals_2025.xlsx", source: "ServiceNow", date: "Jan 2026", origin: "internal", excerpt: "Median response · Q2: 2.1 days · Q3: 5.8 days · renewal rate · Q2: 91% · Q3: 84%" },
  poland: { file: "Poland_launch_postmortem_2025.pdf", source: "SharePoint · Operations", date: "Nov 2025", origin: "internal", excerpt: "3 of 9 senior field engineers on site for 10 weeks. Launch units took ~40 assembly h/week for 6 weeks. Home service queue not backfilled." },
  exits: { file: "Exit_interviews_Oct-2026.pdf", source: "Workday · HR", date: "31 Oct 2026", origin: "internal", excerpt: "Leavers: 2 (assembly). Both: “unclear what happens to the line.”" },
  wc: { file: "Works_council_minutes_2026-11-12.pdf", source: "Works council", date: "12 Nov 2026", origin: "internal", excerpt: "Members asked whether Brno assembly is part of the growth plan. Management to reply." },
  castings: { file: "HR_attrition_castings_move_2023.xlsx", source: "Workday · HR", date: "Feb 2024", origin: "internal", excerpt: "Senior welders: 4 of 6 left within 10 weeks of the move announcement. 7 team members followed within 6 months." },
  notice: { file: "Brno_collective_agreement_2025.pdf", source: "Workday · HR", date: "Jan 2025", origin: "internal", excerpt: "§12 Notice period: 6 weeks (under 5 years' service), 8 weeks (5 years or more)." },
  rebates: { file: "HarborRidge_rebate_ledger_2024-26.xlsx", source: "SAP FI", date: "Oct 2026", origin: "internal", excerpt: "Rebates paid to Harbor Ridge, 2 years: €31.8k" },

  /* customers, distributor and partner: emails and contracts */
  emails4: { file: "sales@ · 4 threads · 22 Oct 2026", source: "Outlook", date: "22 Oct 2026", origin: "customer", excerpt: "“Given the new duty, we ask Vireon to hold pricing on our open orders (PO 44817, 44902).”" },
  orders: { file: "Open_orders_US_2026-11-25.xlsx", source: "SAP SD", date: "25 Nov 2026", origin: "internal", excerpt: "Open US orders: €6.2M · 4 requesting accounts: €2.3M · via Harbor Ridge, 7 accounts: ~€4M" },
  brind24: { file: "Brindlemoor_thread_2024-03.eml", source: "Outlook · account", date: "Mar 2024", origin: "customer", excerpt: "Day 9 after the price notice: “We'd expect protection on the Q2 schedule.” Renewed 2 May 2024 at list." },
  brindk: { file: "Brindlemoor_supply_agreement_amend2.pdf", source: "DocuSign", date: "Sep 2022", origin: "customer", excerpt: "§5.4 Buyer may qualify a second source for any line after two late deliveries in 12 months." },
  rushmsa: { file: "Rushholt_MSA_2023.pdf", source: "DocuSign", date: "Jan 2023", origin: "customer", excerpt: "§7.1 Renewal at the then-current list price unless otherwise agreed 30 days before term end." },
  harbor24: { file: "HarborRidge_thread_2024-05.eml", source: "Outlook · account", date: "May 2024", origin: "customer", excerpt: "6 days after new terms: “FYI, shared your rebate terms with our dealers in Ohio and Georgia.”" },
  harbork: { file: "HarborRidge_distribution_2023.pdf", source: "DocuSign", date: "Feb 2023", origin: "customer", excerpt: "§9 Rebate: 1.5% on annual volume above €2M." },
  harborlist: { file: "HarborRidge_accounts_2026.xlsx", source: "Shared by distributor", date: "Sep 2026", origin: "customer", excerpt: "7 Vireon accounts. No order history by account. No contact notes." },
  lotusmou: { file: "LotusBasin_MoU_2026-09-18.pdf", source: "DocuSign", date: "18 Sep 2026", origin: "customer", excerpt: "§3 Partner may perform final assembly for public tenders, under a separate agreement." },
  lotusmail: { file: "LotusBasin_threads_Sep-Nov-2026.eml", source: "Outlook · partner", date: "25 Nov 2026", origin: "customer", excerpt: "Tender leads sent: 9 · answered within a week: 3 · median reply: 16 days. “Utility tenders need a price within 5 working days.”" },

  /* public sources */
  tariff: { file: "US_duty_notice_2026-10-21.pdf", source: "Public · trade notice", date: "21 Oct 2026", origin: "public", excerpt: "Additional duty on imported centrifugal pumps, effective 21 Oct 2026." },
  fir26: { file: "FlowIndustryReview_2026-10-24.html", source: "Public · trade press", date: "24 Oct 2026", origin: "public", excerpt: "“European pump makers with no US assembly, Vireon among them, face the steepest hit.”" },
  fir23: { file: "FlowIndustryReview_2023-06-15.html", source: "Public · trade press", date: "15 Jun 2023", origin: "public", excerpt: "Reported Vireon's castings move 3 days after the works council minutes were filed." },
  kpr: { file: "Kesterline_press_release_2025-03-11.pdf", source: "Public · press release", date: "11 Mar 2025", origin: "public", excerpt: "“Effective 17 March, Kesterline aligns its HX-series prices in the region.” (6 days after a rival's cut)" },
  kpl: { file: "Kesterline_dealer_pricelist_2026-05.pdf", source: "Public · dealer site", date: "May 2026", origin: "public", excerpt: "New list effective 20 May: HX-series −7%. (8 days after a rival's cut)" },
  kar: { file: "Kesterline_annual_report_2025.pdf", source: "Public · filing", date: "Apr 2026", origin: "public", excerpt: "“In 2025 we won three accounts where a competitor struggled to deliver.”" },
  tanjong: { file: "Utility_tender_awards_2025-26.csv", source: "Public · procurement portal", date: "Oct 2026", origin: "public", excerpt: "Tanjong Flow: 6 bids, 4 wins. Each win 10–14% under the lowest foreign bid." },
  gaz24: { file: "Gazette_2024-117_valves.pdf", source: "Public · gazette", date: "Jul 2024", origin: "public", excerpt: "30% local content for valves in public tenders. Two foreign valve makers had entered 14 months earlier." },
  upbspeech: { file: "UPB_chair_speech_2026-10-02.html", source: "Public · regulator site", date: "2 Oct 2026", origin: "public", excerpt: "“Public tenders should build local industry, not only buy from it.”" },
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
  /** A trigger, not an agent: shown in the rounds, not in the cast. */
  event?: boolean;
  /** Who answers the dated question when this agent has to guess. */
  owner?: string;
};

export const ACTORS: Actor[] = [
  /* inside Vireon */
  { id: "ceo", name: "CEO", short: "CEO", side: "inside", kind: "Leadership",
    records: ["min1026", "dash", "ltip", "proposal"],
    learned: [
      { text: "Decided the tariff response with four people in the room.", kind: "measured", rec: "min1026" },
      { text: "Watches a plant figure last updated on 19 Oct.", kind: "measured", rec: "dash" },
      { text: "Shares vest only if the Americas reach 25% of revenue.", kind: "rule", rec: "ltip" },
    ] },
  { id: "cfo", name: "CFO", short: "CFO", side: "inside", kind: "Finance",
    records: ["min1026", "finmemo", "cycle", "discounts"],
    learned: [
      { text: "After the Q4 2024 discounting, made every discount above 8% need CFO approval.", kind: "past", rec: "finmemo" },
      { text: "That added 12 days to the median deal.", kind: "measured", rec: "cycle" },
    ] },
  { id: "board", name: "Board pay committee", short: "Pay committee", side: "inside", kind: "Board",
    records: ["paycom", "ltip"],
    learned: [{ text: "Meets once a year, in December. What it signs runs a full year.", kind: "rule", rec: "paycom" }] },
  { id: "cco", name: "Head of sales", short: "Head of sales", side: "inside", kind: "Sales",
    records: ["comp", "crm2024", "harbork", "min1026"],
    learned: [
      { text: "In the 2024 price rise, 3 of 5 protection requests closed with no reply.", kind: "past", rec: "crm2024" },
      { text: "The 1.5× accelerator pays only on North American sales.", kind: "rule", rec: "comp" },
    ] },
  { id: "sdir", name: "Sales director", short: "Sales director", side: "inside", kind: "Sales",
    records: ["proposal", "comp", "crmtasks"],
    learned: [
      { text: "Wrote the Southeast Asia plan.", kind: "measured", rec: "proposal" },
      { text: "60% of the bonus depends on US growth.", kind: "rule", rec: "comp" },
      { text: "Four price requests due 29 Oct are still open.", kind: "measured", rec: "crmtasks" },
    ] },
  { id: "sellers", name: "US sales team (14)", short: "US sellers", side: "inside", kind: "Sales",
    records: ["discounts", "comp"],
    learned: [{ text: "Average discount rose from 6% to 11% in the last three weeks of Q4 2025.", kind: "measured", rec: "discounts" }] },
  { id: "coo", name: "Head of operations", short: "Operations", side: "inside", kind: "Operations",
    records: ["min1026", "hours", "poland"],
    learned: [
      { text: "Was not at the 26 Oct tariff meeting.", kind: "measured", rec: "min1026" },
      { text: "For the 2025 Poland launch, sent 3 of 9 senior field engineers for 10 weeks.", kind: "past", rec: "poland" },
    ] },
  { id: "plant", name: "Plant manager, Brno", short: "Plant manager", side: "inside", kind: "Operations",
    records: ["hours", "exits", "poland"],
    learned: [
      { text: "US assembly hours: 372, then 368 a week.", kind: "measured", rec: "hours" },
      { text: "In the 2025 Poland launch, launch units took about 40 hours a week for 6 weeks.", kind: "past", rec: "poland" },
    ] },
  { id: "evp", name: "Head of services", short: "Services", side: "inside", kind: "Services",
    records: ["svcrules", "svclog", "min1026"],
    learned: [
      { text: "Renews at full list price unless the head signs off.", kind: "rule", rec: "svcrules" },
      { text: "When engineers were away in 2025, renewals fell from 91% to 84%.", kind: "past", rec: "svclog" },
    ] },
  { id: "staff", name: "Brno staff and works council", short: "Brno staff", side: "inside", kind: "Employees",
    records: ["exits", "wc", "castings"],
    learned: [
      { text: "Both October leavers said the line's future was unclear.", kind: "measured", rec: "exits" },
      { text: "In 2023, 4 of 6 senior welders left within 10 weeks of a move announcement, and 7 teammates followed.", kind: "past", rec: "castings" },
    ] },

  /* outside */
  { id: "tariff", name: "US duty on imported pumps", short: "US tariff", side: "outside", kind: "Event", event: true, records: ["tariff"], learned: [] },
  { id: "asking", name: "4 US customers", short: "4 customers", side: "outside", kind: "Customers",
    records: ["emails4", "orders"],
    learned: [{ text: "Asked for price protection the day after the duty: €2.3M of open orders.", kind: "measured", rec: "emails4" }] },
  { id: "brindle", name: "Brindlemoor", short: "Brindlemoor", side: "outside", kind: "Customer",
    records: ["brind24", "brindk", "orders"],
    learned: [
      { text: "In the 2024 price rise, asked for protection within 9 days and renewed anyway.", kind: "past", rec: "brind24" },
      { text: "Can qualify a second source after two late deliveries in 12 months.", kind: "contract", rec: "brindk" },
    ] },
  { id: "rush", name: "Rushholt", short: "Rushholt", side: "outside", kind: "Customer",
    records: ["rushmsa", "emails4"],
    learned: [{ text: "Renews at list unless a deal is agreed 30 days before term end.", kind: "contract", rec: "rushmsa" }] },
  { id: "quiet", name: "7 other customers", short: "7 others", side: "outside", kind: "Customers", owner: "Head of sales",
    records: ["harborlist", "orders"],
    learned: [
      { text: "About €4M of open orders, bought through the distributor.", kind: "measured", rec: "orders" },
      { text: "No record of how they react to another customer's move.", kind: "guess" },
    ] },
  { id: "harbor", name: "Harbor Ridge (distributor)", short: "Distributor", side: "outside", kind: "Distributor",
    records: ["harbork", "harbor24", "rebates"],
    learned: [
      { text: "Passed Vireon's 2024 rebate terms to other dealers within 6 days.", kind: "past", rec: "harbor24" },
      { text: "Rebates came to about €32k in two years.", kind: "measured", rec: "rebates" },
    ] },
  { id: "kest", name: "Kesterline Pumps", short: "Kesterline", side: "outside", kind: "Rival · US and SE Asia",
    records: ["kpr", "kpl", "kar"],
    learned: [
      { text: "Matched the last two price cuts in the region within 6 and 8 days.", kind: "past", rec: "kpl" },
      { text: "Goes after accounts where a rival delivers late.", kind: "past", rec: "kar" },
    ] },
  { id: "tanjong", name: "Tanjong Flow", short: "Tanjong Flow", side: "outside", kind: "Rival · regional maker",
    records: ["tanjong"],
    learned: [{ text: "Won 4 of 6 utility tenders, each 10–14% under the lowest foreign bid.", kind: "past", rec: "tanjong" }] },
  { id: "upb", name: "Utilities Procurement Board", short: "Regulator", side: "outside", kind: "Regulator",
    records: ["gaz24", "upbspeech"],
    learned: [
      { text: "Set a 30% local-content rule for valves 14 months after two foreign makers entered. One case.", kind: "past", rec: "gaz24" },
      { text: "Its chair called for tenders that build local industry.", kind: "measured", rec: "upbspeech" },
    ] },
  { id: "partner", name: "Lotus Basin Engineering", short: "Local partner", side: "outside", kind: "SE Asia partner",
    records: ["lotusmou", "lotusmail"],
    learned: [
      { text: "Sent 9 tender leads. Vireon priced 3 within a week; the median reply took 16 days.", kind: "measured", rec: "lotusmail" },
      { text: "May do final assembly for public tenders, under a separate agreement.", kind: "contract", rec: "lotusmou" },
    ] },
  { id: "press", name: "Flow Industry Review", short: "Trade press", side: "outside", kind: "Trade press",
    records: ["fir26", "fir23"],
    learned: [{ text: "Reported the 2023 castings move 3 days after the works council minutes.", kind: "past", rec: "fir23" }] },
];

export const actor = (id: ActorId) => ACTORS.find((a) => a.id === id)!;
export const CAST = ACTORS.filter((a) => !a.event);

/** Who was at the 26 Oct tariff meeting. */
export const IN_ROOM: ActorId[] = ["ceo", "cfo", "cco", "sdir"];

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
  /** The lines of the record this answer quotes, when not the whole excerpt. */
  q?: string;
  /** The earlier round this reacts to, and the party it reacts to there. */
  from?: number;
  fromWho?: ActorId;
  /** Extra records read before answering (shown while it works). */
  reads?: string;
};

export type Break = { id: string; text: string };
export type ChainStep = { who: ActorId; text: string; guess?: boolean };

export type Round = {
  n: number;
  title: string;
  /** Short name and date for the round bar. */
  tab: string;
  tabDate: string;
  date: string;
  /** Before the run date: replayed from records. After: rehearsed. */
  tag: "records" | "rehearsed";
  items: Reaction[];
  chains: ChainStep[][];
  breaks: Break[];
  key?: boolean;
};

export const MOVE = {
  title: "Make Southeast Asia the lead growth market",
  short: "Southeast Asia first",
  open: 33,
};

export const RUN = {
  id: "Run 7",
  started: "27 Nov 2026, 09:12",
  recordsTo: "26 Nov 2026",
  calendar: "21 Oct 2026 – 31 Mar 2027",
};

export const ROUNDS: Round[] = [
  {
    n: 1, title: "A US tariff", tab: "US tariff", tabDate: "21 Oct", date: "21–26 Oct", tag: "records",
    items: [
      { who: "tariff", text: "New US duty on imported pumps.", tone: "angry", date: "21 Oct", ev: { kind: "measured", text: "Duty notice, effective 21 Oct." }, rec: "tariff" },
      { who: "press", text: "Names Vireon among the hardest hit.", tone: "calm", date: "24 Oct", ev: { kind: "measured", text: "Article, 24 Oct." }, rec: "fir26" },
      { who: "ceo", text: "Four of us met. We held list prices.", carry: "on-time", date: "26 Oct", ev: { kind: "measured", text: "Minutes list four people present." }, rec: "min1026" },
      { who: "coo", text: "I own ship dates. I wasn't in the room.", carry: "not-at-all", ev: { kind: "measured", text: "Not on the minutes' list of those present." }, rec: "min1026" },
      { who: "evp", text: "I own renewals. I wasn't there either.", carry: "not-at-all", ev: { kind: "measured", text: "Not on the minutes' list of those present." }, rec: "min1026" },
    ],
    chains: [[
      { who: "tariff", text: "Duty takes effect" },
      { who: "ceo", text: "Decides with four people" },
      { who: "coo", text: "Ship dates and renewals not told" },
    ]],
    breaks: [{ id: "B1", text: "Ship-date and renewal owners were left out." }],
  },
  {
    n: 2, title: "Four customers ask for a deal", tab: "Customers ask", tabDate: "22 Oct", date: "22 Oct – 26 Nov", tag: "records",
    items: [
      { who: "asking", text: "Hold our prices on €2.3M of orders.", tone: "ask", date: "22 Oct", ev: { kind: "measured", text: "Four emails, 22 Oct. Open orders: €2.3M of €6.2M." }, rec: "emails4", from: 1, fromWho: "tariff" },
      { who: "sdir", text: "Their requests are 29 days overdue.", carry: "late", ev: { kind: "measured", text: "Due 29 Oct, still open." }, rec: "crmtasks" },
      { who: "cco", text: "No answer means no deal.", carry: "not-at-all", ev: { kind: "past", text: "In 2024, 3 of 5 requests closed with no reply." }, rec: "crm2024" },
      { who: "harbor", text: "Seven more of your customers will hear about it.", tone: "calm", ev: { kind: "past", text: "Passed the 2024 rebate terms on within 6 days." }, rec: "harbor24" },
    ],
    chains: [[
      { who: "asking", text: "Ask for protection on €2.3M" },
      { who: "sdir", text: "No reply in 29 days" },
      { who: "harbor", text: "Seven more customers watching" },
    ]],
    breaks: [{ id: "B2", text: "€2.3M of requests unanswered." }],
  },
  {
    n: 3, title: "The plant", tab: "The plant", tabDate: "Nov", date: "November", tag: "records",
    items: [
      { who: "coo", text: "Two workers left. US hours fell to 368 a week.", carry: "partly", ev: { kind: "measured", text: "Weekly hours, weeks 46 and 47." }, rec: "hours" },
      { who: "staff", text: "Is Brno part of the growth plan?", tone: "ask", date: "12 Nov", ev: { kind: "measured", text: "Council minutes, 12 Nov." }, rec: "wc" },
      { who: "ceo", text: "My dashboard still says 410 hours.", carry: "late", ev: { kind: "measured", text: "Dashboard, 19 Oct." }, rec: "dash" },
    ],
    chains: [[
      { who: "staff", text: "Two assemblers leave" },
      { who: "plant", text: "410 → 368 hours a week" },
      { who: "ceo", text: "Dashboard still says 410" },
    ]],
    breaks: [{ id: "B3", text: "Nobody links late shipments to unhappy customers." }],
  },
  {
    n: 4, title: "Renewals", tab: "Renewals", tabDate: "4 Dec", date: "4 and 20 Dec", tag: "rehearsed",
    items: [
      { who: "evp", text: "Our rule: renew at full price.", carry: "opposite", ev: { kind: "rule", text: "§3.2 Renew at the current list price." }, rec: "svcrules" },
      { who: "brindle", text: "No answer, then full price. We sign, angry.", tone: "angry", date: "4 Dec", ev: { kind: "past", text: "In 2024, asked within 9 days and renewed anyway." }, rec: "brind24", from: 2, fromWho: "sdir" },
      { who: "rush", text: "Same for us.", tone: "angry", date: "20 Dec", ev: { kind: "contract", text: "Renews at list unless agreed 30 days before." }, rec: "rushmsa" },
    ],
    chains: [[
      { who: "evp", text: "Renews at list" },
      { who: "brindle", text: "Angry, but signs" },
      { who: "rush", text: "Same, two weeks later" },
    ]],
    breaks: [{ id: "B4", text: "Same customers, two different answers." }],
  },
  {
    n: 5, title: "The December pay review", tab: "Pay review", tabDate: "Dec", date: "December", tag: "rehearsed", key: true,
    items: [
      { who: "board", text: "We meet once a year. This runs to Dec 2027.", tone: "calm", ev: { kind: "rule", text: "One pay meeting a year, in December." }, rec: "paycom" },
      { who: "sdir", text: "I wrote the plan. 60% of my bonus is US growth.", carry: "opposite", ev: { kind: "rule", text: "Bonus weight on US growth: 60%." }, rec: "comp", q: "Row 14 · Sales Director · bonus weight: US revenue growth 60%" },
      { who: "cco", text: "Top commission pays on US sales only.", carry: "opposite", ev: { kind: "rule", text: "The accelerator counts North America only." }, rec: "comp", q: "Row 22 · Accelerator 1.5× · regions: North America" },
      { who: "ceo", text: "Our shares vest on Americas revenue. Asia doesn't count.", carry: "opposite", ev: { kind: "rule", text: "Vesting needs the Americas at 25% of revenue." }, rec: "ltip" },
      { who: "sellers", text: "We're paid on US growth, so we discount.", carry: "opposite", ev: { kind: "measured", text: "Q4 2025: discounts rose from 6% to 11%." }, rec: "discounts" },
      { who: "cfo", text: "Discounts over 8% need my sign-off. Deals wait.", carry: "late", ev: { kind: "past", text: "Same rule in Jan 2025: deals took 12 days longer." }, rec: "finmemo" },
    ],
    chains: [[
      { who: "board", text: "Signs a plan that pays for US growth" },
      { who: "sellers", text: "Discount to hit it" },
      { who: "cfo", text: "Approval above 8%" },
      { who: "partner", text: "Every deal slows, Southeast Asia too" },
    ]],
    breaks: [{ id: "B5", text: "The plan is run by people paid to grow the US." }],
  },
  {
    n: 6, title: "Launch in Southeast Asia", tab: "SE Asia launch", tabDate: "Jan 2027", date: "Jan – Feb 2027", tag: "rehearsed",
    items: [
      { who: "partner", text: "Tenders need a price in 5 days. Vireon takes 16.", tone: "ask", date: "11 Jan", ev: { kind: "measured", text: "9 leads; Vireon's median reply took 16 days." }, rec: "lotusmail", from: 5, fromWho: "cfo" },
      { who: "kest", text: "We match Vireon's price within a week.", tone: "angry", date: "18 Jan", ev: { kind: "past", text: "Matched the last two cuts in 6 and 8 days." }, rec: "kpr", also: "kpl" },
      { who: "tanjong", text: "We bid 12% under both.", tone: "angry", date: "Feb", ev: { kind: "past", text: "4 of 6 tenders won 10–14% under foreign bids." }, rec: "tanjong" },
      { who: "upb", text: "Draft rule: 40% local content from 2028.", tone: "angry", date: "Feb", ev: { kind: "past", text: "One case: valves, 2024, 14 months after entry." }, rec: "gaz24" },
      { who: "press", text: "Vireon weighs Asian assembly.", tone: "calm", date: "Feb", ev: { kind: "past", text: "Reported the 2023 move within 3 days." }, rec: "fir23" },
    ],
    chains: [
      [
        { who: "kest", text: "Matches the launch price" },
        { who: "tanjong", text: "Undercuts both by 12%" },
        { who: "partner", text: "Tender prices fall for everyone" },
      ],
      [
        { who: "upb", text: "Draft 40% local-content rule" },
        { who: "partner", text: "The plan needs local assembly by 2028" },
        { who: "press", text: "“Weighing Asian assembly”" },
      ],
    ],
    breaks: [
      { id: "B6", text: "Rivals react in a week. Vireon takes 16 days." },
      { id: "B7", text: "A 2028 local-assembly rule isn't in the plan." },
    ],
  },
  {
    n: 7, title: "Strain at home", tab: "Strain at home", tabDate: "Mar 2027", date: "Feb – Mar 2027", tag: "rehearsed",
    items: [
      { who: "coo", text: "We send 3 of 9 senior engineers to the launch.", carry: "partly", date: "Feb", ev: { kind: "past", text: "Same in the 2025 Poland launch." }, rec: "poland", from: 6, fromWho: "partner", q: "3 of 9 senior field engineers on site for 10 weeks." },
      { who: "plant", text: "Launch takes 40 h a week. US hours drop to 330.", carry: "partly", date: "Feb", ev: { kind: "past", text: "Poland 2025: about 40 hours a week for 6 weeks." }, rec: "poland", from: 3, fromWho: "coo", q: "Launch units took ~40 assembly h/week for 6 weeks." },
      { who: "evp", text: "Service slows from 2 to 6 days. Renewals slip.", carry: "late", date: "Mar", ev: { kind: "past", text: "2025: 2.1 → 5.8 days; renewals 91% → 84%." }, rec: "svclog" },
      { who: "brindle", text: "Second late order. We ask your main rival to quote.", tone: "angry", date: "Mar", ev: { kind: "contract", text: "§5.4 Second source after two late deliveries." }, rec: "brindk", from: 4, fromWho: "brindle" },
      { who: "quiet", text: "Some of us ask the rival to quote too.", tone: "ask", date: "Mar", ev: { kind: "guess", text: "Ask Head of sales by 18 Dec" } },
      { who: "staff", text: "Two senior engineers resign. Others start looking.", carry: "opposite", date: "Mar", ev: { kind: "past", text: "2023: 4 of 6 left in 10 weeks; 7 followed." }, rec: "castings", from: 6, fromWho: "press" },
    ],
    chains: [
      [
        { who: "coo", text: "Engineers and plant hours go to the launch" },
        { who: "evp", text: "Home service 2 → 6 days" },
        { who: "brindle", text: "Late again: asks the rival" },
        { who: "quiet", text: "Others may follow", guess: true },
      ],
      [
        { who: "staff", text: "Senior engineers resign, teams follow" },
        { who: "coo", text: "The skills the launch needs leave" },
      ],
    ],
    breaks: [{ id: "B8", text: "The launch drains the engineers home revenue needs." }],
  },
];

export const BREAK_TEXT: Record<string, string> = Object.fromEntries(ROUNDS.flatMap((r) => r.breaks.map((b) => [b.id, b.text])));

/** Every answer in the rehearsal, by the kind of record it rests on. */
export const EVIDENCE_MIX = (() => {
  const n: Record<EvidenceKind, number> = { measured: 0, contract: 0, rule: 0, past: 0, guess: 0 };
  ROUNDS.forEach((r) => r.items.forEach((it) => { if (it.ev) n[it.ev.kind]++; }));
  return n;
})();

/* ---------- the crux desk: every open question, priced, owned and dated ---------- */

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
  /** How that figure is built, from the figures in this file. Shown on hover. */
  basis: string;
  kind: CruxKind;
  /** Who asks, and who they ask. */
  owner: string;
  ask?: string;
  by: string;
  effort?: string;
  ifYes: string;
  ifNo: string;
  /** For "insure": the hedge, and what it costs. */
  hedge?: string;
  /** What each answer adds to the verdict. */
  verdict?: { yes: string; no: string };
  options: OptionKey[];
  from: string;
};

/** The decision meeting the desk counts down to. */
export const DECISION_DAY = "Thursday";

export const OPEN_QUESTIONS: Crux[] = [
  {
    id: "copy", q: "Will the 7 other customers want the same price deal?", worth: 505,
    basis: "Exposure €620k if they copy it, against €115k for the two December renewals alone.",
    kind: "check", owner: "Head of sales", ask: "distributor", by: "Wed 2 Dec", effort: "10-min call",
    ifYes: "Promise ship dates, not prices", ifNo: "Protect the 2 December renewals (€115k)",
    verdict: { yes: "promise ship dates, not prices", no: "protect the 2 December renewals" },
    options: ["A", "B", "C"], from: "Fix 2",
  },
  {
    id: "fee", q: "Will the distributor swap its rebate for a fee?", worth: 320,
    basis: "About €4M of orders go through the distributor, at roughly 8% margin. Its rebate was only €32k in two years.",
    kind: "check", owner: "Head of sales", ask: "distributor", by: "Wed 2 Dec", effort: "30-min call",
    ifYes: "Swap the rebate for a fee", ifNo: "Keep the rebate",
    verdict: { yes: "pay the distributor a fixed fee", no: "keep the distributor's rebate" },
    options: ["A", "C"], from: "Fix 4",
  },
  {
    id: "follow", q: "Would the 7 follow the key customer to a rival?", worth: 410,
    basis: "The key customer plus the 7 others: about €5M of orders at roughly 8% margin.",
    kind: "insure", owner: "Head of sales", by: "18 Dec",
    ifYes: "Losing one account becomes losing eight", ifNo: "Only the key customer is at risk",
    hedge: "Ship the key customer first in March. No cost.",
    options: ["A", "B", "C"], from: "Round 7",
  },
  {
    id: "staff", q: "Can the plant staff the March orders?", worth: 280,
    basis: "€2.3M of orders from the four customers who asked; late shipments cost about 12% in credits and lost renewals.",
    kind: "check", owner: "Head of operations", ask: "plant manager", by: "29 Jan", effort: "1-hour rota check",
    ifYes: "Promise March ship dates", ifNo: "Start hiring now (6–8 weeks' notice)",
    options: ["B", "C"], from: "Fix 1",
  },
  {
    id: "stay", q: "Will senior plant engineers stay?", worth: 250,
    basis: "In 2023, 4 of 6 senior welders left within 10 weeks, and 7 followed. Renewals fell from 91% to 84% when engineers were away.",
    kind: "insure", owner: "Head of operations", by: "15 Jan",
    ifYes: "The launch keeps its skills", ifNo: "Home service slips, renewals fall",
    hedge: "Retention bonus for the 9 senior engineers, about €90k.",
    options: ["B"], from: "Round 7",
  },
  {
    id: "local", q: "Will the partner assemble locally if the 2028 rule passes?", worth: 200,
    basis: "Southeast Asia tender revenue from 2028 depends on 40% local content.",
    kind: "insure", owner: "CEO", by: "15 Jan",
    ifYes: "The plan survives the rule", ifNo: "Tenders close to Vireon from 2028",
    hedge: "Write local assembly into the partner deal now. Low cost.",
    options: ["A", "C"], from: "Round 6",
  },
];

/** Open questions, most valuable first. */
export const CRUX_BY_WORTH = [...OPEN_QUESTIONS].sort((a, b) => b.worth - a.worth);
/** The two calls to make before the decision: the most valuable "check" items. */
export const CRUX_TOP = CRUX_BY_WORTH.filter((c) => c.kind === "check").slice(0, 2);
export const CRUX_REST = CRUX_BY_WORTH.filter((c) => !CRUX_TOP.includes(c));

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
    note: { A: { text: "It is first again: pay now backs it.", tone: "settle" }, B: { text: "It holds if the plant keeps up.", tone: "maybe" }, C: { text: "It has the most open questions (5).", tone: "maybe" } },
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
  steps: { text: string; tone?: "break" | "settle" | "maybe" | "ink"; ev?: Evidence; rec?: RecordId }[];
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
      { text: "That opens a gap on the March orders. No new worker can be hired and trained in time.", tone: "break", ev: { kind: "contract", text: "notice period 6–8 weeks" }, rec: "notice" },
      { text: "The plant manager says the orders are “25% done”. The problem moves up to the key customer on 18 Dec, two weeks after its renewal.", tone: "break" },
    ],
    verdict: "spirals", verdictText: "Settles for four customers. Spirals for all eleven.",
  },
  {
    id: "protect", title: "Protect the price for the two customers who renew in December",
    steps: [
      { text: "It costs up to €115k.", tone: "ink" },
      { text: "Seven other customers, with about €4M of orders, buy through the same distributor. They can see the deal.", tone: "maybe" },
      { text: "If they ask for the same, the exposure grows to €620k.", tone: "break", rec: "orders" },
      { text: "Whether they will is a guess. So it becomes a question for the distributor.", tone: "maybe", ev: { kind: "guess", text: "ask the distributor by 2 Dec" } },
    ],
    verdict: "spirals", verdictText: "Spirals if the others copy it",
  },
  {
    id: "accel", title: "Change only the commission rule",
    steps: [
      { text: "The higher commission now counts Southeast Asia too.", tone: "settle" },
      { text: "On a re-run, the plan's author is still paid against his own plan.", tone: "break", ev: { kind: "rule", text: "60% of bonus on US growth" }, rec: "comp" },
    ],
    verdict: "reopens", verdictText: "The blind spot comes back",
  },
  {
    id: "both", title: "Change both pay terms, and pay the distributor a fixed fee instead of a rebate",
    steps: [
      { text: "Pay now rewards Southeast Asia growth too.", tone: "settle" },
      { text: "But a new chain starts: the distributor pushes US sales less hard.", tone: "maybe" },
      { text: "Its rebates came to only about €32k in two years.", tone: "ink", ev: { kind: "measured", text: "rebates, 2 years" }, rec: "rebates" },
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
  { key: "A", unchanged: { text: "Fails: the team is paid to grow the US", tone: "break" }, signed: { text: "Ranks best, with conditions", tone: "settle" }, euros: "Protection €0–620k + pay change ~€32–80k a year", last: "4 Dec and the December pay review", questions: 4 },
  { key: "B", unchanged: { text: "Holds if the plant keeps up", tone: "maybe" }, signed: { text: "Holds if the plant keeps up", tone: "maybe" }, euros: "Protection €0–620k. Retention and assembly costs aren’t in the data.", last: "About 29 Jan (hiring takes 6–8 weeks’ notice)", questions: 4 },
  { key: "C", unchanged: { text: "Holds, with conditions", tone: "maybe" }, signed: { text: "Holds, with conditions", tone: "maybe" }, euros: "Both sets of costs", last: "4 Dec", questions: 5 },
];

export const SIGNALS = [
  { name: "Weekly US hours at the plant", value: "368 h", note: "The real figure. The dashboard still says 410." },
  { name: "The distributor's other customers", value: "7", note: "About €4M of orders that could copy any deal." },
  { name: "December pay review agenda", value: "Dec", note: "The only window to change pay until December 2027." },
  { name: "Main rival's regional price list", value: "6–8 d", note: "It matched the last two price cuts in 6 and 8 days. Watch the week after launch." },
  { name: "Senior engineer resignations in Brno", value: "0", note: "None yet. In 2023, 4 of 6 senior welders left within 10 weeks of a move announcement." },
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
  /** The same records, as files. */
  files: RecordId[];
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
    files: ["comp", "proposal"],
    round: 5, breakId: "B5",
  },
  {
    kind: "stale", label: "Stale number", means: "A figure leadership watches that nobody updated",
    title: "The plant figure is five weeks old",
    a: "The dashboard shows 410 hours a week, from 19 Oct.",
    b: "The latest weeks were 372 hours, then 368.",
    sources: ["leadership dashboard", "weekly plant hours"],
    files: ["dash", "hours"],
    round: 3, breakId: "B3",
  },
  {
    kind: "collision", label: "Collision", means: "Two decisions hit the same customer within weeks",
    title: "Full-price renewals hit customers who asked for a deal",
    a: "Brindlemoor and Rushholt are asking for a better price.",
    b: "Services will renew them at full list price on 4 and 20 Dec.",
    sources: ["customer asks · 22 Oct", "rule: renew at list"],
    files: ["emails4", "svcrules"],
    round: 4, breakId: "B4",
  },
  {
    kind: "owner", label: "Missing owner", means: "The person who carries it out wasn’t there",
    title: "Nobody who owns ship dates or renewals was in the room",
    a: "The tariff decision was made on 26 Oct.",
    b: "The heads of operations and services weren’t there.",
    sources: ["26 Oct meeting notes"],
    files: ["min1026"],
    round: 1, breakId: "B1",
  },
];

export const CHECK_BY_BREAK: Record<string, Check> = Object.fromEntries(CHECKS.map((c) => [c.breakId, c]));
export const CHECK_LINE = "The check finds the conflict. The rehearsal shows what it costs.";

/* ---------- the sources read for this run ---------- */

export const SOURCES: { origin: RecordOrigin; name: string; system: string; files: number; latest: string }[] = [
  { origin: "internal", name: "ExCo and board minutes", system: "SharePoint", files: 46, latest: "26 Oct" },
  { origin: "internal", name: "Pay plan, share plan, board calendar", system: "Workday · Co. secretary", files: 9, latest: "3 Nov" },
  { origin: "internal", name: "HR exits, works council minutes", system: "Workday", files: 31, latest: "12 Nov" },
  { origin: "internal", name: "Plant logs, weekly hours", system: "SAP PP", files: 52, latest: "23 Nov" },
  { origin: "internal", name: "CRM tasks, cases, discounts", system: "Salesforce", files: 24, latest: "26 Nov" },
  { origin: "internal", name: "Service log, standing rules", system: "ServiceNow", files: 14, latest: "24 Nov" },
  { origin: "internal", name: "Finance memos, ledgers, orders", system: "SharePoint · SAP", files: 17, latest: "25 Nov" },
  { origin: "customer", name: "Customer, distributor, partner email", system: "Outlook", files: 41, latest: "25 Nov" },
  { origin: "customer", name: "Contracts and agreements", system: "DocuSign", files: 16, latest: "18 Sep" },
  { origin: "public", name: "Rivals: filings, releases, price lists", system: "Public web", files: 23, latest: "May" },
  { origin: "public", name: "Gazettes, tender awards, regulator", system: "Public web", files: 9, latest: "21 Oct" },
  { origin: "public", name: "Trade press", system: "Public web", files: 12, latest: "24 Oct" },
];
export const SOURCE_FILES = SOURCES.reduce((n, s) => n + s.files, 0);
