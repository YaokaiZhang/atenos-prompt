"use client";
import { ease, span } from "@/lib/motion";
import { EvidenceChip } from "@/components/ui/Evidence";
import type { Evidence } from "@/lib/vireon";

/** Chapter 3: four things about your own company that decide how a move is carried out. */

const ROWS: { q: string; found: string; fx: string; ev?: Evidence; tone: "ash" | "maybe" | "break" }[] = [
  { q: "Who was in the room?", found: "The heads of operations and services missed the tariff meeting", fx: "Ship dates and renewals left out", ev: { kind: "measured", text: "meeting notes" }, tone: "ash" },
  { q: "How old is each report?", found: "The dashboard says 410 hours a week, a figure from 19 Oct", fx: "The real figure is 368", tone: "maybe" },
  { q: "Which rules fire by default?", found: "Services renews contracts at full list price", fx: "Two customers get a double “no”", ev: { kind: "rule", text: "renew at list price" }, tone: "break" },
  { q: "What are people paid for?", found: "Higher commission is paid only in North America", fx: "A growth plan run by people paid to grow the US", tone: "break" },
];

const TONE = { ash: "text-ash-700", maybe: "text-[#865800]", break: "text-break" } as const;

export function MirrorFlow({ p }: { p: number }) {
  return (
    <ol className="border-t-2 border-ink">
      {ROWS.map((r, i) => {
        const t = ease(span(p, 0.03 + i * 0.17, 0.2 + i * 0.17));
        return (
          <li key={r.q} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 border-b border-line py-5" style={{ opacity: 0.1 + 0.9 * t, transform: `translateY(${(1 - t) * 10}px)` }}>
            <div className="min-w-0">
              <p className="text-2xl leading-tight font-semibold">{r.q}</p>
              <p className="mt-1.5 text-xl leading-snug text-inside">{r.found}</p>
              <p className={`mt-0.5 text-xl leading-snug font-semibold ${TONE[r.tone]}`}>→ {r.fx}</p>
            </div>
            {r.ev && <EvidenceChip ev={r.ev} big />}
          </li>
        );
      })}
    </ol>
  );
}
