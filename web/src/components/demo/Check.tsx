"use client";
import { CHECKS, SOURCES, SOURCE_FILES, type CheckKind } from "@/lib/vireon";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Streamed, Working, useScript } from "@/lib/stream";
import { DocIcon, FileChip, recName, type OpenRecord } from "./Records";

/** Each conflict, in a few words. */
const SHORT: Record<CheckKind, { label: string; title: string; a: string; b: string }> = {
  contradiction: { label: "Clash", title: "Pay plan vs. growth plan", a: "Plan: lead with SE Asia", b: "Pay: rewards US growth" },
  stale: { label: "Out of date", title: "Plant figure is 5 weeks old", a: "Dashboard: 410 h/week", b: "Actual: 368 h/week" },
  collision: { label: "Mixed signals", title: "Full price for customers asking for a deal", a: "2 customers ask for a deal", b: "Both renewed at full price" },
  owner: { label: "Not in the room", title: "Key owners missed the tariff call", a: "Decided on 26 Oct", b: "Ops and services absent" },
};

/** A step's heading: number, name, and one figure on the right. */
export function StepHead({ n, title, aside }: { n: number | string; title: string; aside?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-6">
      <h2 className="flex items-baseline gap-4">
        <span className="figure text-[2.6rem] leading-none text-ash-300">{n}</span>
        <span className="text-[2rem] leading-none font-semibold tracking-tight">{title}</span>
      </h2>
      {aside}
    </div>
  );
}

function Sources() {
  const groups = [
    { o: "internal" as const, label: "Vireon" },
    { o: "customer" as const, label: "Customers & partners" },
    { o: "public" as const, label: "Public" },
  ].map((g) => ({ ...g, list: SOURCES.filter((s) => s.origin === g.o) }));
  return (
    <div className="log-in mt-4 grid grid-cols-3 gap-10">
      {groups.map((g) => (
        <div key={g.o}>
          <p className="mb-1 flex items-center gap-1.5 text-[13px] text-ash-500"><DocIcon origin={g.o} />{g.label}</p>
          <ul>
            {g.list.map((s) => (
              <li key={s.name} className="flex items-baseline justify-between gap-3 py-[3px] text-[14.5px]">
                <span className="truncate">{s.name}</span>
                <span className="text-ash-500">{s.files}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Step 1: the records checked against each other, before any rehearsal. */
export function Check({ onRehearse, onOpen }: { onRehearse: () => void; onOpen: OpenRecord }) {
  const ref = useRef<HTMLElement>(null);
  const [run, setRun] = useState(false);
  const [all, setAll] = useState(false);
  const [showSources, setShowSources] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setRun(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const { states, complete } = useScript(CHECKS.map((c) => SHORT[c.kind].title.length), { run, instant: all });
  return (
    <section ref={ref} id="check" className="scroll-mt-2" aria-label="Step 1: check the records">
      <div className="mx-auto max-w-[1400px] px-10 pt-12 pb-14">
        <StepHead n={1} title="Check the records" aside={
          <p className="text-[15px] text-ash-500" aria-live="polite">
            {complete ? <><span className="font-semibold text-break">{CHECKS.length} conflicts</span> in {SOURCE_FILES} records</> : run ? `Comparing ${SOURCE_FILES} records…` : ""}
            {!complete && run && <button onClick={() => setAll(true)} className="ml-3 underline underline-offset-4">Show all</button>}
          </p>
        } />

        <ul className="mt-8 grid grid-cols-4 gap-8">
          {CHECKS.map((c, i) => {
            const st = states[i];
            const t = SHORT[c.kind];
            const key = c.kind === "contradiction";
            const done = st.phase === "done";
            return (
              <li key={c.kind} className={`flex min-h-[13rem] flex-col border-t-2 pt-4 ${st.phase === "hidden" ? "border-line" : key ? "border-break" : "border-ink"}`}>
                {st.phase === "status" && <Working wrap text={`Comparing ${c.files.map(recName).join(" and ")}`} />}
                {(st.phase === "streaming" || done) && (
                  <>
                    <p className={`text-[13px] ${key ? "text-break" : "text-ash-500"}`}>{t.label}</p>
                    <p className="mt-1 text-[1.25rem] leading-snug font-semibold"><Streamed text={t.title} s={st} /></p>
                  </>
                )}
                {done && (
                  <div className="log-in flex flex-1 flex-col">
                    <p className="mt-3 text-[15.5px] leading-snug text-ash-700">{t.a}</p>
                    <p className={`figure my-0.5 text-lg leading-none ${key ? "text-break" : "text-ash-300"}`} aria-label="does not match">≠</p>
                    <p className="text-[15.5px] leading-snug text-ash-700">{t.b}</p>
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-4">{c.files.map((f) => <FileChip key={f} id={f} onOpen={onOpen} />)}</div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-8 flex items-center justify-between">
          <button onClick={() => setShowSources((v) => !v)} aria-expanded={showSources} className="text-[15px] text-ash-700 hover:text-ink">
            {showSources ? "Hide sources ▴" : `${SOURCES.length} sources ▾`}
          </button>
          <button onClick={() => { setAll(true); onRehearse(); }} className="bg-inside px-5 py-3 text-[16px] font-semibold text-paper hover:bg-ink">Rehearse →</button>
        </div>
        {showSources && <Sources />}
      </div>
    </section>
  );
}
