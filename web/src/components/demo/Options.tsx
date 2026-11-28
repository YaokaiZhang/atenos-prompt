"use client";
import { OPTIONS, SIGNALS } from "@/lib/vireon";
import { Trajectory, VERDICT_COLOR } from "@/components/ui/Trajectory";
import { span } from "@/lib/motion";
import { useAutoPlay } from "@/lib/motion";

/** Options A–D side by side: verdict, cost, last date, and the shape of each series. */
export function Options() {
  const { ref, p, shown } = useAutoPlay<HTMLElement>(3200, 0.2);
  return (
    <section id="options" ref={ref} data-shown={shown ? "" : undefined} className="reveal scroll-mt-4 border-t-2 border-ink">
      <div className="mx-auto max-w-[1500px] px-4 py-14 md:px-10 md:py-20">
        <p className="reveal-fade label text-ash-500">Other ways to answer the tariff</p>
        <h2 className="display mt-4 text-[clamp(2.8rem,6vw,5.4rem)] [overflow-y:clip]"><span className="reveal-rise block">Four options, played out</span></h2>
        <ul className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {OPTIONS.map((o, i) => (
            <li key={o.key} className={`reveal-fade flex flex-col border-2 bg-card p-5 ${o.key === "D" ? "border-maybe" : "border-ink"}`} style={{ ["--d" as string]: `${i * 120}ms` }}>
              <div className="flex items-start justify-between gap-4">
                <span className="figure text-6xl">{o.key}</span>
                <Trajectory series={o.series} verdict={o.verdict} t={span(p, 0.15 + i * 0.15, 0.5 + i * 0.15)} className="h-14 w-32" />
              </div>
              <p className="mt-4 text-xl leading-snug font-semibold">{o.name}</p>
              <p className="display mt-4 text-[2.1rem]" style={{ color: VERDICT_COLOR[o.verdict] }}>{o.verdictText}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
                <div><dt className="label text-ash-500">Cost</dt><dd className="figure mt-1 text-3xl">{o.cost}</dd></div>
                <div><dt className="label text-ash-500">Last date</dt><dd className="figure mt-1 text-3xl">{o.lastDate}</dd></div>
              </dl>
              <p className="mt-4 text-lg leading-snug text-ash-700">{o.note}</p>
              {o.key === "D" && (
                <div className="mt-auto pt-5">
                  <div className="bg-maybe-soft p-4">
                    <p className="label text-maybe">Owner question · COO · this week</p>
                    <p className="mt-1 text-lg font-semibold">Can the plant hold 376 hours a week?</p>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Signals to watch, each against the line that would change the verdict. */
export function Signals() {
  const { ref, p, shown } = useAutoPlay<HTMLElement>(2200, 0.25);
  return (
    <section ref={ref} data-shown={shown ? "" : undefined} className="reveal border-t border-ink/70">
      <div className="mx-auto grid max-w-[1500px] gap-10 px-4 py-14 md:px-10 md:py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <p className="reveal-fade label text-ash-500">Signals to watch</p>
          <h2 className="display mt-4 text-[clamp(2.6rem,5vw,4.6rem)] [overflow-y:clip]"><span className="reveal-rise block">What would<br />change the verdict</span></h2>
        </div>
        <ul className="flex flex-col">
          {SIGNALS.map((s, i) => {
            const t = span(p, i * 0.2, 0.5 + i * 0.2);
            const warn = s.level >= 0.9;
            return (
              <li key={s.name} className="grid gap-3 border-t border-ink/70 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-center md:gap-8">
                <div>
                  <p className="text-2xl font-semibold">{s.name}</p>
                  <p className="mt-1 text-lg text-ash-700"><span className="figure text-3xl text-ink">{s.value}</span> <span className="ml-2">{s.target}</span></p>
                </div>
                <div className="relative h-5 bg-mist">
                  <div className={`absolute inset-y-0 left-0 ${warn ? "bg-maybe" : "bg-ink"}`} style={{ width: `${s.level * 88 * t}%`, transition: "width 200ms" }} />
                  <div className="absolute -inset-y-2 left-[88%] w-0.5 bg-break" />
                  <span className="absolute -top-7 left-[88%] -translate-x-1/2 label text-break">line</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
