"use client";
import { actor, type ActorId, type Carry, type Reaction } from "@/lib/vireon";
import { GROUPS, Tip, nm } from "./Records";

export const CARRY_COLOR: Record<Carry, string> = {
  "on-time": "var(--color-settle)",
  late: "var(--color-maybe)",
  partly: "var(--color-maybe)",
  "not-at-all": "var(--color-ash-500)",
  opposite: "var(--color-break)",
};
export const TONE_COLOR = { calm: "var(--color-ink)", ask: "var(--color-maybe)", angry: "var(--color-break)" } as const;
export const reactionColor = (r: Reaction) => (r.carry ? CARRY_COLOR[r.carry] : TONE_COLOR[r.tone ?? "calm"]);

/** Everyone in the rehearsal as dots, grouped inside and outside. Lights up who reacts this round; hover for a name, click for the profile. */
export function Roster({ now, earlier, active, onOpen }: {
  now: Map<ActorId, Reaction>;
  earlier: Set<ActorId>;
  active: ActorId | null;
  onOpen: (id: ActorId) => void;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      {GROUPS.map((g, gi) => (
        <div key={g.label} className={gi === 4 ? "mt-4 border-t border-line pt-5" : ""}>
          <div className="flex items-center gap-3">
            <ul className="flex w-[10rem] shrink-0 gap-3">
              {g.ids.map((id) => {
                const a = actor(id);
                const r = now.get(id);
                const on = active === id;
                return (
                  <li key={id}>
                    <button type="button" data-cast-id={id} onClick={() => onOpen(id)} aria-label={`${nm(id)}: ${a.records.length} records`}
                      className={`group relative block h-7 w-7 rounded-full transition-all duration-300 ${on ? "animate-pulse-dot" : ""}`}
                      style={on ? { background: "var(--color-inside)" } : r ? { background: reactionColor(r), boxShadow: "0 0 0 2.5px var(--color-card), 0 0 0 4px " + reactionColor(r) } : earlier.has(id) ? { background: "var(--color-ash-300)" } : { border: `2px solid ${g.inside ? "var(--color-inside)" : "var(--color-ash-300)"}`, opacity: 0.55 }}>
                      <Tip><span className="font-semibold">{nm(id)}</span><span className="opacity-60"> · {a.records.length} records</span></Tip>
                    </button>
                  </li>
                );
              })}
            </ul>
            <span className={`text-[14px] ${g.ids.some((id) => now.has(id) || active === id) ? "text-ink" : g.inside ? "text-inside/70" : "text-ash-500"}`}>{g.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
