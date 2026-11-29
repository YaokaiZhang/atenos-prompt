"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  CAST, CRUX_REST, CRUX_TOP, DECISION_DAY, NOT_WORTH, OPTIONS_TABLE, OPTION_NAME, OVERRULED, ROUNDS, SOURCE_FILES, TRIPWIRES,
  actor, type ActorId, type OptionKey, type Reaction, type RecordId, type Round,
} from "@/lib/vireon";
import { Working } from "@/lib/stream";
import { Wordmark } from "@/components/ui/Wordmark";
import { DocIcon, GROUPS, OPT, PROPER, SrcIcon, Tip, nm, recName } from "./Records";
import { reactionColor } from "./Roster";
import { Profile } from "./Profile";
import { Proof } from "./Backtest";
import { RankList, type RankTone } from "./Ranking";
import { Fixes } from "./Fixes";
import { CruxCard, CruxRow, Pillar, type Answer } from "@/components/ui/Crux";

/* ---------- the run: what playing it out computes from the setup ---------- */

const ALL: OptionKey[] = ["A", "B", "C"];
const FORECAST = ROUNDS;
const SALES: ActorId[] = ["sellers", "sdir", "cco"];
const DEFAULT_QUESTION = "Should Vireon lead with Southeast Asia?";

/** Each forecast round in plain words: when, what happens, who carries it, what it costs. */
const STORY: Record<number, { when: string; title: string; why: string; top: ActorId[]; result: string }> = {
  1: { when: "Dec", title: "Customers ask for a discount. You say no.", why: "The US tariff raised prices. Two key customers want a discount on their service renewal. Your rule: no discounts.", top: ["brindle"], result: "Two key customers leave: €291k a year of service lost." },
  2: { when: "Dec", title: "Next year’s sales pay is set", why: "Leading with Southeast Asia needs sellers to push it. But 2027 pay still rewards US sales most.", top: ["sellers"], result: "Nobody pushes Southeast Asia." },
  3: { when: "Jan", title: "Hiring sellers for Southeast Asia", why: "The plan spends €2.5M on new sellers in the region.", top: ["sea"], result: "Too few sellers sign. The launch stalls." },
  4: { when: "Mar", title: "US orders ship late", why: "Your factory in Europe builds the US orders, and it is short of workers.", top: ["plant", "kest"], result: "Late again: your key customer asks this rival for a quote." },
};

type Lever = { w: 60 | 45 | 30; when: "now" | "later" };
type Ranked = { order: OptionKey[]; note?: { k: OptionKey; text: string; tone: RankTone } };

/** The ranking playing it out lands on, for the cast and options chosen and an optional pay change. */
function rehearse(opts: OptionKey[], salesIn: boolean, pay: Lever | null): Ranked {
  const keep = (o: OptionKey[]) => o.filter((k) => opts.includes(k));
  if (!salesIn) return { order: keep(ALL), note: { k: "A", text: "Sales team left out: pay not tested", tone: "ash" } };
  if (!pay) return { order: keep(["C", "B", "A"]), note: { k: "A", text: "Its team is paid to grow the US", tone: "break" } };
  if (pay.when === "later") return { order: keep(["C", "B", "A"]), note: { k: "A", text: "Lands after the launch: still paid on US", tone: "break" } };
  if (pay.w === 60) return { order: keep(["C", "B", "A"]), note: { k: "A", text: "Same weights: nothing changes", tone: "break" } };
  if (pay.w === 45) return { order: keep(["C", "A", "B"]), note: { k: "A", text: "Better, but the US still pays more", tone: "ash" } };
  return { order: keep(ALL), note: { k: "A", text: "Pay now backs it", tone: "settle" } };
}

const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;
const scrollToEl = (el: HTMLElement | null) => setTimeout(() => el?.scrollIntoView({ behavior: smooth(), block: "start" }), 60);

type Open = { id: ActorId; rec?: RecordId } | null;
type Phase = "setup" | "running" | "ranked";

