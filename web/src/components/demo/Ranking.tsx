"use client";
import { OPTION_NAME, type OptionKey } from "@/lib/vireon";
import { FileChip, type OpenRecord } from "./Records";

const STAGES: { label: string; order: OptionKey[]; note: Partial<Record<OptionKey, [string, Tone]>> }[] = [
  { label: "On paper", order: ["A", "B", "C"], note: { A: ["Best market case", "ash"] } },
  { label: "In practice", order: ["C", "B", "A"], note: { A: ["Its team is paid to grow the US", "break"], B: ["Holds if the plant keeps up", "maybe"], C: ["Moves up", "maybe"] } },
  { label: "With the fix", order: ["A", "B", "C"], note: { A: ["Pay now backs it", "settle"], B: ["Holds if the plant keeps up", "maybe"], C: ["Most open questions", "maybe"] } },
];
type Tone = "break" | "settle" | "maybe" | "ash";
const TONE = { break: "text-break", settle: "text-settle", maybe: "text-[#865800]", ash: "text-ash-500" } as const;
const HEAD = [
  <>On paper, A is first.</>,
  <>In practice, <span className="text-break">A drops to last.</span></>,
  <>One pay change. <span className="text-settle">A is first again.</span></>,
];
const FACTS = [
  { k: "US only", t: "Top commission" },
  { k: "6 mo", t: "No commission for new SE Asia hires" },
  { k: "25%", t: "Share target counts the Americas only" },
  { k: "60%", t: "Plan author's bonus tied to US growth" },
];
const ROW = 92;

/** The ranking flip: on paper, played through the company, and with the pay fix. */
export function Ranking({ stage, onStage, instant, factsShown, onOpen }: { stage: 0 | 1 | 2; onStage: (s: 0 | 1 | 2) => void; instant: boolean; factsShown: number; onOpen: OpenRecord }) {
  const st = STAGES[stage];
  return (
    <div>
      <h3 className="display text-[clamp(2.4rem,3.6vw,3.4rem)]" aria-live="polite">{HEAD[stage]}</h3>
      <div className="mt-8 grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-16">
        <div>
          <div className="inline-flex rounded-full bg-mist p-1" role="group" aria-label="Show the ranking">
            {STAGES.map((s, i) => (
              <button key={s.label} type="button" aria-pressed={i === stage} onClick={() => onStage(i as 0 | 1 | 2)}
                className={`rounded-full px-4 py-1.5 text-[15px] font-semibold transition-colors ${i === stage ? (i === 1 ? "bg-break text-paper" : i === 2 ? "bg-settle text-paper" : "bg-ink text-paper") : "text-ash-700 hover:text-ink"}`}>
                {s.label}
              </button>
            ))}
          </div>
          <div className="relative mt-6" style={{ height: ROW * 3 }}>
            {(["A", "B", "C"] as OptionKey[]).map((k) => {
              const rank = st.order.indexOf(k);
              const paper = STAGES[0].order.indexOf(k);
              const note = st.note[k];
              const d = rank - paper;
              return (
                <div key={k} className="absolute right-0 left-0 flex items-center gap-5 border-b border-line"
                  style={{ top: rank * ROW, height: ROW, transition: instant ? "none" : "top 1000ms cubic-bezier(0.65,0,0.35,1)" }}>
                  <span className={`figure w-8 text-4xl ${rank === 0 ? "text-ink" : "text-ash-300"}`}>{rank + 1}</span>
                  <span className={`figure flex h-11 w-11 shrink-0 items-center justify-center text-2xl ${note?.[1] === "break" ? "bg-break text-paper" : rank === 0 ? "bg-ink text-paper" : "bg-mist"}`}>{k}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[1.3rem] leading-tight font-semibold">{OPTION_NAME[k]}</span>
                    {note && <span key={`${stage}${k}`} className={`log-in block text-[16px] ${TONE[note[1]]}`}>{note[0]}</span>}
                  </span>
                  {d !== 0 && <span key={`d${stage}${k}`} className={`log-in text-[16px] font-semibold ${d > 0 ? "text-break" : "text-settle"}`}>{d > 0 ? `▼ ${d}` : `▲ ${-d}`}</span>}
                </div>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          {stage === 2 && (
            <div className="log-in mb-6 border-l-4 border-settle pl-5">
              <p className="text-[13px] text-settle">The fix</p>
              <p className="mt-1 text-[1.5rem] leading-tight font-semibold">Change pay at the December review</p>
              <p className="mt-1 text-[15px] text-ash-700">Commission and share target count SE Asia too</p>
            </div>
          )}
          {stage >= 1 && (
            <>
              <p className={`text-[15px] font-semibold ${stage === 2 ? "text-ash-500" : "text-break"}`}>{stage === 2 ? "Fixed" : "Why: the 2027 pay plan"}</p>
              <ul className="mt-2">
                {FACTS.map((f, i) => (
                  <li key={f.k} className="grid grid-cols-[7rem_1fr] items-baseline gap-4 py-2 transition-all duration-500"
                    style={{ opacity: i < factsShown ? undefined : 0, transform: i < factsShown ? "none" : "translateY(8px)" }}>
                    <span className={`figure text-[2rem] ${stage === 2 ? "text-ash-300 line-through decoration-settle decoration-[3px]" : "text-break"}`}>{f.k}</span>
                    <span className="text-[16px] leading-snug">{f.t}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex gap-1.5"><FileChip id="comp" onOpen={onOpen} /><FileChip id="ltip" onOpen={onOpen} /></div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
