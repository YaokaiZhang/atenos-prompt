import type { ReactNode } from "react";
import { EvidenceChip } from "@/components/ui/Evidence";
import type { Evidence } from "@/lib/vireon";

/**
 * Records go in on the left, the AI reads them, and every answer comes out on
 * the right carrying the label of what it rests on. A missing record comes out
 * as a guess that turns into a dated question.
 */

type Row = { record: string; ev: Evidence; none?: boolean };
const ROWS: Row[] = [
  { record: "Meeting minutes", ev: { kind: "measured", text: "who was there" } },
  { record: "Report dates", ev: { kind: "measured", text: "last updated" } },
  { record: "Pay plan, standing rules", ev: { kind: "rule", text: "what pays" } },
  { record: "Emails, contracts", ev: { kind: "contract", text: "renewal date" } },
  { record: "No record", ev: { kind: "guess", text: "a dated question" }, none: true },
];

const LINE = { measured: "var(--color-ink)", contract: "var(--color-inside)", rule: "var(--color-inside)", past: "var(--color-ash-700)", guess: "var(--color-maybe)" } as const;

function Doc({ empty }: { empty?: boolean }) {
  return (
    <svg viewBox="0 0 30 38" className="h-9 w-7 shrink-0" aria-hidden>
      <path d="M2 2 H20 L28 10 V36 H2 Z" fill={empty ? "none" : "var(--color-card)"} stroke={empty ? "var(--color-maybe)" : "var(--color-ink)"} strokeWidth={2.2} strokeDasharray={empty ? "4 3" : undefined} />
      {!empty && <path d="M20 2 V10 H28" fill="none" stroke="var(--color-ink)" strokeWidth={2.2} />}
      {!empty && [17, 23, 29].map((y) => <line key={y} x1={7} x2={23} y1={y} y2={y} stroke="var(--color-ash-300)" strokeWidth={2.2} />)}
    </svg>
  );
}

function Calendar() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden>
      <rect x={2.5} y={4.5} width={19} height={17} fill="var(--color-maybe-soft)" stroke="var(--color-maybe)" strokeWidth={2} />
      <line x1={2.5} x2={21.5} y1={9.5} y2={9.5} stroke="var(--color-maybe)" strokeWidth={2} />
      <line x1={7.5} x2={7.5} y1={2} y2={6.5} stroke="var(--color-maybe)" strokeWidth={2} />
      <line x1={16.5} x2={16.5} y1={2} y2={6.5} stroke="var(--color-maybe)" strokeWidth={2} />
    </svg>
  );
}

/** One stretch of the AI bar per row, so the bar reads as one column. */
function Bar({ first, last, children }: { first?: boolean; last?: boolean; children?: ReactNode }) {
  return <span className={`absolute inset-y-0 left-1/2 z-10 flex w-12 -translate-x-1/2 items-center justify-center bg-ink ${first ? "rounded-t-full" : ""} ${last ? "rounded-b-full" : ""}`}>{children}</span>;
}

export function RecordsFlow() {
  return (
    <div className="grid grid-cols-[13.5rem_5.5rem_minmax(0,1fr)]" role="img" aria-label="Records go in, the AI reads them, and each answer comes out labelled with its evidence. No record means a guess, which becomes a dated question.">
      <p className="label pb-3 text-ash-700">Records in</p>
      <div className="relative"><Bar first><span className="pt-2 text-lg font-bold text-paper" style={{ fontStretch: "70%" }}>AI</span></Bar></div>
      <p className="label pb-3 pl-4 text-ash-700">Answers out, labelled</p>
      {ROWS.map((r, i) => {
        const col = LINE[r.ev.kind];
        const last = i === ROWS.length - 1;
        return (
          <div key={r.record} className="contents">
            <div className={`reveal-fade flex items-center gap-3 border-t border-line py-3.5 pr-3 ${r.none ? "border-dashed" : ""}`} style={{ ["--d" as string]: `${300 + i * 140}ms` }}>
              <Doc empty={r.none} />
              <span className={`text-xl leading-tight font-semibold ${r.none ? "text-[#865800]" : ""}`}>{r.record}</span>
            </div>
            <div className="relative">
              <svg viewBox="0 0 120 20" preserveAspectRatio="none" className="absolute top-1/2 left-0 h-5 w-full -translate-y-1/2" aria-hidden>
                <line x1={0} x2={112} y1={10} y2={10} stroke={col} strokeWidth={3} strokeDasharray={r.none ? "6 5" : undefined} vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="absolute top-1/2 right-0 h-0 w-0 -translate-y-1/2 border-y-[7px] border-l-[11px] border-y-transparent" style={{ borderLeftColor: col }} aria-hidden />
              <Bar last={last} />
            </div>
            <div className={`reveal-fade flex flex-col justify-center gap-1.5 border-t border-line py-3.5 pl-4 ${r.none ? "border-dashed" : ""}`} style={{ ["--d" as string]: `${420 + i * 140}ms` }}>
              <span><EvidenceChip ev={r.ev} big /></span>
              {r.none && (
                <span className="flex items-center gap-2 text-lg leading-snug text-ash-700"><Calendar />Sent to the person who owns it, with a date to answer by.</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
