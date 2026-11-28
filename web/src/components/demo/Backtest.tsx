"use client";
import { Fragment, useState } from "react";
import { BACKTEST, BACKTEST_MATCHED, BACKTEST_REACTIONS, BACKTEST_ROUNDS } from "@/lib/backtest";
import { actor, type ActorId, type RecordId } from "@/lib/vireon";
import { DocIcon, SrcIcon, nm } from "./Records";

/** Plain names for the three replayed events. */
const EVENT: Record<number, string> = { 1: "US tariff", 2: "Customers ask for a deal", 3: "The plant" };

/**
 * Why believe the twist: the same cast replayed the last few weeks from the records
 * before each event, and is scored against what really happened. Opens to show each
 * reaction, predicted against actual.
 */
export function Proof({ onOpen }: { onOpen: (id: ActorId, rec?: RecordId) => void }) {
  const [open, setOpen] = useState(false);
  const total = BACKTEST_REACTIONS.length;
  const recOf = (round: number, who: ActorId) => BACKTEST_ROUNDS.find((r) => r.n === round)?.items.find((it) => it.who === who)?.rec;

  return (
    <div>
      <div className="flex items-end gap-14">
        <p className="flex shrink-0 items-baseline gap-3">
          <span className="figure text-[6rem] leading-[0.8]">{BACKTEST_MATCHED}<span className="text-ash-300"> of </span>{total}</span>
          <span className="label text-ash-700">real reactions<br />matched</span>
        </p>
        <div className="flex gap-8 pb-1">
          {BACKTEST_ROUNDS.map((r) => (
            <div key={r.n}>
              <ol className="flex gap-1.5" aria-label={EVENT[r.n]}>
                {BACKTEST_REACTIONS.filter((x) => x.round === r.n).map((x) => (
                  <li key={x.who} tabIndex={0} title={x.label}
                    className={`flex h-10 w-10 items-center justify-center text-xl font-bold ${x.hit ? "bg-settle text-paper" : "border-[3px] border-break text-break"}`}>
                    <span aria-hidden>{x.hit ? "✓" : "✕"}</span>
                    <span className="sr-only">{x.hit ? "Matched: " : "Missed: "}{x.label}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-[14px] text-ash-500">{EVENT[r.n]}</p>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-6 text-[17px] text-ash-700">Each person saw only the {BACKTEST.recordsTo}.</p>

      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-6 flex items-center gap-2 text-[16px] font-semibold hover:text-inside">
        <DocIcon origin="internal" />Predicted vs actual {open ? "▴" : "▾"}
      </button>
      {open && (
        <table className="log-in mt-4 w-full text-left">
          <thead>
            <tr className="text-[14px] text-ash-500">
              <th className="pb-2 font-normal">Who</th>
              <th className="pb-2 font-normal">Predicted</th>
              <th className="pb-2 font-normal">Actual</th>
              <th className="pb-2 font-normal"><span className="sr-only">Match</span></th>
            </tr>
          </thead>
          <tbody>
            {BACKTEST_ROUNDS.map((r) => (
              <Fragment key={r.n}>
                <tr><td colSpan={4} className="pt-5 pb-1 text-[13px] font-semibold tracking-wide text-ash-500 uppercase">{EVENT[r.n]}</td></tr>
                {BACKTEST_REACTIONS.filter((x) => x.round === r.n).map((x) => {
                  const rec = recOf(x.round, x.who);
                  return (
                    <tr key={`${r.n}${x.who}`} className="border-t border-line text-[17px]">
                      <td className="py-2.5 pr-4">
                        <button onClick={() => onOpen(x.who, rec)} className={`font-semibold hover:underline ${actor(x.who).side === "inside" ? "text-inside" : "text-ash-700"}`}>{nm(x.who)}</button>
                      </td>
                      <td className="py-2.5 pr-4">{x.predicted}</td>
                      <td className="py-2.5 pr-4">
                        {x.actual}
                        {rec && <span className="ml-1.5 inline-flex"><SrcIcon rec={rec} onOpen={(rc) => onOpen(x.who, rc)} /></span>}
                      </td>
                      <td className={`py-2.5 text-right text-[20px] font-bold ${x.hit ? "text-settle" : "text-break"}`}>{x.hit ? "✓" : "✕"}</td>
                    </tr>
                  );
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
