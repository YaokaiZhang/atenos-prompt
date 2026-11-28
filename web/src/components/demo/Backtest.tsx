"use client";
import { useEffect, useRef, useState } from "react";
import { BACKTEST, BACKTEST_MATCHED, BACKTEST_REACTIONS } from "@/lib/backtest";

/**
 * Proof before the forecast: the same cast replays a past real decision from the
 * records before it, and is scored against what really happened. Same 11 as the landing page.
 */
export function BacktestProof({ onStart }: { onStart: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setRun(true); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const total = BACKTEST_REACTIONS.length;
  const end = 300 + total * 90;

  return (
    <div ref={ref} className="mt-12 border-t-2 border-ink pt-6">
      <p className="font-mono text-[14px] tracking-[0.02em] text-ash-700 uppercase">
        Replayed: <span className="font-medium text-ink">{BACKTEST.replayed}</span> · {BACKTEST.recordsTo}
      </p>
      <div className="mt-8 flex items-center gap-10">
        <p className={`flex shrink-0 items-baseline gap-3 ${run ? "animate-rise" : "opacity-0"}`} style={{ animationDelay: `${end}ms` }}>
          <span className="figure text-[4.6rem] leading-[0.8]">{BACKTEST_MATCHED}<span className="text-ash-300"> of </span>{total}</span>
          <span className="label text-ash-700">matched</span>
        </p>
        <ol className="flex gap-2" aria-label={`${BACKTEST_MATCHED} of ${total} real reactions matched`}>
          {BACKTEST_REACTIONS.map((r, i) => (
            <li key={r.label} tabIndex={0}
              className={`group relative flex h-10 w-10 items-center justify-center text-xl font-bold outline-none ${r.hit ? "bg-settle text-paper" : "border-[3px] border-break text-break"} ${run ? "animate-pop" : "opacity-0"}`}
              style={{ animationDelay: `${300 + i * 90}ms` }}>
              <span aria-hidden>{r.hit ? "✓" : "✕"}</span>
              <span className="sr-only">{r.hit ? "Matched: " : "Missed: "}{r.label}</span>
              <span aria-hidden className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 bg-ink px-2.5 py-1.5 text-sm font-semibold whitespace-nowrap text-paper opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100">
                {r.label}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <button onClick={onStart} className="mt-10 bg-inside px-6 py-3 text-[17px] font-semibold text-paper hover:bg-ink">
        Now the same people, on your next move →
      </button>
    </div>
  );
}
