"use client";
import type { Crux } from "@/lib/vireon";
import { pillar, pillarNo, type PillarId } from "@/lib/pitch";

export type Answer = "yes" | "no";

export const euro = (k: number) => (k >= 1000 ? `€${(k / 1000).toFixed(1)}M` : `€${k}k`);

/** A small numbered tag that names one of the things only Undertow does. */
export function Pillar({ id, dark = false }: { id: PillarId; dark?: boolean }) {
  const n = pillarNo(id), text = pillar(id).label;
  return (
    <span className={`inline-flex items-center gap-2 text-[14px] font-semibold tracking-wider uppercase ${dark ? "text-[#ff8a6b]" : "text-inside"}`}>
      <span className={`figure flex h-6 w-6 items-center justify-center rounded-full text-[14px] ${dark ? "bg-[#ff8a6b] text-ink" : "bg-inside text-paper"}`}>{n}</span>
      {text}
    </span>
  );
}

export function KindTag({ kind }: { kind: Crux["kind"] }) {
  return kind === "check"
    ? <span className="rounded-full bg-inside px-3 py-0.5 text-[14px] font-semibold text-paper">Ask</span>
    : <span className="rounded-full bg-maybe-soft px-3 py-0.5 text-[14px] font-semibold text-[#865800]">Plan for</span>;
}

/** Who asks whom, by when, and how long it takes. */
export function cruxMeta(c: Crux) {
  return [c.ask ? `${c.owner} → ${c.ask}` : c.owner, `by ${c.by}`, c.effort].filter(Boolean).join(" · ");
}

/**
 * One open question on the Crux Desk: what it is worth, who answers it and when,
 * and what you do with each answer. With `onAnswer`, the two answers are buttons.
 */
export function CruxCard({ c, answer, onAnswer, big = false }: { c: Crux; answer?: Answer | null; onAnswer?: (a: Answer | null) => void; big?: boolean }) {
  const asked = !!answer;
  return (
    <article className={`flex flex-col border-2 bg-card p-6 ${asked ? "border-settle" : "border-ink"}`}>
      <div className="flex items-start justify-between gap-4">
        <span className="flex items-center gap-3">
          {!(big && c.kind === "check") && <KindTag kind={c.kind} />}
          {asked && <span className="log-in text-[15px] font-semibold text-settle">✓ Asked</span>}
        </span>
        <span className="text-right" title={c.basis}>
          <span className={`figure block ${big ? "text-[3.4rem]" : "text-[2.6rem]"} leading-none`}>{euro(c.worth)}</span>
          <span className="block text-[13px] text-ash-500">at stake</span>
        </span>
      </div>
      <p className={`mt-3 ${big ? "text-[1.7rem]" : "text-[1.45rem]"} leading-tight font-semibold tracking-tight`}>{c.q}</p>
      <p className="mt-2 text-[16px] text-ash-700">{cruxMeta(c)}</p>

      {c.kind === "check" ? (
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {(["yes", "no"] as const).map((a) => {
            const on = answer === a;
            const off = asked && !on;
            const body = (
              <>
                <span className={`block text-[14px] font-semibold uppercase ${on ? "text-paper/80" : "text-ash-500"}`}>If {a} →</span>
                <span className="mt-0.5 block text-[17px] leading-snug font-semibold">{a === "yes" ? c.ifYes : c.ifNo}</span>
              </>
            );
            const cls = `block h-full w-full px-4 py-3 text-left transition-colors ${on ? "bg-settle text-paper" : off ? "bg-mist text-ash-500" : "bg-mist"}`;
            return onAnswer ? (
              <button key={a} type="button" aria-pressed={on} data-crux-answer={a} onClick={() => onAnswer(on ? null : a)}
                className={`${cls} ${on ? "" : "hover:bg-inside-soft"}`}>{body}</button>
            ) : (
              <div key={a} className={cls}>{body}</div>
            );
          })}
        </div>
      ) : (
        <p className="mt-5 bg-maybe-soft px-4 py-3 text-[17px] leading-snug">
          <span className="block text-[14px] font-semibold text-[#865800] uppercase">Safeguard</span>
          <span className="font-semibold">{c.hedge}</span>
        </p>
      )}
    </article>
  );
}

/** A compact row for the questions under "+N more". */
export function CruxRow({ c }: { c: Crux }) {
  return (
    <li className="grid grid-cols-[5.5rem_minmax(0,1fr)_6rem] items-baseline gap-5 border-t border-line py-4">
      <span><KindTag kind={c.kind} /></span>
      <span>
        <span className="block text-[18px] font-semibold leading-snug">{c.q}</span>
        <span className="mt-0.5 block text-[15px] text-ash-700">
          {c.kind === "insure" ? <>Safeguard: {c.hedge}</> : <>{cruxMeta(c)} · If no: {c.ifNo}</>}
        </span>
      </span>
      <span className="figure text-right text-[1.8rem]" title={c.basis}>{euro(c.worth)}</span>
    </li>
  );
}