export function Demo() {
  const [question, setQuestion] = useState(DEFAULT_QUESTION);
  const [opts, setOpts] = useState<OptionKey[]>(ALL);
  const [cast, setCast] = useState<Set<ActorId>>(() => new Set(CAST.map((a) => a.id)));
  const [phase, setPhase] = useState<Phase>("setup");
  /** Forecast rounds started, and how many have finished computing. */
  const [started, setStarted] = useState(0);
  const [finished, setFinished] = useState(0);
  const [runId, setRunId] = useState(0);
  const [lever, setLever] = useState<Lever>({ w: 60, when: "now" });
  const [fixRun, setFixRun] = useState<Lever | null>(null);
  const [fixBusy, setFixBusy] = useState(false);
  const [open, setOpen] = useState<Open>(null);
  const roundRefs = useRef<(HTMLDivElement | null)[]>([]);
  const twistRef = useRef<HTMLElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const fixTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (fixTimer.current) clearTimeout(fixTimer.current); }, []);

  const salesIn = SALES.some((id) => cast.has(id));
  const paper = ALL.filter((k) => opts.includes(k));
  const rehearsed = rehearse(opts, salesIn, null);
  const fixed = fixRun ? rehearse(opts, salesIn, fixRun) : null;
  const canFix = salesIn && opts.includes("A");
  const computing = phase === "running" && finished < started;
  const lastDone = phase === "running" && started === FORECAST.length && finished === started;

  const run = () => {
    if (paper.length < 2 || cast.size === 0) return;
    setRunId((n) => n + 1); setPhase("running"); setStarted(1); setFinished(0);
  };
  const nextRound = () => {
    if (computing) return;
    if (started < FORECAST.length) { setStarted(started + 1); return; }
    setPhase("ranked");
  };
  const newRun = () => {
    if (fixTimer.current) clearTimeout(fixTimer.current);
    setPhase("setup"); setStarted(0); setFinished(0); setFixRun(null); setFixBusy(false); setLever({ w: 60, when: "now" });
    topRef.current?.scrollIntoView({ behavior: smooth(), block: "start" });
  };
  const rerunFix = () => {
    setFixBusy(true);
    const l = lever;
    fixTimer.current = setTimeout(() => { setFixRun(l); setFixBusy(false); }, 2100);
  };
  // bring each new round, then the result, into view once it has rendered
  useEffect(() => { if (started > 0) scrollToEl(roundRefs.current[started - 1]); }, [started, runId]);
  useEffect(() => { if (phase === "ranked") scrollToEl(twistRef.current); }, [phase]);
  const onDone = useCallback((i: number) => setFinished((f) => Math.max(f, i + 1)), []);
  const openWho = useCallback((id: ActorId, rec?: RecordId) => setOpen({ id, rec }), []);

  /* the pinned answer */
  const isA = (r: Ranked) => r.order[0] === "A";
  const answer: { label: string; tone: "ink" | "break" | "settle" } =
    phase !== "ranked" ? { label: `On paper: ${paper[0] === "A" ? "yes" : "no"}`, tone: "ink" }
      : fixed ? { label: `With one fix: ${isA(fixed) ? "yes" : "no"}`, tone: isA(fixed) ? "settle" : "break" }
        : { label: `Played out: ${isA(rehearsed) ? "yes" : "no"}`, tone: isA(rehearsed) ? "settle" : "break" };

  return (
    <div className="grid min-h-screen grid-cols-[248px_minmax(0,1fr)]">
      <Sidebar />

      <div className="min-w-0">
        {/* the question, pinned, with the current answer */}
        <div ref={topRef} />
        {phase !== "setup" && <div className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
          <div className="flex items-center gap-5 px-12 py-3.5">
            <p className="min-w-0 truncate text-[22px] font-semibold tracking-tight">{question || DEFAULT_QUESTION}</p>
            <span key={answer.label} aria-live="polite"
              className={`log-in shrink-0 rounded-full px-3.5 py-1 text-[15px] font-semibold ${answer.tone === "ink" ? "bg-mist text-ink" : answer.tone === "break" ? "bg-break text-paper" : "bg-settle text-paper"}`}>
              {answer.label}
            </span>
            <div className="ml-auto flex shrink-0 items-center gap-4">
              {phase === "running" && (
                <span className="flex items-center gap-2 text-[15px] text-ash-700">
                  <Rail n={FORECAST.length} started={started} finished={finished} />
                  Round {started} of {FORECAST.length}
                </span>
              )}
              <button onClick={newRun} className="text-[15px] text-ash-500 hover:text-ink">New run</button>
            </div>
          </div>
        </div>}

        <Setup question={question} setQuestion={setQuestion} opts={opts} setOpts={setOpts} cast={cast} setCast={setCast}
          locked={phase !== "setup"} onRun={run} />

        {/* played out, a round at a time */}
        {phase !== "setup" && (
          <section className={`bg-card px-12 pt-4 ${phase === "running" ? "pb-[45vh]" : "pb-16"}`} aria-label="Rounds">
            <div className="flex flex-col">
              {FORECAST.slice(0, started).map((r, i) => (
                <div key={`${runId}-${r.n}`} ref={(el) => { roundRefs.current[i] = el; }} className="scroll-mt-24 border-t border-line py-10 first:border-t-0">
                  <RoundBlock round={r} cast={cast} onDone={() => onDone(i)} onOpen={openWho} />
                </div>
              ))}
            </div>
            {finished > 0 && <Overruled n={ROUNDS.slice(0, finished).reduce((k, r) => k + r.items.filter((it) => it.persona && cast.has(it.who)).length, 0)} />}
            {phase === "running" && !computing && (
              <button onClick={nextRound} className={`log-in mt-2 px-6 py-3 text-[17px] font-semibold text-paper hover:bg-ink ${lastDone ? "bg-break" : "bg-inside"}`}>
                {lastDone ? "Rank the options →" : `Next round: ${STORY[FORECAST[started].n].title} →`}
              </button>
            )}
          </section>
        )}

        {phase === "ranked" && (
          <>
            <Twist ref={twistRef} paper={paper} rehearsed={rehearsed} found={canFix} onOpen={openWho} onEdit={newRun} />

            <section className="border-b border-line px-12 py-16" aria-label="Why believe this">
              <SectionHead k={<Pillar id="proven" />} title="Why believe this? Tested three times on your past, and it learns from each miss." />
              <div className="mt-10"><Proof onOpen={openWho} /></div>
            </section>

            {canFix && (
              <FixSection lever={lever} setLever={setLever} busy={fixBusy} ran={fixRun} onRun={rerunFix}
                from={rehearsed} result={fixed} />
            )}

            <Decide fixed={fixed} rehearsed={rehearsed} />
          </>
        )}
      </div>

      {open && <Profile id={open.id} rec={open.rec} onClose={() => setOpen(null)} />}
    </div>
  );
}

