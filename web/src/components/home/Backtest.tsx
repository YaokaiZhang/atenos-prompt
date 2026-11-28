/**
 * The backtest: Undertow replays a past real decision using only the records
 * from before it, and is scored on how many real reactions it matched.
 * Same case and numbers as the demo: the 2025 US price rise, 9 of 11.
 */

const REACTIONS: { label: string; hit: boolean }[] = [
  { label: "Key accounts push back", hit: true },
  { label: "Distributor asks for a rebate", hit: true },
  { label: "Sales discounts in Q4", hit: true },
  { label: "Two OEMs delay orders", hit: true },
  { label: "Rival holds its price", hit: true },
  { label: "Rival matched in 3 weeks", hit: false },
  { label: "Finance slows approvals", hit: true },
  { label: "Plant overtime rises", hit: true },
  { label: "Service renewals slip", hit: true },
  { label: "Regulator stays quiet", hit: true },
  { label: "Largest dealer switched", hit: false },
];

export function Backtest() {
  const matched = REACTIONS.filter((r) => r.hit).length;
  return (
    <div className="border-2 border-ink bg-card p-6 md:p-8">
      <p className="font-mono text-[0.95rem] tracking-[0.02em] text-ash-700 uppercase">
        Replayed: <span className="font-medium text-ink">the 2025 US price rise</span> · records up to the day before
      </p>

      <p className="reveal-fade mt-6 flex items-baseline gap-5 [--d:150ms]">
        <span className="figure text-[clamp(4.5rem,7vw,7rem)] leading-[0.8]">{matched}<span className="text-ash-300"> of </span>{REACTIONS.length}</span>
        <span className="label text-ash-700">real reactions<br />matched</span>
      </p>

      <div className="mt-8">
        <ol className="flex gap-2.5" aria-label={`${matched} of ${REACTIONS.length} real reactions matched`}>
          {REACTIONS.map((r, i) => (
            <li
              key={r.label}
              tabIndex={0}
              className={`reveal-fade group relative flex h-12 w-12 items-center justify-center text-2xl font-bold outline-none ${r.hit ? "bg-settle text-paper" : "border-[3px] border-break text-break"}`}
              style={{ ["--d" as string]: `${200 + i * 70}ms` }}
            >
              <span aria-hidden>{r.hit ? "✓" : "✕"}</span>
              <span className="sr-only">{r.hit ? "Matched: " : "Missed: "}{r.label}</span>
              <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 bg-ink px-2.5 py-1.5 text-sm font-semibold whitespace-nowrap text-paper opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100" aria-hidden>
                {r.label}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <p className="mt-5 flex flex-wrap gap-x-8 gap-y-1 text-lg text-ash-700">
        <span><span className="font-bold text-settle">✓</span> Matched</span>
        <span><span className="font-bold text-break">✕</span> Missed: rival matched in 3 weeks, largest dealer switched</span>
      </p>
    </div>
  );
}
