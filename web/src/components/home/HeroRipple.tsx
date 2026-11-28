"use client";
import { useEffect, useState } from "react";
import { ease, out, span, useLoopClock } from "@/lib/motion";

/**
 * Hero: a fix enters the centre, ripples through your own company (inner ring),
 * out to the world (outer ring), and the world answers back. Then the series
 * either spirals outward (a desk inside fired the wrong rule) or settles inward.
 * The two endings alternate on a 17 s loop.
 */

const C = 400;
const R_IN = 150;
const R_OUT = 290;
const HALF = 7;

const INSIDE = ["CEO", "CFO", "Sales", "Ops", "Service", "Plant"];
const OUTSIDE = ["Customers", "Rivals", "Partners", "Press", "Suppliers", "Lenders"];
/** Index of the inside desk whose standing rule fires in the spiral run. */
const CULPRIT = 4;

const pos = (i: number, n: number, r: number, off = -90) => {
  const a = ((off + (360 / n) * i) * Math.PI) / 180;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};

function spiralPath(r0: number, r1: number, turns: number, start = -90, wobble = 0) {
  const pts: string[] = [];
  const N = 260;
  for (let k = 0; k <= N; k++) {
    const u = k / N;
    const th = ((start * Math.PI) / 180) + u * turns * Math.PI * 2;
    const r = r0 + (r1 - r0) * u + wobble * Math.sin(u * Math.PI * 7) * (1 - u);
    pts.push(`${(C + r * Math.cos(th)).toFixed(1)},${(C + r * Math.sin(th)).toFixed(1)}`);
  }
  return "M" + pts.join(" L");
}

const SPIRAL = spiralPath(8, 372, 3.25, -90);
const SETTLE = spiralPath(300, 6, 3.25, 30, 0);

const CAPTIONS = [
  { at: 0, text: "A fix is decided" },
  { at: 0.4, text: "It runs through your company" },
  { at: 1.3, text: "Then out to the world" },
  { at: 2.1, text: "The world answers" },
];

