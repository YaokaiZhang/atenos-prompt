"use client";
import { Fragment, useState } from "react";
import { BACKTEST_EVENTS as EVENT, BACKTEST_MATCHED, BACKTEST_REACTIONS, BACKTEST_ROUNDS } from "@/lib/backtest";
import { actor, type ActorId, type RecordId } from "@/lib/vireon";
import { DocIcon, SrcIcon, nm } from "./Records";


/**
 * Why believe the twist: the same cast replayed the last few weeks from the records
 * before each event, and is scored against what really happened. Opens to show each
 * reaction, predicted against actual.
 */
export function Proof({ onOpen }: { onOpen: (id: ActorId, rec?: RecordId) => void }) {
  const [open, setOpen] = useState(false);
  const total = BACKTEST_REACTIONS.length;

  return (
    <div>
      <div className="flex items-end gap-14">
        <p className="flex shrink-0 items-baseline gap-3">
          <span className="figure text-[6rem] leading-[0.8]">{BACKTEST_MATCHED}<span className="text-ash-300"> of </span>{total}</span>
          <span className="label text-ash-700">real reactions<br />matched</span>
        </p>
        <div className="flex gap-8 pb-1">
          {BACKTEST_ROUNDS.map((n) => (
            <div key={n}>
              <ol className="flex gap-1.5" aria-label={EVENT[n]}>
                {BACKTEST_REACTIONS.filter((x) => x.round === n).map((x) => (
                  <li key={x.label} tabIndex={0} title={x.label}
                    className={`flex h-10 w-10 items-center justify-center text-xl font-bold ${x.hit ? "bg-settle text-paper" : "border-[3px] border-break text-break"}`}>
                    <span aria-hidden>{x.hit ? "✓" : "✕"}</span>
                    <span className="sr-only">{x.hit ? "Matched: " : "Missed: "}{x.label}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-[14px] text-ash-500">{EVENT[n]}</p>
            </div>
          ))}
        </div>
      </div>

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
            {BACKTEST_ROUNDS.map((n) => (
              <Fragment key={n}>
                <tr><td colSpan={4} className="pt-5 pb-1 text-[13px] font-semibold tracking-wide text-ash-500 uppercase">{EVENT[n]}</td></tr>
                {BACKTEST_REACTIONS.filter((x) => x.round === n).map((x) => {
                  const rec = x.rec;
                  return (
                    <tr key={`${n}${x.who}${x.label}`} className="border-t border-line text-[17px]">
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
