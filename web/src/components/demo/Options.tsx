"use client";
import { useState } from "react";
import { EVIDENCE_MIX, OPEN_QUESTIONS, OPTIONS_TABLE, OPTION_NAME, SIGNALS, type OptionKey } from "@/lib/vireon";
import { StepHead } from "./Check";

type Tone = "break" | "maybe" | "settle";
const TONE: Record<Tone, string> = { break: "text-break", maybe: "text-[#865800]", settle: "text-settle" };

/** Where each option stands, in a few words. */
const ROWS: Record<OptionKey, { asIs: [string, Tone]; fixed: [string, Tone]; by: string }> = {
  A: { asIs: ["Fails", "break"], fixed: ["Best", "settle"], by: "Dec pay review" },
  B: { asIs: ["Holds if plant keeps up", "maybe"], fixed: ["Holds if plant keeps up", "maybe"], by: "29 Jan" },
  C: { asIs: ["Holds, with conditions", "maybe"], fixed: ["Holds, with conditions", "maybe"], by: "4 Dec" },
};
const WATCH = ["Weekly US plant hours", "Distributor's other customers", "Last chance to change pay", "Kesterline price match", "Senior engineers leaving"];

/** The result: options compared, what the answers rest on, what to watch, and what is still open. */
export function Result() {
  const [open, setOpen] = useState(false);
  const total = Object.values(EVIDENCE_MIX).reduce((n, v) => n + v, 0);
  const guesses = EVIDENCE_MIX.guess;
  return (
    <section id="options" className="scroll-mt-4" aria-label="Result">
      <div className="mx-auto max-w-[1400px] px-10 py-14">
        <StepHead n="→" title="Result" aside={
          <div className="flex items-center gap-3 text-[15px] text-ash-700" title={`${total} answers in the rehearsal`}>
            <span className="flex h-2.5 w-40 overflow-hidden rounded-full">
              <span className="bg-ink" style={{ flex: total - guesses }} />
              <span className="bg-maybe" style={{ flex: guesses }} />
            </span>
            <span><span className="font-semibold">{total - guesses}</span> from records · <span className="font-semibold text-[#865800]">{guesses}</span> guess</span>
          </div>
        } />

        <table className="mt-8 w-full text-left">
          <thead>
            <tr className="text-[13px] text-ash-500">
              <th className="pb-2 font-normal">Option</th>
              <th className="pb-2 font-normal">Pay as is</th>
              <th className="pb-2 font-normal">With pay fix</th>
              <th className="pb-2 font-normal">Act by</th>
              <th className="pb-2 text-right font-normal">Open questions</th>
            </tr>
          </thead>
          <tbody>
            {OPTIONS_TABLE.map((o) => {
              const r = ROWS[o.key];
              return (
                <tr key={o.key} className="border-t border-line">
                  <td className="py-4"><span className="figure mr-3 text-2xl">{o.key}</span><span className="text-[18px] font-semibold">{OPTION_NAME[o.key]}</span></td>
                  <td className={`py-4 text-[17px] font-semibold ${TONE[r.asIs[1]]}`}>{r.asIs[0]}</td>
                  <td className={`py-4 text-[17px] font-semibold ${TONE[r.fixed[1]]}`}>{r.fixed[0]}</td>
                  <td className="py-4 text-[17px]">{r.by}</td>
                  <td className="figure py-4 text-right text-2xl">{o.questions}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="mt-12">
          <p className="text-[15px] font-semibold">Watch</p>
          <ul className="mt-3 grid grid-cols-5 gap-8">
            {SIGNALS.map((s, i) => (
              <li key={s.name} title={s.note}>
                <p className="figure text-[2.2rem] leading-none">{s.value}</p>
                <p className="mt-2 text-[15px] leading-snug text-ash-700">{WATCH[i]}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12">
          <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex items-center gap-2 text-[16px] font-semibold hover:text-inside">
            <span className="figure flex h-7 min-w-7 items-center justify-center rounded-full bg-maybe-soft px-2 text-[15px] text-[#865800]">{OPEN_QUESTIONS.length}</span>
            Questions to answer before deciding {open ? "▴" : "▾"}
          </button>
          {open && (
            <ul className="log-in mt-3">
              {OPEN_QUESTIONS.map((q) => (
                <li key={q.q} className="grid grid-cols-[minmax(0,1fr)_12rem_5rem_6rem] items-baseline gap-4 border-t border-line py-2.5">
                  <span className="text-[16.5px]">{q.q}</span>
                  <span className="text-[15px] text-ash-700">{q.owner}</span>
                  <span className="text-[15px] font-semibold">{q.by}</span>
                  <span className="flex gap-1">{(["A", "B", "C"] as const).map((k) => (
                    <span key={k} title={OPTION_NAME[k]} className={`figure flex h-5 w-5 items-center justify-center text-[13px] ${q.options.includes(k) ? "bg-ink text-paper" : "text-ash-300"}`}>{k}</span>
                  ))}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
