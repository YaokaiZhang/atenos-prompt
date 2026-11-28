"use client";
import { useEffect, useRef } from "react";
import { RECORDS, ROUNDS, actor, type ActorId, type RecordId } from "@/lib/vireon";
import { DocIcon, KindTag, ORIGIN_SHORT } from "./Records";

/**
 * An agent's profile, opened from the cast or from a citation: the records it
 * was built from, what it learned from them, and the answers it gave in this run.
 */
export function Profile({ id, rec, onClose, onRound }: { id: ActorId; rec?: RecordId; onClose: () => void; onRound?: (i: number) => void }) {
  const a = actor(id);
  const ref = useRef<HTMLDivElement>(null);
  const recs = a.records.concat(a.learned.map((l) => l.rec).filter((r): r is RecordId => !!r && !a.records.includes(r)));
  const answers = ROUNDS.flatMap((r, i) => r.items.filter((it) => it.who === id).map((it) => ({ i, r, it })));
  const origins = Array.from(new Set(recs.map((r) => RECORDS[r].origin)));
  const thin = a.learned.some((l) => l.kind === "guess") || recs.length < 2;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  useEffect(() => {
    if (!rec) { ref.current?.scrollTo({ top: 0 }); return; }
    const el = ref.current?.querySelector<HTMLElement>(`[data-rec="${rec}"]`);
    el?.scrollIntoView({ block: "center" });
  }, [rec, id]);

  const jump = (r: RecordId) => ref.current?.querySelector<HTMLElement>(`[data-rec="${r}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`${a.name}: records and what it learned`}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/25" />
      <div ref={ref} className="drawer-in absolute top-0 right-0 h-full w-[620px] max-w-full overflow-y-auto border-l-2 border-ink bg-card shadow-[-24px_0_60px_-30px_rgba(17,22,29,0.5)]">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-card px-7 pt-6 pb-4">
          <div>
            <p className={`font-mono text-[13px] tracking-wide uppercase ${a.side === "inside" ? "text-inside" : "text-ash-700"}`}>{a.side === "inside" ? "Inside Vireon" : "Outside"} · {a.kind}</p>
            <p className={`mt-1 text-[1.75rem] leading-tight font-semibold ${a.side === "inside" ? "text-inside" : "text-ink"}`}>{a.name}</p>
            <p className="mt-1 text-[15px] text-ash-700">Built from {recs.length} {recs.length === 1 ? "record" : "records"} · {origins.map((o) => ORIGIN_SHORT[o]).join(", ")}</p>
          </div>
          <button type="button" onClick={onClose} className="border border-ink px-2.5 py-1 font-mono text-[13px] hover:bg-mist">Esc ✕</button>
        </div>

        <div className="px-7 py-5">
          <p className="text-[15px] font-semibold text-ash-700">What it learned</p>
          <ul className="mt-2 flex flex-col gap-2.5">
            {a.learned.map((l) => (
              <li key={l.text} className="flex items-baseline gap-2.5">
                <KindTag kind={l.kind} />
                <span className="text-[17px] leading-snug">
                  {l.text}
                  {l.rec && <button type="button" onClick={() => jump(l.rec!)} className="ml-2 font-mono text-[13px] text-ash-500 underline underline-offset-2 hover:text-inside">source ↓</button>}
                </span>
              </li>
            ))}
          </ul>
          {thin && (
            <p className="mt-3 border border-dashed border-maybe bg-maybe-soft px-3 py-2 text-[15px] text-[#865800]">
              Thin record. Where this agent has nothing to go on, it answers “guess”{a.owner ? <> and the question goes to the {a.owner}</> : null}.
            </p>
          )}

          <p className="mt-7 text-[15px] font-semibold text-ash-700">Records</p>
          <ul className="mt-2 flex flex-col gap-2">
            {recs.map((r) => {
              const d = RECORDS[r];
              const hit = r === rec;
              return (
                <li key={r} data-rec={r} className={`scroll-my-24 border px-3.5 py-2.5 ${hit ? "border-inside bg-inside-soft" : "border-line bg-paper"}`}>
                  <p className="flex items-center gap-2 font-mono text-[13.5px] font-medium text-ink"><DocIcon origin={d.origin} />{d.file}</p>
                  <p className="mt-0.5 font-mono text-[12.5px] text-ash-500">{d.source} · {d.date}</p>
                  <p className="mt-1.5 border-l-2 border-ash-300 pl-2.5 text-[15px] leading-snug text-ash-700">{d.excerpt}</p>
                </li>
              );
            })}
          </ul>

          {answers.length > 0 && (
            <>
              <p className="mt-7 text-[15px] font-semibold text-ash-700">Its answers in this run</p>
              <ul className="mt-2 flex flex-col">
                {answers.map(({ i, r, it }) => (
                  <li key={i + it.text} className="grid grid-cols-[5.5rem_1fr] gap-3 border-t border-line py-2">
                    <button type="button" onClick={() => onRound?.(i)} className="text-left font-mono text-[13px] text-ash-500 underline-offset-2 hover:text-inside hover:underline">Round {r.n}<br />{it.date ?? r.date}</button>
                    <div>
                      <p className="text-[16px] leading-snug">{it.text}</p>
                      {it.ev && <p className="mt-1 flex items-baseline gap-2 text-[14px] text-ash-700"><KindTag kind={it.ev.kind} />{it.rec ? RECORDS[it.rec].file : "no record"}</p>}
                    </div>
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
