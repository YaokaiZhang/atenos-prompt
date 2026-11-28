"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BREAK_TEXT, CAST, CHECK_BY_BREAK, CHECKS, EVIDENCE_MIX, MOVE, OPTION_NAME, RECORDS, ROUNDS, RUN, SOURCE_FILES, THE_RULE,
  actor, type ActorId, type Reaction, type RecordId, type Round,
} from "@/lib/vireon";
import { RankingFlip } from "@/components/ui/RankingFlip";
import { Streamed, Working, useScript, type SegState } from "@/lib/stream";
import { Check } from "./Check";
import { Roster, reactionColor } from "./Roster";
import { Profile } from "./Profile";
import { Chain } from "./Chain";
import { RunMap } from "./RunMap";
import { Cite, FileChip } from "./Records";

const ALL_BREAKS = ROUNDS.flatMap((r) => r.breaks.map((b) => b.id));
const LAST = ROUNDS.length - 1;
const FIRST_REHEARSED = ROUNDS.findIndex((r) => r.tag === "rehearsed");
const ANSWERS = ROUNDS.reduce((n, r) => n + r.items.length, 0);
const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;


/** The agent a record belongs to, for opening it from a conflict card. */
const ownerOf = (rec: RecordId): ActorId => (CAST.find((a) => a.records.includes(rec)) ?? CAST[0]).id;

