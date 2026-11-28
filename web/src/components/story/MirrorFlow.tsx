"use client";
import { ease, span } from "@/lib/motion";
import { EvidenceChip } from "@/components/ui/Evidence";
import type { Evidence } from "@/lib/vireon";

/** Chapter 3: four things about your own company that decide how a move is carried out. */

const ROWS: { q: string; found: string; fx: string; ev: Evidence; tone: "ash" | "maybe" | "break" }[] = [
  { q: "Who was in the room?", found: "26 Oct: the COO and EVP Services were not there", fx: "Ship dates and renewals left out", ev: { kind: "measured", text: "minutes" }, tone: "ash" },
  { q: "How stale is each report?", found: "Dashboard: “410, holding”, from 19 Oct", fx: "Real US hours: 368", ev: { kind: "measured", text: "weekly hours" }, tone: "maybe" },
  { q: "Which rules fire by default?", found: "Services: “renew at list price”", fx: "Brindlemoor renewed at list on 4 Dec", ev: { kind: "rule", text: "renew at list" }, tone: "break" },
  { q: "What are people paid for?", found: "The 1.5× accelerator pays only in North America", fx: "A growth plan run by people paid elsewhere", ev: { kind: "rule", text: "2027 pay plan" }, tone: "break" },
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
            <EvidenceChip ev={r.ev} big />
          </li>
        );
      })}
    </ol>
  );
}
