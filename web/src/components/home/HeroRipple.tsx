"use client";
import { useEffect, useState } from "react";
import { ease, out, span, useLoopClock } from "@/lib/motion";

/**
 * Hero: a move at the centre ripples through your own company (inner ring)
 * and out to the world (outer ring); the world answers, and that answer starts
 * the next round. Three rounds per loop. Round 3 finds the blind spot inside:
 * the pay plan.
 */

const C = 400;
const R_IN = 150;
const R_OUT = 290;
const ROUND = 2.3;
const PERIOD = 10;

const INSIDE = ["CEO", "Sales", "Services", "Pay", "Plant", "Finance"];
const OUTSIDE = ["Customers", "Distributor", "Rivals", "Regulator", "Press", "Suppliers"];

/** What lights up in each round: [inside indexes, outside indexes] and how. */
const LIT: { inside: number[]; outside: number[]; hot: number[]; ask: number[] }[] = [
  { inside: [0, 1], outside: [0, 2], hot: [], ask: [0] },
  { inside: [2, 4], outside: [0, 1], hot: [2], ask: [1] },
  { inside: [3, 5], outside: [2], hot: [3], ask: [] },
];

const CAPTIONS = ["Round 1: the world reacts", "Round 2: your company responds", "Round 3: a hidden problem inside"];

const pos = (i: number, n: number, r: number, off = -90) => {
  const a = ((off + (360 / n) * i) * Math.PI) / 180;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};

