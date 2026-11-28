"use client";
import type { OptionKey } from "@/lib/vireon";
import { OPT, optTitle } from "./Records";

export type RankTone = "break" | "settle" | "ash";
const NOTE = { break: "text-break", settle: "text-settle", ash: "text-ash-500" } as const;

/**
 * The options as a ranked list. Rows slide to their new place when `order` changes,
 * and show how far they moved against `base` (the on-paper order).
 */
export function RankList({ order, base, note, dark = false, row = 84, highlight }: {
  order: OptionKey[];
  base: OptionKey[];
  note?: { k: OptionKey; text: string; tone: RankTone };
  dark?: boolean;
  row?: number;
  /** Colour for the highlighted option's tile. */
  highlight?: { k: OptionKey; tone: "break" | "settle" | "ink" };
}) {
  const keys = (["A", "B", "C"] as OptionKey[]).filter((k) => order.includes(k));
  const tile = { break: "bg-break text-paper", settle: "bg-settle text-paper", ink: dark ? "bg-paper text-ink" : "bg-ink text-paper" };
  return (
    <div className="relative" style={{ height: row * keys.length }}>
      {keys.map((k) => {
        const rank = order.indexOf(k);
        const d = base.includes(k) ? rank - base.indexOf(k) : 0;
        const hl = highlight?.k === k ? tile[highlight.tone] : rank === 0 ? tile.ink : dark ? "bg-white/10 text-paper" : "bg-mist";
        return (
          <div key={k} title={optTitle(k)} className={`absolute right-0 left-0 flex items-center gap-6 border-b ${dark ? "border-white/15" : "border-line"}`}
            style={{ top: rank * row, height: row, transition: "top 1100ms cubic-bezier(0.65,0,0.35,1)" }}>
            <span className={`figure w-8 text-4xl ${rank === 0 ? (dark ? "text-paper" : "text-ink") : dark ? "text-white/35" : "text-ash-300"}`}>{rank + 1}</span>
            <span className={`figure flex h-12 w-12 shrink-0 items-center justify-center text-2xl transition-colors duration-700 ${hl}`}>{k}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[1.4rem] leading-tight font-semibold">{OPT[k]}</span>
              {note?.k === k && <span key={note.text} className={`log-in block text-[17px] ${dark && note.tone === "break" ? "text-[#ff8a6b]" : NOTE[note.tone]}`}>{note.text}</span>}
            </span>
            {d !== 0 && (!highlight || highlight.k === k) && <span key={`d${d}`} className={`log-in figure text-[24px] ${d > 0 ? (dark ? "text-[#ff8a6b]" : "text-break") : "text-settle"}`}>{d > 0 ? `▼${d}` : `▲${-d}`}</span>}
          </div>
        );
      })}
    </div>
  );
}
