"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  CAST, MOVE, RECORDS, ROUNDS, SOURCE_FILES,
  actor, type ActorId, type Reaction, type RecordId, type Round,
} from "@/lib/vireon";
import { Streamed, Working, useScript, type SegState } from "@/lib/stream";
import { Check } from "./Check";
import { Roster, reactionColor } from "./Roster";
import { Profile } from "./Profile";
import { RunMap } from "./RunMap";
import { BacktestProof } from "./Backtest";
import { Ranking } from "./Ranking";
import { StepHead } from "./Check";
import { DocIcon, OPT, SrcIcon, nm, optTitle, recName } from "./Records";

const LAST = ROUNDS.length - 1;
const FIRST_REHEARSED = ROUNDS.findIndex((r) => r.tag === "rehearsed");
const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;


/** The person a record belongs to, for opening it from a chip. */
const ownerOf = (rec: RecordId): ActorId => (CAST.find((a) => a.records.includes(rec)) ?? CAST[0]).id;

type Open = { id: ActorId; rec?: RecordId } | null;

export function Demo() {
  /** Round shown: -1 before the rehearsal starts. The reader moves on; nothing advances unless asked. */
  const [ri, setRi] = useState(-1);
  const [flip, setFlip] = useState<0 | 1 | 2>(0);
  const [facts, setFacts] = useState(0);
  const [instant, setInstant] = useState(false);
  const [flipPlayed, setFlipPlayed] = useState(false);
  const [open, setOpen] = useState<Open>(null);
  const [progress, setProgress] = useState<{ active: ActorId | null; shown: ActorId[] }>({ active: null, shown: [] });
  /** Rounds already generated once: going back shows them finished, without streaming again. */
  const [played, setPlayed] = useState<Set<number>>(new Set());
  const markPlayed = useCallback((i: number) => setPlayed((p) => (p.has(i) ? p : new Set(p).add(i))), []);
  const stageRef = useRef<HTMLElement>(null);
  const flipRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const flipTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [flipNear, setFlipNear] = useState(false);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    const el = flipRef.current;
    if (!el) return;
    // the round bar steps aside once the result section is coming into view
    const io = new IntersectionObserver(([e]) => setFlipNear(e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: "0px 0px -15% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toStage = () => setTimeout(() => {
    const el = stageRef.current;
    if (el && Math.abs(el.getBoundingClientRect().top) > 8) el.scrollIntoView({ behavior: smooth(), block: "start" });
  }, 60);

  /** The reader asks for the ranking: land on "On paper", hold, then play into "Through Vireon". */
  const playFlip = useCallback(() => {
    flipTimers.current.forEach(clearTimeout);
    setInstant(false); setFlip(0); setFacts(0); setFlipPlayed(true);
    flipRef.current?.scrollIntoView({ behavior: smooth(), block: "start" });
    flipTimers.current = [
      setTimeout(() => setFlip(1), 2600),
      ...[0, 1, 2, 3].map((i) => setTimeout(() => setFacts(i + 1), 3900 + i * 450)),
    ];
  }, []);
  useEffect(() => () => flipTimers.current.forEach(clearTimeout), []);

  const next = useCallback(() => {
    if (ri >= 0 && !played.has(ri)) { markPlayed(ri); return; } // first press shows the whole round
    if (ri < LAST) { setRi(ri + 1); if (ri < 0) toStage(); return; }
    playFlip();
  }, [ri, playFlip, played, markPlayed]);
  const back = useCallback(() => setRi((r) => Math.max(0, r - 1)), []);
  const goTo = (i: number) => { setRi(i); if (ri < 0) toStage(); };
  const reset = () => { flipTimers.current.forEach(clearTimeout); setPlayed(new Set()); setRi(-1); setFlip(0); setFacts(0); setInstant(false); setFlipPlayed(false); };
  /** Skip: straight to the settled result. */
  const skip = () => {
    flipTimers.current.forEach(clearTimeout);
    setPlayed(new Set(ROUNDS.map((_, i) => i))); setRi(LAST); setInstant(true); setFlip(1); setFacts(4); setFlipPlayed(true);
    setTimeout(() => flipRef.current?.scrollIntoView({ behavior: "auto", block: "start" }), 30);
  };

  // keyboard: ← and → move between rounds (not while a profile is open)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || open) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); next(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); back(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back, open]);

  // keep the round heading clear of the sticky bar when the round changes
  useEffect(() => {
    if (ri < 0) return;
    const el = cardRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    const bar = 110;
    if (top < bar) window.scrollBy({ top: top - bar, behavior: smooth() });
  }, [ri]);

  const round = ri >= 0 ? ROUNDS[ri] : null;
  const now = new Map<ActorId, Reaction>();
  round?.items.forEach((r) => { if (played.has(ri) || progress.shown.includes(r.who)) now.set(r.who, r); });
  const earlier = new Set<ActorId>();
  ROUNDS.forEach((r, i) => { if (i < ri) r.items.forEach((it) => earlier.add(it.who)); });
  const flipStage = flip === 0 && !flipPlayed ? 0 : flip;
  const openRec = (id: ActorId) => (rec: RecordId) => setOpen({ id, rec });
  const onProgress = useCallback((active: ActorId | null, shown: ActorId[]) => setProgress({ active, shown }), []);

  return (
    <div>
      {/* the move under review */}
      <section className="mx-auto max-w-[1400px] px-10 pt-16 pb-6">
        <h1 className="display text-[clamp(2.6rem,4vw,3.8rem)]">{MOVE.title}</h1>
        <ul className="mt-6 flex gap-8">
          {(["A", "B", "C"] as const).map((k) => (
            <li key={k} title={optTitle(k)} className="flex items-center gap-2.5 text-[17px]">
              <span className="figure flex h-8 w-8 items-center justify-center bg-mist text-lg">{k}</span>{OPT[k]}
            </li>
          ))}
        </ul>
      </section>

      {/* Step 1: the check */}
      <Check onRehearse={toStage} onOpen={(rec) => setOpen({ id: ownerOf(rec), rec })} />

      {/* Step 2: the rounds, at the reader's pace */}
      <section ref={stageRef} className="scroll-mt-0 bg-card" aria-label="Step 2: rehearse in rounds">
        <div className={`sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur transition-[transform,opacity] duration-300 ${flipNear ? "pointer-events-none invisible -translate-y-full opacity-0" : ""}`}>
          <div className="mx-auto flex max-w-[1400px] items-center gap-x-6 px-10 py-3.5">
            <ol className="flex items-center gap-2" aria-label="Rounds">
              {ROUNDS.map((r, i) => {
                const on = ri === i;
                const seen = i <= ri;
                const fc = r.tag === "rehearsed";
                return (
                  <li key={r.n} className="flex items-center">
                    {i === FIRST_REHEARSED && <span aria-hidden title="Today" className="mr-2 h-6 border-l-2 border-dashed border-ash-300" />}
                    <button onClick={() => goTo(i)} aria-label={`Round ${r.n}: ${r.title}`} aria-current={on ? "step" : undefined} title={r.tab}
                      className={`relative flex h-8 w-8 items-center justify-center rounded-full transition-colors ${on ? "" : "hover:bg-mist"}`}>
                      {!fc && <span aria-hidden title="Matched what happened" className="absolute -top-1 -right-0.5 text-[11px] leading-none font-bold text-settle">✓</span>}
                      <span className={`block rounded-full transition-all ${on ? "h-4 w-4" : "h-2.5 w-2.5"} ${on ? (r.key ? "bg-break" : "bg-ink") : seen ? "bg-ink" : fc ? "border-[1.5px] border-dashed border-ash-500" : "bg-ash-300"}`} />
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="text-[17px] font-semibold whitespace-nowrap" aria-live="polite">
              {round ? <><span className="figure mr-2 text-[20px] text-ash-300">{round.n}</span><span className={round.key ? "text-break" : ""}>{round.tab}</span></> : null}
            </p>
            <div className="ml-auto flex items-center gap-2">
              {ri >= 0 && <IconBtn onClick={reset} label="Restart"><path d="M3 8a5 5 0 1 0 1.5-3.5M3 2.5V5h2.5" /></IconBtn>}
              <IconBtn onClick={skip} label="Skip to the ranking"><path d="M3 3l5 5-5 5M9 3l5 5-5 5" /></IconBtn>
              <IconBtn onClick={back} disabled={ri <= 0} label="Previous round" keys="ArrowLeft"><path d="M13 8H3M7 4L3 8l4 4" /></IconBtn>
              <button onClick={next} className={`ml-2 min-w-[7.5rem] px-5 py-2.5 text-[16px] font-semibold text-paper hover:bg-ink ${ri === LAST && played.has(ri) ? "bg-break" : "bg-inside"}`} aria-keyshortcuts="ArrowRight">
                {ri < 0 ? "Start →" : ri === LAST && played.has(ri) ? "Ranking ↓" : "Next →"}
              </button>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[1400px] px-10 pt-12 pb-14">
          <StepHead n={2} title="Rehearse" aside={<LearnedMark />} />
          <div className="mt-10 grid grid-cols-[300px_minmax(0,1fr)] gap-20">
            <aside>
              <Roster now={now} earlier={earlier} active={round && !played.has(ri) ? progress.active : null} onOpen={(id) => setOpen({ id })} />
            </aside>
            <div ref={cardRef} className="min-h-[30rem] min-w-0 scroll-mt-28">
              {!round ? (
                <Intro onStart={next} onOpen={(id) => setOpen({ id })} />
              ) : (
                <RoundCard key={round.n} round={round} instant={played.has(ri)} onDone={() => markPlayed(ri)}
                  onProgress={onProgress} onOpen={openRec} />
              )}
            </div>
          </div>

          <div className="mt-12">
            <button onClick={() => setShowMap((v) => !v)} aria-expanded={showMap} aria-label="Who reacted, round by round" className="flex items-center gap-2 text-[15px] text-ash-500 hover:text-ink">
              <svg viewBox="0 0 20 14" className="h-3.5 w-5" aria-hidden><g fill="currentColor"><circle cx="3" cy="3" r="2" /><circle cx="10" cy="7" r="2" /><circle cx="17" cy="3" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="17" cy="11" r="2" /></g></svg>
              Timeline {showMap ? "▴" : "▾"}
            </button>
            {showMap && (
              <div className="log-in mt-3">
                <RunMap shown={new Set(ROUNDS.map((_, i) => i).filter((i) => i < ri || played.has(i)))} current={ri} onRound={(i) => { setRi(i); toStage(); }} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* The ranking flip */}
      <section ref={flipRef} id="flip" className="scroll-mt-0" aria-label="The ranking">
        <div className="mx-auto max-w-[1400px] px-10 py-16">
          <Ranking stage={flipStage} instant={instant} factsShown={flip === 1 ? facts : 4}
            onStage={(s) => { setInstant(false); setFlip(s); setFacts(4); setFlipPlayed(true); }}
            onFix={() => { setInstant(false); setFlip(2); setFacts(4); setFlipPlayed(true); }}
            onOpen={(rec) => setOpen({ id: rec === "ltip" ? "ceo" : "sdir", rec })} />
        </div>
      </section>

      {open && <Profile id={open.id} rec={open.rec} onClose={() => setOpen(null)} onRound={(i) => { setOpen(null); setRi(i); toStage(); }} />}
    </div>
  );
}

/** A small square icon button for the round bar. */
function IconBtn({ onClick, label, disabled, keys, children }: { onClick: () => void; label: string; disabled?: boolean; keys?: string; children: ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label} title={label} aria-keyshortcuts={keys}
      className="flex h-9 w-9 items-center justify-center text-ash-500 hover:bg-mist hover:text-ink disabled:text-ash-300 disabled:hover:bg-transparent">
      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>
    </button>
  );
}

/** Records in, people out: the whole idea of the cast, once, as a picture. */
function LearnedMark() {
  return (
    <p className="flex items-center gap-3 text-ash-500" title={`${CAST.length} people, each learned from their own records (${SOURCE_FILES} in all)`}>
      <span className="flex -space-x-1">{[0, 1, 2].map((i) => <span key={i} className="flex h-7 w-6 items-center justify-center border border-line bg-card"><DocIcon origin="internal" /></span>)}</span>
      <span><span className="figure text-[22px] text-ink">{SOURCE_FILES}</span> records</span>
      <svg viewBox="0 0 24 12" className="h-3 w-7" aria-hidden><path d="M0 6h21M16 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      <span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className={`h-4 w-4 rounded-full ${i < 2 ? "bg-inside" : "bg-ash-500"}`} />)}</span>
      <span><span className="figure text-[22px] text-ink">{CAST.length}</span> people</span>
    </p>
  );
}

/** Before round 1: a few people, each drawn as the records they were learned from. */
function Intro({ onStart, onOpen }: { onStart: () => void; onOpen: (id: ActorId) => void }) {
  const sample: ActorId[] = ["kest", "upb", "sellers", "staff"];
  return (
    <div>
      <p className="text-[2rem] leading-tight font-semibold">Each one learns from its own records.</p>
      <ul className="mt-10 flex flex-col gap-5">
        {sample.map((id) => {
          const a = actor(id);
          return (
            <li key={id}>
              <button type="button" onClick={() => onOpen(id)} className="group flex items-center gap-5 text-left">
                <span className="flex w-[9rem] justify-end gap-1.5">
                  {a.records.map((r) => (
                    <span key={r} title={recName(r)} className="flex h-9 w-8 items-center justify-center border border-line bg-paper text-ash-500 group-hover:border-inside group-hover:text-inside">
                      <DocIcon origin={RECORDS[r].origin} />
                    </span>
                  ))}
                </span>
                <svg viewBox="0 0 40 12" className="h-3 w-10 text-ash-300" aria-hidden><path d="M0 6h36M31 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                <span className={`h-7 w-7 rounded-full ${a.side === "inside" ? "bg-inside" : "bg-ash-500"}`} />
                <span className="text-[1.3rem] font-semibold group-hover:text-inside">{nm(id)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <BacktestProof onStart={onStart} />
    </div>
  );
}

/** The 2–3 reactions that carry each round; the rest sit behind "+ more". */
const TOP: Record<number, number[]> = { 1: [0, 2, 3], 2: [0, 1, 3], 3: [0, 1, 2], 4: [0, 1, 2], 5: [1, 2, 3], 6: [0, 1, 3], 7: [0, 3, 5] };

function ReactionItem({ r, st, onOpen }: { r: Reaction; st: SegState; onOpen: (id: ActorId) => (rec: RecordId) => void }) {
  const a = actor(r.who);
  if (st.phase === "hidden") return null;
  if (st.phase === "status") {
    return <li className="py-3"><Working text={r.rec ? `${nm(r.who)} · reading ${recName(r.rec)}` : `${nm(r.who)} · no record found`} /></li>;
  }
  return (
    <li className="grid grid-cols-[14px_10rem_minmax(0,1fr)] items-baseline gap-x-5 py-4">
      <span aria-hidden className={`h-3 w-3 translate-y-[-1px] ${a.event ? "" : "rounded-full"}`} style={{ background: reactionColor(r) }} />
      <span className={`text-[16px] font-semibold ${a.side === "inside" ? "text-inside" : "text-ash-700"}`}>{a.event ? "US duty" : nm(r.who)}</span>
      <p className="text-[21px] leading-snug">
        <Streamed text={r.text} s={st} />
        {st.phase === "done" && <span className="log-in ml-2 inline-flex"><SrcIcon ev={r.ev} rec={r.rec} also={r.also} onOpen={onOpen(r.who)} /></span>}
      </p>
    </li>
  );
}

/** One round: a headline, the reactions that matter (each read from a record as you watch), and what it costs. */
function RoundCard({ round, instant, onDone, onProgress, onOpen }: {
  round: Round; instant: boolean; onDone: () => void;
  onProgress: (active: ActorId | null, shown: ActorId[]) => void;
  onOpen: (id: ActorId) => (rec: RecordId) => void;
}) {
  const [more, setMore] = useState(false);
  const topIdx = TOP[round.n] ?? round.items.map((_, i) => i);
  const items = topIdx.map((i) => round.items[i]);
  const rest = round.items.filter((_, i) => !topIdx.includes(i));
  const brk = round.breaks[0];
  const { states } = useScript([...items.map((r) => r.text.length), brk.text.length], { instant, onDone });
  const brkSt = states[items.length];

  const activeIdx = items.findIndex((_, i) => states[i].phase === "status" || states[i].phase === "streaming");
  const active = activeIdx >= 0 ? items[activeIdx].who : null;
  const shown = [...items.filter((_, i) => states[i].phase === "streaming" || states[i].phase === "done").map((r) => r.who), ...(more ? rest.map((r) => r.who) : [])];
  const sig = `${active}|${shown.join(",")}`;
  useEffect(() => { onProgress(active, shown); }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  const done: SegState = { phase: "done", chars: 0 };

  return (
    <div>
      {round.tag === "records" && <p className="mb-3 text-[15px] font-semibold text-settle">✓ Matched what happened</p>}
      <p className={`display text-[clamp(2.4rem,3.4vw,3.2rem)] ${round.key ? "text-break" : ""}`}>{round.title}</p>

      <ul className="mt-6 flex flex-col divide-y divide-line/70">
        {items.map((r, i) => <ReactionItem key={r.who + r.text} r={r} st={states[i]} onOpen={onOpen} />)}
        {more && rest.map((r) => <ReactionItem key={r.who + r.text} r={r} st={done} onOpen={onOpen} />)}
      </ul>
      {rest.length > 0 && brkSt.phase !== "hidden" && (
        <button onClick={() => setMore((v) => !v)} aria-expanded={more} className="mt-1 text-[15px] text-ash-500 hover:text-ink">
          {more ? "Less ▴" : `+${rest.length} more`}
        </button>
      )}

      {brkSt.phase !== "hidden" && (
        <div className={`mt-8 flex items-baseline gap-4 border-l-4 border-break py-3 pl-6 ${round.key ? "bg-break-soft py-5" : ""}`}>
          {brkSt.phase === "status" ? <Working text="Checking what it costs" /> : (
            <>
              <p className={`font-semibold text-break ${round.key ? "text-[1.8rem] leading-tight" : "text-[1.4rem] leading-snug"}`}>
                <Streamed text={brk.text} s={brkSt} />
              </p>
            </>
          )}
        </div>
      )}
      {more && round.breaks.slice(1).map((b) => (
        <p key={b.id} className="mt-3 border-l-4 border-break/50 py-1 pl-6 text-[1.2rem] font-semibold text-break">{b.text}</p>
      ))}
    </div>
  );
}
