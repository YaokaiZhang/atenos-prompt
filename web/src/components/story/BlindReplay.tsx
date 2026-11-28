"use client";
import { ease, span } from "@/lib/motion";

/**
 * Chapter 4: the trust step. The last real decision is replayed with a
 * curtain over everything after that day. The team named one responder;
 * the replay finds the five who actually answered.
 */

const ANSWERED = ["Distributor", "Rival price cut", "Service desk", "Second key account", "Plant overtime"];

export function BlindReplay({ p }: { p: number }) {
  const sweep = ease(span(p, 0.02, 0.25));
  const named = span(p, 0.28, 0.36);
  const n = Math.round(5 * span(p, 0.42, 0.88));
  return (
    <div className="flex flex-col gap-10">
      {/* timeline with the curtain */}
      <div>
        <div className="flex justify-between label text-ash-500">
          <span>Jan</span>
          <span className="text-ink">14 July · the decision</span>
          <span>Today</span>
        </div>
        <div className="relative mt-3 h-14 border border-ink/70">
          <div className="absolute inset-y-0 left-0 bg-inside-soft" style={{ width: `${sweep * 58}%` }} />
          <div
            className="absolute inset-y-0 right-0 left-[58%] border-l-2 border-ink"
            style={{ background: "repeating-linear-gradient(135deg, var(--color-ink) 0 2px, transparent 2px 10px)", opacity: 0.22 + 0.2 * sweep }}
          />
          <span className="absolute top-1/2 left-[58%] ml-3 -translate-y-1/2 rounded-sm bg-paper px-2 py-0.5 label text-ink">hidden</span>
          <span className="absolute top-1/2 left-3 -translate-y-1/2 label text-inside" style={{ opacity: sweep }}>data the team had</span>
        </div>
      </div>

      <div className="grid grid-cols-[auto_1fr] items-start gap-x-6 gap-y-8 sm:gap-x-10">
        <p className="figure text-[clamp(6rem,14vw,10rem)] leading-[0.8]" style={{ opacity: named }}>1</p>
        <div style={{ opacity: named }}>
          <p className="display text-4xl md:text-5xl">reaction planned for</p>
          <p className="mt-2 text-lg text-ash-700">in the team&rsquo;s July pricing decision</p>
        </div>

        <p className="figure text-[clamp(6rem,14vw,10rem)] leading-[0.8] text-break" style={{ opacity: span(p, 0.4, 0.46) }}>{n}</p>
        <div style={{ opacity: span(p, 0.4, 0.46) }}>
          <p className="display text-4xl text-break md:text-5xl">reactions came</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {ANSWERED.map((a, i) => (
              <li
                key={a}
                className="border-2 border-break px-2.5 py-1 text-base font-semibold text-break transition-all duration-500"
                style={{ opacity: i < n ? 1 : 0, transform: i < n ? "none" : "translateY(8px)" }}
              >
                {a}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
