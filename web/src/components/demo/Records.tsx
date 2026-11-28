"use client";
import { OPTION_NAME, RECORDS, actor, type ActorId, type Evidence, type OptionKey, type RecordId, type RecordOrigin } from "@/lib/vireon";
import type { ReactNode } from "react";

/** Opens a person's profile, optionally with one record highlighted. */
export type OpenRecord = (rec: RecordId) => void;

/** Plain names for the records, as a person would say them. The file name stays on hover. */
export const REC_NAME: Record<RecordId, string> = {
  min1026: "Tariff meeting notes", dash: "Leadership dashboard", hours: "Plant hours log", proposal: "SE Asia proposal",
  comp: "2027 pay plan", ltip: "Share plan terms", paycom: "Board calendar", crmtasks: "Sales task list",
  crm2024: "2024 price-rise cases", discounts: "Q4 discount report", finmemo: "Finance memo, 2025", cycle: "Deal-time report",
  svcrules: "Services rulebook", svclog: "Service log 2025", poland: "Poland launch review", exits: "Exit interviews",
  wc: "Works council notes", castings: "2023 move: who left", notice: "Labour agreement", rebates: "Distributor rebates",
  emails4: "4 customer emails", orders: "Open orders", brind24: "Key customer email, 2024", brindk: "Key customer contract",
  rushmsa: "Second customer contract", harbor24: "Distributor email, 2024", harbork: "Distributor contract", harborlist: "Distributor's accounts",
  lotusmou: "Partner agreement", lotusmail: "Partner emails", tariff: "US duty notice", fir26: "Trade press, 2026",
  fir23: "Trade press, 2023", kpr: "Rival press release", kpl: "Rival price list", kar: "Rival annual report",
  tanjong: "Tender awards", gaz24: "2024 valve rule", upbspeech: "Regulator speech",
};
export const recName = (id: RecordId) => REC_NAME[id] ?? RECORDS[id].file;

/** People are shown by role. Proper names stay small and secondary. */
const NAME: Partial<Record<ActorId, string>> = {
  ceo: "CEO", cfo: "CFO", board: "Pay committee", cco: "Head of sales", sdir: "Sales director", sellers: "Your US sales team",
  coo: "Head of operations", plant: "Plant manager", evp: "Head of services", staff: "Plant staff",
  asking: "4 US customers", brindle: "Key customer", rush: "Second key customer", quiet: "7 other customers",
  harbor: "Distributor", kest: "Main US rival", tanjong: "Local rival", upb: "Government buyer", partner: "Local partner", press: "Trade press",
};
/** The proper name behind a role, where there is one. */
export const PROPER: Partial<Record<ActorId, string>> = {
  brindle: "Brindlemoor", rush: "Rushholt", harbor: "Harbor Ridge", kest: "Kesterline Pumps", tanjong: "Tanjong Flow",
  upb: "Utilities Procurement Board", partner: "Lotus Basin Engineering", press: "Flow Industry Review", staff: "Brno plant and works council",
};
export const nm = (id: ActorId) => NAME[id] ?? actor(id).name;

/** Everyone in the rehearsal, by type. */
export const GROUPS: { label: string; inside: boolean; ids: ActorId[] }[] = [
  { label: "Leadership", inside: true, ids: ["ceo", "cfo", "board"] },
  { label: "Sales team", inside: true, ids: ["cco", "sdir", "sellers"] },
  { label: "Operations", inside: true, ids: ["coo", "plant", "evp"] },
  { label: "Staff", inside: true, ids: ["staff"] },
  { label: "Customers", inside: false, ids: ["asking", "brindle", "rush", "quiet"] },
  { label: "Distributor", inside: false, ids: ["harbor"] },
  { label: "Partner", inside: false, ids: ["partner"] },
  { label: "Rivals", inside: false, ids: ["kest", "tanjong"] },
  { label: "Government", inside: false, ids: ["upb"] },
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

/** The three options, in two or three words. The full name stays on hover. */
export const OPT: Record<OptionKey, string> = { A: "SE Asia first", B: "US first", C: "Split" };
export const optTitle = (k: OptionKey) => OPTION_NAME[k];

/** A hover card: invisible (and out of the reading flow) until its parent `.group` is hovered or focused. */
export function Tip({ children, side = "top", className = "" }: { children: ReactNode; side?: "top" | "bottom"; className?: string }) {
  return (
    <span role="tooltip" className={`pointer-events-none invisible absolute left-1/2 z-40 w-max max-w-[22rem] -translate-x-1/2 rounded bg-ink px-3 py-2 text-left text-[13.5px] leading-snug font-normal text-paper opacity-0 shadow-lg transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100 ${side === "top" ? "bottom-full mb-2" : "top-full mt-2"} ${className}`}>
      {children}
    </span>
  );
}

/** Where a line comes from, as one small icon: a record (hover for the quote, click to open) or a guess. */
export function SrcIcon({ ev, rec, also, onOpen }: { ev?: Evidence; rec?: RecordId; also?: RecordId; onOpen?: OpenRecord }) {
  if (ev?.kind === "guess" || !rec) {
    return (
      <span tabIndex={0} className="group relative inline-flex h-5 w-5 shrink-0 translate-y-[2px] items-center justify-center rounded-full border border-dashed border-maybe text-[12px] font-bold text-[#865800]" aria-label="No record: a guess">
        ?
        <Tip>No record: a guess{ev?.text ? <><br /><span className="opacity-70">{ev.text}</span></> : null}</Tip>
      </span>
    );
  }
  const d = RECORDS[rec];
  return (
    <button type="button" onClick={() => onOpen?.(rec)} aria-label={`Source: ${recName(rec)}`}
      className="group relative inline-flex h-5 w-5 shrink-0 translate-y-[2px] items-center justify-center rounded text-ash-500/70 transition-colors hover:text-inside">
      <DocIcon origin={d.origin} />
      <Tip>
        <span className="font-semibold">{recName(rec)}</span><span className="opacity-60"> · {d.date}</span>
        <span className="mt-1 block opacity-80">&ldquo;{d.excerpt}&rdquo;</span>
        {also && <span className="mt-1 block opacity-60">+ {recName(also)}</span>}
      </Tip>
    </button>
  );
}
