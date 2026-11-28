"use client";
import { useEffect, useRef, useState } from "react";
import { OPTION_NAME, PAY_FACTS, RANK_STAGES, THE_RULE, type OptionKey } from "@/lib/vireon";

/**
 * The ranking flip. Three options, re-ranked three times: on paper, played
 * through the company as it really is, and with one rule added. Rows slide to
 * their new places; the reason appears on the right.
 */

const ROW = 116;
const TONE = { break: "text-break", settle: "text-settle", maybe: "text-[#865800]", ash: "text-ash-700" } as const;

export function RankingFlip({ stage, onStage, factsShown = 4, ruleShown = true, fromCheck = false }: { stage: 0 | 1 | 2; onStage?: (s: 0 | 1 | 2) => void; factsShown?: number; ruleShown?: boolean; fromCheck?: boolean }) {
  const st = RANK_STAGES[stage];
  const prev = stage > 0 ? RANK_STAGES[stage - 1] : null;
  // while rows swap places, the ones going down step aside (right, faded, underneath) so cards never sit on top of each other
  const last = useRef(stage);
  const [moving, setMoving] = useState<Set<OptionKey>>(new Set());
  const [rising, setRising] = useState<Set<OptionKey>>(new Set());
  const busy = moving.size > 0 || rising.size > 0;
  useEffect(() => {
    if (last.current === stage) return;
    const from = RANK_STAGES[last.current], to = RANK_STAGES[stage];
    last.current = stage;
    const down = new Set((["A", "B", "C"] as OptionKey[]).filter((k) => to.order.indexOf(k) > from.order.indexOf(k)));
    const up = new Set((["A", "B", "C"] as OptionKey[]).filter((k) => to.order.indexOf(k) < from.order.indexOf(k)));
    setMoving(down); setRising(up);
    const id = setTimeout(() => { setMoving(new Set()); setRising(new Set()); }, 1150);
    return () => clearTimeout(id);
  }, [stage]);
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
      <div>
        {/* stage strip */}
        <ol className="grid grid-cols-3 border-b-2 border-ink">
          {RANK_STAGES.map((s, i) => {
            const on = i === stage;
            const Tag = onStage ? "button" : "span";
            return (
              <li key={s.key}>
                <Tag
                  {...(onStage ? { type: "button", onClick: () => onStage(i as 0 | 1 | 2) } : {})}
                  className={`block w-full pb-3 text-left transition-colors ${on ? "text-ink" : "text-ash-500"} ${onStage ? "hover:text-ink" : ""}`}
                >
                  <span className="figure mr-2 text-2xl">{i + 1}</span>
                  <span className="text-xl font-semibold">{s.label}</span>
                  <span className={`mt-3 block h-1 transition-colors duration-500 ${on ? (i === 1 ? "bg-break" : i === 2 ? "bg-settle" : "bg-ink") : "bg-transparent"}`} />
                </Tag>
              </li>
            );
          })}
        </ol>

        {/* the board */}
        <div className="relative mt-4" style={{ height: ROW * 3 }}>
          {[0, 1, 2].map((r) => (
            <div key={r} className="absolute left-0 flex w-16 items-center" style={{ top: r * ROW, height: ROW - 12 }}>
              <span className={`figure text-7xl ${r === 0 ? "text-ink" : "text-ash-300"}`}>{r + 1}</span>
            </div>
          ))}
          {(["A", "B", "C"] as OptionKey[]).map((k) => {
            const rank = st.order.indexOf(k);
            const was = prev ? prev.order.indexOf(k) : rank;
            const moved = rank - was;
            const note = st.note[k];
            const first = rank === 0;
            const tone = note?.tone ?? "ash";
            return (
              <div
                key={k}
                className={`absolute right-0 left-20 flex items-center gap-5 border-2 bg-card px-5 ${moving.has(k) ? "z-0" : rising.has(k) ? "z-30" : "z-10"} ${first ? (stage === 1 ? "border-maybe" : stage === 2 ? "border-settle" : "border-ink") : tone === "break" ? "border-break" : "border-line"}`}
                style={{
                  top: rank * ROW, height: ROW - 12,
                  // while rows swap: the riser travels on top, the others step back, the faller hides until it lands
                  opacity: moving.has(k) ? 0 : busy && !rising.has(k) ? 0.25 : 1,
                  transform: moving.has(k) ? "translateX(48px)" : rising.has(k) ? "scale(1.02)" : "none",
                  boxShadow: rising.has(k) ? "0 24px 50px -20px rgba(17,22,29,0.55)" : first ? "0 14px 30px -18px rgba(17,22,29,0.45)" : "none",
                  transition: "top 1100ms cubic-bezier(0.65,0,0.35,1), opacity 260ms ease, transform 300ms ease, box-shadow 400ms ease, border-color 500ms ease",
                }}
              >
                <span className={`figure flex h-14 w-14 shrink-0 items-center justify-center text-4xl ${tone === "break" ? "bg-break text-paper" : first ? "bg-ink text-paper" : "bg-mist text-ink"}`}>{k}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-2xl leading-tight font-semibold">{OPTION_NAME[k]}</span>
                  <span key={`${stage}-${k}`} className={`log-in mt-1 block truncate text-xl font-semibold ${TONE[tone]}`}>{note?.text ?? " "}</span>
                </span>
                {moved !== 0 && (
                  <span key={`m-${stage}-${k}`} className={`log-in figure shrink-0 text-3xl ${moved > 0 ? "text-break" : "text-settle"}`} style={{ animationDelay: "900ms" }}>
                    {moved > 0 ? "▼" : "▲"} {Math.abs(moved)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* why */}
      <div className="min-w-0">
        {stage === 0 && (
          <div key="s0" className="log-in">
            <p className="label text-ash-700">Ranked on the market case</p>
            <p className="display mt-4 text-[clamp(2.4rem,3.6vw,3.4rem)]">Southeast Asia wins on paper.</p>
            <p className="mt-4 max-w-[34ch] text-xl text-ash-700">{fromCheck ? "Now play it through the company that would run it, with the pay-plan contradiction from step 1 loaded in." : "Now play it through the company that would have to run it."}</p>
          </div>
        )}
        {stage >= 1 && (
          <div key="s1">
            {stage === 2 && ruleShown && (
              <div className="log-in mb-6 border-2 border-settle bg-settle-soft p-5">
                <p className="label text-settle">+ One rule in the company&rsquo;s lane</p>
                <p className="display mt-2 text-[clamp(2rem,2.8vw,2.6rem)]">{THE_RULE.text}</p>
                <p className="mt-2 text-lg text-ash-700">{THE_RULE.detail}</p>
              </div>
            )}
            <p className={`label ${stage === 2 ? "text-ash-700" : "text-break"}`}>{stage === 2 ? "What the rule answers · the 2027 pay plan" : fromCheck ? "Why it drops · found in step 1" : "Why it drops · the 2027 pay plan"}</p>
            <ul className="mt-3">
              {PAY_FACTS.map((f, i) => (
                <li key={f.k} className={`grid grid-cols-[9rem_1fr] items-baseline gap-4 border-t border-line py-3 transition-all duration-500 ${stage === 2 ? "opacity-45" : ""}`}
                  style={{ opacity: i < factsShown ? undefined : 0, transform: i < factsShown ? "none" : "translateY(8px)" }}>
                  <span className={`figure text-4xl ${stage === 2 ? "text-ash-500" : "text-break"}`}>{f.k}</span>
                  <span className="text-lg leading-snug">{f.t}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
