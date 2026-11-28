"use client";
import { useState } from "react";
import { EVIDENCE_MIX, OPEN_QUESTIONS, OPTIONS_TABLE, OPTION_NAME, SIGNALS, type OptionKey } from "@/lib/vireon";
import { StepHead } from "./Check";
import { OPT } from "./Records";

type Tone = "break" | "maybe" | "settle";
const TONE: Record<Tone, string> = { break: "text-break", maybe: "text-[#865800]", settle: "text-settle" };

/** Where each option stands, in a few words. */
const ROWS: Record<OptionKey, { asIs: [string, Tone]; fixed: [string, Tone]; by: string; why: string }> = {
  A: { asIs: ["✕", "break"], fixed: ["✓", "settle"], by: "Dec", why: "Fails as pay stands; best with the pay fix" },
  B: { asIs: ["?", "maybe"], fixed: ["?", "maybe"], by: "29 Jan", why: "Holds if the plant keeps up" },
  C: { asIs: ["?", "maybe"], fixed: ["?", "maybe"], by: "4 Dec", why: "With conditions" },
};
/** Three numbers to watch, each in two or three words. */
const WATCH: { i: number; t: string }[] = [{ i: 0, t: "US plant h/week" }, { i: 3, t: "Rival price match" }, { i: 4, t: "Engineers leaving" }];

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

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)_22rem] gap-20">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[14px] text-ash-500">
                <th className="pb-3 font-normal"><span className="sr-only">Option</span></th>
                <th className="pb-3 text-center font-normal">Pay as is</th>
                <th className="pb-3 text-center font-normal">With fix</th>
                <th className="pb-3 text-center font-normal">Act by</th>
                <th className="pb-3 text-center font-normal">Questions</th>
              </tr>
            </thead>
            <tbody>
              {OPTIONS_TABLE.map((o) => {
                const r = ROWS[o.key];
                return (
                  <tr key={o.key} className="border-t border-line" title={`${OPTION_NAME[o.key]}: ${r.why}`}>
                    <td className="py-5"><span className="figure mr-4 text-2xl">{o.key}</span><span className="text-[19px] font-semibold">{OPT[o.key]}</span>{o.key !== "A" && <span className="ml-3 text-[15px] text-[#865800]">{r.why}</span>}</td>
                    <td className={`py-5 text-center text-[24px] font-bold ${TONE[r.asIs[1]]}`}>{r.asIs[0]}</td>
                    <td className={`py-5 text-center text-[24px] font-bold ${TONE[r.fixed[1]]}`}>{r.fixed[0]}</td>
                    <td className="py-5 text-center text-[18px]">{r.by}</td>
                    <td className="figure py-5 text-center text-2xl text-ash-500">{o.questions}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <ul className="flex flex-col gap-6 border-l border-line pl-10">
            <li className="-mb-2 text-[14px] text-ash-500">Watch</li>
            {WATCH.map(({ i, t }) => (
              <li key={t} title={SIGNALS[i].note}>
                <p className="figure text-[2.4rem] leading-none">{SIGNALS[i].value}</p>
                <p className="mt-1.5 text-[15px] text-ash-500">{t}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12">
          <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex items-center gap-2 text-[16px] font-semibold hover:text-inside">
            <span className="figure flex h-7 min-w-7 items-center justify-center rounded-full bg-maybe-soft px-2 text-[15px] text-[#865800]">{OPEN_QUESTIONS.length}</span>
            Questions before deciding {open ? "▴" : "▾"}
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
