"use client";
import { useEffect, useRef, useState } from "react";
import { FIXES, type FixVerdict, type RecordId } from "@/lib/vireon";
import { StepHead } from "./Check";
import { FileChip, GuessChip } from "./Records";

type Tone = "break" | "settle" | "maybe" | "ink";
type Step = { text: string; tone: Tone; rec?: RecordId; guess?: string };

/** Each fix the team proposed, in a few words, and what happened when it was rehearsed again. */
const SHORT: Record<string, { title: string; verdict: string; steps: Step[] }> = {
  ship: {
    title: "Promise ship dates, not discounts", verdict: "Works for 4. Spreads to all 11.",
    steps: [
      { text: "The 4 customers get a 29 Jan ship date.", tone: "settle" },
      { text: "The other 7 want the same.", tone: "maybe" },
      { text: "March orders fall short. Hiring takes 6–8 weeks.", tone: "break", rec: "notice" },
      { text: "It hits Brindlemoor on 18 Dec.", tone: "break" },
    ],
  },
  protect: {
    title: "Hold the price for December renewals", verdict: "Spreads if others copy",
    steps: [
      { text: "Costs up to €115k.", tone: "ink" },
      { text: "7 other customers can see the deal.", tone: "maybe" },
      { text: "If they ask too: €620k.", tone: "break", rec: "orders" },
      { text: "Will they?", tone: "maybe", guess: "ask distributor by 4 Dec" },
    ],
  },
  accel: {
    title: "Change the commission only", verdict: "The problem comes back",
    steps: [
      { text: "Top commission now counts SE Asia.", tone: "settle" },
      { text: "Plan author still paid on US growth.", tone: "break", rec: "comp" },
    ],
  },
  both: {
    title: "Change all pay terms, flat fee for distributor", verdict: "Works if the distributor agrees",
    steps: [
      { text: "Pay now rewards SE Asia too.", tone: "settle" },
      { text: "Distributor pushes US sales less.", tone: "maybe" },
      { text: "Its rebates were only ~€32k in 2 years.", tone: "ink", rec: "rebates" },
    ],
  },
};

const TONE: Record<Tone, string> = { break: "border-break", settle: "border-settle", maybe: "border-maybe", ink: "border-ink" };
const VERDICT: Record<FixVerdict, string> = { settles: "text-settle", spirals: "text-break", reopens: "text-break", conditional: "text-[#865800]" };
const MARK: Record<FixVerdict, string> = { settles: "✓", spirals: "✕", reopens: "✕", conditional: "?" };

const AT = { renew: 3, brind: 14, ship: 49, march: 87 };

/** Ship-date fix on a Dec–Mar line: the problem first shows in March, then moves up to 18 Dec. */
function Timeline({ shown }: { shown: number }) {
  const at = shown >= 4 ? AT.brind : AT.march;
  const on = shown >= 3;
  return (
    <div className="relative mt-2 mb-6 h-24">
      <div className="absolute top-11 right-0 left-0 h-[2px] bg-ink" />
      {["Dec", "Jan", "Feb", "Mar"].map((m, i) => (
        <span key={m} className="absolute top-14 text-[13px] text-ash-500" style={{ left: `${i * 25}%` }}>{m}</span>
      ))}
      <span className={`absolute top-8 h-7 w-7 -translate-x-1/2 rounded-full bg-settle transition-opacity duration-500 ${shown >= 1 ? "opacity-100" : "opacity-0"}`} style={{ left: `${AT.ship}%` }} />
      <span className={`absolute top-0 -translate-x-1/2 text-[14px] font-semibold text-settle transition-opacity duration-500 ${shown >= 1 ? "opacity-100" : "opacity-0"}`} style={{ left: `${AT.ship}%` }}>29 Jan</span>
      <span className={`absolute top-8 flex h-7 w-7 -translate-x-1/2 items-center justify-center bg-break text-lg font-bold text-paper transition-[left,opacity] duration-[1200ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${on ? "opacity-100" : "opacity-0"}`} style={{ left: `${at}%` }}>!</span>
      <span className={`absolute top-[4.6rem] -translate-x-1/2 text-[14px] font-bold whitespace-nowrap text-break transition-[left,opacity] duration-[1200ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${on ? "opacity-100" : "opacity-0"}`} style={{ left: `${at}%` }}>
        {shown >= 4 ? "18 Dec" : "March"}
      </span>
    </div>
  );
}

/** Step 3: pick a fix, watch it rehearsed again, read the result. */
export function Fixes() {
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
  const fix = FIXES[sel];
  const t = SHORT[fix.id];
  useEffect(() => {
    if (!seen) return;
    const n = SHORT[FIXES[sel].id].steps.length;
    setShown(0); setVerdict(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(n); setVerdict(true); return; }
    const timers = Array.from({ length: n }, (_, i) => setTimeout(() => setShown(i + 1), 300 + i * 1600));
    timers.push(setTimeout(() => setVerdict(true), 300 + n * 1600));
    return () => timers.forEach(clearTimeout);
  }, [sel, run, seen]);

  return (
    <section ref={ref} id="fixes" className="scroll-mt-4 bg-card" aria-label="Step 3: test fixes">
      <div className="mx-auto max-w-[1400px] px-10 py-14">
        <StepHead n={3} title="Test fixes" />
        <div className="mt-8 grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-16">
          <ul className="flex flex-col">
            {FIXES.map((f, i) => {
              const on = sel === i;
              return (
                <li key={f.id}>
                  <button onClick={() => { setSel(i); setRun((n) => n + 1); setSeen(true); }} aria-pressed={on}
                    className={`flex w-full items-baseline gap-4 border-l-4 py-3.5 pr-3 pl-4 text-left transition-colors ${on ? "border-inside bg-inside-soft" : "border-transparent hover:bg-mist"}`}>
                    <span className={`w-5 shrink-0 text-center text-[17px] font-bold ${VERDICT[f.verdict]}`} aria-hidden>{MARK[f.verdict]}</span>
                    <span className="min-w-0">
                      <span className="block text-[17px] leading-snug font-semibold">{SHORT[f.id].title}</span>
                      <span className={`block text-[15px] ${VERDICT[f.verdict]}`}>{SHORT[f.id].verdict}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="min-h-[24rem] min-w-0" aria-live="polite">
            <p className="text-[14px] text-ash-500">{verdict ? "Rehearsed again" : "Rehearsing…"}</p>
            <p className="mt-1 text-[1.6rem] leading-tight font-semibold">{t.title}</p>
            {fix.timeline && shown > 0 && <div className="log-in mt-4"><Timeline shown={shown} /></div>}
            <ol className="mt-4 flex flex-col gap-3">
              {t.steps.slice(0, shown).map((s) => (
                <li key={s.text} className={`log-in flex flex-wrap items-center gap-x-3 gap-y-1 border-l-4 py-0.5 pl-4 ${TONE[s.tone]}`}>
                  <span className="text-[18px] leading-snug">{s.text}</span>
                  {s.rec && <FileChip id={s.rec} />}
                  {s.guess && <GuessChip text={s.guess} />}
                </li>
              ))}
            </ol>
            {verdict && (
              <p className={`log-in mt-6 flex items-baseline gap-3 text-[1.5rem] font-semibold ${VERDICT[fix.verdict]}`}>
                <span aria-hidden>{MARK[fix.verdict]}</span>{t.verdict}
                <button onClick={() => setRun((n) => n + 1)} className="ml-auto text-[14px] font-normal text-ash-500 hover:text-ink" aria-label="Replay">↺ Replay</button>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