export function HeroRipple({ className = "" }: { className?: string }) {
  const { ref, t } = useLoopClock<HTMLDivElement>(PERIOD, 3 * ROUND + 1);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 520));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  const fs = narrow ? 1.8 : 1;

  const round = Math.max(0, Math.min(2, Math.floor(t / ROUND)));
  const s = t - round * ROUND;
  const done = t >= 3 * ROUND;
  const fade = 1 - span(t, PERIOD - 0.5, PERIOD);

  const pulse = done ? 1 : span(s, 0, 0.35);
  const ripIn = done ? 1 : out(span(s, 0.15, 0.85));
  const ripOut = done ? 1 : out(span(s, 0.85, 1.45));
  const echo = done ? 1 : ease(span(s, 1.45, 2.1));

  // accumulated states
  const litIn = new Set<number>(), litOut = new Set<number>(), hot = new Set<number>(), ask = new Set<number>();
  LIT.forEach((l, r) => {
    if (r < round || done) { l.inside.forEach((i) => litIn.add(i)); l.outside.forEach((i) => litOut.add(i)); l.hot.forEach((i) => hot.add(i)); l.ask.forEach((i) => ask.add(i)); }
    else if (r === round) {
      if (ripIn > 0.5) { l.inside.forEach((i) => litIn.add(i)); l.hot.forEach((i) => hot.add(i)); }
      if (ripOut > 0.5) { l.outside.forEach((i) => litOut.add(i)); l.ask.forEach((i) => ask.add(i)); }
    }
  });
  const payHot = hot.has(3);
  const caption = done ? "Found before you commit" : CAPTIONS[round];

  return (
    <div ref={ref} className={`relative ${className}`}>
      <svg viewBox="0 0 800 800" className="h-full w-full overflow-visible" role="img" aria-label="A move ripples through your company and out to the world, round after round">
        <g opacity={fade}>
          <circle cx={C} cy={C} r={R_IN} fill="var(--color-inside-soft)" fillOpacity={0.55} stroke="var(--color-inside)" strokeOpacity={0.35} />
          <circle cx={C} cy={C} r={R_OUT} fill="none" stroke="var(--color-ink)" strokeOpacity={0.3} strokeWidth={2} strokeDasharray="3 9" className="spin-slow" />
          <circle cx={C} cy={C} r={R_IN + 20} fill="none" stroke="var(--color-inside)" strokeOpacity={0.35} strokeWidth={2} strokeDasharray="2 10" className="spin-slow-rev" />
          {INSIDE.map((_, i) => {
            const a = pos(i, 6, R_IN);
            return <line key={`si${i}`} x1={C} y1={C} x2={a.x} y2={a.y} stroke="var(--color-inside)" strokeOpacity={0.12} />;
          })}

          {!done && pulse < 1 && <circle cx={C} cy={C} r={34 + pulse * 40} fill="none" stroke="var(--color-ink)" strokeOpacity={1 - pulse} strokeWidth={2} />}
          {!done && ripIn > 0 && ripIn < 1 && <circle cx={C} cy={C} r={ripIn * R_IN} fill="none" stroke="var(--color-inside)" strokeWidth={3} strokeOpacity={0.9 * (1 - ripIn * 0.6)} />}
          {!done && ripOut > 0 && ripOut < 1 && <circle cx={C} cy={C} r={R_IN + ripOut * (R_OUT - R_IN)} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} strokeOpacity={0.85 * (1 - ripOut * 0.6)} />}

          {/* the world answers back: dashed lines inward, which start the next round */}
          {!done && LIT[round].outside.map((i) => {
            const a = pos(i, 6, R_OUT, -60);
            const b = pos(i, 6, 40, -60);
            const e = echo;
            if (e <= 0) return null;
            return <line key={`e${i}`} x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * e} y2={a.y + (b.y - a.y) * e} stroke={LIT[round].ask.includes(i) ? "var(--color-maybe)" : "var(--color-ink)"} strokeOpacity={0.7} strokeWidth={2.5} strokeDasharray="6 6" />;
          })}

          {/* packets: the move travelling out through the company and into the world, and the answers coming back */}
          {!done && ripIn > 0 && ripIn < 1 && LIT[round].inside.map((i) => {
            const a = pos(i, 6, R_IN);
            return <circle key={`pi${i}`} cx={C + (a.x - C) * ripIn} cy={C + (a.y - C) * ripIn} r={7} fill="var(--color-inside)" />;
          })}
          {!done && ripOut > 0 && ripOut < 1 && LIT[round].outside.map((i) => {
            const a = pos(i, 6, R_IN, -60), b = pos(i, 6, R_OUT, -60);
            return <circle key={`po${i}`} cx={a.x + (b.x - a.x) * ripOut} cy={a.y + (b.y - a.y) * ripOut} r={7} fill="var(--color-ink)" />;
          })}
          {!done && echo > 0 && echo < 1 && LIT[round].outside.map((i) => {
            const a = pos(i, 6, R_OUT, -60);
            return <circle key={`pe${i}`} cx={a.x + (C - a.x) * echo} cy={a.y + (C - a.y) * echo} r={7} fill={LIT[round].ask.includes(i) ? "var(--color-maybe)" : "var(--color-ink)"} />;
          })}

          {/* the blind spot glows in place: one slow ring that stays inside its own space, clear of every label */}
          {done && (() => {
            const p3 = pos(3, 6, R_IN);
            const k = ((t - 3 * ROUND) % 2.4) / 2.4;
            return <circle cx={p3.x} cy={p3.y} r={20 + out(k) * 12} fill="none" stroke="var(--color-break)" strokeWidth={2.5} strokeOpacity={0.6 * (1 - k)} />;
          })()}

          {INSIDE.map((name, i) => {
            const a = pos(i, 6, R_IN);
            const isHot = hot.has(i);
            const fill = isHot ? "var(--color-break)" : litIn.has(i) ? "var(--color-inside)" : "var(--color-card)";
            return (
              <g key={name}>
                {isHot && i === 3 && !done && round === 2 && <circle cx={a.x} cy={a.y} r={22} fill="none" stroke="var(--color-break)" strokeWidth={3} className="ping" />}
                <circle cx={a.x} cy={a.y} r={isHot ? 18 : 13} fill={fill} stroke={isHot ? "var(--color-break)" : "var(--color-inside)"} strokeWidth={2} style={{ transition: "r 300ms, fill 300ms" }} />
                {!(i === 3 && payHot) && <text x={a.x} y={a.y + (a.y > C ? 40 * fs : -24 * fs)} textAnchor="middle" fontSize={20 * fs} fontWeight={650} fill={isHot ? "var(--color-break)" : "var(--color-inside)"} style={{ fontStretch: "75%" }}>{name}</text>}
              </g>
            );
          })}

          {OUTSIDE.map((name, i) => {
            const a = pos(i, 6, R_OUT, -60);
            const side = Math.abs(a.x - C) > R_OUT - 5;
            const fill = ask.has(i) ? "var(--color-maybe)" : litOut.has(i) ? "var(--color-ink)" : "var(--color-card)";
            return (
              <g key={name}>
                <rect x={a.x - 11} y={a.y - 11} width={22} height={22} fill={fill} stroke={ask.has(i) ? "var(--color-maybe)" : "var(--color-ink)"} strokeWidth={2} style={{ transition: "fill 300ms" }} />
                <text x={narrow || side ? a.x : a.x + (a.x > C + 5 ? 24 : a.x < C - 5 ? -24 : 0)} y={narrow ? a.y + (a.y > C ? 50 : -24) : side ? a.y - 24 : a.y + (Math.abs(a.x - C) < 5 ? (a.y > C ? 42 : -24) : 7)} textAnchor={narrow || side ? "middle" : a.x > C + 5 ? "start" : a.x < C - 5 ? "end" : "middle"} fontSize={22 * fs} fontWeight={560} fill="var(--color-ink)" style={{ fontStretch: "80%" }}>{name}</text>
              </g>
            );
          })}

          {/* ring names on chips */}
          {(() => {
            const f1 = narrow ? 26 : 16, f2 = narrow ? 28 : 19;
            const w1 = f1 * 0.62 * 12 + 18, w2 = f2 * 0.62 * 9 + 18;
            return (
              <g>
                <rect x={C - w1 / 2} y={C + 70 - f1 - 2} width={w1} height={f1 + 12} rx={3} fill="var(--color-card)" stroke="var(--color-inside)" strokeOpacity={0.35} />
                <text x={C} y={C + 70} textAnchor="middle" className="svg-label" fontSize={f1} fontWeight={500} fill="var(--color-inside)">your company</text>
                <rect x={C - w2 / 2} y={C - R_OUT - 22 - f2 - 2} width={w2} height={f2 + 12} rx={3} fill="var(--color-paper)" />
                <text x={C} y={C - R_OUT - 22} textAnchor="middle" className="svg-label" fontSize={f2} fontWeight={500} fill="var(--color-ash-700)">the world</text>
              </g>
            );
          })()}

          {/* what the red dots mean */}
          {hot.has(2) && (() => {
            const a = pos(2, 6, R_IN), f = 18 * fs;
            const w = f * 0.5 * 28 + 20;
            return (
              <g className="log-in">
                <rect x={a.x - w / 2 + 50} y={a.y + 54} width={w} height={f + 14} rx={3} fill="var(--color-break)" />
                <text x={a.x - w / 2 + 60} y={a.y + 54 + f + 3} fontSize={f} fontWeight={650} fill="var(--color-paper)">Services: full-price renewals</text>
              </g>
            );
          })()}
          {payHot && (() => {
            const a = pos(3, 6, R_IN), f = 22 * fs;
            const w = f * 0.6 * 19 + 24;
            return (
              <g className="log-in">
                <rect x={C - w / 2} y={a.y + 40 * fs} width={w} height={f + 16} rx={3} fill="var(--color-break)" />
                <text x={C} y={a.y + 40 * fs + f + 2} textAnchor="middle" fontSize={f} fontWeight={700} fill="var(--color-paper)" style={{ letterSpacing: "0.02em" }}>Pay: hidden problem</text>
              </g>
            );
          })()}

          <circle cx={C} cy={C} r={50} fill="var(--color-ink)" />
          <text x={C} y={C} textAnchor="middle" fontSize={22} fontWeight={700} fill="var(--color-paper)" style={{ fontStretch: "70%", letterSpacing: "0.04em" }}>MOVE</text>
          <text x={C} y={C + 24} textAnchor="middle" className="svg-label" fontSize={15} fill="var(--color-paper)" opacity={0.85}>{done ? "3 rounds" : `round ${round + 1}`}</text>
        </g>
      </svg>

      <p aria-hidden className="pointer-events-none absolute right-0 bottom-0 left-0 text-center">
        <span className="inline-flex items-center gap-4">
          <span className="flex gap-1.5" aria-hidden>
            {[0, 1, 2].map((r) => <span key={r} className={`h-3 w-3 rounded-full transition-colors ${done || r <= round ? (r === 2 && (done || round === 2) ? "bg-break" : "bg-ink") : "bg-line"}`} />)}
          </span>
          <span key={caption} className={`log-in inline-block ${done ? "display text-[clamp(2.2rem,4vw,3.4rem)] text-break" : "text-2xl font-semibold text-ink"}`}>{caption}</span>
        </span>
      </p>
    </div>
  );
}
