/**
 * After every real move, the forecast is compared with what happened and the
 * agents update. Four steps on a loop; the update step is the one that matters.
 */

const STEPS = [
  { text: "Forecast", col: "var(--color-ink)" },
  { text: "What really happened", col: "var(--color-ink)" },
  { text: "Agents updated", col: "var(--color-inside)", key: true },
  { text: "Next forecast", col: "var(--color-ink)" },
];

const W = 880, X0 = 70, GAP = (W - 2 * X0) / 3, Y = 70;

export function LearnLoop() {
  return (
    <svg viewBox={`0 0 ${W} 200`} className="w-full" role="img" aria-label="Forecast, then what really happened, then agents updated, then the next forecast. The loop repeats with every decision.">
      <defs>
        <marker id="ll-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="var(--color-ink)" />
        </marker>
        <marker id="ll-arrow-in" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="var(--color-inside)" />
        </marker>
      </defs>
      {STEPS.slice(0, -1).map((_, i) => (
        <line key={i} x1={X0 + i * GAP + 30} x2={X0 + (i + 1) * GAP - 34} y1={Y} y2={Y} stroke="var(--color-ink)" strokeWidth={3} markerEnd="url(#ll-arrow)" />
      ))}
      {/* return path: next forecast feeds the loop again */}
      <path d={`M ${X0 + 3 * GAP} ${Y + 30} V ${Y + 100} H ${X0} V ${Y + 34}`} fill="none" stroke="var(--color-inside)" strokeWidth={3} strokeDasharray="8 6" markerEnd="url(#ll-arrow-in)" />
      <text x={W / 2} y={Y + 92} textAnchor="middle" className="svg-label" fontSize={18} fill="var(--color-inside)">every decision</text>
      {STEPS.map((s, i) => {
        const x = X0 + i * GAP;
        return (
          <g key={s.text}>
            <circle cx={x} cy={Y} r={s.key ? 30 : 24} fill={s.key ? s.col : "var(--color-paper)"} stroke={s.col} strokeWidth={3} />
            {s.key && <path d={`M ${x - 11} ${Y + 1} L ${x - 3} ${Y + 9} L ${x + 12} ${Y - 9}`} fill="none" stroke="var(--color-paper)" strokeWidth={4} />}
            <text x={x} y={Y - 46} textAnchor="middle" fontSize={22} fontWeight={600} fill={s.col}>{s.text}</text>
          </g>
        );
      })}
    </svg>
  );
}
