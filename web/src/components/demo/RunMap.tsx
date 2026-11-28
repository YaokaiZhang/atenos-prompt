"use client";
import { CAST, ROUNDS, type ActorId } from "@/lib/vireon";
import { reactionColor } from "./Roster";

/**
 * The whole run on one grid: the cast down the side, the rounds across the
 * calendar. A dot is a reaction; a line links a reaction to the one that set it
 * off, inside the round or from an earlier one. Columns fill in as rounds are played.
 */
const LABEL = 250, ROW = 25, HEAD = 44, W = 1360;
const COL = (W - LABEL) / ROUNDS.length;
const rowOf = (id: ActorId) => CAST.findIndex((a) => a.id === id);
const x = (ri: number) => LABEL + COL * ri + COL / 2;
const y = (id: ActorId) => HEAD + rowOf(id) * ROW + ROW / 2;
const inCast = (id?: ActorId) => !!id && rowOf(id) >= 0;

export function RunMap({ shown, onRound, current }: { shown: Set<number>; onRound: (i: number) => void; current: number }) {
  const H = HEAD + CAST.length * ROW + 8;
  const insideRows = CAST.filter((a) => a.side === "inside").length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Run map: who reacted in each round, and what set them off">
      {/* inside band */}
      <rect x={0} y={HEAD} width={W} height={insideRows * ROW} fill="var(--color-inside-soft)" opacity={0.45} />
      <line x1={0} x2={W} y1={HEAD + insideRows * ROW} y2={HEAD + insideRows * ROW} stroke="var(--color-ink)" strokeOpacity={0.5} />
      {CAST.map((a, i) => (
        <g key={a.id}>
          {i > 0 && i !== insideRows && <line x1={LABEL - 8} x2={W} y1={HEAD + i * ROW} y2={HEAD + i * ROW} stroke="var(--color-line)" strokeOpacity={0.6} />}
          <text x={8} y={HEAD + i * ROW + ROW / 2 + 5} fontSize={14.5} fontWeight={600} fill={a.side === "inside" ? "var(--color-inside)" : "var(--color-ink)"}>{a.name}</text>
        </g>
      ))}
      {ROUNDS.map((r, ri) => {
        const on = shown.has(ri);
        return (
          <g key={r.n} onClick={() => onRound(ri)} style={{ cursor: "pointer" }}>
            <rect x={LABEL + COL * ri} y={0} width={COL} height={H} fill={ri === current ? "var(--color-ink)" : "transparent"} opacity={ri === current ? 0.05 : 1} />
            <line x1={LABEL + COL * ri} x2={LABEL + COL * ri} y1={0} y2={H} stroke="var(--color-line)" strokeDasharray={r.tag === "rehearsed" && ri === ROUNDS.findIndex((q) => q.tag === "rehearsed") ? "4 4" : undefined} strokeWidth={r.tag === "rehearsed" && ri === ROUNDS.findIndex((q) => q.tag === "rehearsed") ? 2 : 1} />
            <text x={x(ri)} y={17} textAnchor="middle" className="svg-label" fontSize={12} fill="var(--color-ash-700)">{r.n} · {r.date.replace(" 2027", "")}</text>
            <text x={x(ri)} y={35} textAnchor="middle" fontSize={14} fontWeight={650} fill={r.key ? "var(--color-break)" : on ? "var(--color-ink)" : "var(--color-ash-500)"}>{r.tab}</text>
          </g>
        );
      })}
      {/* links: within a round (its chains), and back to an earlier round */}
      {ROUNDS.map((r, ri) => shown.has(ri) && (
        <g key={`l${ri}`} fill="none" strokeWidth={2}>
          {r.chains.flatMap((c, ci) => c.slice(1).map((s, si) => {
            const p = c[si];
            if (p.who === s.who || !inCast(p.who) || !inCast(s.who)) return null;
            return <line key={`${ci}-${si}`} x1={x(ri) - 10 + ci * 20} y1={y(p.who)} x2={x(ri) - 10 + ci * 20} y2={y(s.who)} stroke="var(--color-ash-500)" strokeOpacity={0.55} strokeDasharray={s.guess ? "3 3" : undefined} />;
          }))}
          {r.items.filter((it) => it.from && inCast(it.fromWho) && inCast(it.who) && shown.has(it.from - 1)).map((it) => {
            const x1 = x(it.from! - 1), y1 = y(it.fromWho!), x2 = x(ri), y2 = y(it.who);
            const mx = (x1 + x2) / 2;
            return <path key={it.who + it.text} d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`} stroke="var(--color-break)" strokeOpacity={0.55} />;
          })}
        </g>
      ))}
      {/* chain-only nodes, then reactions */}
      {ROUNDS.map((r, ri) => shown.has(ri) && (
        <g key={`d${ri}`}>
          {r.chains.flatMap((c) => c).filter((s) => inCast(s.who) && !r.items.some((it) => it.who === s.who)).map((s, k) => (
            <circle key={`c${k}`} cx={x(ri)} cy={y(s.who)} r={5} fill="var(--color-paper)" stroke="var(--color-ash-500)" strokeWidth={1.5} strokeDasharray={s.guess ? "2 2" : undefined} />
          ))}
          {r.items.filter((it) => inCast(it.who)).map((it) => (
            <g key={it.who + it.text}>
              <circle cx={x(ri)} cy={y(it.who)} r={8} fill={reactionColor(it)} stroke={it.ev?.kind === "guess" ? "var(--color-maybe)" : "var(--color-paper)"} strokeWidth={2} strokeDasharray={it.ev?.kind === "guess" ? "3 2" : undefined} />
              <title>{`${CAST.find((a) => a.id === it.who)?.name ?? ""}: ${it.text}`}</title>
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}
