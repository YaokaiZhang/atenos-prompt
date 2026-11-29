"use client";
import { Fragment, useState, type ReactNode } from "react";
import { LESSONS, PENDING, TESTS, reactionsOf, scoreOf, type Lesson, type TestNo } from "@/lib/backtest";
import { actor, type ActorId, type RecordId } from "@/lib/vireon";
import { DocIcon, SrcIcon, nm } from "./Records";

type Open = (id: ActorId, rec?: RecordId) => void;

const windowOf = (n: TestNo) => TESTS.find((t) => t.n === n)!.window;

/**
 * Why believe the twist: three tests on the past. Each gave only the records up to a
 * date, predicted the months after, and was scored on what really happened. Each miss
 * became a lesson for the next test; the last two shape today's forecast.
 */
export function Proof({ onOpen }: { onOpen: Open }) {
  const [allLessons, setAllLessons] = useState(false);
  const [table, setTable] = useState(false);
  const shown = LESSONS.filter((l) => l.show);
  const more = LESSONS.filter((l) => !l.show);

  return (
    <div>
      {/* the scores, rising */}
      <ol className="max-w-[1000px]">
        {TESTS.map((t, ti) => {
          const s = scoreOf(t.n);
          return (
            <li key={t.n} className="grid grid-cols-[280px_1fr_auto] items-center gap-8 border-t border-line py-5 first:border-t-0">
              <p className="text-[17px] leading-snug">
                Records up to <span className="font-semibold">{t.recordsTo}</span>
                <span className="block text-ash-500">predicting {t.window}</span>
              </p>
              <ol className="flex gap-1.5" aria-label={`${s.hit} of ${s.total} matched`}>
                {reactionsOf(t.n).map((x) => (
                  <li key={x.label} tabIndex={0} title={x.label}
                    className={`flex h-10 w-10 items-center justify-center text-xl font-bold ${x.hit ? "bg-settle text-paper" : "border-[3px] border-break text-break"}`}>
                    <span aria-hidden>{x.hit ? "✓" : "✕"}</span>
                    <span className="sr-only">{x.hit ? "Matched: " : "Missed: "}{x.label}</span>
                  </li>
                ))}
              </ol>
              <p className="flex items-baseline gap-3">
                <span className="text-[15px] text-ash-500">{s.hit} of {s.total}</span>
                <span className={`figure w-[4.2ch] text-right text-[3.2rem] leading-[0.85] ${ti === TESTS.length - 1 ? "text-inside" : ""}`}>{s.pct}%</span>
              </p>
            </li>
          );
        })}
      </ol>

      {/* what each miss taught it */}
      <h3 className="mt-16 text-[1.4rem] font-semibold tracking-tight">Each miss became a lesson</h3>
      <div className="mt-5 grid grid-cols-[1fr_1.15fr_1fr] gap-x-10 text-[14px] text-ash-500">
        <span>Wrong call</span><span>Lesson</span><span>Next time</span>
      </div>
      <ul className="mt-2">
        {shown.map((l) => <LessonRow key={l.id} l={l} />)}
      </ul>
      <Toggle open={allLessons} onClick={() => setAllLessons((v) => !v)}>{more.length} more lessons</Toggle>
      {allLessons && <ul className="log-in mt-3">{more.map((l) => <LessonRow key={l.id} l={l} />)}</ul>}

      {/* today's forecast, not scored yet */}
      <h3 className="mt-16 text-[1.4rem] font-semibold tracking-tight">Waiting to be scored</h3>
      <ul className="mt-5 grid max-w-[1100px] grid-cols-3 gap-5">
        {PENDING.map((p) => (
          <li key={p.date} className="border-l-[3px] border-maybe bg-mist px-5 py-4">
            <p className="figure text-[2rem] leading-none">{p.date}</p>
            <button onClick={() => onOpen(p.who, p.rec)} className={`mt-3 text-[15px] font-semibold hover:underline ${actor(p.who).side === "inside" ? "text-inside" : "text-ash-700"}`}>{nm(p.who)}</button>
            <p className="mt-0.5 text-[17px] leading-snug">{p.text}</p>
          </li>
        ))}
      </ul>

      {/* every prediction, predicted against actual */}
      <div className="mt-12">
        <Toggle open={table} onClick={() => setTable((v) => !v)} icon>Predicted vs actual</Toggle>
      </div>
      {table && (
        <table className="log-in mt-4 w-full text-left">
          <thead>
            <tr className="text-[14px] text-ash-500">
              <th className="pb-2 font-normal">Who</th>
              <th className="pb-2 font-normal">Prediction</th>
              <th className="pb-2 font-normal">Predicted</th>
              <th className="pb-2 font-normal">Actual</th>
              <th className="pb-2 font-normal"><span className="sr-only">Match</span></th>
            </tr>
          </thead>
          <tbody>
            {TESTS.map((t) => (
              <Fragment key={t.n}>
                <tr><td colSpan={5} className="pt-6 pb-1 text-[13px] font-semibold tracking-wide text-ash-500 uppercase">Records up to {t.recordsTo} · {t.window}</td></tr>
                {reactionsOf(t.n).map((x) => {
                  const known = actor(x.who).records.includes(x.rec);
                  return (
                    <tr key={x.label} className="border-t border-line text-[16px]">
                      <td className="py-2.5 pr-4 whitespace-nowrap">
                        <button onClick={() => onOpen(x.who)} className={`font-semibold hover:underline ${actor(x.who).side === "inside" ? "text-inside" : "text-ash-700"}`}>{x.whoName ?? nm(x.who)}</button>
                      </td>
                      <td className="py-2.5 pr-4 text-ash-700">{x.label}</td>
                      <td className="py-2.5 pr-4">{x.predicted}</td>
                      <td className="py-2.5 pr-4">
                        {x.actual}
                        <span className="ml-1.5 inline-flex"><SrcIcon rec={x.rec} onOpen={known ? (rc) => onOpen(x.who, rc) : undefined} /></span>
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

const RESULT = {
  fixed: { mark: "✓", word: "Fixed", cls: "text-settle" },
  failed: { mark: "✕", word: "Still missed", cls: "text-break" },
  waiting: { mark: "◷", word: "Waiting", cls: "text-maybe" },
};

function LessonRow({ l }: { l: Lesson }) {
  const r = RESULT[l.next.result];
  return (
    <li className="grid grid-cols-[1fr_1.15fr_1fr] gap-x-10 border-t border-line py-5">
      <div>
        <p className="text-[13px] text-ash-500">{windowOf(l.from)}</p>
        <p className="mt-1 text-[17px] leading-snug text-ash-700"><span className="mr-1.5 font-bold text-break">✕</span>{l.miss}</p>
      </div>
      <p className="self-center text-[19px] leading-snug font-semibold">{l.text}</p>
      <div>
        <p className="text-[13px] text-ash-500">{l.next.when === "today" ? "Today’s forecast" : windowOf(l.next.when)}</p>
        <p className="mt-1 text-[17px] leading-snug">
          <span className={`mr-1.5 font-bold ${r.cls}`}>{r.mark} {r.word}:</span>{l.next.label}
        </p>
        {l.next.note && <p className="mt-1 text-[14px] text-ash-500">{l.next.note}</p>}
      </div>
    </li>
  );
}

function Toggle({ open, onClick, icon, children }: { open: boolean; onClick: () => void; icon?: boolean; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-expanded={open} className="mt-4 flex items-center gap-2 text-[16px] font-semibold hover:text-inside">
      {icon && <DocIcon origin="internal" />}{children} {open ? "▴" : "▾"}
    </button>
  );
}
