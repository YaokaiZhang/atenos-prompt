"use client";
import { ease, span } from "@/lib/motion";
import { EvidenceChip } from "@/components/ui/Evidence";
import type { Evidence } from "@/lib/vireon";

/** Chapter 4: every answer names what it rests on, and how much. */

const CARDS: { who: string; side: "inside" | "outside"; says: string; ev: Evidence[]; strength: 0 | 1 | 2 | 3 }[] = [
  { who: "Services desk", side: "inside", says: "Renews Brindlemoor at list price on 4 Dec.", ev: [{ kind: "rule", text: "renew at list" }, { kind: "contract", text: "renews 4 Dec" }], strength: 3 },
  { who: "Brno plant", side: "inside", says: "US assembly hours: 368, not 410.", ev: [{ kind: "measured", text: "weekly hours" }], strength: 3 },
  { who: "7 customers who haven't asked", side: "outside", says: "May copy any deal they can see.", ev: [{ kind: "guess", text: "ask Harbor Ridge by 4 Dec" }], strength: 0 },
];

const STRENGTH = ["Guess", "Thin", "Some", "Solid"];

export function EvidenceCards({ p }: { p: number }) {
  return (
    <ul className="flex flex-col gap-4">
      {CARDS.map((c, i) => {
        const t = ease(span(p, 0.04 + i * 0.2, 0.24 + i * 0.2));
        const bars = Math.round(c.strength * span(p, 0.14 + i * 0.2, 0.34 + i * 0.2));
        const guess = c.strength === 0;
        return (
          <li key={c.who} className={`grid grid-cols-[minmax(0,1fr)_8rem] items-center gap-6 border-2 bg-card px-5 py-4 ${guess ? "border-dashed border-maybe" : "border-ink"}`}
            style={{ opacity: 0.1 + 0.9 * t, transform: `translateX(${(1 - t) * 20}px)` }}>
            <div className="min-w-0">
              <p className={`label ${c.side === "inside" ? "text-inside" : "text-ash-700"}`}>{c.who}</p>
              <p className="mt-1 text-2xl leading-tight font-semibold">{c.says}</p>
              <p className="mt-3 flex flex-wrap gap-2">{c.ev.map((e) => <EvidenceChip key={e.text} ev={e} big />)}</p>
            </div>
            <div>
              <div className="flex gap-1.5">
                {[0, 1, 2].map((b) => (
                  <span key={b} className={`h-7 flex-1 transition-colors duration-300 ${b < bars ? "bg-ink" : guess ? "border-2 border-dashed border-maybe" : "bg-mist"}`} />
                ))}
              </div>
              <p className={`figure mt-2 text-right text-3xl ${guess ? "text-[#865800]" : ""}`}>{STRENGTH[c.strength]}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
