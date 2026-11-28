"use client";
import type { Fix } from "@/lib/vireon";
import { EvidenceChip } from "./Evidence";
import { FileChip } from "@/components/demo/Records";

/**
 * One fix, rehearsed again: the parties react to it. Steps appear one by one (`shown`);
 * the ship-date fix also has a Dec–Mar timeline where the break marker
 * first appears in March, then jumps forward to 18 Dec.
 */

const TONE = { break: "border-break text-break", settle: "border-settle text-settle", maybe: "border-maybe text-[#865800]", ink: "border-ink text-ink" } as const;
const VERDICT = {
  settles: "text-settle",
  spirals: "text-break",
  reopens: "text-break",
  conditional: "text-[#865800]",
} as const;

const AT = { renew: 3, brind: 14, ship: 49, march: 87 };

function Timeline({ shown }: { shown: number }) {
  const breakAt = shown >= 4 ? AT.brind : AT.march;
  const breakOn = shown >= 3;
  return (
    <div className="relative mt-1 mb-8 h-28">
      <div className="absolute top-14 right-0 left-0 h-[3px] bg-ink" />
      {["Dec", "Jan", "Feb", "Mar"].map((m, i) => (
        <span key={m} className="absolute top-[4.6rem] label text-ash-700" style={{ left: `${i * 25}%` }}>{m}</span>
      ))}
      <span className="absolute top-10 h-9 w-[3px] bg-ash-500" style={{ left: `${AT.renew}%` }} />
      <span className="absolute top-0 -translate-x-1/4 text-base font-semibold text-ash-700" style={{ left: `${AT.renew}%` }}>4 Dec renewal</span>
      <span className={`absolute top-11 h-7 w-7 -translate-x-1/2 rounded-full bg-settle transition-opacity duration-500 ${shown >= 1 ? "opacity-100" : "opacity-0"}`} style={{ left: `${AT.ship}%` }} />
      <span className={`absolute top-0 -translate-x-1/2 text-base font-semibold text-settle transition-opacity duration-500 ${shown >= 1 ? "opacity-100" : "opacity-0"}`} style={{ left: `${AT.ship}%` }}>The four ship by 29 Jan</span>
      <span className={`absolute top-10 flex h-9 w-9 -translate-x-1/2 items-center justify-center bg-break text-xl font-bold text-paper transition-[left,opacity] duration-[1200ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${breakOn ? "opacity-100" : "opacity-0"}`} style={{ left: `${breakAt}%` }}>!</span>
      <span className={`absolute top-[6.4rem] -translate-x-1/2 text-lg font-bold whitespace-nowrap text-break transition-[left,opacity] duration-[1200ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${breakOn ? "opacity-100" : "opacity-0"}`} style={{ left: `${breakAt}%` }}>
        {shown >= 4 ? "Brindlemoor, 18 Dec" : "March orders"}
      </span>
    </div>
  );
}

export function FixPlayback({ fix, shown, verdict, n }: { fix: Fix; shown: number; verdict: boolean; n?: number }) {
  return (
    <div>
      <p className="font-mono text-[13px] tracking-wide text-inside uppercase">{n ? `Fix ${n} · ` : ""}{verdict ? "rehearsed" : `rehearsing · step ${Math.max(1, shown)} of ${fix.steps.length}`}</p>
      <p className="mt-1.5 text-[1.6rem] leading-tight font-semibold">{fix.title}</p>
      {fix.timeline && shown > 0 && <div className="log-in mt-6"><Timeline shown={shown} /></div>}
      <ol className="mt-4 flex flex-col gap-2.5">
        {fix.steps.slice(0, shown).map((s) => (
          <li key={s.text} className={`log-in border-l-4 py-1 pl-4 ${TONE[s.tone ?? "ink"]}`}>
            <p className="text-[18px] leading-snug font-medium">{s.text}</p>
            {(s.ev || s.rec) && <p className="mt-1.5 flex flex-wrap items-center gap-3">{s.ev && <EvidenceChip ev={s.ev} />}{s.rec && <FileChip id={s.rec} />}</p>}
          </li>
        ))}
      </ol>
      {verdict && <p className={`log-in mt-5 border-t border-ink pt-3 text-[1.5rem] font-semibold ${VERDICT[fix.verdict]}`}><span className="mr-3 font-mono text-[13px] tracking-wide text-ash-700 uppercase">Result</span>{fix.verdictText}</p>}
    </div>
  );
}
