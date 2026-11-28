"use client";
import { ease, span } from "@/lib/motion";

/**
 * Chapter 1: what every plan assumes, struck through by what the records show.
 * Two kinds of guess: how others react, and that your own company carries it out.
 */

const ROWS = [
  { kind: "Outside", assume: "Customers will accept it", record: "Four customers ask for price protection on €2.3M of orders." },
  { kind: "Inside", assume: "The plant is on track", record: "The dashboard says 410 hours a week. The real figure is 368." },
  { kind: "Inside", assume: "Everyone carries it out", record: "The heads of operations and services weren't in the room." },
];

export function Cascade({ p }: { p: number }) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-8 border-b-2 border-ink pb-3">
        <p className="label text-ash-700">What the plan assumes</p>
        <p className="label text-break">What the records show</p>
      </div>
      <ul>
        {ROWS.map((r, i) => {
          const a = ease(span(p, 0.02 + i * 0.12, 0.14 + i * 0.12));
          const strike = ease(span(p, 0.4 + i * 0.13, 0.52 + i * 0.13));
          const rec = ease(span(p, 0.46 + i * 0.13, 0.6 + i * 0.13));
          return (
            <li key={r.assume} className="grid grid-cols-2 items-center gap-8 border-b border-line py-6">
              <div style={{ opacity: a }}>
                <p className={`label ${r.kind === "Inside" ? "text-inside" : "text-ash-700"}`}>{r.kind}</p>
                <p className="relative mt-1 inline-block text-2xl leading-tight font-semibold text-ink md:text-[1.75rem]">
                  {r.assume}
                  <span className="absolute top-1/2 left-0 h-[3px] bg-break" style={{ width: `${strike * 100}%` }} />
                </p>
              </div>
              <p className="text-2xl leading-tight font-semibold text-break md:text-[1.75rem]" style={{ opacity: rec, transform: `translateX(${(1 - rec) * 16}px)` }}>
                {r.record}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
