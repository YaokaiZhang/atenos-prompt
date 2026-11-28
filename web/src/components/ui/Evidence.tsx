import { EVIDENCE_LABEL, type Evidence } from "@/lib/vireon";

const STYLE = {
  measured: "border-ink text-ink",
  contract: "border-inside text-inside",
  rule: "border-inside bg-inside text-paper",
  past: "border-ash-700 text-ash-700",
  guess: "border-maybe border-dashed text-[#865800] bg-maybe-soft",
} as const;

/** A small chip naming what an answer rests on: measured, contract, company rule, past case, or guess. */
export function EvidenceChip({ ev, big = false }: { ev: Evidence; big?: boolean }) {
  return (
    <span className={`inline-flex items-baseline gap-1.5 border-2 px-2 py-0.5 whitespace-nowrap ${big ? "text-base" : "text-[0.9375rem]"} font-semibold ${STYLE[ev.kind]}`}>
      <span className="uppercase tracking-wide opacity-80">{EVIDENCE_LABEL[ev.kind]}{ev.kind === "guess" ? " →" : ":"}</span>
      <span>{ev.text}</span>
    </span>
  );
}
