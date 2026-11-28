"use client";
import { CHECKS, CHECK_LINE, ROUNDS, type CheckKind } from "@/lib/vireon";
import { SourceChip } from "@/components/ui/Source";
import { useAutoPlay, ease, span } from "@/lib/motion";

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
  const { ref, p } = useAutoPlay<HTMLElement>(2600, 0.25);
  const scan = span(p, 0.05, 0.85);
  const shown = CHECKS.filter((_, i) => scan > (i + 0.35) / CHECKS.length).length;
  return (
    <section ref={ref} id="check" className="scroll-mt-2 border-t border-ink/80" aria-label="Step 1: check the records">
      <div className="mx-auto max-w-[1500px] px-4 pt-6 pb-8 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
          <p className="label text-ash-700">Step 1 · Check the records, before any role-play</p>
          <Flow at={1} />
        </div>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
          <h2 className="display text-[clamp(2.4rem,3.6vw,3.4rem)]">
            Your records disagree in <span className="text-break">{shown === CHECKS.length ? CHECKS.length : shown || "…"}</span> places
          </h2>
          <p className="max-w-[30ch] pb-1 text-xl leading-snug font-semibold">{CHECK_LINE}</p>
        </div>

        <div className="relative mt-5">
          <ul className="grid gap-4 lg:grid-cols-4">
            {CHECKS.map((c, i) => {
              const t = ease(span(scan, (i + 0.2) / CHECKS.length, (i + 0.7) / CHECKS.length));
              const key = c.kind === "contradiction";
              const r = ROUNDS[c.round - 1];
              return (
                <li key={c.kind}
                  className={`flex flex-col border-2 p-4 ${key ? "border-break bg-break-soft/50" : "border-ink/70 bg-card"}`}
                  style={{ opacity: 0.12 + 0.88 * t, transform: `translateY(${(1 - t) * 10}px)` }}>
                  <p className={`label ${KIND_TONE[c.kind]}`}>{c.label}</p>
                  <p className="mt-1.5 text-[1.375rem] leading-tight font-semibold min-h-[3.4rem]">{c.title}</p>
                  <div className="mt-3 flex flex-col text-lg leading-snug">
                    <p>{c.a}</p>
                    <p className="my-0.5 flex items-center gap-2" aria-label="does not match">
                      <span className={`figure text-2xl ${key ? "text-break" : "text-ash-500"}`} aria-hidden>≠</span>
                      <span aria-hidden className={`h-px flex-1 ${key ? "bg-break/50" : "bg-line"}`} />
                    </p>
                    <p>{c.b}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">{c.sources.map((s) => <SourceChip key={s} text={s} />)}</div>
                  <p className={`mt-auto pt-3 text-lg ${key ? "font-semibold text-break" : "text-ash-700"}`}>
                    → Its cost: round {c.round}, {r.key ? "Pay review" : r.title}
                  </p>
                </li>
              );
            })}
          </ul>
          {/* the scan line */}
          {p > 0 && scan < 1 && (
            <span aria-hidden className="pointer-events-none absolute -top-2 -bottom-2 w-[3px] bg-inside shadow-[0_0_24px_6px_rgba(57,70,176,0.35)]"
              style={{ left: `${scan * 100}%`, opacity: 1 - span(scan, 0.9, 1) }} />
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xl text-ash-700">Next, the move plays round by round with these four conflicts loaded in.</p>
          <button onClick={onRehearse} className="bg-inside px-6 py-3.5 text-lg font-semibold text-paper hover:bg-ink">▶ Step 2: rehearse it in rounds</button>
        </div>
      </div>
    </section>
  );
}
