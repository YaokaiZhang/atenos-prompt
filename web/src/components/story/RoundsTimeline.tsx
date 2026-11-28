"use client";
import { ease, span } from "@/lib/motion";
import { ROUNDS } from "@/lib/vireon";

/** Chapter 2: the move plays forward on the real calendar; each round reacts to the one before. */
export function RoundsTimeline({ p }: { p: number }) {
  const n = ROUNDS.length;
  const t = (i: number) => ease(span(p, 0.04 + i * 0.17, 0.18 + i * 0.17));
  return (
    <div>
      <div className="relative h-24">
        <svg viewBox="0 0 1000 96" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <line x1={0} y1={80} x2={1000} y2={80} stroke="var(--color-line)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          {ROUNDS.slice(1).map((_, i) => {
            const x1 = (i + 0.5) * (1000 / n), x2 = (i + 1.5) * (1000 / n);
            const d = `M${x1} 80 C ${x1} 10, ${x2} 10, ${x2} 74`;
            const k = ease(span(p, 0.14 + i * 0.17, 0.26 + i * 0.17));
            return <path key={i} d={d} pathLength={1} fill="none" stroke={i === n - 2 ? "var(--color-break)" : "var(--color-ink)"} strokeWidth={2.5} vectorEffect="non-scaling-stroke" strokeDasharray="1" strokeDashoffset={1 - k} />;
          })}
        </svg>
        {ROUNDS.map((r, i) => (
          <span key={r.n} className={`absolute bottom-[10px] h-5 w-5 -translate-x-1/2 translate-y-1/2 rounded-full border-[3px] transition-colors duration-300 ${r.key ? "border-break" : "border-ink"} ${t(i) > 0.5 ? (r.key ? "bg-break" : "bg-ink") : "bg-paper"}`}
            style={{ left: `${((i + 0.5) / n) * 100}%`, bottom: 16 }} />
        ))}
      </div>
      <ol className="mt-4 grid grid-cols-5 gap-4">
        {ROUNDS.map((r, i) => (
          <li key={r.n} style={{ opacity: 0.12 + 0.88 * t(i), transform: `translateY(${(1 - t(i)) * 12}px)` }}>
            <p className="label text-ash-700">{r.date}</p>
            <p className={`mt-2 text-xl leading-tight font-semibold md:text-[1.4rem] ${r.key ? "text-break" : ""}`}>{r.title}</p>
            <p className={`mt-2 text-base font-medium ${r.flow.startsWith("inside") ? "text-inside" : "text-ash-700"}`}>{r.flow}</p>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-xl text-ash-700" style={{ opacity: span(p, 0.85, 0.95) }}>
        The decision has been open for <span className="figure text-3xl text-ink">33</span> days.
      </p>
    </div>
  );
}
