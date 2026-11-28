"use client";
import { CHECKS, CHECK_LINE, type CheckKind } from "@/lib/vireon";
import { SourceChip } from "@/components/ui/Source";
import { useEffect, useRef, useState } from "react";
import { Streamed, Working, useScript } from "@/lib/stream";

const ROUND_NAME: Record<number, string> = { 1: "the US tariff", 2: "the customers", 3: "the plant", 4: "the renewals", 5: "the pay review" };

const KIND_TONE: Record<CheckKind, string> = {
  contradiction: "text-break",
  stale: "text-[#865800]",
  collision: "text-[#865800]",
  owner: "text-inside",
};

/** The 3-step flow, with the current step marked. */
export function Flow({ at }: { at: 1 | 2 | 3 }) {
  const steps = ["Check the records", "Rehearse in rounds", "Test fixes"];
  return (
    <ol className="flex items-center gap-2" aria-label="How the case runs">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden className="h-px w-6 bg-ash-500" />}
          <span className={`flex items-center gap-2 text-lg ${i + 1 === at ? "font-semibold text-ink" : "text-ash-700"}`} aria-current={i + 1 === at ? "step" : undefined}>
            <span className={`figure flex h-7 w-7 items-center justify-center text-lg ${i + 1 === at ? "bg-ink text-paper" : "border border-ash-500"}`}>{i + 1}</span>
            {s}
          </span>
        </li>
      ))}
    </ol>
  );
}

/**
 * Step 1: before any role-play, the records are checked against each other.
 * A scan line sweeps the four records; each conflict lands as it passes.
 */
export function Check({ onRehearse }: { onRehearse: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const [run, setRun] = useState(false);
  const [all, setAll] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setRun(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const { states, complete } = useScript(CHECKS.map((c) => c.title.length), { run, instant: all });
  return (
    <section ref={ref} id="check" className="scroll-mt-2 border-t border-ink/80" aria-label="Step 1: check the records">
      <div className="mx-auto max-w-[1500px] px-4 pt-6 pb-8 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
          <p className="label text-ash-700">Step 1 · Check the records</p>
          <Flow at={1} />
        </div>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
          <h2 className="display text-[clamp(2.4rem,3.6vw,3.4rem)]">
            {complete ? <>Your records disagree in <span className="text-break">{CHECKS.length}</span> places</> : "Checking your records against each other"}
          </h2>
          <p className="max-w-[30ch] pb-1 text-xl leading-snug font-semibold">{CHECK_LINE}</p>
        </div>

        <ul className="mt-5 grid gap-4 lg:grid-cols-4">
          {CHECKS.map((c, i) => {
            const st = states[i];
            const key = c.kind === "contradiction";
            const done = st.phase === "done";
            if (st.phase === "hidden") return null;
            return (
              <li key={c.kind}
                className={`flex min-h-[23rem] flex-col border-2 p-4 transition-colors duration-500 ${key ? "border-break bg-break-soft/50" : "border-ink/70 bg-card"}`}>
                {st.phase === "status" && <Working text={`Reading the ${c.sources.map((x) => x.split(" · ")[0]).join(" and the ")}`} />}
                {(st.phase === "streaming" || done) && (
                  <>
                    <p className={`label ${KIND_TONE[c.kind]}`}>{c.label}</p>
                    <p className="mt-1.5 min-h-[3.4rem] text-[1.375rem] leading-tight font-semibold"><Streamed text={c.title} s={st} /></p>
                  </>
                )}
                {done && (
                  <div className="log-in flex flex-1 flex-col">
                    <div className="mt-3 flex flex-col text-lg leading-snug">
                      <p>{c.a}</p>
                      <p className="my-0.5 flex items-center gap-2" aria-label="does not match">
                        <span className={`figure text-2xl ${key ? "text-break" : "text-ash-500"}`} aria-hidden>≠</span>
                        <span aria-hidden className={`h-px flex-1 ${key ? "bg-break/50" : "bg-line"}`} />
                      </p>
                      <p>{c.b}</p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">{c.sources.map((x) => <SourceChip key={x} text={x} />)}</div>
                    <p className={`mt-auto pt-3 text-lg ${key ? "font-semibold text-break" : "text-ash-700"}`}>
                      → What it costs shows in round {c.round}: {ROUND_NAME[c.round]}.
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xl text-ash-700">{complete ? "Next, the move plays out round by round, with these four problems included." : "The AI reads each record, then cites it."}</p>
          <div className="flex items-center gap-4">
            {!complete && run && <button onClick={() => setAll(true)} className="px-2 py-3 text-lg font-medium underline underline-offset-4">Show all four now</button>}
            <button onClick={() => { setAll(true); onRehearse(); }} className="bg-inside px-6 py-3.5 text-lg font-semibold text-paper hover:bg-ink">Step 2: rehearse it in rounds →</button>
          </div>
        </div>
      </div>
    </section>
  );
}
