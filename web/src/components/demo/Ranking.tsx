"use client";
import type { OptionKey } from "@/lib/vireon";
import { OPT, SrcIcon, optTitle, type OpenRecord } from "./Records";

type Tone = "break" | "settle";
const STAGES: { label: string; order: OptionKey[]; note?: [string, Tone] }[] = [
  { label: "On paper", order: ["A", "B", "C"] },
  { label: "In practice", order: ["C", "B", "A"], note: ["Its team is paid to grow the US", "break"] },
  { label: "With the fix", order: ["A", "B", "C"], note: ["Pay now backs it", "settle"] },
];
const TONE = { break: "text-break", settle: "text-settle" } as const;
const HEAD = [
  <>On paper, A is first.</>,
  <>In practice, <span className="text-break">A is last.</span></>,
  <>With the fix, <span className="text-settle">A is first again.</span></>,
];
/** Why A falls: three lines of the 2027 pay plan. */
const FACTS = [
  { k: "US only", t: "Top commission" },
  { k: "60%", t: "Plan author's bonus on US growth" },
  { k: "25%", t: "Share target: Americas only" },
];
const ROW = 96;

/** The ranking flip: on paper, played through the company, and with the pay fix. */
export function Ranking({ stage, onStage, onFix, instant, factsShown, onOpen }: {
  stage: 0 | 1 | 2; onStage: (s: 0 | 1 | 2) => void; onFix: () => void; instant: boolean; factsShown: number; onOpen: OpenRecord;
}) {
  const st = STAGES[stage];
  return (
    <div>
      <div className="flex items-end justify-between gap-8">
        <h3 className="display text-[clamp(2.6rem,4vw,3.8rem)]" aria-live="polite">{HEAD[stage]}</h3>
        <div className="inline-flex shrink-0 rounded-full bg-mist p-1" role="group" aria-label="Show the ranking">
          {STAGES.map((s, i) => (
            <button key={s.label} type="button" aria-pressed={i === stage} onClick={() => onStage(i as 0 | 1 | 2)}
              className={`rounded-full px-4 py-1.5 text-[15px] font-semibold transition-colors ${i === stage ? (i === 1 ? "bg-break text-paper" : i === 2 ? "bg-settle text-paper" : "bg-ink text-paper") : "text-ash-700 hover:text-ink"}`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12 grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-20">
        <div className="relative" style={{ height: ROW * 3 }}>
          {(["A", "B", "C"] as OptionKey[]).map((k) => {
            const rank = st.order.indexOf(k);
            const d = rank - STAGES[0].order.indexOf(k);
            const note = k === "A" ? st.note : undefined;
            const red = k === "A" && stage === 1;
            return (
              <div key={k} title={optTitle(k)} className="absolute right-0 left-0 flex items-center gap-6 border-b border-line"
                style={{ top: rank * ROW, height: ROW, transition: instant ? "none" : "top 1000ms cubic-bezier(0.65,0,0.35,1)" }}>
                <span className={`figure w-8 text-4xl ${rank === 0 ? "text-ink" : "text-ash-300"}`}>{rank + 1}</span>
                <span className={`figure flex h-12 w-12 shrink-0 items-center justify-center text-2xl ${red ? "bg-break text-paper" : rank === 0 ? (stage === 2 ? "bg-settle text-paper" : "bg-ink text-paper") : "bg-mist"}`}>{k}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[1.4rem] leading-tight font-semibold">{OPT[k]}</span>
                  {note && <span key={`${stage}${k}`} className={`log-in block text-[17px] ${TONE[note[1]]}`}>{note[0]}</span>}
                </span>
                {d !== 0 && <span key={`d${stage}${k}`} className={`log-in figure text-[22px] ${d > 0 ? "text-break" : "text-settle"}`}>{d > 0 ? `▼${d}` : `▲${-d}`}</span>}
              </div>
            );
          })}
        </div>

        <div className="min-w-0">
          {stage === 1 && (
            <>
              <p className="flex items-center gap-2 text-[16px] font-semibold text-break">
                Why <SrcIcon rec="comp" onOpen={onOpen} /><SrcIcon rec="ltip" onOpen={onOpen} />
              </p>
              <ul className="mt-3">
                {FACTS.map((f, i) => (
                  <li key={f.k} className="grid grid-cols-[7.5rem_1fr] items-baseline gap-4 py-2.5 transition-all duration-500"
                    style={{ opacity: i < factsShown ? undefined : 0, transform: i < factsShown ? "none" : "translateY(8px)" }}>
                    <span className="figure text-[2.2rem] text-break">{f.k}</span>
                    <span className="text-[17px] leading-snug">{f.t}</span>
                  </li>
                ))}
              </ul>
              <button onClick={onFix} className="mt-8 bg-settle px-6 py-3 text-[17px] font-semibold text-paper hover:bg-ink">Try the fix →</button>
            </>
          )}
          {stage === 2 && (
            <div className="log-in border-l-4 border-settle pl-6">
              <p className="text-[1.7rem] leading-tight font-semibold">Change pay at the December review</p>
              <p className="mt-2 text-[16px] text-ash-700">Next chance: Dec 2027</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
