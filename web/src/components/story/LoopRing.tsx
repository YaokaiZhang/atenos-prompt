"use client";
import { ease, span } from "@/lib/motion";

/**
 * Chapter 3: one round as a ring of six steps. A marker runs three laps.
 * Each break found is dropped into the centre as a permanent test; every
 * later fix is re-checked against all of them. Lap three finds nothing new:
 * the series settles.
 */

const STEPS = [
  { n: 1, text: "Customers and rivals react", tone: "outside" },
  { n: 2, text: "Your company reacts", tone: "inside" },
  { n: 3, text: "New problems go on the list", tone: "break" },
  { n: 4, text: "Your team adds a fix", tone: "ink" },
  { n: 5, text: "Re-check the whole list", tone: "ink" },
  { n: 6, text: "Settles or spirals", tone: "settle" },
] as const;

const C = 300, R = 220;
const at = (i: number, r = R) => {
  const a = ((-90 + i * 60) * Math.PI) / 180;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};

/** Breaks found on each lap (lap 3 finds none). */
const FOUND = [1, 1, 0];

export function LoopRing({ p }: { p: number }) {
  const run = span(p, 0.04, 0.86);
  const laps = 3;
  const pos = run * laps * 6; // 0 → 18 steps
  const lap = Math.min(laps - 1, Math.floor(pos / 6));
  const step = Math.min(5, Math.floor(pos % 6));
  const done = p >= 0.86;
  const active = done ? 5 : step;

  // breaks stored so far: one added at step 3 of laps 1 and 2
  let stored = 0;
  for (let l = 0; l < laps; l++) if (pos >= l * 6 + 2.5) stored += FOUND[l];
  // re-checks passed: at step 5 of each lap, every test stored before this lap passes
  const checkedLap = pos >= lap * 6 + 4.5 ? lap : lap - 1;
  let passed = 0;
  for (let l = 0; l < checkedLap; l++) passed += FOUND[l];

  const theta = ((-90 + (pos % 6) * 60) * Math.PI) / 180;
  const dot = done ? at(5) : { x: C + R * Math.cos(theta), y: C + R * Math.sin(theta) };
  const ringLen = 2 * Math.PI * R;

  return (
    <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <svg viewBox="0 0 600 600" className="mx-auto w-full max-w-[520px]" role="img" aria-label="Six steps in a loop, run until no new breaks appear">
        <circle cx={C} cy={C} r={R} fill="none" stroke="var(--color-line)" strokeWidth={3} />
        <circle cx={C} cy={C} r={R} fill="none" stroke="var(--color-ink)" strokeWidth={3}
          strokeDasharray={`${ringLen}`} strokeDashoffset={ringLen * (1 - (done ? 1 : (pos % 6) / 6))}
          transform={`rotate(-90 ${C} ${C})`} />
        {STEPS.map((s, i) => {
          const a = at(i);
          const on = i === active;
          const col = s.tone === "inside" ? "var(--color-inside)" : s.tone === "break" ? "var(--color-break)" : s.tone === "settle" ? "var(--color-settle)" : s.tone === "outside" ? "var(--color-outside)" : "var(--color-ink)";
          return (
            <g key={s.n}>
              <circle cx={a.x} cy={a.y} r={on ? 40 : 32} fill={on ? col : "var(--color-paper)"} stroke={col} strokeWidth={3} style={{ transition: "r 300ms, fill 300ms" }} />
              <text x={a.x} y={a.y + 12} textAnchor="middle" fontSize={34} fontWeight={700} fill={on ? "var(--color-paper)" : col} style={{ fontStretch: "70%", transition: "fill 300ms" }}>{s.n}</text>
            </g>
          );
        })}
        {!done && <circle cx={dot.x} cy={dot.y} r={9} fill="var(--color-ink)" />}

        {/* centre: the store of permanent tests */}
        <text x={C} y={C - 62} textAnchor="middle" className="svg-label" fontSize={24} fill="var(--color-ash-500)">Problem list</text>
        {Array.from({ length: 2 }).map((_, k) => {
          const shown = k < stored;
          const ok = k < passed;
          const x = C - 60 + k * 70, y = C - 40;
          return (
            <g key={k} opacity={shown ? 1 : 0.18} style={{ transition: "opacity 400ms" }}>
              <rect x={x} y={y} width={50} height={50} fill={ok ? "var(--color-settle)" : shown ? "var(--color-break)" : "none"} stroke={ok ? "var(--color-settle)" : "var(--color-break)"} strokeWidth={2.5} strokeDasharray={shown ? undefined : "4 4"} style={{ transition: "fill 400ms" }} />
              <text x={x + 25} y={y + 34} textAnchor="middle" fontSize={26} fontWeight={700} fill="var(--color-paper)">{ok ? "✓" : shown ? "!" : ""}</text>
            </g>
          );
        })}
        <text x={C} y={C + 70} textAnchor="middle" className="svg-label" fontSize={24} fill="var(--color-ash-500)">Round {done ? 3 : lap + 1}</text>
        {done && (
          <text x={C} y={C + 112} textAnchor="middle" fontSize={50} fontWeight={680} fill="var(--color-settle)" style={{ fontStretch: "66%", opacity: ease(span(p, 0.86, 0.95)) }}>SETTLES</text>
        )}
      </svg>
      <ol className="flex flex-col">
        {STEPS.map((s, i) => (
          <li key={s.n} className={`flex items-baseline gap-4 border-t border-line py-3 text-xl transition-colors duration-300 md:text-[1.35rem] ${i === active ? "text-ink" : "text-ash-300"}`}>
            <span className="figure w-6 shrink-0 text-2xl">{s.n}</span>
            <span className={i === active ? "font-semibold" : ""}>{s.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
