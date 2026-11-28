import { actor, type ChainStep } from "@/lib/vireon";

/** Cause → effect across parties: each box is one party's reaction, set off by the one before. */
export function Chain({ steps }: { steps: ChainStep[] }) {
  return (
    <ol className="flex flex-wrap items-stretch gap-y-2" aria-label="What led to what">
      {steps.map((s, i) => {
        const a = actor(s.who);
        const inside = a.side === "inside";
        return (
          <li key={i} className="flex items-stretch">
            {i > 0 && (
              <span aria-hidden className="flex items-center px-1.5 text-ash-500">
                <svg viewBox="0 0 22 12" className="h-3 w-5"><path d="M0 6h19M14 1l6 5-6 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
              </span>
            )}
            <span className={`flex max-w-[15rem] flex-col justify-center border px-2.5 py-1.5 ${s.guess ? "border-dashed border-maybe bg-maybe-soft" : inside ? "border-inside/50 bg-inside-soft/60" : "border-ink/40 bg-card"}`}>
              <span className={`font-mono text-[12px] leading-tight tracking-wide uppercase ${inside ? "text-inside" : "text-ash-700"}`}>{a.short}{s.guess ? " · guess" : ""}</span>
              <span className="text-[15px] leading-snug font-medium">{s.text}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
