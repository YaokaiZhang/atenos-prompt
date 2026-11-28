"use client";
import { RECORDS, actor, type ActorId, type Evidence, type RecordId, type RecordOrigin } from "@/lib/vireon";

/** Opens a person's profile, optionally with one record highlighted. */
export type OpenRecord = (rec: RecordId) => void;

/** Plain names for the records, as a person would say them. The file name stays on hover. */
export const REC_NAME: Record<RecordId, string> = {
  min1026: "Tariff meeting notes", dash: "Leadership dashboard", hours: "Plant hours log", proposal: "SE Asia proposal",
  comp: "2027 pay plan", ltip: "Share plan terms", paycom: "Board calendar", crmtasks: "Sales task list",
  crm2024: "2024 price-rise cases", discounts: "Q4 discount report", finmemo: "Finance memo, 2025", cycle: "Deal-time report",
  svcrules: "Services rulebook", svclog: "Service log 2025", poland: "Poland launch review", exits: "Exit interviews",
  wc: "Works council notes", castings: "2023 move: who left", notice: "Labour agreement", rebates: "Distributor rebates",
  emails4: "4 customer emails", orders: "Open orders", brind24: "Brindlemoor email, 2024", brindk: "Brindlemoor contract",
  rushmsa: "Rushholt contract", harbor24: "Distributor email, 2024", harbork: "Distributor contract", harborlist: "Distributor's accounts",
  lotusmou: "Partner agreement", lotusmail: "Partner emails", tariff: "US duty notice", fir26: "Trade press, 2026",
  fir23: "Trade press, 2023", kpr: "Kesterline press release", kpl: "Kesterline price list", kar: "Kesterline annual report",
  tanjong: "Tender awards", gaz24: "2024 valve rule", upbspeech: "Regulator speech",
};
export const recName = (id: RecordId) => REC_NAME[id] ?? RECORDS[id].file;

/** Shorter display names for a few people. */
const NAME: Partial<Record<ActorId, string>> = {
  harbor: "Harbor Ridge", upb: "Procurement Board", partner: "Lotus Basin", kest: "Kesterline", staff: "Brno staff",
  plant: "Plant manager", board: "Pay committee", sellers: "US sales team", quiet: "7 other customers",
  press: "Trade press", evp: "Head of services", coo: "Head of operations",
};
export const nm = (id: ActorId) => NAME[id] ?? actor(id).name;

/** Everyone in the rehearsal, by type. */
export const GROUPS: { label: string; inside: boolean; ids: ActorId[] }[] = [
  { label: "Leadership", inside: true, ids: ["ceo", "cfo", "board"] },
  { label: "Sales team", inside: true, ids: ["cco", "sdir", "sellers"] },
  { label: "Operations", inside: true, ids: ["coo", "plant", "evp"] },
  { label: "Employees", inside: true, ids: ["staff"] },
  { label: "Customers", inside: false, ids: ["asking", "brindle", "rush", "quiet"] },
  { label: "Distributor", inside: false, ids: ["harbor"] },
  { label: "Partner", inside: false, ids: ["partner"] },
  { label: "Competitors", inside: false, ids: ["kest", "tanjong"] },
  { label: "Regulator", inside: false, ids: ["upb"] },
  { label: "Press", inside: false, ids: ["press"] },
];
export const groupOf = (id: ActorId) => GROUPS.find((g) => g.ids.includes(id))?.label ?? "";

/** A file icon; public records get a globe. */
export function DocIcon({ origin, className = "" }: { origin: RecordOrigin; className?: string }) {
  if (origin === "public") {
    return (
      <svg viewBox="0 0 14 14" className={`h-3.5 w-3.5 shrink-0 ${className}`} aria-hidden>
        <circle cx="7" cy="7" r="5.8" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <path d="M1.4 7h11.2M7 1.2c-2 2-2 9.6 0 11.6M7 1.2c2 2 2 9.6 0 11.6" fill="none" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 12 14" className={`h-3.5 w-3 shrink-0 ${className}`} aria-hidden>
      <path d="M1 1h7l3 3v9H1z" fill={origin === "customer" ? "currentColor" : "none"} fillOpacity={origin === "customer" ? 0.15 : 0} stroke="currentColor" strokeWidth="1.3" />
      <path d="M3 7h6M3 10h6" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

/** A record, as a small chip. Hover shows the file and the quoted lines; click opens it. */
export function FileChip({ id, onOpen, note }: { id: RecordId; onOpen?: OpenRecord; note?: string }) {
  const d = RECORDS[id];
  const tip = `${d.file} · ${d.date}\n${note ? note + "\n" : ""}“${d.excerpt}”`;
  const cls = "inline-flex max-w-full items-center gap-1.5 rounded-full bg-mist px-2.5 py-0.5 text-[13.5px] text-ash-700";
  const body = <><DocIcon origin={d.origin} /><span className="truncate">{recName(id)}</span></>;
  if (!onOpen) return <span className={cls} title={tip}>{body}</span>;
  return (
    <button type="button" onClick={() => onOpen(id)} title={tip} className={`${cls} transition-colors hover:bg-inside-soft hover:text-inside`}>
      {body}
    </button>
  );
}

/** No record to go on: the answer is a guess, and becomes a question. */
export function GuessChip({ text }: { text?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-maybe bg-maybe-soft px-2.5 py-0.5 text-[13.5px] font-medium text-[#865800]" title="No record found. This becomes an open question.">
      Guess{text ? <span className="font-normal">· {text}</span> : null}
    </span>
  );
}

/** Where an answer comes from: a record chip, or a guess chip. */
export function Source({ ev, rec, also, onOpen }: { ev?: Evidence; rec?: RecordId; also?: RecordId; onOpen?: OpenRecord }) {
  if (ev?.kind === "guess" || !rec) return <GuessChip text={ev?.text} />;
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      <FileChip id={rec} onOpen={onOpen} note={ev?.text} />
      {also && <FileChip id={also} onOpen={onOpen} />}
    </span>
  );
}
