"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BREAK_TEXT, CHECK_BY_BREAK, CHECKS, IN_ROOM, MOVE, OPTION_NAME, ROUNDS, THE_RULE, actor, type ActorId, type Reaction, type Round } from "@/lib/vireon";
import { Ring, reactionColor } from "./Ring";
import { CountUp } from "./CountUp";
import { RankingFlip } from "@/components/ui/RankingFlip";
import { EvidenceChip } from "@/components/ui/Evidence";
import { SourceChip } from "@/components/ui/Source";
import { Check } from "./Check";
import { Streamed, Working, useScript } from "@/lib/stream";

const ALL_BREAKS = ROUNDS.flatMap((r) => r.breaks.map((b) => b.id));
const LAST = ROUNDS.length - 1;
const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;

/** Autoplay holds a finished round this long before moving on. Streaming already runs at reading speed. */
const HOLD_MS = 9000;

const TAB = ["A US tariff", "Customers ask", "The plant", "Renewals", "Pay review"];

const RECORDS = ["growth proposal", "2027 pay plan", "leadership dashboard", "meeting notes", "customer emails", "contracts"];

export function Demo() {
  /** Round shown: -1 before the rehearsal starts. The reader moves on; nothing advances unless asked. */
  const [ri, setRi] = useState(-1);
  const [auto, setAuto] = useState(false);
  const [flip, setFlip] = useState<0 | 1 | 2>(0);
  const [facts, setFacts] = useState(0);
  const [instant, setInstant] = useState(false);
  const [flipPlayed, setFlipPlayed] = useState(false);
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
    setAuto(false); setInstant(false); setFlip(0); setFacts(0); setFlipPlayed(true);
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
  const back = useCallback(() => { setAuto(false); setRi((r) => Math.max(0, r - 1)); }, []);
  const goTo = (i: number) => { setAuto(false); setRi(i); };
  const reset = () => { flipTimers.current.forEach(clearTimeout); setPlayed(new Set()); setRi(-1); setAuto(false); setFlip(0); setFacts(0); setInstant(false); setFlipPlayed(false); };
  const toggleAuto = () => {
    if (auto) { setAuto(false); return; }
    if (ri < 0) { setRi(0); toStage(); }
    else if (ri >= LAST) setRi(0);
    setAuto(true);
  };
  /** Skip: straight to the settled result, with the on-paper ranks shown inline. */
  const skip = () => {
    flipTimers.current.forEach(clearTimeout);
    setAuto(false); setPlayed(new Set(ROUNDS.map((_, i) => i))); setRi(LAST); setInstant(true); setFlip(1); setFacts(4); setFlipPlayed(true);
    setTimeout(() => flipRef.current?.scrollIntoView({ behavior: "auto", block: "start" }), 30);
  };

  // opt-in autoplay: hold each round long enough to read it; stop on the pay review, never scroll away from it
  useEffect(() => {
    if (!auto || ri < 0) return;
    if (ri >= LAST) { if (played.has(ri)) setAuto(false); return; }
    if (!played.has(ri)) return; // wait for the round to finish generating
    const id = setTimeout(() => setRi((r) => r + 1), HOLD_MS);
    return () => clearTimeout(id);
  }, [auto, ri, played]);

  // keyboard: ← and → move between rounds
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); setAuto(false); next(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); back(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back]);

  // keep the round heading clear of the sticky bar when the round changes
  useEffect(() => {
    if (ri < 0) return;
    const el = cardRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    const bar = 120;
    if (top < bar) window.scrollBy({ top: top - bar, behavior: smooth() });
  }, [ri]);

  const round = ri >= 0 ? ROUNDS[ri] : null;
  const reacted = new Map<ActorId, Reaction>();
  round?.inside.concat(round.outside).forEach((r) => reacted.set(r.who, r));
  const found = new Set<string>();
  ROUNDS.forEach((r, i) => { if (i <= ri) r.breaks.forEach((b) => found.add(b.id)); });
  const flipStage = flip === 0 && !flipPlayed ? 0 : flip;

  return (
    <div>
      {/* The worked example: what goes in */}
      <section className="mx-auto max-w-[1500px] px-4 pt-1 pb-5 md:px-10">
        <p className="text-lg font-semibold text-ash-700">A worked example with a fictional company: Vireon, a pump maker with a plant in Brno. All data is simulated.</p>
        <div className="mt-3 grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-10">
          <div>
            <p className="text-lg font-semibold text-ash-700">The move</p>
            <h1 className="display mt-1 text-[clamp(2.6rem,4.2vw,4rem)]">{MOVE.title}</h1>
          </div>
          <div>
            <p className="mb-2 text-lg font-semibold text-ash-700">Three options to compare</p>
            <div className="flex gap-2">
              {(["A", "B", "C"] as const).map((k) => (
                <div key={k} className="flex-1 border-2 border-ink bg-card px-3 py-2">
                  <span className="figure text-3xl">{k}</span>
                  <span className="mt-1 block text-base leading-tight font-semibold">{OPTION_NAME[k]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-3">
          <span className="text-lg font-semibold">Records the AI read:</span>
          {RECORDS.map((r) => <SourceChip key={r} text={r} />)}
          <span className="text-lg text-ash-700">From these, AI agents learn how each party has responded before.</span>
        </div>
      </section>

      {/* Step 1: the check */}
      <Check onRehearse={() => { setRi(0); toStage(); }} />

      {/* Step 2: the rounds, at the reader's pace */}
      <section ref={stageRef} className="scroll-mt-2 border-t border-ink/80" aria-label="Round by round playback">
        <div className={`sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur transition-[transform,opacity] duration-300 ${flipNear ? "pointer-events-none -translate-y-full opacity-0" : ""}`}>
          <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 md:px-10">
            <ol className="flex flex-wrap items-center gap-1.5" aria-label="Rounds">
              {ROUNDS.map((r, i) => {
                const on = ri === i;
                const seen = i <= ri;
                return (
                  <li key={r.n}>
                    <button onClick={() => goTo(i)} aria-label={`Round ${r.n}: ${r.title}`} aria-current={on ? "step" : undefined}
                      className={`flex h-[3.6rem] flex-col justify-center border-2 px-2.5 text-left transition-colors ${on ? (r.key ? "border-break bg-break text-paper" : "border-ink bg-ink text-paper") : seen ? "border-ink hover:bg-mist" : "border-line text-ash-700 hover:border-ink"}`}>
                      <span className="text-base leading-none font-semibold">Round {r.n}</span>
                      <span className="mt-1 text-base leading-none whitespace-nowrap opacity-90">{TAB[i]}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="flex items-baseline gap-2.5 border-l-2 border-ink pl-4" aria-live="polite">
              <span className="text-lg leading-tight font-medium text-ash-700">Blind spots<br />found</span>
              <span className={`figure text-5xl ${found.size ? "text-break" : ""}`}><CountUp value={found.size} format={(n) => String(Math.round(n))} ms={500} /></span>
            </div>
            <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
              <button onClick={back} disabled={ri <= 0} className="border-2 border-ink px-3.5 py-3 text-lg font-semibold hover:bg-mist disabled:border-line disabled:text-ash-300 disabled:hover:bg-transparent" aria-keyshortcuts="ArrowLeft">← Back</button>
              <button onClick={() => { setAuto(false); next(); }} className={`px-4 py-3.5 text-lg font-semibold text-paper hover:bg-ink ${ri === LAST ? "bg-break" : "bg-inside"}`} aria-keyshortcuts="ArrowRight">
                {ri < 0 ? "Start round 1 →" : !played.has(ri) ? "Show it all" : ri < LAST ? "Next round →" : "See the ranking ↓"}
              </button>
              <button onClick={toggleAuto} className="px-1.5 py-3 text-lg font-medium underline underline-offset-4">{auto ? "❚❚ Stop" : "▶ Autoplay"}</button>
              <button onClick={skip} className="px-1.5 py-3 text-lg font-medium underline underline-offset-4">Skip to the result</button>
              {ri >= 0 && <button onClick={reset} className="px-1.5 py-3 text-lg font-medium underline underline-offset-4">Restart</button>}
            </div>
          </div>
          {auto && round && ri < LAST && played.has(ri) && <div key={`bar-${ri}`} className="h-1 origin-left bg-inside autoplay-bar" style={{ animationDuration: `${HOLD_MS}ms` }} aria-hidden />}
        </div>

        <div className="mx-auto max-w-[1500px] px-4 py-6 md:px-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
            <div>
              <div className="mx-auto max-w-[440px]">
                <Ring inRoom={IN_ROOM} reacted={reacted} active={null} activeKey={`${ri}`} round={ri + 1} phase="idle" />
              </div>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-lg text-ash-700">
                <span className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 rounded-full bg-inside" />Inside Vireon</span>
                <span className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 border-2 border-ink" />Customers and the distributor</span>
                <span className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-dashed border-ash-500" />Not at the 26 Oct meeting</span>
              </div>
              <div className="mt-5 border-t border-ink/70 pt-4">
                <p className="text-lg font-semibold text-ash-700">Blind spots: problems nobody in the room saw</p>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {ALL_BREAKS.filter((id) => found.has(id)).map((id) => (
                    <li key={id} className={`log-in flex items-baseline gap-3 text-lg leading-snug ${id === "B5" ? "font-semibold text-break" : "text-ink"}`}>
                      <span aria-hidden className="mt-2 h-2.5 w-2.5 shrink-0 translate-y-[-0.1em] rounded-full bg-break" />
                      <span>{BREAK_TEXT[id]}</span>
                    </li>
                  ))}
                  {found.size < ALL_BREAKS.length && (
                    <li className="text-lg text-ash-700">{found.size === 0 ? "Found as the rounds play." : `${ALL_BREAKS.length - found.size} more in later rounds.`}</li>
                  )}
                </ul>
              </div>
            </div>

            <div ref={cardRef} className="min-w-0 scroll-mt-32">
              {!round ? (
                <div className="flex h-full flex-col justify-center border-2 border-ink/70 bg-card p-6 md:p-10">
                  <p className="label text-ash-700">Step 2 · Rehearse</p>
                  <p className="display mt-4 text-[clamp(2.4rem,4.5vw,4rem)]">Five rounds,<br />on the real calendar</p>
                  <p className="mt-5 max-w-[40ch] text-xl text-ash-700">From the US tariff in October to the December pay review. In each round, AI agents play every party. Each one reacts to the round before. The four problems from step 1 are part of the picture. A <span className="font-semibold text-break">blind spot</span> is a problem nobody in the room saw coming.</p>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button onClick={next} className="bg-inside px-6 py-4 text-lg font-semibold text-paper hover:bg-ink">Start round 1 →</button>
                    <span className="text-lg text-ash-700">Go at your own pace: Next, or the ← → keys.</span>
                  </div>
                </div>
              ) : (
                <RoundCard key={round.n} round={round} last={ri === LAST} onRanking={playFlip} instant={played.has(ri)} onDone={() => markPlayed(ri)} />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* The ranking flip */}
      <section ref={flipRef} id="flip" className="scroll-mt-0 border-t-2 border-ink bg-card" aria-label="The ranking flip">
        <div className="mx-auto max-w-[1500px] px-4 py-12 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <a href="#check" className="inline-flex items-center gap-3 border-2 border-break bg-break-soft px-3 py-1.5 text-lg font-semibold text-break hover:bg-paper">
                <span>Found in step 1: {CHECKS[0].title.toLowerCase()}.</span>
              </a>
              <p className="label mt-4 text-break">The key result</p>
              <h2 className="display mt-3 text-[clamp(2.8rem,5vw,4.8rem)]">
                {flipStage === 0 ? "How the options rank" : flipStage === 1 ? <>A drops to last. <span className="text-break">Its team is paid to grow the US.</span></> : <>One pay change. <span className="text-settle">A is first again.</span></>}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {flip < 2 ? (
                <button onClick={() => { setInstant(false); setFlip(2); setFacts(4); setFlipPlayed(true); }} disabled={flip === 0}
                  className="bg-settle px-6 py-4 text-lg font-semibold text-paper hover:bg-ink disabled:opacity-40">
                  Try one change: sign a pay change at the December review
                </button>
              ) : (
                <button onClick={() => { setInstant(false); setFlip(1); setFacts(4); }} className="border-2 border-ink px-5 py-3.5 text-lg font-semibold hover:bg-paper">Undo the change</button>
              )}
            </div>
          </div>
          <div className="mt-8">
            <RankingFlip fromCheck instant={instant} stage={flipStage} onStage={(s) => { setInstant(false); setFlip(s); setFacts(4); setFlipPlayed(true); }} factsShown={flip === 1 ? facts : 4} />
          </div>
          <div className="mt-8 grid gap-6 border-t-2 border-ink pt-6 md:grid-cols-[auto_1fr] md:items-baseline md:gap-10">
            <p className="label text-ash-700">Last date to act</p>
            <p className="text-2xl"><span className="display text-[2.4rem]">{THE_RULE.last}.</span> <span className="text-ash-700">{THE_RULE.window}</span></p>
          </div>
        </div>
      </section>
    </div>
  );
}

function Who({ id }: { id: ActorId }) {
  const a = actor(id);
  return <span className={`font-bold ${a.side === "inside" ? "text-inside" : "text-ink"}`}>{a.name}</span>;
}

function ReactionItem({ r, st }: { r: Reaction; st: SegLike }) {
  if (st.phase === "hidden") return null;
  if (st.phase === "status") return <li><Working text={r.reads ?? `Writing as ${actor(r.who).name}`} /></li>;
  return (
    <li className="border-l-4 py-1.5 pl-4" style={{ borderColor: reactionColor(r) }}>
      <p className="text-xl leading-snug"><Who id={r.who} />{r.date && <span className="ml-2 text-lg whitespace-nowrap text-ash-700">· {r.date}</span>}</p>
      <p className="mt-0.5 text-xl leading-snug"><Streamed text={r.text} s={st} /></p>
      {r.ev && st.phase === "done" && <p className="log-in mt-2"><EvidenceChip ev={r.ev} big /></p>}
    </li>
  );
}

type SegLike = { phase: "hidden" | "status" | "streaming" | "done"; chars: number };

/** One round, generated as you watch: each party is read, then writes its answer at reading speed. Then it holds. */
function RoundCard({ round, last, onRanking, instant, onDone }: { round: Round; last: boolean; onRanking: () => void; instant: boolean; onDone: () => void }) {
  const lanes = [
    { key: "outside", label: "Outside the company: customers and the distributor", items: round.outside },
    { key: "inside", label: "Inside the company: how Vireon actually behaves", items: round.inside },
  ] as const;
  const ordered = (round.order === "out-in" ? lanes : [lanes[1], lanes[0]]).filter((l) => l.items.length > 0);
  const items = ordered.flatMap((l) => l.items);
  const brk = round.breaks[0];
  const { states } = useScript([...items.map((r) => r.text.length), brk.text.length], { instant, onDone });
  const res = states[items.length];
  const resRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (res.phase !== "streaming" || instant) return;
    const el = resRef.current;
    if (el && el.getBoundingClientRect().bottom > window.innerHeight - 24) el.scrollIntoView({ behavior: smooth(), block: "end" });
  }, [res.phase, instant]);
  let n = 0;
  return (
    <div className="flex flex-col gap-6">
      <div className={`border-b-2 pb-4 ${round.key ? "border-break" : "border-ink"}`}>
        <p className={`label ${round.key ? "text-break" : "text-ash-700"}`}>Round {round.n} of {ROUNDS.length} · {round.date}</p>
        <p className={`display mt-2 text-[clamp(2.4rem,3.6vw,3.4rem)] ${round.key ? "text-break" : ""}`}>{round.title}</p>
        <p className="mt-2 text-lg text-ash-700">{round.flow}</p>
      </div>
      {ordered.map((l) => {
        const first = n;
        const lane = l.items.map((r) => ({ r, st: states[n++] }));
        if (states[first].phase === "hidden") return null;
        return (
          <div key={l.key}>
            <p className={`text-lg font-semibold ${l.key === "inside" ? "text-inside" : "text-ash-700"}`}>{l.label}</p>
            <ul className="mt-3 flex flex-col gap-3">
              {lane.map(({ r, st }) => <ReactionItem key={r.who + r.text} r={r} st={st} />)}
            </ul>
          </div>
        );
      })}
      {res.phase === "status" && <Working text="Comparing this round with the four problems from step 1" />}
      {(res.phase === "streaming" || res.phase === "done") && (
        <div ref={resRef} className={`scroll-mb-6 border-2 p-4 ${round.key ? "border-break bg-break-soft" : "border-break/60"}`}>
          <p className="text-lg font-semibold text-break">Blind spot found</p>
          <p className={`mt-1 font-semibold text-break ${round.key ? "display text-[clamp(2rem,3vw,2.8rem)]" : "text-xl"}`}><Streamed text={brk.text} s={res} /></p>
          {res.phase === "done" && CHECK_BY_BREAK[brk.id] && (
            <p className={`log-in mt-2 text-lg ${round.key ? "font-semibold text-ink" : "text-ash-700"}`}>
              {round.key ? "This is what the pay plan problem from step 1 costs." : `Step 1 flagged this as a ${CHECK_BY_BREAK[brk.id].label.toLowerCase()}.`}
            </p>
          )}
          {res.phase === "done" && last && <button onClick={onRanking} className="log-in mt-4 bg-break px-5 py-3 text-lg font-semibold text-paper hover:bg-ink">See what it does to the ranking ↓</button>}
        </div>
      )}
    </div>
  );
}
