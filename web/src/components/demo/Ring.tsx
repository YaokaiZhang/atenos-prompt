"use client";
import { ACTORS, type ActorId, type Carry, type Reaction } from "@/lib/vireon";

/**
 * The stage: your company on the inner ring, the world on the outer ring, the
 * fix in the middle. The active reaction draws a line from the centre to its
 * actor; actors that already reacted this round keep their colour.
 */

const C = 300, R_IN = 128, R_OUT = 236;
const INSIDE = ACTORS.filter((a) => a.side === "inside");
const OUTSIDE = ACTORS.filter((a) => a.side === "outside");

const posIn = (i: number) => {
  const a = ((-90 + i * 60) * Math.PI) / 180;
  return { x: C + R_IN * Math.cos(a), y: C + R_IN * Math.sin(a) };
};
const posOut = (i: number) => {
  const a = ((-60 + i * 60) * Math.PI) / 180;
  return { x: C + R_OUT * Math.cos(a), y: C + R_OUT * Math.sin(a) };
};

export const CARRY_COLOR: Record<Carry, string> = {
  "on-time": "var(--color-settle)",
  late: "var(--color-maybe)",
  partly: "var(--color-maybe)",
  "not-at-all": "var(--color-ash-500)",
  opposite: "var(--color-break)",
};
export const TONE_COLOR = { calm: "var(--color-ink)", ask: "var(--color-maybe)", angry: "var(--color-break)" } as const;

export const reactionColor = (r: Reaction) => (r.carry ? CARRY_COLOR[r.carry] : TONE_COLOR[r.tone ?? "calm"]);

export function Ring({
  inRoom,
  reacted,
  active,
  activeKey,
  round,
  phase,
}: {
  inRoom: ActorId[];
  reacted: Map<ActorId, Reaction>;
  active: Reaction | null;
  activeKey: string;
  round: number;
  phase: "fix" | "inside" | "outside" | "result" | "idle";
}) {
  const where = (id: ActorId) => {
    const i = INSIDE.findIndex((a) => a.id === id);
    if (i >= 0) return posIn(i);
    return posOut(OUTSIDE.findIndex((a) => a.id === id));
  };
  const target = active ? where(active.who) : null;
  const col = active ? reactionColor(active) : "var(--color-ink)";

  return (
    <svg viewBox="0 0 600 600" className="w-full" role="img" aria-label="Your company on the inner ring, customers and rivals on the outer ring">
      <circle cx={C} cy={C} r={R_OUT + 38} fill="none" stroke="var(--color-ink)" strokeOpacity={0.14} strokeDasharray="2 7" />
      <circle cx={C} cy={C} r={R_IN + 40} fill="var(--color-inside-soft)" fillOpacity={0.6} stroke="var(--color-inside)" strokeOpacity={0.35} />

      {/* phase ripple */}
      {phase === "fix" && <circle key={`rip-${activeKey}`} cx={C} cy={C} r={40} fill="none" stroke="var(--color-inside)" strokeWidth={3} className="ping" />}
      {phase === "inside" && <circle key={`rin-${round}`} cx={C} cy={C} r={R_IN} fill="none" stroke="var(--color-inside)" strokeWidth={2} strokeOpacity={0.5} />}

      {/* active line */}
      {target && (
        <g key={activeKey}>
          <line x1={C} y1={C} x2={target.x} y2={target.y} stroke={col} strokeWidth={4} strokeLinecap="round" pathLength={1} className="draw"
            strokeDasharray={active?.carry === "not-at-all" ? undefined : undefined} />
          <circle cx={target.x} cy={target.y} r={26} fill="none" stroke={col} strokeWidth={3} className="ping" style={{ ["--d" as string]: "500ms" }} />
        </g>
      )}

      {INSIDE.map((a, i) => {
        const p = posIn(i);
        const r = reacted.get(a.id);
        const here = inRoom.includes(a.id);
        const fill = r ? reactionColor(r) : here ? "var(--color-inside)" : "var(--color-paper)";
        const isActive = active?.who === a.id;
        return (
          <g key={a.id}>
            <circle cx={p.x} cy={p.y} r={isActive ? 24 : 19} fill={fill} stroke={r ? reactionColor(r) : "var(--color-inside)"} strokeWidth={2.5}
              strokeDasharray={here || r ? undefined : "4 4"} style={{ transition: "fill 400ms, r 300ms" }} />
            <text x={p.x} y={p.y + (p.y > C ? 50 : -32)} textAnchor="middle" fontSize={23} fontWeight={650} fill={here || r ? "var(--color-inside)" : "var(--color-ash-500)"} style={{ fontStretch: "75%" }}>{a.short}</text>
          </g>
        );
      })}

      {OUTSIDE.map((a, i) => {
        const p = posOut(i);
        const r = reacted.get(a.id);
        const isActive = active?.who === a.id;
        const s = isActive ? 26 : 20;
        return (
          <g key={a.id}>
            <rect x={p.x - s / 2} y={p.y - s / 2} width={s} height={s} fill={r ? reactionColor(r) : "var(--color-card)"} stroke={r ? reactionColor(r) : "var(--color-ink)"} strokeWidth={2.5} style={{ transition: "fill 400ms" }} />
            <text x={p.x} y={p.y + (p.y > C ? 40 : -24)} textAnchor="middle" fontSize={23} fontWeight={560} fill="var(--color-ink)" style={{ fontStretch: "78%" }}>{a.short}</text>
          </g>
        );
      })}

      <circle cx={C} cy={C} r={40} fill="var(--color-ink)" />
      <text x={C} y={C - 2} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--color-paper)" style={{ fontStretch: "70%", letterSpacing: "0.04em" }}>{round === 0 ? "MOVE" : "FIX"}</text>
      <text x={C} y={C + 22} textAnchor="middle" className="svg-label" fontSize={15} fill="var(--color-paper)" opacity={0.75}>{round === 0 ? "" : `round ${round}`}</text>
    </svg>
  );
}
