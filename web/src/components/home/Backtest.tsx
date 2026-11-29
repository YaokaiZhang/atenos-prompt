/**
 * Tested on the past, three times: each row is one test, given records up to a date
 * and scored on the months that followed. The score rises as each miss becomes a lesson.
 * Same tests and numbers as the demo.
 */
import { TESTS, reactionsOf, scoreOf } from "@/lib/backtest";

export function Backtest() {
  return (
    <div className="border-2 border-ink bg-card px-6 py-2 md:px-8">
      <ol>
        {TESTS.map((t, ti) => {
          const s = scoreOf(t.n);
          const last = ti === TESTS.length - 1;
          return (
            <li key={t.n} className="reveal-fade flex items-center gap-6 border-t border-line py-6 first:border-t-0" style={{ ["--d" as string]: `${150 + ti * 150}ms` }}>
              <div className="min-w-0 flex-1">
                <p className="text-[1.05rem] text-ash-700">
                  Records up to <span className="font-semibold text-ink">{t.recordsTo}</span>
                  <span className="text-ash-500"> → predicts {t.window}</span>
                </p>
                <ol className="mt-3 flex gap-1.5" aria-label={`${s.hit} of ${s.total} matched`}>
                  {reactionsOf(t.n).map((r) => (
                    <li key={r.label} tabIndex={0}
                      className={`group relative flex h-8 w-8 items-center justify-center text-lg font-bold outline-none ${r.hit ? "bg-settle text-paper" : "border-[3px] border-break text-break"}`}>
                      <span aria-hidden>{r.hit ? "✓" : "✕"}</span>
                      <span className="sr-only">{r.hit ? "Matched: " : "Missed: "}{r.label}</span>
                      <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 bg-ink px-2.5 py-1.5 text-sm font-semibold whitespace-nowrap text-paper opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100" aria-hidden>
                        {r.label}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <p className="shrink-0 text-right">
                <span className={`figure block text-[3.4rem] leading-[0.85] ${last ? "text-inside" : ""}`}>{s.pct}%</span>
                <span className="mt-1 block text-[0.95rem] text-ash-500">{s.hit} of {s.total}</span>
              </p>
            </li>
          );
        })}
      </ol>
      <p className="flex gap-8 border-t border-line py-5 text-lg text-ash-700">
        <span><span className="font-bold text-settle">✓</span> Matched</span>
        <span><span className="font-bold text-break">✕</span> Missed, then learned from</span>
      </p>
    </div>
  );
}