export function HeroRipple({ className = "" }: { className?: string }) {
  const { ref, t } = useLoopClock<HTMLDivElement>(HALF * 2, HALF + 4.5);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 520));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  const fs = narrow ? 1.8 : 1;
  const settleRun = t >= HALF;
  const s = t % HALF;

  const pulse = span(s, 0, 0.4);
  const ripIn = out(span(s, 0.3, 1.3));
  const ripOut = out(span(s, 1.3, 2.1));
  const echo = ease(span(s, 2.1, 2.7));
  const traj = ease(span(s, 2.7, 4.3));
  const fade = 1 - span(s, 6.5, 7);
  const culpritHot = !settleRun && s > 1.0;

  const caption =
    s >= 2.7 ? (settleRun ? "Settles" : "Spirals") : [...CAPTIONS].reverse().find((c) => s >= c.at)!.text;
  const end = s >= 2.7;

  return (
    <div ref={ref} className={`relative ${className}`}>
      <svg viewBox="0 0 800 800" className="h-full w-full overflow-visible" role="img" aria-label="A fix ripples through your company and out to the world, then either spirals or settles">
        <g opacity={fade}>
          {/* rings */}
          <circle cx={C} cy={C} r={R_IN} fill="var(--color-inside-soft)" fillOpacity={0.55} stroke="var(--color-inside)" strokeOpacity={0.35} />
          <circle cx={C} cy={C} r={R_OUT} fill="none" stroke="var(--color-ink)" strokeOpacity={0.18} strokeDasharray="2 6" />

          {/* spokes */}
          {INSIDE.map((_, i) => {
            const a = pos(i, 6, R_IN);
            return <line key={`si${i}`} x1={C} y1={C} x2={a.x} y2={a.y} stroke="var(--color-inside)" strokeOpacity={0.12} />;
          })}

          {/* ripples */}
          {pulse > 0 && pulse < 1 && <circle cx={C} cy={C} r={20 + pulse * 40} fill="none" stroke="var(--color-ink)" strokeOpacity={1 - pulse} strokeWidth={2} />}
          {ripIn > 0 && ripIn < 1 && <circle cx={C} cy={C} r={ripIn * R_IN} fill="none" stroke="var(--color-inside)" strokeWidth={3} strokeOpacity={0.9 * (1 - ripIn * 0.6)} />}
          {ripOut > 0 && ripOut < 1 && <circle cx={C} cy={C} r={R_IN + ripOut * (R_OUT - R_IN)} fill="none" stroke={culpritHot ? "var(--color-break)" : "var(--color-ink)"} strokeWidth={2.5} strokeOpacity={0.85 * (1 - ripOut * 0.6)} />}

          {/* echoes: the world answers back toward the centre */}
          {OUTSIDE.map((_, i) => {
            const a = pos(i, 6, R_OUT, -60);
            const b = pos(i, 6, R_IN + 14, -60);
            const e = span(echo, i * 0.08, 0.6 + i * 0.08);
            if (e <= 0) return null;
            return (
              <line key={`e${i}`} x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * e} y2={a.y + (b.y - a.y) * e}
                stroke={culpritHot && (i === 1 || i === 2 || i === 0) ? "var(--color-break)" : "var(--color-ink)"} strokeOpacity={0.55 * (1 - traj)} strokeWidth={2} strokeDasharray="5 5" />
            );
          })}

          {/* trajectory */}
          {traj > 0 && (
            <path d={settleRun ? SETTLE : SPIRAL} pathLength={1} fill="none"
              stroke={settleRun ? "var(--color-settle)" : "var(--color-break)"} strokeWidth={settleRun ? 3.5 : 4} strokeLinecap="round"
              strokeDasharray="1" strokeDashoffset={1 - traj} />
          )}

          {/* inside nodes */}
          {INSIDE.map((name, i) => {
            const a = pos(i, 6, R_IN);
            const lit = span(ripIn, i / 7, i / 7 + 0.25);
            const hot = culpritHot && i === CULPRIT;
            const ok = settleRun && i === CULPRIT && s > 1.0;
            const fill = hot ? "var(--color-break)" : ok ? "var(--color-settle)" : lit > 0 ? "var(--color-inside)" : "var(--color-card)";
            return (
              <g key={name}>
                {hot && s < 2.1 && <circle cx={a.x} cy={a.y} r={20} fill="none" stroke="var(--color-break)" className="ping" />}
                <circle cx={a.x} cy={a.y} r={hot ? 17 : 13} fill={fill} stroke="var(--color-inside)" strokeWidth={2} style={{ transition: "r 300ms, fill 300ms" }} />
                <text x={a.x} y={a.y + (a.y > C ? 40 * fs : -24 * fs)} textAnchor="middle" fontSize={20 * fs} fontWeight={600} fill={hot ? "var(--color-break)" : "var(--color-inside)"} style={{ fontStretch: "75%" }}>{name}</text>
              </g>
            );
          })}

          {/* outside nodes */}
          {OUTSIDE.map((name, i) => {
            const a = pos(i, 6, R_OUT, -60);
            const lit = span(ripOut, i / 7, i / 7 + 0.25);
            const angry = culpritHot && echo > 0.3 && (i === 0 || i === 1 || i === 2);
            return (
              <g key={name}>
                <rect x={a.x - 11} y={a.y - 11} width={22} height={22} fill={angry ? "var(--color-break)" : lit > 0 ? "var(--color-ink)" : "var(--color-card)"} stroke="var(--color-ink)" strokeWidth={2} style={{ transition: "fill 300ms" }} />
                <text x={narrow ? a.x : a.x + (a.x > C + 5 ? 24 : a.x < C - 5 ? -24 : 0)} y={narrow ? a.y + (a.y > C ? 50 : -24) : a.y + (Math.abs(a.x - C) < 5 ? (a.y > C ? 42 : -24) : 7)} textAnchor={narrow ? "middle" : a.x > C + 5 ? "start" : a.x < C - 5 ? "end" : "middle"} fontSize={22 * fs} fontWeight={560} fill="var(--color-ink)" style={{ fontStretch: "80%" }}>{name}</text>
              </g>
            );
          })}

          {/* ring names, on paper chips so the spiral never runs through them */}
          {(() => {
            const f1 = narrow ? 26 : 16, f2 = narrow ? 28 : 19;
            const w1 = f1 * 0.62 * 12 + 18, w2 = f2 * 0.62 * 9 + 18;
            return (
              <g>
                <rect x={C - w1 / 2} y={C + 62 - f1 - 2} width={w1} height={f1 + 12} rx={3} fill="var(--color-card)" stroke="var(--color-inside)" strokeOpacity={0.35} />
                <text x={C} y={C + 62} textAnchor="middle" className="svg-label" fontSize={f1} fontWeight={500} fill="var(--color-inside)">your company</text>
                <rect x={C - w2 / 2} y={C - R_OUT - 22 - f2 - 2} width={w2} height={f2 + 12} rx={3} fill="var(--color-paper)" />
                <text x={C} y={C - R_OUT - 22} textAnchor="middle" className="svg-label" fontSize={f2} fontWeight={500} fill="var(--color-ash-700)">the world</text>
              </g>
            );
          })()}

          {/* centre */}
          <circle cx={C} cy={C} r={30} fill="var(--color-ink)" />
          <text x={C} y={C + 6} textAnchor="middle" fontSize={17} fontWeight={700} fill="var(--color-paper)" style={{ fontStretch: "70%", letterSpacing: "0.04em" }}>FIX</text>
        </g>
      </svg>

      {/* caption */}
      <p aria-hidden className="pointer-events-none absolute right-0 bottom-0 left-0 flex items-center justify-center gap-3 text-center">
        <span key={caption} className={`log-in ${end ? "display text-[clamp(2.2rem,4vw,3.4rem)]" : "text-lg md:text-xl"} ${end ? (settleRun ? "text-settle" : "text-break") : "text-ash-700"}`}>
          {caption}
        </span>
      </p>
    </div>
  );
}
