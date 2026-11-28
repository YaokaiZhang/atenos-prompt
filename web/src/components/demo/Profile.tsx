"use client";
import { useEffect, useRef, useState } from "react";
import { RECORDS, actor, type ActorId, type RecordId } from "@/lib/vireon";
import { ASK_QUESTIONS, answersFor, matchQuestion, type Answer } from "@/lib/ask";
import { Working } from "@/lib/stream";
import { DocIcon, PROPER, SrcIcon, groupOf, nm, recName } from "./Records";

type Turn = { q: string; a: Answer | null; reading?: string; pending: boolean };

/** A person's panel: who they are, the records they were learned from, and a box to question them. */
export function Profile({ id, rec, onClose }: { id: ActorId; rec?: RecordId; onClose: () => void }) {
  const a = actor(id);
  const ref = useRef<HTMLDivElement>(null);
  const recs = a.records.concat(a.learned.map((l) => l.rec).filter((r): r is RecordId => !!r && !a.records.includes(r)));
  const [openRec, setOpenRec] = useState<RecordId | undefined>(rec);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => { setOpenRec(rec); setTurns([]); setDraft(""); }, [rec, id]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  useEffect(() => {
    if (!rec) { ref.current?.scrollTo({ top: 0 }); return; }
    ref.current?.querySelector<HTMLElement>(`[data-rec="${rec}"]`)?.scrollIntoView({ block: "center" });
  }, [rec, id]);

  const ask = (q: string, i: number | null) => {
    const answers = answersFor(id);
    const ans: Answer = i === null ? { text: "I answer from my records only. Try one of these.", guess: undefined } : answers[i];
    const reading = ans.rec ? `reading ${recName(ans.rec)}` : "checking records";
    const n = turns.length;
    setTurns((t) => [...t, { q, a: null, reading, pending: true }]);
    // a short, uneven think: longer answers take a little longer
    const ms = 700 + Math.min(900, ans.text.length * 9);
    timers.current.push(setTimeout(() => {
      setTurns((t) => t.map((x, j) => (j === n ? { ...x, a: ans, pending: false } : x)));
      ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
    }, ms));
  };
  const busy = turns.some((t) => t.pending);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={nm(id)}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/25" />
      <div ref={ref} className="drawer-in absolute top-0 right-0 h-full w-[580px] max-w-full overflow-y-auto bg-card shadow-[-24px_0_60px_-30px_rgba(17,22,29,0.5)]">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 bg-card px-8 pt-7 pb-4">
          <div>
            <p className={`text-[14px] ${a.side === "inside" ? "text-inside" : "text-ash-500"}`}>{groupOf(id)}</p>
            <p className="mt-0.5 text-[1.75rem] leading-tight font-semibold">{nm(id)}</p>
            {PROPER[id] && <p className="text-[14px] text-ash-500">{PROPER[id]}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="px-2 text-2xl leading-none text-ash-500 hover:text-ink">×</button>
        </div>

        <div className="px-8 pb-10">
          <p className="flex items-center gap-2 text-[14px] text-ash-500">
            <DocIcon origin="internal" />Learned from {recs.length} {recs.length === 1 ? "record" : "records"}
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

          <div className="mt-10 border-t border-line pt-5">
            <p className="text-[14px] font-semibold text-ash-700">Ask</p>
            <ul className="mt-4 flex flex-col gap-5" aria-live="polite">
              {turns.map((t, i) => (
                <li key={i}>
                  <p className="ml-auto w-fit max-w-[80%] rounded-lg bg-mist px-4 py-2 text-[16px]">{t.q}</p>
                  <div className="mt-3">
                    {t.pending || !t.a ? <Working text={`${nm(id)} · ${t.reading}`} /> : (
                      <p className="log-in text-[19px] leading-snug">
                        {t.a.text}
                        {(t.a.rec || t.a.guess) && <span className="ml-2 inline-flex"><SrcIcon rec={t.a.rec} ev={t.a.guess ? { kind: "guess", text: t.a.guess } : undefined} onOpen={(r) => setOpenRec(r)} /></span>}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              {ASK_QUESTIONS.map((q, i) => (
                <button key={q} type="button" disabled={busy} onClick={() => ask(q, i)}
                  className="rounded-full border border-line px-3.5 py-1.5 text-[15px] hover:border-inside hover:text-inside disabled:opacity-40">{q}</button>
              ))}
            </div>
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); const q = draft.trim(); if (!q || busy) return; setDraft(""); ask(q, matchQuestion(q)); }}>
              <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask a question" aria-label={`Ask ${nm(id)} a question`}
                className="min-w-0 flex-1 border border-line bg-paper px-3 py-2 text-[16px] outline-none focus:border-inside" />
              <button type="submit" disabled={busy || !draft.trim()} className="bg-ink px-4 text-[15px] font-semibold text-paper disabled:opacity-30">Ask</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
