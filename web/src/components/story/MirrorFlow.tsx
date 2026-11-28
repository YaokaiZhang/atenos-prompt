"use client";
import { useEffect, useRef, useState } from "react";
import { span } from "@/lib/motion";

/**
 * Chapter 2: a fix as a stream of intent passing through four gates of the
 * mirror. Some of it never hears (not in the room), it slows (old reports),
 * part of it flips (a standing rule fires), part veers off (what people are
 * paid for). What comes out is late and partial.
 */

const GATES = [
  { u: 0.2, a: "Who was", b: "in the room", fx: "2 of 6 bosses away" },
  { u: 0.4, a: "How old", b: "each report is", fx: "report 9 wks old" },
  { u: 0.6, a: "Which rules", b: "fire by default", fx: "rule: full price" },
  { u: 0.8, a: "What people", b: "are paid for", fx: "paid on margin" },
];

const N = 70;
const hash = (k: number) => {
  const x = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type Geo = { vw: number; vh: number; map: (u: number, v: number) => { x: number; y: number }; vertical: boolean };
const WIDE: Geo = { vw: 800, vh: 470, vertical: false, map: (u, v) => ({ x: 40 + u * 720, y: 245 + v * 80 }) };
const NARROW: Geo = { vw: 360, vh: 640, vertical: true, map: (u, v) => ({ x: 96 + v * 42, y: 60 + u * 540 }) };

export function MirrorFlow({ p }: { p: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 560));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const g = narrow ? NARROW : WIDE;
  const on = GATES.map((_, i) => span(p, 0.08 + i * 0.16, 0.14 + i * 0.16));
  const flow = p * 3.2;

  const dots = [];
  for (let k = 0; k < N; k++) {
    const phi = k / N;
    const u = (phi + flow) % 1;
    let v = (hash(k) - 0.5) * 1.5;
    let o = 1;
    let fill = "var(--color-inside)";
    let du = u;
    // gate 1: a third never hears about it
    if (on[0] > 0 && k % 3 === 0 && u > GATES[0].u) {
      const d = u - GATES[0].u;
      du = GATES[0].u + d * 0.08;
      v = v + Math.sign(v || 1) * d * 6;
      o = Math.max(0, 1 - d * 7);
    }
    // gate 2: it slows down
    if (on[1] > 0 && u > GATES[1].u && !(on[0] > 0 && k % 3 === 0)) {
      du = GATES[1].u + (u - GATES[1].u) * 0.78;
      fill = "var(--color-maybe)";
    }
    // gate 3: part of it flips into the opposite
    if (on[2] > 0 && du > GATES[2].u && k % 5 === 2) fill = "var(--color-break)";
    // gate 4: part veers off
    if (on[3] > 0 && du > GATES[3].u && k % 4 === 1) {
      const d = du - GATES[3].u;
      v = v + Math.sign(v || 1) * d * 9;
      o = Math.min(o, Math.max(0, 1 - d * 8));
    }
    if (u < 0.03) o *= u / 0.03;
    if (du > 0.9) o *= Math.max(0, (0.97 - du) / 0.07);
    if (o <= 0.02) continue;
    const pt = g.map(du, v);
    dots.push(<circle key={k} cx={pt.x} cy={pt.y} r={narrow ? 4.5 : 5.5} fill={fill} opacity={o} />);
  }

  const entry = g.map(0, 0);
  const exit = g.map(0.97, 0);

  return (
    <div ref={ref} className="w-full">
      <svg viewBox={`0 0 ${g.vw} ${g.vh}`} className="w-full" role="img" aria-label="A fix passes through four gates of your company and comes out late and partial">
        {/* the company box */}
        {(() => {
          const a = g.map(0.1, -1.9), b = g.map(0.9, 1.9);
          return <rect x={Math.min(a.x, b.x)} y={Math.min(a.y, b.y)} width={Math.abs(b.x - a.x)} height={Math.abs(b.y - a.y)} fill="var(--color-inside-soft)" fillOpacity={0.5} stroke="var(--color-inside)" strokeOpacity={0.3} />;
        })()}
        {GATES.map((gt, i) => {
          const a = g.map(gt.u, -1.9), b = g.map(gt.u, 1.9);
          const t = on[i];
          const lx = g.vertical ? 192 : a.x;
          const ly = g.vertical ? a.y - 8 : 56;
          return (
            <g key={gt.a} opacity={0.25 + 0.75 * t}>
              <line x1={a.x} y1={a.y} x2={g.vertical ? 176 : b.x} y2={g.vertical ? a.y : b.y} stroke="var(--color-inside)" strokeWidth={t > 0 ? 3 : 1.5} strokeDasharray={t > 0 ? undefined : "4 5"} />
              <text x={lx} y={ly} textAnchor={g.vertical ? "start" : "middle"} fontSize={g.vertical ? 17 : 20} fontWeight={600} fill="var(--color-ink)" style={{ fontStretch: "80%" }}>
                <tspan x={lx} dy={0}>{gt.a}</tspan>
                <tspan x={lx} dy={g.vertical ? 20 : 23}>{gt.b}</tspan>
              </text>
              <text x={lx} y={g.vertical ? ly + 46 : 432} textAnchor={g.vertical ? "start" : "middle"} fontSize={g.vertical ? 16 : 19} fontWeight={700} style={{ fontStretch: "78%" }} fill={i === 2 ? "var(--color-break)" : i === 1 ? "var(--color-maybe)" : "var(--color-inside)"} opacity={t}>
                {gt.fx}
              </text>
            </g>
          );
        })}
        {dots}
        {/* entry and exit */}
        <g>
          <text x={g.vertical ? entry.x : entry.x - 4} y={g.vertical ? entry.y - 28 : entry.y - 96} textAnchor={g.vertical ? "middle" : "start"} className="svg-label" fontSize={g.vertical ? 16 : 20} fill="var(--color-ink)">The fix</text>
          <text x={g.vertical ? exit.x : exit.x + 4} y={g.vertical ? exit.y + 34 : exit.y - 96} textAnchor={g.vertical ? "middle" : "end"} className="svg-label" fontSize={g.vertical ? 16 : 20} fill="var(--color-break)" opacity={span(p, 0.7, 0.8)}>
            Out: late, partly
          </text>
        </g>
      </svg>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-base text-ash-700 md:text-lg">
        <li className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-full bg-inside" />Part of the fix</li>
        <li className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-full bg-inside opacity-30" />Never reaches them</li>
        <li className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-full bg-maybe" />Arrives late</li>
        <li className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-full bg-break" />Done the opposite</li>
      </ul>
    </div>
  );
}
