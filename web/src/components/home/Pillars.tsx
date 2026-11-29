import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { RecordsFlow } from "@/components/home/RecordsFlow";
import { Backtest } from "@/components/home/Backtest";
import { FixMini, TwistMini } from "@/components/home/Minis";
import { CruxCard } from "@/components/ui/Crux";
import { CRUX_TOP } from "@/lib/vireon";
import { PILLARS, type PillarId } from "@/lib/pitch";

/** The visual for each pillar. Add a pillar: add its copy in lib/pitch.ts and its visual here. */
const VISUAL: Record<PillarId, ReactNode> = {
  learned: <div className="bg-paper p-6 text-ink md:p-8"><RecordsFlow /></div>,
  inside: <TwistMini />,
  proven: <Backtest />,
  fixes: <FixMini />,
  check: <CruxCard c={CRUX_TOP[0]} big />,
};

const TONE: Record<PillarId, "dark" | "paper" | "mist"> = { learned: "dark", inside: "paper", proven: "mist", fixes: "paper", check: "mist" };

/** The five things only Undertow does, as a numbered strip that links to each band. */
export function PillarStrip() {
  return (
    <nav aria-label="What only Undertow does" className="border-t border-ink/80">
      <ol className="mx-auto grid max-w-[1500px] grid-cols-5 px-4 md:px-10">
        {PILLARS.map((p, i) => (
          <li key={p.id} className="border-l border-line first:border-l-0">
            <a href={`#${p.id}`} className="group block px-5 py-7 hover:bg-mist">
              <span className="figure block text-[3rem] text-inside">{i + 1}</span>
              <span className="mt-2 block text-[1.15rem] leading-tight font-semibold whitespace-nowrap group-hover:underline">{p.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** One band per pillar: number and name, a two-line headline, one short line, one visual. */
export function PillarBands() {
  return (
    <>
      {PILLARS.map((p, i) => {
        const tone = TONE[p.id];
        const dark = tone === "dark";
        return (
          <Reveal key={p.id} id={p.id} label={p.label}
            className={`scroll-mt-4 border-t border-ink/80 ${dark ? "bg-ink text-paper" : tone === "mist" ? "bg-mist" : ""}`}>
            <div className="mx-auto grid max-w-[1500px] items-center gap-16 px-4 py-16 md:px-10 md:py-20 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)]">
              <div>
                <p className={`reveal-fade flex items-center gap-3 ${dark ? "text-[#9aa5ff]" : "text-inside"}`}>
                  <span className="figure text-[2.6rem]">{i + 1}</span>
                  <span className="label">{p.label}</span>
                </p>
                <h2 className="display mt-5 text-[clamp(2.8rem,4.8vw,4.8rem)] [overflow-y:clip]">
                  <span className="reveal-rise block pb-1">{p.title[0]}</span>
                  <span className={`reveal-rise block pb-1 [--d:80ms] ${dark ? "text-[#9aa5ff]" : p.id === "inside" ? "text-break" : "text-inside"}`}>{p.title[1]}</span>
                </h2>
                <p className={`reveal-fade mt-6 max-w-[30ch] text-xl leading-snug md:text-[1.45rem] [--d:220ms] ${dark ? "text-paper/80" : "text-ash-700"}`}>{p.line}</p>
              </div>
              <div className="reveal-fade [--d:150ms]">{VISUAL[p.id]}</div>
            </div>
          </Reveal>
        );
      })}
    </>
  );
}
