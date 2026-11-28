"use client";
import type { ReactNode } from "react";
import { useAutoPlay } from "@/lib/motion";

/**
 * A chapter that plays itself: when it scrolls into view the words land and
 * `p` runs 0 → 1, driving the visual. A replay control appears at the end.
 */
export function Scene({
  id,
  step,
  kicker,
  title,
  body,
  visual,
  duration = 3000,
  tone = "light",
  wide = false,
  threshold = 0.12,
}: {
  id: string;
  step?: number;
  kicker: string;
  title: ReactNode;
  body: ReactNode;
  visual: (p: number) => ReactNode;
  duration?: number;
  tone?: "light" | "dark";
  wide?: boolean;
  threshold?: number;
}) {
  const { ref, p, shown, replay } = useAutoPlay<HTMLElement>(duration, threshold);
  const dark = tone === "dark";
  return (
    <section
      id={id}
      ref={ref}
      data-shown={shown ? "" : undefined}
      className={`reveal relative border-t ${dark ? "border-ink bg-ink text-paper" : "border-ink/80 bg-paper text-ink"}`}
    >
      <div className={`mx-auto grid max-w-[1500px] gap-8 px-4 py-10 md:px-10 md:py-12 lg:py-14 ${wide ? "lg:gap-10" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16"}`}>
        <div className={`relative z-10 ${wide ? "lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-x-12" : ""}`}>
          <p className={`reveal-fade flex items-baseline gap-4 ${wide ? "lg:col-span-2" : ""} ${dark ? "text-paper/60" : "text-ash-700"}`}>
            {step && <span className="flex items-baseline gap-2"><span className="label">Step</span><span className="figure text-3xl">{step}</span><span aria-hidden className="label">·</span></span>}
            <span className="label">{kicker}</span>
          </p>
          <h2 className={`display mt-5 [overflow-y:clip] ${wide ? "text-[clamp(2.6rem,4.6vw,4.6rem)]" : "text-[clamp(2.9rem,6vw,5.6rem)]"}`}>
            <span className="reveal-rise block pb-1">{title}</span>
          </h2>
          <div className={`reveal-fade ${wide ? "mt-5 max-w-[40ch] lg:mt-0 lg:pb-2" : "mt-6 max-w-[30ch]"} text-xl leading-snug md:text-[1.4rem] [--d:220ms] ${dark ? "text-paper/75" : "text-ash-700"}`}>{body}</div>
        </div>
        <div className="reveal-fade relative min-h-0 [--d:120ms]">
          {visual(p)}
          {p >= 1 && shown && (
            <button
              type="button"
              onClick={replay}
              className={`absolute -top-8 right-0 z-10 label underline-offset-4 hover:underline motion-reduce:hidden ${dark ? "text-paper/70" : "text-ash-500"}`}
            >
              Replay ↺
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
