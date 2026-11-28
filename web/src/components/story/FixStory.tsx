"use client";
import { ease, span } from "@/lib/motion";
import { FIXES } from "@/lib/vireon";

const TONE = { settles: "text-settle", spirals: "text-break", reopens: "text-break", conditional: "text-[#865800]" } as const;
const MARK = { settles: "✓", spirals: "↻", reopens: "↻", conditional: "?" } as const;

/** Step 3 on the landing page: the four fixes from the case and how each one played back. */
export function FixStory({ p }: { p: number }) {
  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-6 border-b-2 border-ink pb-3">
        <p className="label text-ash-700">Fix proposed by the team</p>
        <p className="label text-ash-700">Played back</p>
      </div>
      <ol>
        {FIXES.map((f, i) => {
          const t = ease(span(p, 0.05 + i * 0.18, 0.22 + i * 0.18));
          const v = ease(span(p, 0.15 + i * 0.18, 0.3 + i * 0.18));
          return (
            <li key={f.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-6 border-b border-line py-4" style={{ opacity: 0.75 + 0.25 * t }}>
              <p className="text-xl leading-snug font-semibold">{f.title}</p>
              <p className={`max-w-[17rem] text-right text-xl leading-snug font-semibold ${TONE[f.verdict]}`} style={{ opacity: 0.2 + 0.8 * v }}>
                <span aria-hidden className="mr-2">{MARK[f.verdict]}</span>{f.verdictText}
              </p>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-lg text-ash-700">Each one is played forward in the demo, step by step.</p>
    </div>
  );
}
