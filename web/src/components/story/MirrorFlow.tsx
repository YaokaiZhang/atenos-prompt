"use client";
import { ease, span } from "@/lib/motion";

/**
 * Chapter 2: the fix passes four checks inside your own company. Each row is
 * one record Undertow reads and what it does to the fix; the bar on the right
 * shows how much of the fix is still on track after each one.
 */

const ROWS = [
  { q: "Who was in the room?", found: "3 of 6 bosses on the call", fx: "Services never hears about it", left: 0.66, tone: "ash" },
  { q: "How old is each report?", found: "Plant capacity report: 9 weeks old", fx: "Ship dates slip", left: 0.5, tone: "maybe" },
  { q: "Which rules fire by default?", found: "“Renew service contracts at list”", fx: "One desk does the opposite", left: 0.34, tone: "break" },
  { q: "What are people paid for?", found: "Services bonus tied to margin", fx: "Credit note sent 3 weeks late", left: 0.25, tone: "maybe" },
] as const;

const TONE = { ash: "text-ash-700", maybe: "text-maybe", break: "text-break" } as const;

export function MirrorFlow({ p }: { p: number }) {
  return (
    <div>
      <div className="flex items-end justify-between gap-6 border-b-2 border-ink pb-3">
        <p className="label text-ash-700">The fix goes in</p>
        <p className="label text-ash-700">Still on track</p>
      </div>
      <ol>
        {ROWS.map((r, i) => {
          const t = ease(span(p, 0.04 + i * 0.18, 0.2 + i * 0.18));
          const prev = i === 0 ? 1 : ROWS[i - 1].left;
          const w = prev + (r.left - prev) * t;
          return (
            <li key={r.q} className="grid grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-x-5 border-b border-line py-4 sm:grid-cols-[minmax(0,1fr)_9rem] md:py-5"
              style={{ opacity: 0.12 + 0.88 * t }}>
              <div className="min-w-0">
                <p className="text-xl leading-tight font-semibold md:text-2xl">{r.q}</p>
                <p className="mt-1.5 text-lg leading-snug text-inside">{r.found}</p>
                <p className={`mt-0.5 text-lg leading-snug font-semibold ${TONE[r.tone]}`}>→ {r.fx}</p>
              </div>
              <div>
                <div className="h-3 bg-mist">
                  <div className="h-full bg-inside" style={{ width: `${w * 100}%` }} />
                </div>
                <p className="figure mt-2 text-right text-3xl">{Math.round(w * 100)}%</p>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-5 display text-[clamp(2rem,3.4vw,3rem)] text-break" style={{ opacity: span(p, 0.78, 0.9) }}>
        What arrives: late, and partly.
      </p>
    </div>
  );
}
