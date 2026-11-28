"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CAST, CHECK_BY_BREAK, MOVE, OPTION_NAME, ROUNDS, SOURCE_FILES,
  actor, type ActorId, type Reaction, type RecordId, type Round,
} from "@/lib/vireon";
import { Streamed, Working, useScript, type SegState } from "@/lib/stream";
import { Check } from "./Check";
import { Roster, reactionColor } from "./Roster";
import { Profile } from "./Profile";
import { RunMap } from "./RunMap";
import { Ranking } from "./Ranking";
import { StepHead } from "./Check";
import { FileChip, Source, nm, recName } from "./Records";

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
  const found = new Set<string>();
  ROUNDS.forEach((r, i) => { if (i < ri || (i === ri && played.has(i))) r.breaks.forEach((b) => found.add(b.id)); });
  const flipStage = flip === 0 && !flipPlayed ? 0 : flip;
  const openRec = (id: ActorId) => (rec: RecordId) => setOpen({ id, rec });
  const onProgress = useCallback((active: ActorId | null, shown: ActorId[]) => setProgress({ active, shown }), []);

  return (
    <div>
      {/* the move under review */}
      <section className="mx-auto max-w-[1400px] px-10 pt-14 pb-4">
        <h1 className="display text-[clamp(2.6rem,4vw,3.8rem)]">{MOVE.title}</h1>
        <div className="mt-5 flex items-center gap-10">
          <ul className="flex gap-6">
            {(["A", "B", "C"] as const).map((k) => (
              <li key={k} className="flex items-baseline gap-2 text-[16px]">
                <span className="figure text-xl text-ash-500">{k}</span>{OPTION_NAME[k]}
              </li>
            ))}
          </ul>
          <p className="ml-auto flex gap-6 text-[15px] text-ash-500">
            <span><span className="font-semibold text-ink">{SOURCE_FILES}</span> records</span>
            <span><span className="font-semibold text-ink">{CAST.length}</span> people</span>
            <span><span className="font-semibold text-ink">{ROUNDS.length}</span> rounds</span>
          </p>
        </div>
      </section>

      {/* Step 1: the check */}
      <Check onRehearse={toStage} onOpen={(rec) => setOpen({ id: ownerOf(rec), rec })} />

      {/* Step 2: the rounds, at the reader's pace */}
      <section ref={stageRef} className="scroll-mt-0 bg-card" aria-label="Step 2: rehearse in rounds">
        <div className={`sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur transition-[transform,opacity] duration-300 ${flipNear ? "pointer-events-none -translate-y-full opacity-0" : ""}`}>
          <div className="mx-auto flex max-w-[1400px] items-center gap-x-5 px-10 py-3">
            <ol className="flex items-center gap-1" aria-label="Rounds">
              {ROUNDS.map((r, i) => {
                const on = ri === i;
                const seen = i <= ri;
                return (
                  <li key={r.n} className="flex items-center">
                    {i === FIRST_REHEARSED && (
                      <span className="mx-2 flex items-center gap-1.5 text-[12px] text-ash-500" title="Rounds before today happened. Rounds after are forecast.">
                        <span className="h-6 border-l-2 border-dashed border-ash-300" />Today
                      </span>
                    )}
                    <button onClick={() => goTo(i)} aria-label={`Round ${r.n}: ${r.title}`} aria-current={on ? "step" : undefined}
                      className={`rounded-full px-3 py-1.5 text-[14.5px] whitespace-nowrap transition-colors ${on ? (r.key ? "bg-break font-semibold text-paper" : "bg-ink font-semibold text-paper") : seen ? "text-ink hover:bg-mist" : "text-ash-500 hover:bg-mist hover:text-ink"}`}>
                      <span className="mr-1.5 opacity-60">{r.n}</span>{r.tab}
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="ml-auto flex items-center gap-4">
              <p className="text-[15px] whitespace-nowrap text-ash-500" aria-live="polite">
                Risks <span className={`figure ml-1 text-[19px] ${found.size ? "text-break" : "text-ash-300"}`}>{found.size}</span>
              </p>
              <button onClick={back} disabled={ri <= 0} aria-label="Previous round" className="px-2 py-2 text-[18px] text-ink hover:text-inside disabled:text-ash-300" aria-keyshortcuts="ArrowLeft">←</button>
              <button onClick={next} className={`min-w-[8.5rem] px-4 py-2 text-[15px] font-semibold text-paper hover:bg-ink ${ri === LAST && played.has(ri) ? "bg-break" : "bg-inside"}`} aria-keyshortcuts="ArrowRight">
                {ri < 0 ? "Start →" : !played.has(ri) ? "Show all" : ri < LAST ? "Next round →" : "Ranking ↓"}
              </button>
              <button onClick={skip} className="text-[14px] text-ash-500 hover:text-ink">Skip</button>
              {ri >= 0 && <button onClick={reset} className="text-[14px] text-ash-500 hover:text-ink">Restart</button>}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[1400px] px-10 pt-10 pb-12">
          <StepHead n={2} title="Rehearse in rounds" />
          <div className="mt-8 grid grid-cols-[330px_minmax(0,1fr)] gap-16">
            <aside>
              <Roster now={now} earlier={earlier} active={round && !played.has(ri) ? progress.active : null} onOpen={(id) => setOpen({ id })} />
            </aside>
            <div ref={cardRef} className="min-w-0 scroll-mt-28">
              {!round ? (
                <Intro onStart={next} onOpen={(id) => setOpen({ id })} />
              ) : (
                <RoundCard key={round.n} round={round} last={ri === LAST} onRanking={playFlip} instant={played.has(ri)} onDone={() => markPlayed(ri)}
                  onProgress={onProgress} onOpen={openRec} />
              )}
            </div>
          </div>

          <div className="mt-12">
            <button onClick={() => setShowMap((v) => !v)} aria-expanded={showMap} className="text-[15px] text-ash-700 hover:text-ink">
              {showMap ? "Hide timeline ▴" : "Who reacted, round by round ▾"}
            </button>
            {showMap && (
              <div className="log-in mt-3">
                <RunMap shown={new Set(ROUNDS.map((_, i) => i).filter((i) => i < ri || played.has(i)))} current={ri} onRound={(i) => { setRi(i); toStage(); }} />
                <p className="mt-1 flex gap-6 text-[13px] text-ash-500">
                  <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-ink" />reacted</span>
                  <span className="flex items-center gap-1.5"><span className="h-0.5 w-5 bg-break/60" />set off by</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* The ranking flip */}
      <section ref={flipRef} id="flip" className="scroll-mt-0" aria-label="The ranking">
        <div className="mx-auto max-w-[1400px] px-10 py-14">
          <div className="flex items-center justify-between">
            <p className="text-[15px] text-ash-500">Ranking after {ROUNDS.length} rounds</p>
            {flip < 2 ? (
              <button onClick={() => { setInstant(false); setFlip(2); setFacts(4); setFlipPlayed(true); }} disabled={flip === 0}
                className="bg-settle px-5 py-2.5 text-[16px] font-semibold text-paper hover:bg-ink disabled:opacity-30">
                Try the fix: change pay in December
              </button>
            ) : (
              <button onClick={() => { setInstant(false); setFlip(1); setFacts(4); }} className="border border-ink px-5 py-2.5 text-[16px] font-semibold hover:bg-mist">Undo</button>
            )}
          </div>
          <div className="mt-4">
            <Ranking stage={flipStage} instant={instant} factsShown={flip === 1 ? facts : 4}
              onStage={(s) => { setInstant(false); setFlip(s); setFacts(4); setFlipPlayed(true); }}
              onOpen={(rec) => setOpen({ id: rec === "ltip" ? "ceo" : "sdir", rec })} />
          </div>
          <p className="mt-10 text-[16px] text-ash-700">Act by <span className="font-semibold text-ink">the December pay review</span>. Next chance: Dec 2027.</p>
        </div>
      </section>

      {open && <Profile id={open.id} rec={open.rec} onClose={() => setOpen(null)} onRound={(i) => { setOpen(null); setRi(i); toStage(); }} />}
    </div>
  );
}

/** Before round 1: four people, each with the records they were learned from. */
function Intro({ onStart, onOpen }: { onStart: () => void; onOpen: (id: ActorId) => void }) {
  const sample: ActorId[] = ["kest", "upb", "sellers", "quiet"];
  return (
    <div>
      <p className="text-[1.6rem] leading-tight font-semibold">Each person is learned from their records.</p>
      <ul className="mt-6 grid grid-cols-2 gap-x-10 gap-y-8">
        {sample.map((id) => {
          const a = actor(id);
          const l = a.learned.find((x) => x.kind === "guess") ?? a.learned[0];
          return (
            <li key={id}>
              <button type="button" onClick={() => onOpen(id)} className="group flex w-full flex-col text-left">
                <span className="flex flex-wrap gap-1.5">{a.records.slice(0, 3).map((r) => <FileChip key={r} id={r} />)}</span>
                <span className="mt-2 flex items-center gap-2 text-ash-300" aria-hidden>
                  <svg viewBox="0 0 12 22" className="h-5 w-3"><path d="M6 0v19M1 14l5 6 5-6" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                </span>
                <span className="mt-1 text-[1.2rem] font-semibold group-hover:text-inside">{nm(id)}</span>
                <span className={`mt-0.5 text-[16px] leading-snug ${l.kind === "guess" ? "text-[#865800]" : "text-ash-700"}`}>
                  {l.kind === "guess" ? "No record yet: answers are a guess." : l.text}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <button onClick={onStart} className="mt-10 bg-inside px-5 py-3 text-[16px] font-semibold text-paper hover:bg-ink">Start round 1 →</button>
    </div>
  );
}

function ReactionItem({ r, st, onOpen }: { r: Reaction; st: SegState; onOpen: (id: ActorId) => (rec: RecordId) => void }) {
  const a = actor(r.who);
  if (st.phase === "hidden") return null;
  if (st.phase === "status") {
    return <li className="py-2"><Working text={r.rec ? `${nm(r.who)} · reading ${recName(r.rec)}` : `${nm(r.who)} · no record found`} /></li>;
  }
  return (
    <li className="grid grid-cols-[12px_11rem_minmax(0,1fr)] items-baseline gap-x-4 py-3">
      <span aria-hidden className={`h-2.5 w-2.5 translate-y-[-1px] ${a.event ? "" : "rounded-full"}`} style={{ background: reactionColor(r) }} />
      <span className={`text-[15px] font-semibold ${a.side === "inside" ? "text-inside" : "text-ink"}`}>{a.event ? "Event" : nm(r.who)}</span>
      <div>
        <p className="text-[18px] leading-snug"><Streamed text={r.text} s={st} /></p>
        {st.phase === "done" && <div className="log-in mt-1.5"><Source ev={r.ev} rec={r.rec} also={r.also} onOpen={onOpen(r.who)} /></div>}
      </div>
    </li>
  );
}

/** One round, generated as you watch: each person reads their record, then answers. Then the risk it reveals. */
function RoundCard({ round, last, onRanking, instant, onDone, onProgress, onOpen }: {
  round: Round; last: boolean; onRanking: () => void; instant: boolean; onDone: () => void;
  onProgress: (active: ActorId | null, shown: ActorId[]) => void;
  onOpen: (id: ActorId) => (rec: RecordId) => void;
}) {
  const items = round.items;
  const { states } = useScript([...items.map((r) => r.text.length), ...round.breaks.map((b) => b.text.length)], { instant, onDone });
  const brkSt = states.slice(items.length);

  const activeIdx = items.findIndex((_, i) => states[i].phase === "status" || states[i].phase === "streaming");
  const active = activeIdx >= 0 ? items[activeIdx].who : null;
  const shown = items.filter((_, i) => states[i].phase === "streaming" || states[i].phase === "done").map((r) => r.who);
  const sig = `${active}|${shown.join(",")}`;
  useEffect(() => { onProgress(active, shown); }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <p className="flex items-center gap-3 text-[14px] text-ash-500">
        <span>Round {round.n} · {round.date}</span>
        <span className={`rounded-full px-2 py-px text-[12.5px] ${round.tag === "records" ? "bg-mist text-ash-700" : "border border-dashed border-inside text-inside"}`}>
          {round.tag === "records" ? "Happened" : "Forecast"}
        </span>
      </p>
      <p className={`display mt-2 text-[clamp(2rem,2.8vw,2.7rem)] ${round.key ? "text-break" : ""}`}>{round.title}</p>

      <ul className="mt-5 flex flex-col divide-y divide-line/70">
        {items.map((r, i) => <ReactionItem key={r.who + r.text} r={r} st={states[i]} onOpen={onOpen} />)}
      </ul>

      {brkSt.some((s) => s.phase !== "hidden") && (
        <div className={`mt-6 border-l-4 border-break py-1 pl-5 ${round.key ? "bg-break-soft py-4" : ""}`}>
          {round.breaks.map((b, i) => {
            const s = brkSt[i];
            if (s.phase === "hidden") return null;
            if (s.phase === "status") return <div key={b.id} className="py-1"><Working text="Checking for risks" /></div>;
            return (
              <div key={b.id} className="flex items-baseline gap-3 py-1">
                <span className="shrink-0 text-[13px] font-semibold text-break">Risk</span>
                <p className={`font-semibold text-break ${round.key ? "text-[1.6rem] leading-tight" : "text-[19px] leading-snug"}`}><Streamed text={b.text} s={s} /></p>
                {s.phase === "done" && (
                  <span className={`log-in ml-auto shrink-0 rounded-full px-2 py-px text-[12.5px] ${CHECK_BY_BREAK[b.id] ? "bg-mist text-ash-700" : "bg-break text-paper"}`}>
                    {CHECK_BY_BREAK[b.id] ? "Flagged in step 1" : "New"}
                  </span>
                )}
              </div>
            );
          })}
          {last && brkSt.every((s) => s.phase === "done") && <button onClick={onRanking} className="log-in mt-3 bg-break px-5 py-2.5 text-[16px] font-semibold text-paper hover:bg-ink">See the ranking ↓</button>}
        </div>
      )}
    </div>
  );
}
