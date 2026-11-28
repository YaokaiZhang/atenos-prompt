"use client";
import { ease, span } from "@/lib/motion";
import { OPTIONS } from "@/lib/vireon";
import { Trajectory, VERDICT_COLOR } from "@/components/ui/Trajectory";

/** Chapter 5: each option gets a verdict, a cost and the last date to act. */
export function Outputs({ p }: { p: number }) {
  return (
    <div>
      <div className="hidden grid-cols-[2.5rem_minmax(0,1fr)_7.5rem_7rem_5.5rem] gap-4 pb-3 label text-ash-500 md:grid">
        <span />
        <span>Option</span>
        <span>Open problems</span>
        <span>Cost</span>
        <span>Last date</span>
      </div>
      <ul>
        {OPTIONS.map((o, i) => {
          const t = span(p, 0.06 + i * 0.17, 0.2 + i * 0.17);
          const e = ease(t);
          return (
            <li key={o.key} className="grid grid-cols-[2.5rem_minmax(0,1fr)_6rem] items-center gap-x-4 gap-y-1 border-t border-ink/70 py-4 md:grid-cols-[2.5rem_minmax(0,1fr)_7.5rem_7rem_5.5rem]"
              style={{ opacity: 0.15 + 0.85 * e, transform: `translateX(${(1 - e) * 16}px)` }}>
              <span className="figure row-span-2 text-4xl md:row-span-1">{o.key}</span>
              <span className="min-w-0">
                <span className="block text-lg leading-tight font-semibold md:text-xl">{o.name.split(",")[0]}</span>
                <span className="mt-1 block text-base font-semibold" style={{ color: VERDICT_COLOR[o.verdict], opacity: span(p, 0.14 + i * 0.17, 0.2 + i * 0.17) }}>{o.verdictText}</span>
              </span>
              <Trajectory series={o.series} verdict={o.verdict} t={span(p, 0.1 + i * 0.17, 0.24 + i * 0.17)} className="row-span-2 h-12 w-24 md:row-span-1 md:w-28" />
              <span className="col-start-2 figure text-2xl md:col-start-auto md:text-3xl">{o.cost}{o.lastDate !== "—" && <span className="ml-3 text-lg font-normal text-ash-500 md:hidden">by {o.lastDate}</span>}</span>
              <span className="hidden figure text-3xl md:block">{o.lastDate}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex flex-wrap gap-2" style={{ opacity: span(p, 0.8, 0.92) }}>
        {["Decision points", "Contingencies", "Risks", "Signals to watch"].map((c) => (
          <span key={c} className="border border-ink px-3 py-1.5 text-base font-medium">{c}</span>
        ))}
      </div>
    </div>
  );
}