/* ---------- app chrome ---------- */

function Sidebar() {
  return (
    <aside className="sticky top-0 flex h-screen flex-col border-r border-line bg-card px-6 py-5">
      <Wordmark />
      <div className="mt-8 flex items-center gap-3">
        <span className="figure flex h-9 w-9 items-center justify-center bg-ink text-[20px] text-paper">V</span>
        <span>
          <span className="block text-[16px] font-semibold leading-tight">Vireon</span>
        </span>
      </div>

      <Link href="/" className="mt-auto text-[14px] text-ash-500 hover:text-ink">← Home</Link>
    </aside>
  );
}

function SectionHead({ k, title, aside }: { k: ReactNode; title: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-8">
      <div>
        <div>{k}</div>
        <h2 className="mt-1.5 text-[2rem] leading-tight font-semibold tracking-tight">{title}</h2>
      </div>
      {aside}
    </div>
  );
}

/** Rounds as dots: done, computing, waiting. */
function Rail({ n, started, finished }: { n: number; started: number; finished: number }) {
  return (
    <span className="flex gap-1.5" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={`h-2.5 w-2.5 rounded-full ${i < finished ? "bg-ink" : i < started ? "animate-pulse-dot bg-inside" : "border-[1.5px] border-ash-300"}`} />
      ))}
    </span>
  );
}

/* ---------- 1. set up the run (the on-paper answer) ---------- */

