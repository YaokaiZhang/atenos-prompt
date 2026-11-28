import type { Verdict } from "@/lib/vireon";

export const VERDICT_COLOR: Record<Verdict, string> = {
  spirals: "var(--color-break)",
  settles: "var(--color-settle)",
  conditional: "var(--color-maybe)",
  "no-effect": "var(--color-ash-500)",
};

/**
 * Open problems per round as a small line. `t` (0 → 1) draws it.
 * Spirals climb, settles sink to zero, no-effect stays flat and dashed.
 */
export function Trajectory({ series, verdict, t = 1, className = "" }: { series: number[]; verdict: Verdict; t?: number; className?: string }) {
  const W = 160, H = 64, pad = 6;
  const max = 9;
  const pts = series.map((v, i) => [pad + (i / (series.length - 1)) * (W - pad * 2), H - pad - (v / max) * (H - pad * 2)] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const col = VERDICT_COLOR[verdict];
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} aria-hidden>
      <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke="var(--color-line)" strokeWidth={1.5} />
      {verdict === "conditional" && <rect x={pad} y={H - pad - 14} width={W - pad * 2} height={14} fill="var(--color-maybe-soft)" />}
      <path d={d} pathLength={1} fill="none" stroke={col} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={verdict === "no-effect" ? "0.03 0.02" : "1"} strokeDashoffset={verdict === "no-effect" ? 0 : 1 - t} opacity={verdict === "no-effect" ? t : 1} />
      {t >= 1 && <circle cx={last[0]} cy={last[1]} r={4.5} fill={col} />}
    </svg>
  );
}
