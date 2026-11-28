"use client";
import { CHECKS, RECORDS, SOURCES, SOURCE_FILES, type CheckKind } from "@/lib/vireon";
import { useEffect, useRef, useState } from "react";
import { Streamed, Working, useScript } from "@/lib/stream";
import { DocIcon, FileChip, ORIGIN_LABEL, type OpenRecord } from "./Records";

const ROUND_NAME: Record<number, string> = { 1: "the US tariff", 2: "the customers", 3: "the plant", 4: "the renewals", 5: "the pay review" };

const KIND_TONE: Record<CheckKind, string> = {
  contradiction: "text-break",
  stale: "text-[#865800]",
  collision: "text-[#865800]",
  owner: "text-inside",
};

/** The 3-step flow, with the current step marked. */
export function Flow({ at }: { at: 1 | 2 | 3 }) {
  const steps = ["Check the records", "Rehearse in rounds", "Test fixes"];
  return (
    <ol className="flex items-center gap-2" aria-label="How the run works">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden className="h-px w-5 bg-ash-300" />}
          <span className={`flex items-center gap-2 text-[16px] ${i + 1 === at ? "font-semibold text-ink" : "text-ash-500"}`} aria-current={i + 1 === at ? "step" : undefined}>
            <span className={`figure flex h-6 w-6 items-center justify-center text-[15px] ${i + 1 === at ? "bg-ink text-paper" : "border border-ash-300"}`}>{i + 1}</span>
            {s}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Sources() {
  const groups = (["internal", "customer", "public"] as const).map((o) => ({ o, list: SOURCES.filter((s) => s.origin === o) }));
  return (
    <div>
      <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
        <p className="text-lg font-semibold">Sources · {SOURCE_FILES} files</p>
        <p className="font-mono text-[13px] text-ash-500">files · latest</p>
      </div>
      {groups.map((g) => (
        <div key={g.o} className="mt-3">
          <p className="mb-1 flex items-center gap-1.5 font-mono text-[13px] tracking-wide text-ash-700 uppercase"><DocIcon origin={g.o} />{ORIGIN_LABEL[g.o]}</p>
          <ul>
            {g.list.map((s) => (
              <li key={s.name} className="grid grid-cols-[minmax(0,1fr)_2.6rem_3.6rem] items-baseline gap-2 border-t border-line/70 py-[5px]">
                <span className="min-w-0">
                  <span className="block truncate text-[15px] leading-tight">{s.name}</span>
                  <span className="block truncate font-mono text-[12px] text-ash-500">{s.system}</span>
                </span>
                <span className="text-right font-mono text-[14px]">{s.files}</span>
                <span className="text-right font-mono text-[13px] text-ash-500">{s.latest}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/**
 * Step 1: before any role-play, the records are checked against each other.
 * Each conflict is written out as it is found, with the two records that disagree.
 */
export function Check({ onRehearse, onOpen }: { onRehearse: () => void; onOpen: OpenRecord }) {
  const ref = useRef<HTMLElement>(null);
  const [run, setRun] = useState(false);
  const [all, setAll] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setRun(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const { states, complete } = useScript(CHECKS.map((c) => c.title.length), { run, instant: all });
  return (
    <section ref={ref} id="check" className="scroll-mt-2 border-t border-ink/80" aria-label="Step 1: check the records">
      <div className="mx-auto max-w-[1500px] px-4 pt-5 pb-8 md:px-10">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <Flow at={1} />
          <p className="font-mono text-[14px] text-ash-700" aria-live="polite">
            {complete ? `${CHECKS.length} conflicts · ${SOURCE_FILES} files compared` : run ? `Comparing ${SOURCE_FILES} files…` : "Queued"}
          </p>
        </div>

        <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <Sources />

          <div>
            <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
              <p className="text-lg font-semibold">Conflicts between records</p>
              {!complete && run && <button onClick={() => setAll(true)} className="text-[15px] underline underline-offset-4">Show all now</button>}
            </div>
            <ul className="mt-3 grid gap-3 md:grid-cols-2">
              {CHECKS.map((c, i) => {
                const st = states[i];
                const key = c.kind === "contradiction";
                const done = st.phase === "done";
                return (
                  <li key={c.kind} className={`flex min-h-[15.5rem] flex-col border p-4 ${st.phase === "hidden" ? "border-dashed border-line" : key ? "border-break bg-break-soft/40" : "border-ink/50 bg-card"}`}>
                    {st.phase === "hidden" && <p className="font-mono text-[13px] text-ash-300">Waiting</p>}
                    {st.phase === "status" && <Working wrap text={c.files.length > 1 ? `Comparing ${RECORDS[c.files[0]].file} with ${RECORDS[c.files[1]].file}` : `Checking who attended against who owns the work · ${RECORDS[c.files[0]].file}`} />}
                    {(st.phase === "streaming" || done) && (
                      <>
                        <p className={`font-mono text-[13px] tracking-wide uppercase ${KIND_TONE[c.kind]}`}>{c.label}</p>
                        <p className="mt-1 text-[1.2rem] leading-snug font-semibold"><Streamed text={c.title} s={st} /></p>
                      </>
                    )}
                    {done && (
                      <div className="log-in flex flex-1 flex-col">
                        <div className="mt-2 flex flex-col text-[16px] leading-snug">
                          <p>{c.a}</p>
                          <p className="my-0.5 flex items-center gap-2" aria-label="does not match">
                            <span className={`figure text-xl ${key ? "text-break" : "text-ash-500"}`} aria-hidden>≠</span>
                            <span aria-hidden className={`h-px flex-1 ${key ? "bg-break/50" : "bg-line"}`} />
                          </p>
                          <p>{c.b}</p>
                        </div>
                        <div className="mt-3 flex flex-col items-start gap-1">{c.files.map((f) => <FileChip key={f} id={f} onOpen={onOpen} />)}</div>
                        <p className={`mt-auto pt-3 text-[15px] ${key ? "font-semibold text-break" : "text-ash-700"}`}>
                          Shows up in round {c.round}: {ROUND_NAME[c.round]}
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex justify-end">
              <button onClick={() => { setAll(true); onRehearse(); }} className="bg-inside px-5 py-3 text-[17px] font-semibold text-paper hover:bg-ink">Step 2: rehearse in rounds →</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