function Setup({ question, setQuestion, opts, setOpts, cast, setCast, locked, onRun }: {
  question: string; setQuestion: (s: string) => void;
  opts: OptionKey[]; setOpts: (o: OptionKey[]) => void;
  cast: Set<ActorId>; setCast: (c: Set<ActorId>) => void;
  locked: boolean; onRun: () => void;
}) {
  const paper = ALL.filter((k) => opts.includes(k));
  const [edit, setEdit] = useState(false);
  useEffect(() => { if (locked) setEdit(false); }, [locked]);
  const toggleOpt = (k: OptionKey) => {
    if (locked) return;
    const next = opts.includes(k) ? opts.filter((x) => x !== k) : ALL.filter((x) => x === k || opts.includes(x));
    setOpts(next);
  };
  const toggleCast = (id: ActorId) => {
    if (locked) return;
    const n = new Set(cast);
    if (n.has(id)) n.delete(id); else n.add(id);
    setCast(n);
  };
  if (locked) {
    return (
      <section className="flex items-center gap-10 border-b border-line px-12 py-5 text-[16px]" aria-label="Set up">
        <span className="text-[14px] font-semibold tracking-wider text-ash-500 uppercase">On paper</span>
        <ol className="flex gap-7">
          {paper.map((k, i) => (
            <li key={k} title={OPTION_NAME[k]} className="flex items-center gap-2.5">
              <span className={`figure text-[22px] ${i === 0 ? "text-ink" : "text-ash-300"}`}>{i + 1}</span>
              <span className={`figure flex h-8 w-8 items-center justify-center text-[17px] ${i === 0 ? "bg-ink text-paper" : "bg-mist"}`}>{k}</span>
              <span className="font-semibold">{OPT[k]}</span>
            </li>
          ))}
        </ol>
        <span className="ml-auto text-ash-500">{SOURCE_FILES.toLocaleString("en-GB")} records</span>
      </section>
    );
  }
  return (
    <section className="px-12 pt-14 pb-16" aria-label="Set up">
      <label className="block">
        <input value={question} onChange={(e) => setQuestion(e.target.value)} disabled={locked} aria-label="Decision"
          className="display block w-full border-b-2 border-transparent bg-transparent pb-1 text-[clamp(2.4rem,3.6vw,3.4rem)] outline-none hover:border-line focus:border-inside disabled:text-ink" />
      </label>
      <p className="mt-3 max-w-[52rem] text-[19px] leading-snug text-ash-700">Vireon makes pumps in Europe. A new 15% US tariff just hit its US sales. Leadership must pick where to grow next, by {DECISION_DAY}.</p>
      <p className="mt-4 inline-block rounded-full bg-mist px-3.5 py-1 text-[15px] font-semibold">On paper: {paper[0] === "A" ? "yes" : "no"}</p>

      <div className="mt-12 grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-16">
        {/* on paper */}
        <div>
          <p className="flex items-baseline gap-3">
            <span className="text-[14px] font-semibold tracking-wider text-ash-500 uppercase">On paper</span>
          </p>
          <ul className="mt-3">
            {ALL.map((k) => {
              const on = opts.includes(k);
              const rank = paper.indexOf(k);
              return (
                <li key={k}>
                  <button type="button" onClick={() => toggleOpt(k)} aria-pressed={on} disabled={locked} title={OPTION_NAME[k]}
                    className={`flex w-full items-center gap-5 border-b border-line py-4 text-left transition-opacity ${on ? "" : "opacity-40"} ${locked ? "cursor-default" : "hover:bg-mist/60"}`}>
                    <span className={`figure w-7 text-[2.2rem] ${rank === 0 ? "text-ink" : "text-ash-300"}`}>{on ? rank + 1 : "–"}</span>
                    <span className={`figure flex h-11 w-11 items-center justify-center text-[22px] ${rank === 0 ? "bg-ink text-paper" : "bg-mist"}`}>{k}</span>
                    <span className="flex-1">
                      <span className={`block text-[1.3rem] leading-tight font-semibold ${on ? "" : "line-through"}`}>{OPT[k]}</span>
                      {rank === 0 && <span className="block text-[15px] text-ash-500">Best market case</span>}
                    </span>
                    {!locked && <span className={`text-[18px] ${on ? "text-ink" : "text-ash-300"}`} aria-hidden>{on ? "✓" : "+"}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* the cast */}
        <div>
          <p className="flex items-baseline justify-between gap-3">
            <Pillar id="learned" />
            <span className="text-[15px] text-ash-500"><span className="font-semibold text-ink">{cast.size}</span> parties · <span className="font-semibold text-ink">{SOURCE_FILES.toLocaleString("en-GB")}</span> records</span>
          </p>
          {!edit ? (
            <div className="mt-4">
              <ul className="flex flex-wrap gap-x-2 gap-y-2">
                {GROUPS.map((g) => {
                  const n = g.ids.filter((id) => cast.has(id)).length;
                  return (
                    <li key={g.label} className={`rounded-full px-3.5 py-1.5 text-[16px] ${n === 0 ? "text-ash-300 line-through" : g.inside ? "bg-inside-soft" : "bg-mist"}`}>
                      {g.label}{n > 1 && <span className="ml-1.5 text-ash-500">{n}</span>}
                    </li>
                  );
                })}
              </ul>
              {!locked && <button onClick={() => setEdit(true)} className="mt-4 text-[15px] text-ash-500 underline-offset-4 hover:text-ink hover:underline">Choose who takes part</button>}
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-2.5">
              {GROUPS.map((g) => (
                <div key={g.label} className="flex items-baseline gap-4">
                  <span className={`w-[6.5rem] shrink-0 text-[13px] ${g.inside ? "text-inside" : "text-ash-500"}`}>{g.label}</span>
                  <span className="flex flex-wrap gap-1.5">
                    {g.ids.map((id) => {
                      const on = cast.has(id);
                      return (
                        <span key={id} className="group relative inline-flex">
                          <button type="button" onClick={() => toggleCast(id)} aria-pressed={on} disabled={locked} data-cast-id={id}
                            className={`rounded-full px-3 py-1 text-[15px] transition-colors ${on ? (g.inside ? "bg-inside-soft" : "bg-mist") : "text-ash-500 line-through"}`}>{nm(id)}</button>
                          {PROPER[id] && <Tip><span className="opacity-70">{PROPER[id]}</span></Tip>}
                        </span>
                      );
                    })}
                  </span>
                </div>
              ))}
              <button onClick={() => setEdit(false)} className="mt-2 self-start text-[15px] text-ash-500 hover:text-ink">Done</button>
            </div>
          )}
        </div>
      </div>

      {!locked && (
        <div className="mt-12 flex items-center gap-5">
          <button onClick={onRun} disabled={paper.length < 2 || cast.size === 0}
            className="bg-inside px-7 py-3.5 text-[18px] font-semibold text-paper hover:bg-ink disabled:opacity-40">Play it out</button>
          <span className="text-[15px] text-ash-500">{paper.length < 2 ? "Pick at least two options" : `${FORECAST.length} rounds, December to March`}</span>
        </div>
      )}
    </section>
  );
}

/* ---------- 2. the rounds: computed, then shown ---------- */

/** How long a person takes, in ms: steady but uneven, so it reads as work, not a script. */
const workMs = (r: Reaction, i: number) => 800 + ((r.text.length * 37 + i * 211) % 900);

function RoundBlock({ round, cast, onDone, onOpen }: { round: Round; cast: Set<ActorId>; onDone: () => void; onOpen: (id: ActorId, rec?: RecordId) => void }) {
  const story = STORY[round.n];
  const items = round.items.filter((r) => cast.has(r.who));
  const [done, setDone] = useState<number>(0);
  const [ready, setReady] = useState(false);
  const [more, setMore] = useState(false);
  const cb = useRef(onDone);
  cb.current = onDone;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ends = items.map((r, i) => i * 280 + (reduced ? 0 : workMs(r, i)));
    const end = (ends.length ? Math.max(...ends) : 0) + (reduced ? 0 : 600);
    const timers = ends.map((t) => setTimeout(() => setDone((d) => d + 1), t));
    timers.push(setTimeout(() => { setReady(true); cb.current(); }, end));
    return () => timers.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const top = story.top.map((id) => items.find((r) => r.who === id)).filter((r): r is Reaction => !!r);
  const rest = items.filter((r) => !top.includes(r));
  const order = [...top, ...rest];

  return (
    <div>
      <div className="flex items-baseline gap-5">
        <span className="figure w-10 text-[2.4rem] text-ash-300">{round.n}</span>
        <p className="text-[1.9rem] leading-tight font-semibold tracking-tight">{story.title}</p>
      </div>
      <p className="mt-2 pl-[4.5rem] text-[18px] leading-snug text-ash-700">{story.why}</p>

      <div className="mt-5 pl-[4.5rem]">
        {!ready ? (
          <ul className="flex flex-col gap-2" aria-label="Working">
            {order.map((r, i) => {
              const fin = i < done;
              const status = r.rec ? `reading ${recName(r.rec)}` : "no record · guessing";
              return (
                <li key={r.who + i} className={`flex items-center gap-2.5 font-mono text-[14px] ${fin ? "text-ash-500" : "text-ash-700"}`}>
                  {fin ? <span className="w-3.5 text-center font-bold text-settle">✓</span> : <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-line border-t-inside" aria-hidden />}
                  <span className="font-semibold">{nm(r.who)}</span><span>· {status}</span>
                </li>
              );
            })}
            {done >= order.length && <li><Working text="Checking what it costs" /></li>}
            {order.length === 0 && <li className="text-[16px] text-ash-500">No one taking part reacts.</li>}
          </ul>
        ) : order.length === 0 ? (
          <p className="text-[17px] text-ash-500">No one taking part reacts.</p>
        ) : (
          <div className="log-in">
            <ul className="flex flex-col">
              {(more ? order : top.length ? top : order.slice(0, 3)).map((r) => (
                <ReactionRow key={r.who + r.text} r={r} onOpen={onOpen} />
              ))}
            </ul>
            <div className="mt-1 flex items-center gap-5 text-[14px] text-ash-500">
              {!top.length && order.length > 3 && (
                <button onClick={() => setMore((v) => !v)} aria-expanded={more} className="hover:text-ink">{more ? "Less ▴" : `+${order.length - (top.length || 3)} more`}</button>
              )}
            </div>
            {top.length > 0 && (
              <p className="mt-6 border-l-4 border-break py-1 pl-5 text-[1.35rem] leading-snug font-semibold text-break">{story.result}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ReactionRow({ r, onOpen }: { r: Reaction; onOpen: (id: ActorId, rec?: RecordId) => void }) {
  const a = actor(r.who);
  return (
    <li className="grid grid-cols-[14px_13rem_minmax(0,1fr)] items-baseline gap-x-5 border-b border-line/70 py-3.5 last:border-b-0">
      <span aria-hidden className="h-3 w-3 translate-y-[-1px] rounded-full" style={{ background: reactionColor(r) }} />
      <button onClick={() => onOpen(r.who)} className={`text-left text-[16px] font-semibold hover:underline ${a.side === "inside" ? "text-inside" : "text-ash-700"}`}>{nm(r.who)}</button>
      <div>
        {r.persona && (
          <p className="mb-1 flex items-baseline gap-2.5 text-[17px] text-ash-500">
            <span className="w-[8.5rem] shrink-0 whitespace-nowrap text-[12px] font-semibold tracking-wider uppercase">Generic AI guess</span>
            <s className="decoration-break decoration-2">{r.persona}</s>
          </p>
        )}
        <p className={`text-[21px] leading-snug ${r.persona ? "flex items-baseline gap-2.5" : ""}`}>
          {r.persona && <span className="w-[8.5rem] shrink-0 whitespace-nowrap text-[12px] font-semibold tracking-wider text-inside uppercase">Records show</span>}
          <span>
            <button onClick={() => onOpen(r.who, r.rec)} className="text-left hover:text-inside">{r.text}</button>
            <span className="ml-2 inline-flex"><SrcIcon ev={r.ev} rec={r.rec} also={r.also} onOpen={(rec) => onOpen(r.who, rec)} /></span>
          </span>
        </p>
      </div>
    </li>
  );
}

/* ---------- 3. the twist ---------- */

const CHAIN = ["Paid 1.5× on US only", "Chases US deals", "Southeast Asia gets no effort"];

function Twist({ ref, paper, rehearsed, found, onOpen, onEdit }: {
  ref: React.Ref<HTMLElement>; paper: OptionKey[]; rehearsed: Ranked; found: boolean;
  onOpen: (id: ActorId, rec?: RecordId) => void; onEdit: () => void;
}) {
  const [order, setOrder] = useState(paper);
  useEffect(() => { const t = setTimeout(() => setOrder(rehearsed.order), 1100); return () => clearTimeout(t); }, [rehearsed.order.join("")]); // eslint-disable-line react-hooks/exhaustive-deps
  const moved = order.join("") !== paper.join("");

  return (
    <section ref={ref} className="flex min-h-[calc(100vh-4rem)] scroll-mt-16 flex-col justify-center bg-ink px-12 py-16 text-paper" aria-label="What it found">
      <Pillar id="inside" dark />
      {found ? (
        <>
          <h2 className="display mt-5 text-[clamp(5rem,8.6vw,8.4rem)]">Your own sales team<br /><span className="text-[#ff8a6b]">sinks the Asia plan.</span></h2>
          <div className="mt-14 grid grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-16">
            <div>
              <button onClick={() => onOpen("sdir", "payBonus")} className="group block text-left">
                <span className="block text-[2.2rem] leading-tight font-semibold">&ldquo;60% of my bonus is US growth.&rdquo;</span>
                <span className="mt-2 flex items-center gap-2 text-[16px] text-white/60 group-hover:text-paper">
                  {nm("sdir")} · <DocIcon origin="internal" /> {recName("payBonus")}
                </span>
              </button>
              <ol className="mt-10 grid grid-cols-3 gap-4">
                {CHAIN.map((c, i) => (
                  <li key={c} className="relative border-t-2 border-[#ff8a6b] pt-3 text-[17px] leading-snug">
                    <span className="figure mb-1 block text-[20px] text-white/40">{i + 1}</span>{c}
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-[17px] text-white/60"><span className="figure text-[1.6rem] text-[#ff8a6b]">{OVERRULED}×</span> records overruled the generic AI guess</p>
            </div>
            <div>
              <RankList dark order={order} base={paper}
                highlight={moved ? { k: "A", tone: "break" } : undefined} />
            </div>
          </div>
        </>
      ) : (
        <>
          <h2 className="display mt-4 text-[clamp(3rem,5vw,4.8rem)]">{rehearsed.order[0]} ranks first: {OPT[rehearsed.order[0]]}.</h2>
          <p className="mt-4 text-[19px] text-white/70">{paper.includes("A") ? "Your sales team was left out, so pay wasn't tested." : "The Southeast Asia plan was left out."}</p>
          <button onClick={onEdit} className="mt-8 bg-paper px-5 py-3 text-[16px] font-semibold text-ink">Edit the setup</button>
        </>
      )}
    </section>
  );
}

/* ---------- 5. the fix: a lever the user pulls ---------- */

function FixSection({ lever, setLever, busy, ran, onRun, from, result }: {
  lever: Lever; setLever: (l: Lever) => void; busy: boolean; ran: Lever | null; onRun: () => void;
  from: Ranked; result: Ranked | null;
}) {
  const dirty = !ran || ran.w !== lever.w || ran.when !== lever.when;
  const shown = result ?? from;
  const good = result?.order[0] === "A";
  return (
    <section className="border-b border-line bg-card px-12 py-16" aria-label="The fix">
      <SectionHead k={<Pillar id="fixes" />} title={result && good ? "Change the pay plan this December." : "Change the sales pay plan."} />
      <div className="mt-10 grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-16">
        <div>
          <Control label="US share of sales bonus">
            {([60, 45, 30] as const).map((w) => (
              <Seg key={w} on={lever.w === w} onClick={() => setLever({ ...lever, w })}>{w}%</Seg>
            ))}
          </Control>
          <Control label="Takes effect">
            <Seg on={lever.when === "now"} onClick={() => setLever({ ...lever, when: "now" })}>This December</Seg>
            <Seg on={lever.when === "later"} onClick={() => setLever({ ...lever, when: "later" })}>December 2027</Seg>
          </Control>
          <button onClick={onRun} disabled={busy || !dirty}
            className="mt-8 bg-inside px-6 py-3 text-[17px] font-semibold text-paper hover:bg-ink disabled:opacity-40">
            {busy ? "Re-running…" : ran ? "Re-run" : "Re-run with this pay plan"}
          </button>
          {busy && <ReRunStatus />}
        </div>
        <div>
          <RankList order={shown.order} base={from.order} note={shown.note}
            highlight={{ k: "A", tone: result ? (good ? "settle" : "break") : "break" }} />
          {result && !busy && (
            <p key={`${ran?.w}${ran?.when}`} className={`log-in mt-6 text-[1.4rem] font-semibold ${good ? "text-settle" : "text-break"}`}>
              {good ? "A is first again." : ran?.when === "later" ? "Too late: A stays last." : result.order[0] !== "A" && result.order.indexOf("A") === 1 ? "Not enough: A is second." : "A stays last."}
            </p>
          )}
        </div>
      </div>

      <details className="group mt-14">
        <summary className="cursor-pointer list-none text-[16px] font-semibold text-ash-700 hover:text-ink">Other fixes tried <span className="text-ash-500">(4)</span> <span className="group-open:hidden">▾</span><span className="hidden group-open:inline">▴</span></summary>
        <Fixes />
      </details>
    </section>
  );
}

function Control({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mb-6">
      <p className="mb-2 text-[15px] text-ash-700">{label}</p>
      <div className="inline-flex rounded-full bg-mist p-1" role="group" aria-label={label}>{children}</div>
    </div>
  );
}
function Seg({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={`rounded-full px-4 py-1.5 text-[16px] font-semibold transition-colors ${on ? "bg-ink text-paper" : "text-ash-700 hover:text-ink"}`}>{children}</button>
  );
}

/** Who is re-run when pay changes, each finishing in turn. */
function ReRunStatus() {
  const lines: [ActorId, string][] = [["board", "re-signing the pay plan"], ["sellers", "re-reading the 2027 pay plan"], ["sea", "re-reading hiring terms"]];
  const [n, setN] = useState(0);
  useEffect(() => { const t = [500, 1100, 1700].map((ms, i) => setTimeout(() => setN(i + 1), ms)); return () => t.forEach(clearTimeout); }, []);
  return (
    <ul className="mt-5 flex flex-col gap-1.5">
      {lines.map(([id, s], i) => (
        <li key={id} className="flex items-center gap-2.5 font-mono text-[14px] text-ash-700">
          {i < n ? <span className="w-3.5 text-center font-bold text-settle">✓</span> : <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-line border-t-inside" aria-hidden />}
          <span className="font-semibold">{nm(id)}</span> · {s}
        </li>
      ))}
    </ul>
  );
}

/** The running count of generic guesses the records overruled. */
function Overruled({ n }: { n: number }) {
  if (n === 0) return null;
  return (
    <p key={n} className="log-in mb-6 flex items-baseline gap-3 text-[18px] text-ash-700">
      <span className="figure text-[1.8rem] text-break">{n}×</span>Records overruled the generic AI guess
    </p>
  );
}

/* ---------- 6. before you decide ---------- */

const TONE_TEXT = { break: "text-break", maybe: "text-[#865800]", settle: "text-settle" } as const;

function Decide({ fixed, rehearsed }: { fixed: Ranked | null; rehearsed: Ranked }) {
  const [ans, setAns] = useState<Record<string, Answer>>({});
  const [more, setMore] = useState(false);
  const good = fixed?.order[0] === "A";
  const left = CRUX_TOP.filter((c) => !ans[c.id]).length;
  const adds = CRUX_TOP.map((c) => (ans[c.id] && c.verdict ? c.verdict[ans[c.id]] : null)).filter((x): x is string => !!x);
  const base = good ? "Lead with Southeast Asia, change pay this December"
    : rehearsed.order[0] === "A" ? "Lead with Southeast Asia" : "As pay stands, don\u2019t lead with Southeast Asia";
  const answer = (id: string, a: Answer | null) => setAns((m) => { const n = { ...m }; if (a) n[id] = a; else delete n[id]; return n; });
  return (
    <section className="px-12 pt-16 pb-24" aria-label="Before you decide">
      <Pillar id="check" />
      <h2 className="display mt-4 text-[clamp(3.4rem,5vw,5rem)]">
        {left > 0 ? <>Before {DECISION_DAY}: <span className="text-inside">{left} call{left > 1 ? "s" : ""} to make</span></> : <>Ready for <span className="text-settle">{DECISION_DAY}.</span></>}
      </h2>
      <p key={adds.join("|")} aria-live="polite" className="log-in mt-6 max-w-[60ch] text-[1.45rem] leading-snug font-semibold">
        <span className={good || rehearsed.order[0] === "A" ? "text-settle" : "text-break"}>{base}</span>
        {adds.map((a, i) => <span key={a}>{i === adds.length - 1 ? ", and " : ", "}{a}</span>)}.
      </p>

      <div className="mt-10 grid grid-cols-2 gap-6">
        {CRUX_TOP.map((c) => <CruxCard key={c.id} c={c} big answer={ans[c.id] ?? null} onAnswer={(a) => answer(c.id, a)} />)}
      </div>

      {/* not worth a call: quieter than the two calls */}
      <ul className="mt-6 max-w-[1100px]" aria-label="Stop debating">
        {NOT_WORTH.map((x) => (
          <li key={x.q} className="flex items-baseline gap-4 border-t border-line py-3 text-[17px] text-ash-700" title={x.basis}>
            <span className="shrink-0 rounded-full border border-ash-300 px-3 py-0.5 text-[14px] font-semibold text-ash-500">{x.tag}</span>
            <span><span className="font-semibold text-ink">{x.q}</span> {x.line}<span className="ml-1.5 inline-flex"><SrcIcon rec={x.rec} /></span></span>
          </li>
        ))}
      </ul>

      <button data-crux-more onClick={() => setMore((v) => !v)} aria-expanded={more} className="mt-4 text-[16px] font-semibold text-ash-500 hover:text-ink">
        {more ? "Less ▴" : `+${CRUX_REST.length} more`}
      </button>
      {more && <ul className="log-in mt-3 max-w-[1100px]">{CRUX_REST.map((c) => <CruxRow key={c.id} c={c} />)}</ul>}

      <LeaveWith />
    </section>
  );
}

/** The one-screen summary the team takes into the meeting. */
function LeaveWith() {
  const th = "pb-2 text-[14px] font-normal text-ash-500";
  return (
    <div className="mt-16 border-t-2 border-ink pt-10" aria-label="What you leave with">
      <h3 className="text-[2rem] leading-tight font-semibold tracking-tight">What you leave with</h3>
      <table className="mt-6 w-full max-w-[1100px] text-left text-[18px]">
        <thead>
          <tr><th className={`${th} w-[30%]`}>Option</th><th className={`${th} w-[26%]`}>Pay as is</th><th className={`${th} w-[22%]`}>With the fix</th><th className={th}>Act by</th></tr>
        </thead>
        <tbody>
          {OPTIONS_TABLE.map((o) => (
            <tr key={o.key} className="border-t border-line" title={OPTION_NAME[o.key]}>
              <td className="py-2.5 pr-4 font-semibold"><span className="figure mr-3 inline-flex h-7 w-7 items-center justify-center bg-mist text-[15px]">{o.key}</span>{OPT[o.key]}</td>
              <td className={`py-2.5 pr-4 font-semibold ${TONE_TEXT[o.unchanged.tone]}`}>{o.unchanged.text}</td>
              <td className={`py-2.5 pr-4 font-semibold ${TONE_TEXT[o.signed.tone]}`}>{o.signed.text === o.unchanged.text ? <span className="font-normal text-ash-500">Same</span> : o.signed.text}</td>
              <td className="py-2.5">{o.last}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="mt-10 w-full max-w-[1100px] text-left text-[18px]">
        <thead>
          <tr><th className={`${th} w-[48%]`}>Watch for these</th><th className={`${th} w-[22%]`}>Owner</th><th className={th}>Then</th></tr>
        </thead>
        <tbody>
          {TRIPWIRES.map((t) => (
            <tr key={t.signal} className="border-t border-line">
              <td className="py-2.5 pr-4">{t.signal}<span className="ml-1.5 inline-flex"><SrcIcon rec={t.rec} /></span></td>
              <td className="py-2.5 pr-4 font-semibold">{t.owner}</td>
              <td className="py-2.5">{t.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-5 border-l-4 border-inside pl-4 text-[18px] font-semibold">No warning sign is watched by the person who proposed the plan.</p>
    </div>
  );
}
