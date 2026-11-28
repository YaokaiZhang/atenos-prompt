"use client";
import { useEffect, useRef, useState } from "react";
import { FIXES, SIGNALS } from "@/lib/vireon";
import { FixPlayback } from "@/components/ui/FixPlayback";
import { OptionsTable } from "@/components/story/Outputs";
import { useAutoPlay } from "@/lib/motion";

const VERDICT_TONE = { settles: "text-settle", spirals: "text-break", reopens: "text-break", conditional: "text-[#865800]" } as const;

/** Fix check: pick a fix, watch it played back as a new move, read the verdict. */
export function FixCheck() {
  const [sel, setSel] = useState(0);
  const [shown, setShown] = useState(0);
  const [verdict, setVerdict] = useState(false);
  const [run, setRun] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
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
    <section ref={ref} id="fixes" className="scroll-mt-4 border-t-2 border-ink" aria-label="Fix check">
      <div className="mx-auto max-w-[1500px] px-4 py-14 md:px-10">
        <p className="label text-ash-700">Step 3 · Test fixes</p>
        <h2 className="display mt-3 text-[clamp(2.8rem,5vw,4.8rem)]">Four fixes to test</h2>
        <p className="mt-3 max-w-[60ch] text-xl text-ash-700">Pick a fix. It is played back as a new move, and it either <span className="font-semibold text-settle">settles</span> (the problem stops) or <span className="font-semibold text-break">spirals</span> (it sets off a bigger one).</p>
        <div ref={gridRef} className="mt-10 grid scroll-mt-4 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <ul className="flex flex-col gap-3">
            {FIXES.map((f, i) => (
              <li key={f.id}>
                <button onClick={() => { setSel(i); setRun((n) => n + 1); setSeen(true); gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }} aria-pressed={sel === i}
                  className={`flex w-full items-start gap-4 border-2 px-5 py-4 text-left transition-colors ${sel === i ? "border-inside bg-inside-soft" : "border-ink/60 bg-card hover:border-ink hover:bg-mist"}`}>
                  <span className={`mt-0.5 shrink-0 px-2 py-1 text-base font-bold whitespace-nowrap ${sel === i ? "bg-inside text-paper" : "bg-mist text-ink"}`}>{sel === i ? (verdict ? "✓ Played" : "▶ Playing") : `Fix ${i + 1}`}</span>
                  <span className="min-w-0">
                  <span className="block text-xl leading-snug font-semibold">{f.title}</span>
                  <span className={`mt-1 block text-lg font-semibold ${VERDICT_TONE[f.verdict]}`}>{f.verdictText}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="min-h-[38rem] min-w-0">
            <FixPlayback key={`${sel}-${run}`} fix={FIXES[sel]} shown={shown} verdict={verdict} n={sel + 1} />
            {verdict && <button onClick={() => setRun((n) => n + 1)} className="mt-6 label text-ash-700 underline underline-offset-4">Replay ↺</button>}
          </div>
        </div>
      </div>
    </section>
  );
}

/** The options compared. */
export function Options() {
  const { ref, p } = useAutoPlay<HTMLElement>(2400, 0.2);
  return (
    <section id="options" ref={ref} className="scroll-mt-4 border-t-2 border-ink">
      <div className="mx-auto max-w-[1500px] px-4 py-14 md:px-10">
        <p className="label text-ash-700">What the team leaves with</p>
        <h2 className="display mt-3 text-[clamp(2.8rem,5vw,4.8rem)]">The three strategic options, compared</h2>
        <div className="mt-10"><OptionsTable p={p} /></div>
      </div>
    </section>
  );
}

/** Signals to watch. */
export function Signals() {
  return (
    <section className="border-t border-ink/70">
      <div className="mx-auto grid max-w-[1500px] gap-10 px-4 py-14 md:px-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <p className="label text-ash-700">Signals to watch</p>
          <h2 className="display mt-3 text-[clamp(2.6rem,4.4vw,4.2rem)]">What would change the verdict</h2>
        </div>
        <ul className="flex flex-col">
          {SIGNALS.map((s) => (
            <li key={s.name} className="grid grid-cols-[8rem_minmax(0,1fr)] items-baseline gap-8 border-t border-ink/70 py-6">
              <span className="figure text-5xl">{s.value}</span>
              <div>
                <p className="text-2xl font-semibold">{s.name}</p>
                <p className="mt-1 text-xl text-ash-700">{s.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
