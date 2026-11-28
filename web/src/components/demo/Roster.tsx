"use client";
import { CAST, type ActorId, type Carry, type EvidenceKind, type Reaction } from "@/lib/vireon";

export const CARRY_COLOR: Record<Carry, string> = {
  "on-time": "var(--color-settle)",
  late: "var(--color-maybe)",
  partly: "var(--color-maybe)",
  "not-at-all": "var(--color-ash-500)",
  opposite: "var(--color-break)",
};
export const TONE_COLOR = { calm: "var(--color-ink)", ask: "var(--color-maybe)", angry: "var(--color-break)" } as const;
export const reactionColor = (r: Reaction) => (r.carry ? CARRY_COLOR[r.carry] : TONE_COLOR[r.tone ?? "calm"]);

const PIP: Record<EvidenceKind, string> = {
  measured: "bg-ink",
  contract: "border-[1.5px] border-inside",
  rule: "bg-inside",
  past: "bg-ash-300",
  guess: "border-[1.5px] border-dashed border-maybe bg-maybe-soft",
};

/** One small square per thing the agent learned, shaded by how solid the record is. */
export function Pips({ kinds }: { kinds: EvidenceKind[] }) {
  return (
    <span className="flex gap-[3px]" aria-hidden>
      {kinds.map((k, i) => <span key={i} className={`h-2.5 w-2.5 ${PIP[k]}`} />)}
    </span>
  );
}

/**
 * The cast: every agent in the run, inside Vireon and outside, each with the
 * number of records it was built from. It lights up as each party reacts.
 */
export function Roster({ now, earlier, active, onOpen }: {
  /** Reactions shown so far in this round. */
  now: Map<ActorId, Reaction>;
  /** Agents that reacted in an earlier round. */
  earlier: Set<ActorId>;
  /** The agent writing right now. */
  active: ActorId | null;
  onOpen: (id: ActorId) => void;
}) {
  const groups = [
    { key: "inside", label: "Inside Vireon", list: CAST.filter((a) => a.side === "inside") },
    { key: "outside", label: "Outside", list: CAST.filter((a) => a.side === "outside") },
  ] as const;
  return (
    <div>
      <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
        <p className="text-lg font-semibold">Cast · {CAST.length} agents</p>
        <p className="font-mono text-[13px] text-ash-500">records</p>
      </div>
      {groups.map((g) => (
        <div key={g.key} className="mt-3">
          <p className={`mb-1 font-mono text-[13px] tracking-wide uppercase ${g.key === "inside" ? "text-inside" : "text-ash-700"}`}>{g.label} · {g.list.length}</p>
          <ul>
            {g.list.map((a) => {
              const r = now.get(a.id);
              const on = active === a.id;
              const col = r ? reactionColor(r) : undefined;
              return (
                <li key={a.id}>
                  <button type="button" onClick={() => onOpen(a.id)}
                    className={`group grid w-full grid-cols-[12px_minmax(0,1fr)_auto_1.8rem] items-center gap-x-2.5 border-l-[3px] py-[4px] pr-1 pl-2 text-left transition-colors duration-300 ${on ? "border-inside bg-inside-soft" : r ? "border-transparent bg-mist/70" : "border-transparent hover:bg-mist"}`}>
                    <span aria-hidden className={`h-2.5 w-2.5 rounded-full transition-colors duration-300 ${on ? "animate-pulse-dot bg-inside" : ""}`}
                      style={on ? undefined : r ? { background: col } : earlier.has(a.id) ? { border: "2px solid var(--color-ash-500)" } : { border: "1.5px solid var(--color-line)" }} />
                    <span className="flex min-w-0 items-baseline gap-2">
                      <span className={`shrink-0 text-[15.5px] leading-tight font-semibold ${a.side === "inside" ? "text-inside" : "text-ink"}`}>{a.name}</span>
                      <span className="truncate text-[13px] leading-tight text-ash-500">{a.kind}</span>
                    </span>
                    <Pips kinds={a.learned.map((l) => l.kind)} />
                    <span className="text-right font-mono text-[14px] text-ash-700 group-hover:text-inside">{a.records.length}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-2 text-[13.5px] text-ash-700">
        <span className="flex items-center gap-1.5"><Pips kinds={["measured"]} />measured</span>
        <span className="flex items-center gap-1.5"><Pips kinds={["contract"]} />contract</span>
        <span className="flex items-center gap-1.5"><Pips kinds={["rule"]} />rule</span>
        <span className="flex items-center gap-1.5"><Pips kinds={["past"]} />past case</span>
        <span className="flex items-center gap-1.5"><Pips kinds={["guess"]} />guess</span>
      </div>
    </div>
  );
}
