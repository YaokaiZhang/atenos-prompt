"use client";
import { useEffect, useRef, useState } from "react";
import { RECORDS, ROUNDS, actor, type ActorId, type RecordId } from "@/lib/vireon";
import { DocIcon, GuessChip, groupOf, nm, recName } from "./Records";

/** A person's profile: what they learned, from which records (with the quoted lines), and their answers. */
export function Profile({ id, rec, onClose, onRound }: { id: ActorId; rec?: RecordId; onClose: () => void; onRound?: (i: number) => void }) {
  const a = actor(id);
  const ref = useRef<HTMLDivElement>(null);
  const recs = a.records.concat(a.learned.map((l) => l.rec).filter((r): r is RecordId => !!r && !a.records.includes(r)));
  const [openRec, setOpenRec] = useState<RecordId | undefined>(rec ?? recs[0]);
  useEffect(() => setOpenRec(rec ?? recs[0]), [rec, id]); // eslint-disable-line react-hooks/exhaustive-deps
  const answers = ROUNDS.flatMap((r, i) => r.items.filter((it) => it.who === id).map((it) => ({ i, r, it })));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  useEffect(() => {
    if (!rec) { ref.current?.scrollTo({ top: 0 }); return; }
    ref.current?.querySelector<HTMLElement>(`[data-rec="${rec}"]`)?.scrollIntoView({ block: "center" });
  }, [rec, id]);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`${nm(id)}: records`}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/25" />
      <div ref={ref} className="drawer-in absolute top-0 right-0 h-full w-[560px] max-w-full overflow-y-auto bg-card shadow-[-24px_0_60px_-30px_rgba(17,22,29,0.5)]">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 bg-card px-8 pt-7 pb-4">
          <div>
            <p className={`text-[14px] ${a.side === "inside" ? "text-inside" : "text-ash-500"}`}>{groupOf(id)}</p>
            <p className="mt-0.5 text-[1.75rem] leading-tight font-semibold">{nm(id)}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="px-2 text-2xl leading-none text-ash-500 hover:text-ink">×</button>
        </div>

        <div className="px-8 pb-10">
          <ul className="flex flex-col gap-2">
            {a.learned.slice(0, 2).map((l) => (
              <li key={l.text} className="text-[18px] leading-snug">
                {l.text} {l.kind === "guess" && <GuessChip />}
              </li>
            ))}
          </ul>

          <p className="mt-8 flex items-center gap-2 text-[14px] text-ash-500">
            <DocIcon origin="internal" />{recs.length} {recs.length === 1 ? "record" : "records"}
          </p>
          <ul className="mt-2 flex flex-col">
            {recs.map((r) => {
              const d = RECORDS[r];
              const on = r === openRec;
              return (
                <li key={r} data-rec={r} className={`scroll-my-24 border-t border-line ${on ? "-mx-3 rounded bg-inside-soft px-3" : ""}`} title={d.file}>
                  <button type="button" onClick={() => setOpenRec(on ? undefined : r)} aria-expanded={on} className="flex w-full items-baseline justify-between gap-3 py-3 text-left">
                    <span className="flex items-center gap-2 text-[16px] font-semibold"><DocIcon origin={d.origin} />{recName(r)}</span>
                    <span className="shrink-0 text-[13px] text-ash-500">{d.date}</span>
                  </button>
                  {on && <p className="-mt-1 pb-3 text-[15px] leading-snug text-ash-700">&ldquo;{d.excerpt}&rdquo;</p>}
                </li>
              );
            })}
          </ul>

          {answers.length > 0 && (
            <>
              <p className="mt-8 text-[14px] text-ash-500">Rounds</p>
              <ul className="mt-2 flex flex-col">
                {answers.map(({ i, r, it }) => (
                  <li key={i + it.text} className="flex items-baseline gap-3 border-t border-line py-2.5">
                    <button type="button" onClick={() => onRound?.(i)} aria-label={`Round ${r.n}`} className="figure w-8 shrink-0 text-left text-[20px] text-ash-300 hover:text-inside">{r.n}</button>
                    <p className="text-[16px] leading-snug">{it.text}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
