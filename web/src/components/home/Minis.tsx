"use client";
import { useEffect, useRef, useState } from "react";
import { RankList } from "@/components/demo/Ranking";
import type { OptionKey } from "@/lib/vireon";

/** Fires once the element is in view, then runs `steps` on a timer. */
function useInViewSteps(times: number[], loop = 0) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const play = () => {
      timers.forEach(clearTimeout);
      setStep(0);
      timers = times.map((t, i) => setTimeout(() => setStep(i + 1), t));
      if (loop) timers.push(setTimeout(play, loop));
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { ref, step };
}

const PAPER: OptionKey[] = ["A", "B", "C"];

/** The twist in miniature: plan A falls from first to last once pay is played through. */
export function TwistMini() {
  const { ref, step } = useInViewSteps([1200]);
  const real = step >= 1;
  return (
    <div ref={ref} className="border-2 border-ink bg-card p-6 md:p-8">
      <p className="mb-2 flex justify-between text-[15px] font-semibold text-ash-500 uppercase">
        <span className={real ? "" : "text-ink"}>On paper</span>
        <span className={real ? "text-break" : ""}>Played through the company</span>
      </p>
      <RankList order={real ? ["C", "B", "A"] : PAPER} base={PAPER} row={88}
        note={real ? { k: "A", text: "Sales team paid on US growth", tone: "break" } : undefined}
        highlight={real ? { k: "A", tone: "break" } : undefined} />
    </div>
  );
}

/** A fix in miniature: the pay lever steps down and plan A climbs back, then settles. */
export function FixMini() {
  const { ref, step } = useInViewSteps([900, 2300, 3700], 7000);
  const w = [60, 60, 45, 30][step];
  const order: OptionKey[] = w === 60 ? ["C", "B", "A"] : w === 45 ? ["C", "A", "B"] : ["A", "B", "C"];
  const settled = w === 30;
  return (
    <div ref={ref} className="border-2 border-ink bg-card p-6 md:p-8">
      <div className="flex items-center justify-between gap-4">
        <span className="text-[17px] text-ash-700">US share of sales bonus</span>
        <span className="inline-flex rounded-full bg-mist p-1">
          {[60, 45, 30].map((x) => (
            <span key={x} className={`rounded-full px-4 py-1.5 text-[17px] font-semibold transition-colors duration-300 ${x === w ? "bg-ink text-paper" : "text-ash-500"}`}>{x}%</span>
          ))}
        </span>
      </div>
      <div className="mt-6">
        <RankList order={order} base={["C", "B", "A"]} row={76}
          highlight={{ k: "A", tone: settled ? "settle" : "break" }} />
      </div>
      <p className={`mt-5 text-[1.35rem] font-semibold transition-colors ${settled ? "text-settle" : "text-ash-500"}`}>
        {settled ? "✓ Settles: A is first again" : w === 45 ? "Not enough yet" : "Re-running…"}
      </p>
    </div>
  );
}