/** Generation time of each answer in this run, from the run start. */
const STAMPS: string[][] = (() => {
  let s = 9 * 3600 + 13 * 60 + 4;
  return ROUNDS.map((r) => r.items.map((it) => {
    s += 5 + Math.round(it.text.length / 9);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }));
})();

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
      {/* the run: what is being tested, on what */}
      <section className="mx-auto max-w-[1500px] px-4 pt-5 pb-6 md:px-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-10">
          <div>
            <p className="font-mono text-[13px] tracking-wide text-ash-700 uppercase">Move under review</p>
            <h1 className="display mt-1.5 text-[clamp(2.4rem,3.6vw,3.4rem)]">{MOVE.title}</h1>
            <div className="mt-4 flex flex-wrap gap-2">
              {(["A", "B", "C"] as const).map((k) => (
                <span key={k} className="flex items-center gap-2 border border-ink/60 bg-card px-2.5 py-1">
                  <span className="figure text-xl">{k}</span>
                  <span className="text-[15px] font-medium">{OPTION_NAME[k]}</span>
                </span>
              ))}
            </div>
          </div>
          <dl className="grid grid-cols-4 border-y border-ink/70">
            {[
              ["Records", String(SOURCE_FILES), "files from 12 sources"],
              ["Agents", String(CAST.length), `${CAST.filter((a) => a.side === "inside").length} inside · ${CAST.filter((a) => a.side === "outside").length} outside`],
              ["Rounds", String(ROUNDS.length), "21 Oct → Mar 2027"],
              ["Answers", String(ANSWERS), `${ANSWERS - EVIDENCE_MIX.guess} cite a record`],
            ].map(([k, v, s], i) => (
              <div key={k} className={`px-3 py-3 ${i > 0 ? "border-l border-line" : ""}`}>
                <dt className="font-mono text-[12.5px] tracking-wide text-ash-700 uppercase">{k}</dt>
                <dd className="figure mt-1 text-[2.2rem]">{v}</dd>
                <dd className="text-[13.5px] leading-tight text-ash-700">{s}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Step 1: the check */}
      <Check onRehearse={toStage} onOpen={(rec) => setOpen({ id: ownerOf(rec), rec })} />

      {/* Step 2: the rounds, at the reader's pace */}
      <section ref={stageRef} className="scroll-mt-0 border-t border-ink/80" aria-label="Step 2: rehearse in rounds">
        <div className={`sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur transition-[transform,opacity] duration-300 ${flipNear ? "pointer-events-none -translate-y-full opacity-0" : ""}`}>
          <div className="mx-auto flex max-w-[1500px] items-center gap-x-4 px-4 py-2.5 md:px-10">
            <ol className="flex items-stretch gap-1" aria-label="Rounds">
              {ROUNDS.map((r, i) => {
                const on = ri === i;
                const seen = i <= ri;
                return (
                  <li key={r.n} className="flex items-stretch">
                    {i === FIRST_REHEARSED && (
                      <span className="mx-1.5 flex flex-col items-center justify-center" title="Run date: rounds before it are replayed from records, rounds after it are rehearsed">
                        <span className="font-mono text-[11px] leading-none text-ash-700">27 Nov</span>
                        <span className="my-0.5 h-5 border-l-2 border-dashed border-ash-500" />
                        <span className="font-mono text-[11px] leading-none text-ash-700">today</span>
                      </span>
                    )}
                    <button onClick={() => goTo(i)} aria-label={`Round ${r.n}: ${r.title}`} aria-current={on ? "step" : undefined}
                      className={`flex h-[3.3rem] flex-col justify-center border px-2.5 text-left transition-colors ${on ? (r.key ? "border-break bg-break text-paper" : "border-ink bg-ink text-paper") : seen ? "border-ink/70 bg-card hover:bg-mist" : r.tag === "rehearsed" ? "border-dashed border-ash-300 text-ash-700 hover:border-ink" : "border-line text-ash-700 hover:border-ink"}`}>
                      <span className="font-mono text-[12px] leading-none whitespace-nowrap opacity-80">{r.n} · {r.tabDate}</span>
                      <span className="mt-1 text-[15px] leading-none font-semibold whitespace-nowrap">{r.tab}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="flex items-baseline gap-2 border-l border-ink/60 pl-4 text-[15px] whitespace-nowrap text-ash-700" aria-live="polite">
              Blind spots <span className={`font-mono text-[17px] font-semibold ${found.size ? "text-break" : "text-ash-500"}`}>{found.size}</span>
            </p>
            <div className="ml-auto flex items-center gap-2">
              <button onClick={back} disabled={ri <= 0} className="border border-ink px-3 py-2.5 text-[16px] font-semibold hover:bg-mist disabled:border-line disabled:text-ash-300 disabled:hover:bg-transparent" aria-keyshortcuts="ArrowLeft">←</button>
              <button onClick={next} className={`min-w-[9.5rem] px-4 py-2.5 text-[16px] font-semibold text-paper hover:bg-ink ${ri === LAST && played.has(ri) ? "bg-break" : "bg-inside"}`} aria-keyshortcuts="ArrowRight">
                {ri < 0 ? "Start round 1 →" : !played.has(ri) ? "Show it all" : ri < LAST ? "Next round →" : "See the ranking ↓"}
              </button>
              <button onClick={skip} className="pl-1 text-[15px] whitespace-nowrap underline underline-offset-2">Skip</button>
              {ri >= 0 && <button onClick={reset} className="pl-1 text-[15px] text-ash-700 underline underline-offset-2">Restart</button>}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[1500px] px-4 py-6 md:px-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,370px)_minmax(0,1fr)] lg:gap-12">
            <aside>
              <Roster now={now} earlier={earlier} active={round && !played.has(ri) ? progress.active : null} onOpen={(id) => setOpen({ id })} />
              <div className="mt-5 border-t-2 border-ink pt-2">
                <p className="text-lg font-semibold">Blind spots</p>
                {found.size === 0 && <p className="mt-1 text-[15px] text-ash-500">None yet.</p>}
                <ul className="mt-1.5 flex flex-col gap-1.5">
                  {ALL_BREAKS.filter((id) => found.has(id)).map((id) => (
                    <li key={id} className={`log-in grid grid-cols-[2rem_1fr] text-[15px] leading-snug ${id === "B5" ? "font-semibold text-break" : "text-ink"}`}>
                      <span className="font-mono text-[13px] text-break">{id}</span>
                      <span>{BREAK_TEXT[id]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            <div ref={cardRef} className="min-w-0 scroll-mt-28">
              {!round ? (
                <Intro onStart={next} onOpen={(id) => setOpen({ id })} />
              ) : (
                <RoundCard key={round.n} round={round} ri={ri} last={ri === LAST} onRanking={playFlip} instant={played.has(ri)} onDone={() => markPlayed(ri)}
                  onProgress={onProgress} onOpen={openRec} />
              )}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[1500px] px-4 pb-10 md:px-10">
          <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
            <p className="text-lg font-semibold">Run map · who reacted, and what set them off</p>
            <p className="flex items-center gap-4 font-mono text-[13px] text-ash-700">
              <span className="flex items-center gap-1.5"><span className="h-px w-5 bg-ash-500" />within a round</span>
              <span className="flex items-center gap-1.5"><span className="h-0.5 w-5 bg-break/60" />from an earlier round</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border-[1.5px] border-ash-500" />in a chain only</span>
            </p>
          </div>
          <div className="mt-2"><RunMap shown={new Set(ROUNDS.map((_, i) => i).filter((i) => i < ri || played.has(i)))} current={ri} onRound={(i) => { setRi(i); toStage(); }} /></div>
        </div>
      </section>

      {/* The ranking flip */}
      <section ref={flipRef} id="flip" className="scroll-mt-0 border-t-2 border-ink bg-card" aria-label="The ranking">
        <div className="mx-auto max-w-[1500px] px-4 py-10 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[13px] tracking-wide text-ash-700 uppercase">Ranking · after {ROUNDS.length} rounds</p>
              <h2 className="display mt-3 text-[clamp(2.4rem,4vw,3.8rem)]">
                {flipStage === 0 ? "How the options rank" : flipStage === 1 ? <>A drops to last. <span className="text-break">Its team is paid to grow the US.</span></> : <>One pay change. <span className="text-settle">A is first again.</span></>}
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-ash-700">
                <span>Rests on</span>
                <FileChip id="comp" onOpen={(rec) => setOpen({ id: "sdir", rec })} />
                <FileChip id="ltip" onOpen={(rec) => setOpen({ id: "ceo", rec })} />
                <a href="#check" className="underline underline-offset-2">Conflict in step 1: {CHECKS[0].title.toLowerCase()}</a>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {flip < 2 ? (
                <button onClick={() => { setInstant(false); setFlip(2); setFacts(4); setFlipPlayed(true); }} disabled={flip === 0}
                  className="bg-settle px-5 py-3 text-[17px] font-semibold text-paper hover:bg-ink disabled:opacity-40">
                  Try one change: a pay change in December
                </button>
              ) : (
                <button onClick={() => { setInstant(false); setFlip(1); setFacts(4); }} className="border border-ink px-5 py-3 text-[17px] font-semibold hover:bg-paper">Undo the change</button>
              )}
            </div>
          </div>
          <div className="mt-8">
            <RankingFlip fromCheck instant={instant} stage={flipStage} onStage={(s) => { setInstant(false); setFlip(s); setFacts(4); setFlipPlayed(true); }} factsShown={flip === 1 ? facts : 4} />
          </div>
          <div className="mt-8 grid gap-6 border-t border-ink pt-5 md:grid-cols-[auto_1fr] md:items-baseline md:gap-10">
            <p className="font-mono text-[13px] tracking-wide text-ash-700 uppercase">Last date to act</p>
            <p className="text-xl"><span className="font-semibold">{THE_RULE.last}.</span> <span className="text-ash-700">{THE_RULE.window}</span></p>
          </div>
        </div>
      </section>

      {open && <Profile id={open.id} rec={open.rec} onClose={() => setOpen(null)} onRound={(i) => { setOpen(null); setRi(i); toStage(); }} />}
    </div>
  );
}

/** Before round 1: the cast is ready. One agent's profile shown as a sample, so the learning is visible from the start. */
function Intro({ onStart, onOpen }: { onStart: () => void; onOpen: (id: ActorId) => void }) {
  const sample: ActorId[] = ["kest", "brindle", "sellers", "quiet"];
  return (
    <div>
      <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
        <p className="text-lg font-semibold">Step 2 · Rehearse in rounds</p>
        <p className="font-mono text-[13px] text-ash-500">{ROUNDS.length} rounds · {ROUNDS.filter((r) => r.tag === "records").length} replayed from records, {ROUNDS.filter((r) => r.tag === "rehearsed").length} rehearsed</p>
      </div>
      <p className="mt-4 max-w-[60ch] text-[17px] text-ash-700">Each agent was built from its own records. Four of them:</p>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {sample.map((id) => {
          const a = actor(id);
          const l = a.learned.find((x) => x.kind === "guess") ?? a.learned[0];
          return (
            <li key={id}>
              <button type="button" onClick={() => onOpen(id)} className="flex h-full w-full flex-col border border-ink/50 bg-card p-4 text-left hover:border-ink hover:bg-paper">
                <span className={`font-mono text-[12.5px] tracking-wide uppercase ${a.side === "inside" ? "text-inside" : "text-ash-700"}`}>{a.side === "inside" ? "Inside" : "Outside"} · {a.kind}</span>
                <span className={`mt-0.5 text-[1.2rem] font-semibold ${a.side === "inside" ? "text-inside" : ""}`}>{a.name}</span>
                <span className="mt-2 flex flex-col gap-0.5">
                  {a.records.slice(0, 3).map((r) => <FileChip key={r} id={r} />)}
                </span>
                <span className="mt-auto pt-3"><Cite ev={{ kind: l.kind, text: l.text }} owner={a.owner} /></span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex items-center gap-5">
        <button onClick={onStart} className="bg-inside px-5 py-3 text-[17px] font-semibold text-paper hover:bg-ink">Start round 1 →</button>
        <p className="text-[15px] text-ash-700">Click any agent in the cast to see its records.</p>
      </div>
    </div>
  );
}

function ReactionItem({ r, st, stamp, onOpen }: { r: Reaction; st: SegState; stamp: string; onOpen: (id: ActorId) => (rec: RecordId) => void }) {
  const a = actor(r.who);
  if (st.phase === "hidden") return null;
  if (st.phase === "status") {
    return <li className="py-1"><Working text={r.rec ? `${a.name} · reading ${RECORDS[r.rec].file}` : `${a.name} · searching ${a.records.length} records · no match`} /></li>;
  }
  const inside = a.side === "inside";
  return (
    <li className="grid grid-cols-[14px_minmax(0,1fr)] gap-x-3 border-t border-line pt-3">
      <span aria-hidden className={`mt-[7px] h-3 w-3 ${a.event ? "" : "rounded-full"}`} style={{ background: reactionColor(r) }} />
      <div>
        <p className="flex items-baseline gap-2">
          <span className={`text-[17px] font-bold ${inside ? "text-inside" : "text-ink"}`}>{a.name}</span>
          <span className="text-[14px] text-ash-500">{a.event ? "Event" : a.kind}{r.date ? ` · ${r.date}` : ""}</span>
          {r.from && <span className="border border-line px-1.5 font-mono text-[12px] text-ash-700">← round {r.from}</span>}
          <span className="ml-auto font-mono text-[12px] text-ash-300">{stamp}</span>
        </p>
        <p className="mt-0.5 text-[18px] leading-snug"><Streamed text={r.text} s={st} /></p>
        {r.ev && st.phase === "done" && <div className="log-in"><Cite ev={r.ev} rec={r.rec} also={r.also} q={r.q} onOpen={onOpen(r.who)} owner={a.owner} /></div>}
      </div>
    </li>
  );
}

/** One round, generated as you watch: each agent reads its record, then writes its answer at reading speed. Then the chain, then the blind spot. */
function RoundCard({ round, ri, last, onRanking, instant, onDone, onProgress, onOpen }: {
  round: Round; ri: number; last: boolean; onRanking: () => void; instant: boolean; onDone: () => void;
  onProgress: (active: ActorId | null, shown: ActorId[]) => void;
  onOpen: (id: ActorId) => (rec: RecordId) => void;
}) {
  const items = round.items;
  const CHAIN_LEN = 30;
  const { states } = useScript([...items.map((r) => r.text.length), CHAIN_LEN, ...round.breaks.map((b) => b.text.length)], { instant, onDone });
  const chainSt = states[items.length];
  const brkSt = states.slice(items.length + 1);
  const resRef = useRef<HTMLDivElement>(null);

  // tell the cast who is writing, and who has answered
  const activeIdx = items.findIndex((_, i) => states[i].phase === "status" || states[i].phase === "streaming");
  const active = activeIdx >= 0 ? items[activeIdx].who : null;
  const shown = items.filter((_, i) => states[i].phase === "streaming" || states[i].phase === "done").map((r) => r.who);
  const sig = `${active}|${shown.join(",")}`;
  useEffect(() => { onProgress(active, shown); }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col gap-3">
      <div className={`border-b-2 pb-3 ${round.key ? "border-break" : "border-ink"}`}>
        <p className="flex items-center gap-3 font-mono text-[13.5px] tracking-wide text-ash-700 uppercase">
          <span>Round {round.n} of {ROUNDS.length} · {round.date}</span>
          <span className={`border px-1.5 py-px text-[12px] ${round.tag === "records" ? "border-ink text-ink" : "border-dashed border-inside text-inside"}`}>
            {round.tag === "records" ? "Replayed from records" : "Rehearsed"}
          </span>
        </p>
        <p className={`display mt-2 text-[clamp(2.1rem,3vw,2.9rem)] ${round.key ? "text-break" : ""}`}>{round.title}</p>
      </div>

      <ul className="flex flex-col gap-3">
        {items.map((r, i) => <ReactionItem key={r.who + r.text} r={r} st={states[i]} stamp={STAMPS[ri][i]} onOpen={onOpen} />)}
      </ul>

      {chainSt.phase === "status" && <Working text="Linking reactions across the cast" />}
      {(chainSt.phase === "streaming" || chainSt.phase === "done") && (
        <div className="log-in mt-2 border-t-2 border-ink/80 pt-3">
          <p className="mb-2 font-mono text-[13px] tracking-wide text-ash-700 uppercase">What led to what</p>
          <div className="flex flex-col gap-2.5">{round.chains.map((c, i) => <Chain key={i} steps={c} />)}</div>
        </div>
      )}

      {brkSt.some((s) => s.phase !== "hidden") && (
        <div ref={resRef} className={`mt-2 border p-4 ${round.key ? "border-2 border-break bg-break-soft" : "border-break/60"}`}>
          <p className="font-mono text-[13px] tracking-wide text-break uppercase">Blind spot{round.breaks.length > 1 ? "s" : ""} found</p>
          {round.breaks.map((b, i) => {
            const s = brkSt[i];
            if (s.phase === "hidden") return null;
            if (s.phase === "status") return <div key={b.id} className="mt-2"><Working text="Comparing with step 1" /></div>;
            return (
              <div key={b.id} className="mt-1.5">
                <p className={`font-semibold text-break ${round.key ? "display text-[clamp(1.8rem,2.6vw,2.4rem)]" : "text-[19px] leading-snug"}`}>
                  <span className="mr-2 font-mono text-[14px] font-normal">{b.id}</span><Streamed text={b.text} s={s} />
                </p>
                {s.phase === "done" && (
                  <p className={`log-in mt-1 text-[15px] ${round.key ? "font-semibold text-ink" : "text-ash-700"}`}>
                    {CHECK_BY_BREAK[b.id] ? (round.key ? "The cost of the pay plan conflict from step 1." : `Flagged in step 1: ${CHECK_BY_BREAK[b.id].label.toLowerCase()}.`) : "Not visible in step 1. Found only by rehearsing."}
                  </p>
                )}
              </div>
            );
          })}
          {last && brkSt.every((s) => s.phase === "done") && <button onClick={onRanking} className="log-in mt-4 bg-break px-5 py-3 text-[17px] font-semibold text-paper hover:bg-ink">See what it does to the ranking ↓</button>}
        </div>
      )}
    </div>
  );
}

