"use client";
import { ease, span } from "@/lib/motion";
import { CHECKS } from "@/lib/vireon";
import { SourceChip } from "@/components/ui/Source";

/** Step 1 on the landing page: the four checks, each with an example and its source. */
export function CheckFlow({ p }: { p: number }) {
  return (
    <ol className="border-t-2 border-ink">
      {CHECKS.map((c, i) => {
        const t = ease(span(p, 0.03 + i * 0.17, 0.2 + i * 0.17));
        const key = c.kind === "contradiction";
        return (
          <li key={c.kind} className="border-b border-line py-4" style={{ opacity: 0.75 + 0.25 * t, transform: `translateY(${(1 - t) * 10}px)` }}>
            <p className="text-2xl leading-tight font-semibold">
              <span className={key ? "text-break" : ""}>{c.label}</span>
              <span className="text-xl font-normal text-ash-700"> · {c.means.toLowerCase()}</span>
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className={`text-xl leading-snug ${key ? "font-semibold text-break" : "text-inside"}`}>{c.title}</span>
              <SourceChip text={c.sources[0]} />
            </p>
          </li>
        );
      })}
    </ol>
  );
}
