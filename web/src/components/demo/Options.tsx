"use client";
import { useEffect, useRef, useState } from "react";
import { EVIDENCE_LABEL, EVIDENCE_MIX, FIXES, OPEN_QUESTIONS, OPTION_NAME, ROUNDS, RUN, SIGNALS, type EvidenceKind } from "@/lib/vireon";
import { FixPlayback } from "@/components/ui/FixPlayback";
import { OptionsTable } from "@/components/story/Outputs";
import { useAutoPlay } from "@/lib/motion";
import { Flow } from "./Check";
import { KindTag } from "./Records";

const VERDICT_TONE = { settles: "text-settle", spirals: "text-break", reopens: "text-break", conditional: "text-[#865800]" } as const;

/** Fix check: pick a fix, watch it rehearsed again, read the result. */
export function FixCheck() {
  const [sel, setSel] = useState(0);
  const [shown, setShown] = useState(0);
  const [verdict, setVerdict] = useState(false);
  const [run, setRun] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seen) return;
    const fix = FIXES[sel];
    setShown(0); setVerdict(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setShown(fix.steps.length); setVerdict(true); return; }
    const timers = fix.steps.map((_, i) => setTimeout(() => setShown(i + 1), 300 + i * 2200));
    timers.push(setTimeout(() => setVerdict(true), 300 + fix.steps.length * 2200));
    return () => timers.forEach(clearTimeout);
  }, [sel, run, seen]);
  return (
    <section ref={ref} id="fixes" className="scroll-mt-4 border-t-2 border-ink" aria-label="Step 3: test fixes">
      <div className="mx-auto max-w-[1500px] px-4 py-8 md:px-10">
        <Flow at={3} />
        <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <div>
            <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
              <p className="text-lg font-semibold">Fixes proposed by the team · {FIXES.length}</p>
              <p className="font-mono text-[13px] text-ash-500">each rehearsed again</p>
            </div>
            <ul className="mt-3 flex flex-col gap-2">
              {FIXES.map((f, i) => (
                <li key={f.id}>
                  <button onClick={() => { setSel(i); setRun((n) => n + 1); setSeen(true); }} aria-pressed={sel === i}
                    className={`flex w-full items-start gap-3 border px-4 py-3 text-left transition-colors ${sel === i ? "border-inside bg-inside-soft" : "border-ink/40 bg-card hover:border-ink hover:bg-mist"}`}>
                    <span className={`mt-0.5 shrink-0 px-1.5 py-0.5 font-mono text-[12.5px] whitespace-nowrap ${sel === i ? "bg-inside text-paper" : "bg-mist text-ink"}`}>{sel === i && !verdict ? "running" : `Fix ${i + 1}`}</span>
                    <span className="min-w-0">
                      <span className="block text-[17px] leading-snug font-semibold">{f.title}</span>
                      <span className={`mt-0.5 block text-[15px] font-semibold ${VERDICT_TONE[f.verdict]}`}>{f.verdictText}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="min-h-[30rem] min-w-0">
            <FixPlayback key={`${sel}-${run}`} fix={FIXES[sel]} shown={shown} verdict={verdict} n={sel + 1} />
            {verdict && <button onClick={() => setRun((n) => n + 1)} className="mt-4 font-mono text-[13px] text-ash-700 underline underline-offset-4">Run again ↺</button>}
          </div>
        </div>
      </div>
    </section>
  );
}

/** The options compared, and every guess turned into a dated question for its owner. */
export function Options() {
  const { ref, p } = useAutoPlay<HTMLElement>(2400, 0.2);
  return (
    <section id="options" ref={ref} className="scroll-mt-4 border-t-2 border-ink">
      <div className="mx-auto max-w-[1500px] px-4 py-10 md:px-10">
        <p className="font-mono text-[13px] tracking-wide text-ash-700 uppercase">Result</p>
        <h2 className="mt-1 text-[2rem] font-semibold">The options, compared</h2>
        <div className="mt-6"><OptionsTable p={p} /></div>

        <div className="mt-12">
          <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
            <p className="text-lg font-semibold">Open questions · {OPEN_QUESTIONS.length}</p>
            <p className="font-mono text-[13px] text-ash-500">every “guess” in the run becomes a dated question</p>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_12rem_6rem_7rem_7rem] gap-4 border-b border-line py-2 font-mono text-[12.5px] tracking-wide text-ash-700 uppercase">
            <span>Question</span><span>Owner</span><span>By</span><span>Options</span><span>From</span>
          </div>
          <ul>
            {OPEN_QUESTIONS.map((q) => (
              <li key={q.q} className="grid grid-cols-[minmax(0,1fr)_12rem_6rem_7rem_7rem] items-baseline gap-4 border-b border-line py-2.5">
                <span className="flex items-baseline gap-2.5 text-[17px] leading-snug"><KindTag kind="guess" />{q.q}</span>
                <span className="text-[16px]">{q.owner}</span>
                <span className="font-mono text-[15px] font-medium">{q.by}</span>
                <span className="flex gap-1">{(["A", "B", "C"] as const).map((k) => (
                  <span key={k} title={OPTION_NAME[k]} className={`figure flex h-6 w-6 items-center justify-center text-[15px] ${q.options.includes(k) ? "bg-ink text-paper" : "border border-line text-ash-300"}`}>{k}</span>
                ))}</span>
                <span className="font-mono text-[14px] text-ash-700">{q.from}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Signals to watch. */
export function Signals() {
  return (
    <section className="border-t border-ink/70">
      <div className="mx-auto max-w-[1500px] px-4 py-10 md:px-10">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <p className="text-lg font-semibold">What would change the verdict</p>
          <p className="font-mono text-[13px] text-ash-500">signals to watch</p>
        </div>
        <ul className="grid grid-cols-5 gap-0">
          {SIGNALS.map((s, i) => (
            <li key={s.name} className={`py-4 pr-4 ${i > 0 ? "border-l border-line pl-4" : ""}`}>
              <p className="figure text-[2.4rem]">{s.value}</p>
              <p className="mt-1 text-[17px] leading-snug font-semibold">{s.name}</p>
              <p className="mt-1 text-[15px] leading-snug text-ash-700">{s.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const MIX_COLOR: Record<EvidenceKind, string> = { measured: "bg-ink", contract: "bg-paper border border-inside", rule: "bg-inside", past: "bg-ash-300", guess: "bg-maybe-soft border border-dashed border-maybe" };

/** What every answer in the run rests on. */
export function RunSummary() {
  const kinds = Object.keys(EVIDENCE_MIX) as EvidenceKind[];
  const total = kinds.reduce((n, k) => n + EVIDENCE_MIX[k], 0);
  return (
    <section className="border-t-2 border-ink bg-card" aria-label="What the answers rest on">
      <div className="mx-auto grid max-w-[1500px] gap-8 px-4 py-8 md:px-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center">
        <div>
          <p className="font-mono text-[13px] tracking-wide text-ash-700 uppercase">{RUN.id} · {RUN.started} · records to {RUN.recordsTo}</p>
          <p className="mt-1 text-[1.4rem] leading-snug font-semibold">{total} answers in {ROUNDS.length} rounds. {total - EVIDENCE_MIX.guess} cite a record; {EVIDENCE_MIX.guess} had none and became a question.</p>
        </div>
        <div>
          <div className="flex h-7 w-full gap-[3px]">
            {kinds.map((k) => EVIDENCE_MIX[k] > 0 && <span key={k} className={MIX_COLOR[k]} style={{ flex: EVIDENCE_MIX[k] }} title={`${EVIDENCE_LABEL[k]}: ${EVIDENCE_MIX[k]}`} />)}
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
            {kinds.map((k) => (
              <li key={k} className="flex items-baseline gap-2 text-[15px]"><KindTag kind={k} /><span className="font-mono">{EVIDENCE_MIX[k]}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
