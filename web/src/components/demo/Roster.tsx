"use client";
import { actor, type ActorId, type Carry, type Reaction } from "@/lib/vireon";
import { GROUPS, nm } from "./Records";

export const CARRY_COLOR: Record<Carry, string> = {
  "on-time": "var(--color-settle)",
  late: "var(--color-maybe)",
  partly: "var(--color-maybe)",
  "not-at-all": "var(--color-ash-500)",
  opposite: "var(--color-break)",
};
export const TONE_COLOR = { calm: "var(--color-ink)", ask: "var(--color-maybe)", angry: "var(--color-break)" } as const;
export const reactionColor = (r: Reaction) => (r.carry ? CARRY_COLOR[r.carry] : TONE_COLOR[r.tone ?? "calm"]);

/** Everyone in the rehearsal, by type, with how many records each was learned from. Lights up as people react. */
export function Roster({ now, earlier, active, onOpen }: {
  now: Map<ActorId, Reaction>;
  earlier: Set<ActorId>;
  active: ActorId | null;
  onOpen: (id: ActorId) => void;
}) {
  return (
    <div>
      <p className="flex items-baseline justify-between text-[15px] text-ash-500">
        <span className="font-semibold text-ink">Who&rsquo;s in it</span>
        <span>records</span>
      </p>
      <div className="mt-3 flex flex-col gap-3">
        {GROUPS.map((g, gi) => (
          <div key={g.label} className={`grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-2 ${gi === 4 ? "border-t border-line pt-3" : ""}`}>
            <p className={`pt-[3px] text-[13px] ${g.inside ? "text-inside" : "text-ash-500"}`}>{g.label}</p>
            <ul>
              {g.ids.map((id) => {
                const a = actor(id);
                const r = now.get(id);
                const on = active === id;
                return (
                  <li key={id}>
                    <button type="button" onClick={() => onOpen(id)} title={`Open ${nm(id)}`}
                      className={`group flex w-full items-center gap-2 rounded px-1.5 py-[3px] text-left transition-colors duration-300 ${on ? "bg-inside-soft" : r ? "bg-mist" : "hover:bg-mist"}`}>
                      <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full transition-colors duration-300 ${on ? "animate-pulse-dot bg-inside" : ""}`}
                        style={on ? undefined : r ? { background: reactionColor(r) } : earlier.has(id) ? { background: "var(--color-ash-300)" } : { border: "1.5px solid var(--color-line)" }} />
                      <span className={`min-w-0 flex-1 truncate text-[15px] leading-tight ${r || on ? "font-semibold" : ""}`}>{nm(id)}</span>
                      <span className="flex items-center gap-1 text-[12.5px] text-ash-500 group-hover:text-inside">
                        <svg viewBox="0 0 12 14" className="h-3 w-2.5" aria-hidden><path d="M1 1h7l3 3v9H1z" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
                        {a.records.length}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
