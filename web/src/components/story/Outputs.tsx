"use client";
import { ease, span } from "@/lib/motion";
import { OPTION_NAME, OPTIONS_TABLE } from "@/lib/vireon";

const TONE = { break: "text-break", settle: "text-settle", maybe: "text-[#865800]" } as const;

/** Chapter 7 and the demo: the options compared. */
export function OptionsTable({ p = 1 }: { p?: number }) {
  return (
    <div className="overflow-hidden">
      <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_7rem] gap-5 border-b-2 border-ink pb-3 label text-ash-700">
        <span>Option</span><span>If pay stays the same</span><span>If the pay change is signed</span><span>Last date to act</span><span className="text-right">Open questions</span>
      </div>
      {OPTIONS_TABLE.map((o, i) => {
        const t = ease(span(p, 0.05 + i * 0.2, 0.3 + i * 0.2));
        return (
          <div key={o.key} className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_7rem] items-start gap-5 border-b border-line py-5" style={{ opacity: 0.75 + 0.25 * t }}>
            <div className="flex items-start gap-4">
              <span className="figure text-5xl">{o.key}</span>
              <div>
                <p className="text-xl leading-tight font-semibold">{OPTION_NAME[o.key]}</p>
                <p className="mt-1 text-base leading-snug text-ash-700">{o.euros}</p>
              </div>
            </div>
            <p className={`text-xl leading-tight font-semibold ${TONE[o.unchanged.tone]}`}>{o.unchanged.text}</p>
            <p className={`text-xl leading-tight font-semibold ${TONE[o.signed.tone]}`}>{o.signed.text}</p>
            <p className="text-lg leading-snug">{o.last}</p>
            <p className="figure text-right text-4xl">{o.questions}</p>
          </div>
        );
      })}
    </div>
  );
}

export function Outputs({ p }: { p: number }) {
  return <OptionsTable p={p} />;
}
