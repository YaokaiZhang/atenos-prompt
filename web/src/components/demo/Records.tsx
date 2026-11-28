"use client";
import { EVIDENCE_LABEL, RECORDS, type Evidence, type EvidenceKind, type RecordId, type RecordOrigin } from "@/lib/vireon";

/** Opens an agent's profile, optionally with one record highlighted. */
export type OpenRecord = (rec: RecordId) => void;

export const KIND_STYLE: Record<EvidenceKind, string> = {
  measured: "border-ink text-ink",
  contract: "border-inside text-inside",
  rule: "border-inside bg-inside text-paper",
  past: "border-ash-500 text-ash-700",
  guess: "border-dashed border-maybe bg-maybe-soft text-[#865800]",
};

/** The label every answer carries: measured, contract, company rule, past case, guess. */
export function KindTag({ kind }: { kind: EvidenceKind }) {
  return (
    <span className={`inline-block shrink-0 border px-1.5 py-px font-mono text-[12.5px] leading-[1.35] font-medium tracking-wide uppercase ${KIND_STYLE[kind]}`}>
      {EVIDENCE_LABEL[kind]}
    </span>
  );
}

export const ORIGIN_LABEL: Record<RecordOrigin, string> = { internal: "Vireon records", customer: "Customer, distributor and partner records", public: "Public records" };
export const ORIGIN_SHORT: Record<RecordOrigin, string> = { internal: "Vireon's own", customer: "emails and contracts", public: "public sources" };

/** A file icon; public records get a globe so they read differently at a glance. */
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

/** A record's file name, clickable to open it. */
export function FileChip({ id, onOpen, quiet = false }: { id: RecordId; onOpen?: OpenRecord; quiet?: boolean }) {
  const d = RECORDS[id];
  const body = (
    <>
      <DocIcon origin={d.origin} />
      <span className="truncate">{d.file}</span>
    </>
  );
  const cls = `inline-flex max-w-full items-center gap-1.5 font-mono text-[13.5px] ${quiet ? "text-ash-500" : "text-ash-700"}`;
  if (!onOpen) return <span className={cls}>{body}</span>;
  return (
    <button type="button" onClick={() => onOpen(id)} className={`${cls} underline decoration-line underline-offset-[3px] hover:text-inside hover:decoration-inside`}>
      {body}
    </button>
  );
}

/** What an answer rests on: its label, the line learned, and the record with the quoted lines. */
export function Cite({ ev, rec, also, q, onOpen, owner }: { ev: Evidence; rec?: RecordId; also?: RecordId; q?: string; onOpen?: OpenRecord; owner?: string }) {
  const d = rec ? RECORDS[rec] : null;
  const guess = ev.kind === "guess";
  return (
    <div className={`mt-2 border-l-2 py-0.5 pl-3 ${guess ? "border-dashed border-maybe" : "border-line"}`}>
      <p className="flex items-baseline gap-2 text-[15px] leading-snug">
        <KindTag kind={ev.kind} />
        <span className={guess ? "font-medium text-[#865800]" : "text-ash-700"}>{ev.text}</span>
      </p>
      {d && (
        <p className="mt-1 line-clamp-2 font-mono text-[13px] leading-snug text-ash-500">
          <span className="mr-2 inline-block max-w-full align-bottom"><FileChip id={rec!} onOpen={onOpen} /></span>
          {q ?? d.excerpt}
        </p>
      )}
      {also && (
        <p className="mt-0.5 line-clamp-2 font-mono text-[13px] leading-snug text-ash-500">
          <span className="mr-2 inline-block max-w-full align-bottom"><FileChip id={also} onOpen={onOpen} /></span>
          {RECORDS[also].excerpt}
        </p>
      )}
      {guess && owner && <p className="mt-1 font-mono text-[13px] text-ash-500">No record found · becomes a question for the {owner}</p>}
    </div>
  );
}
