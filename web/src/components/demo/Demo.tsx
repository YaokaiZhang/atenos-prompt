"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AS_PLANNED, BREAK_TEXT, MOVE, WEEKLY, actor, type ActorId, type Reaction, type Round, type Run } from "@/lib/vireon";
import { Ring, reactionColor } from "./Ring";
import { CountUp } from "./CountUp";

type Beat = { kind: "fix" } | { kind: "inside"; r: Reaction } | { kind: "outside"; r: Reaction } | { kind: "result" };
type Status = "ready" | "playing" | "paused" | "awaiting" | "done";

const beatsOf = (round: Round): Beat[] => [
  { kind: "fix" },
  ...round.inside.map((r) => ({ kind: "inside" as const, r })),
  ...round.outside.map((r) => ({ kind: "outside" as const, r })),
  { kind: "result" },
];

const ROOM: Record<Run["id"], ActorId[]> = {
  "as-planned": ["ceo", "cfo", "cco"],
  weekly: ["ceo", "cfo", "cco", "chro", "coo", "evp"],
};

const CARRY_LABEL = { "on-time": "On time", late: "Late", partly: "Partly", "not-at-all": "Not at all", opposite: "The opposite" } as const;
const ALL_BREAKS = ["B1", "B2", "B3", "B4"];

const fmtK = (k: number) => (k >= 1000 ? `€${(k / 1000).toFixed(2)}M` : `€${Math.round(k)}k`);

export function Demo() {
  const [run, setRun] = useState<Run>(AS_PLANNED);
  const [ri, setRi] = useState(0);
  const [bi, setBi] = useState(-1);
  const [status, setStatus] = useState<Status>("ready");
  const [view, setView] = useState<number | null>(null);
  const [seenPlanned, setSeenPlanned] = useState(false);
  const verdictRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const round = run.rounds[ri];
  const beats = useMemo(() => beatsOf(round), [round]);

  const advance = useCallback(() => {
    if (bi < beats.length - 1) { setBi(bi + 1); return; }
    if (ri < run.rounds.length - 1) {
      if (run.rounds[ri].nextFix) { setStatus("awaiting"); return; }
      setRi(ri + 1); setBi(0); return;
    }
    setStatus("done");
    if (run.id === "as-planned") setSeenPlanned(true);
  }, [bi, beats.length, ri, run]);

  useEffect(() => {
    if (status !== "playing") return;
    const b = beats[bi];
    // the first round plays slowly so the idea lands; later rounds, and the second run, go twice as fast
    const k = run.id === "as-planned" && ri === 0 ? 1 : 0.5;
    const ms = (!b ? 500 : b.kind === "result" ? 2700 : b.kind === "fix" ? 1900 : 2300) * k;
    const id = setTimeout(advance, ms);
    return () => clearTimeout(id);
  }, [status, bi, ri, beats, advance, run.id]);

  useEffect(() => {
    if (status === "done") {
      const id = setTimeout(() => verdictRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" }), 600);
      return () => clearTimeout(id);
    }
  }, [status]);

  const toStage = () => setTimeout(() => {
    const el = stageRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (Math.abs(top) > 8) el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }, 60);
  const start = (r: Run = run) => {
    setRun(r); setRi(0); setBi(0); setView(null); setStatus("playing"); toStage();
  };
  const reset = (r: Run) => { setRun(r); setRi(0); setBi(-1); setView(null); setStatus("ready"); };
  const playFix = () => { setRi(ri + 1); setBi(0); setStatus("playing"); setView(null); toStage(); };
  const step = () => {
    setView(null);
    if (status === "ready") { setBi(0); setStatus("paused"); return; }
    if (status === "playing") setStatus("paused");
    if (status === "awaiting" || status === "done") return;
    advance();
  };
  const oneChange = () => {
    start(WEEKLY);
  };

  // What the ring and the card show
  const shownRi = view ?? ri;
  const shownRound = run.rounds[shownRi];
  const shownBeats = beatsOf(shownRound);
  const shownBi = view !== null ? shownBeats.length - 1 : bi;
  const visible = shownBeats.slice(0, shownBi + 1);
  const active = view === null && bi >= 0 ? beats[bi] : null;
  const activeReaction = active && (active.kind === "inside" || active.kind === "outside") ? active.r : null;
  const reacted = new Map<ActorId, Reaction>();
  visible.forEach((b) => { if (b.kind === "inside" || b.kind === "outside") reacted.set(b.r.who, b.r); });
  const resultShown = visible.some((b) => b.kind === "result");

  // Break store across the run
  const stored = new Set<string>();
  const verdicts = new Map<string, boolean>();
  if (run.id === "weekly") ALL_BREAKS.forEach((b) => stored.add(b));
  run.rounds.forEach((r, i) => {
    const reached = i < shownRi || (i === shownRi && resultShown);
    if (!reached) return;
    r.breaks.forEach((b) => stored.add(b.id));
    r.recheck.forEach((c) => verdicts.set(c.id, c.pass));
  });
  const prevCost = shownRi > 0 ? run.rounds[shownRi - 1].cost : 0;
  const cost = resultShown ? shownRound.cost : prevCost;
  const phase: "fix" | "inside" | "outside" | "result" | "idle" = active ? active.kind : "idle";

  return (
    <div>
      {/* The move */}
      <section className="mx-auto max-w-[1500px] px-4 pt-2 pb-6 md:px-10">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-10">
          <div>
            <p className="label text-ash-500">The case · Vireon, a mid-size pump maker</p>
            <h1 className="display mt-2 text-[clamp(2.8rem,5.4vw,5rem)]">{MOVE.title}</h1>
            <p className="mt-2 max-w-[42ch] text-xl leading-snug text-ash-700 md:text-2xl">{MOVE.text}</p>
          </div>
          <div className="border-2 border-ink bg-card px-5 py-4">
            <p className="label text-ash-500">The team&rsquo;s fix · planned cost <span className="figure text-xl text-ink">€90k</span></p>
            <p className="display mt-2 text-[clamp(2rem,3vw,2.8rem)]">&ldquo;{MOVE.teamFix}&rdquo;</p>
          </div>
        </div>
      </section>

      {/* Stage */}
      <section ref={stageRef} className="scroll-mt-2 border-t border-ink/80" aria-label="Round by round playback">
        <div className="mx-auto max-w-[1500px] px-4 py-4 md:px-10">
          {/* run selector + rounds + controls, one row */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className="grid grid-cols-2 border-2 border-ink" role="tablist" aria-label="Which version to play">
              {[AS_PLANNED, WEEKLY].map((r) => (
                <button key={r.id} role="tab" aria-selected={run.id === r.id} onClick={() => reset(r)}
                  className={`px-3.5 py-2 text-left text-base leading-tight font-semibold transition-colors md:text-lg ${run.id === r.id ? (r.id === "weekly" ? "bg-settle text-paper" : "bg-ink text-paper") : "bg-paper text-ink hover:bg-mist"}`}>
                  <span className="block text-sm font-medium opacity-75">{r.id === "weekly" ? "One change" : "As decided"}</span>
                  {r.id === "weekly" ? "At the 1 Dec weekly" : "On a call, 26 Nov"}
                </button>
              ))}
            </div>
            <ol className="flex flex-wrap items-center gap-1.5" aria-label="Rounds">
              {run.rounds.map((r, i) => {
                const done = i < ri || (i === ri && status === "done");
                const live = i === ri && bi >= 0;
                const on = shownRi === i && bi >= 0;
                return (
                  <li key={r.n}>
                    <button disabled={!done && !live} onClick={() => setView(i === ri && !done ? null : i)} aria-label={`Round ${r.n}`}
                      className={`flex h-[3.4rem] items-baseline gap-1.5 border-2 px-3 pt-2 transition-colors disabled:cursor-default ${on ? "border-ink bg-ink text-paper" : done ? "border-ink hover:bg-mist" : "border-line text-ash-300"}`}>
                      <span className="text-sm font-medium">R</span><span className="figure text-3xl">{r.n}</span>
                    </button>
                  </li>
                );
              })}
              {view !== null && <li><button onClick={() => setView(null)} className="px-2 text-base underline underline-offset-4">Back to live</button></li>}
            </ol>
            <div className="flex items-baseline gap-3 border-l-2 border-ink pl-4" aria-live="polite">
              <span className="text-base leading-tight font-medium text-ash-700">Cost<br />so far</span>
              <span className={`figure text-5xl ${cost > 600 ? "text-break" : cost > 0 && run.id === "weekly" ? "text-settle" : ""}`}><CountUp value={cost} format={fmtK} /></span>
              <span className="text-base text-ash-500">vs €90k</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 lg:ml-auto">
              {status === "ready" && <button onClick={() => start()} className="bg-inside px-6 py-3.5 text-lg font-semibold text-paper hover:bg-ink">▶ Play round 1</button>}
              {status === "playing" && <button onClick={() => setStatus("paused")} className="border-2 border-ink px-5 py-3 text-lg font-semibold hover:bg-mist">❚❚ Pause</button>}
              {status === "paused" && <button onClick={() => setStatus("playing")} className="bg-inside px-6 py-3.5 text-lg font-semibold text-paper hover:bg-ink">▶ Play</button>}
              {(status === "ready" || status === "playing" || status === "paused") && <button onClick={step} className="border-2 border-ink px-5 py-3 text-lg font-semibold hover:bg-mist">Step →</button>}
              {(status === "done" || status === "awaiting" || status === "paused") && <button onClick={() => reset(run)} className="px-3 py-3 text-lg font-medium underline underline-offset-4">Restart</button>}
            </div>
          </div>

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
            {/* left: ring + store + cost */}
            <div>
              <div className="mx-auto max-w-[440px]"><Ring inRoom={ROOM[run.id]} reacted={reacted} active={activeReaction} activeKey={`${run.id}-${ri}-${bi}`} round={bi < 0 ? 0 : shownRound.n} phase={phase} /></div>
              {activeReaction && (
                <p key={`${ri}-${bi}`} className="log-in mt-3 border-l-4 bg-card py-2 pl-3 text-lg leading-snug lg:hidden" style={{ borderColor: reactionColor(activeReaction) }}>
                  <Who id={activeReaction.who} /> {activeReaction.text}
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-base text-ash-700">
                <span className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 rounded-full bg-inside" />Inside Vireon</span>
                <span className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 border-2 border-ink" />Customers and rivals</span>
                <span className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-dashed border-ash-500" />Not in the room</span>
              </div>

              <div className="mt-5 border-t border-ink/70 pt-4">
                <div>
                  <p className="label text-ash-500">Problem list</p>
                  <ul className="mt-3 flex gap-2">
                    {ALL_BREAKS.map((id) => {
                      const s = stored.has(id);
                      const v = verdicts.get(id);
                      return (
                        <li key={id} title={BREAK_TEXT[id]}
                          className={`flex h-12 w-12 items-center justify-center border-2 text-lg font-bold transition-colors duration-500 ${!s ? "border-dashed border-line text-ash-300" : v === true ? "border-settle bg-settle text-paper" : v === false ? "border-break bg-break text-paper" : "border-break text-break"}`}>
                          {!s ? "" : v === true ? "✓" : v === false ? "✗" : "!"}
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-2 text-base text-ash-500">{run.id === "weekly" ? "carried over, re-checked" : "re-checked after every fix"}</p>
                </div>
              </div>
            </div>

            {/* right: the round card */}
            <div className="min-w-0">
              {bi < 0 && view === null ? (
                <div className="flex h-full flex-col justify-center border-2 border-dashed border-line p-6 md:p-10">
                  <p className="display text-[clamp(2.4rem,4.5vw,4rem)]">
                    {run.id === "weekly" ? <>Same fix.<br />Decided at the weekly.</> : <>Play the fix<br />round by round</>}
                  </p>
                  <p className="mt-5 max-w-[34ch] text-xl text-ash-700">
                    {run.id === "weekly"
                      ? "All six executives attend. Watch Services and the COO."
                      : "First through Vireon itself, then out to customers and rivals. Only 3 of 6 executives were on the call."}
                  </p>
                  <button onClick={() => start()} className="mt-8 self-start bg-inside px-6 py-4 text-lg font-semibold text-paper hover:bg-ink">▶ Play round 1</button>
                </div>
              ) : (
                <RoundCard round={shownRound} visible={visible} activeBeat={view === null ? bi : -1} />
              )}

              {status === "awaiting" && view === null && run.rounds[ri].nextFix && (
                <p className="log-in mt-6 border-l-4 border-ink pl-4 text-xl font-semibold">Paused. Your team has a fix ready ↓</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* The team's next fix: a bar that cannot be missed */}
      {status === "awaiting" && view === null && run.rounds[ri].nextFix && (
        <div className="fix-bar fixed inset-x-0 bottom-0 z-50 border-t-4 border-inside bg-ink text-paper shadow-[0_-12px_40px_rgba(17,22,29,0.35)]" role="dialog" aria-label="Your team proposes a fix">
          <div className="mx-auto flex max-w-[1500px] flex-col gap-4 px-4 py-5 md:flex-row md:items-center md:justify-between md:gap-10 md:px-10 md:py-6">
            <div>
              <p className="label text-[#9aa5ff]">Round {ri + 1} found problems · your team proposes a fix</p>
              <p className="display mt-2 text-[clamp(2rem,3.4vw,3.2rem)]">{run.rounds[ri].nextFix}</p>
            </div>
            <button onClick={playFix} className="fix-cta shrink-0 bg-paper px-6 py-4 text-lg font-semibold text-ink hover:bg-inside-soft md:text-xl">▶ Play it through Vireon, then the world</button>
          </div>
        </div>
      )}

      {/* Verdict */}
      <div ref={verdictRef}>
        {status === "done" && <VerdictPanel run={run} onOneChange={oneChange} onReplayPlanned={() => start(AS_PLANNED)} seenPlanned={seenPlanned} />}
      </div>
    </div>
  );
}

function Who({ id }: { id: ActorId }) {
  const a = actor(id);
  return <span className={`font-bold ${a.side === "inside" ? "text-inside" : "text-ink"}`}>{a.name}</span>;
}

function RoundCard({ round, visible, activeBeat }: { round: Round; visible: Beat[]; activeBeat: number }) {
  const inside = visible.filter((b): b is Extract<Beat, { kind: "inside" }> => b.kind === "inside");
  const outside = visible.filter((b): b is Extract<Beat, { kind: "outside" }> => b.kind === "outside");
  const result = visible.some((b) => b.kind === "result");
  const idx = (b: Beat) => visible.indexOf(b);
  const quiet = round.fix.by === "—";
  return (
    <div key={round.n} className="flex flex-col gap-6">
      <div className="border-b-2 border-ink pb-5">
        <p className="label text-ash-500">Round {round.n} · {round.fix.date}</p>
        <p className={`mt-2 text-2xl leading-tight font-semibold md:text-[2rem] ${quiet ? "text-ash-500" : ""}`}>{quiet ? round.fix.text : <>Fix: {round.fix.text}</>}</p>
        {!quiet && <p className="mt-2 text-lg text-ash-700">Decided by {round.fix.by}</p>}
      </div>

      <div>
        <p className="label text-inside">Inside · how Vireon carries it out</p>
        <ul className="mt-3 flex flex-col gap-3">
          {inside.map((b) => (
            <li key={b.r.who + b.r.text} className={`log-in border-l-4 py-1 pl-4 ${idx(b) === activeBeat ? "bg-inside-soft/60" : ""}`} style={{ borderColor: reactionColor(b.r) }}>
              <p className="text-lg leading-snug md:text-xl"><Who id={b.r.who} /> {b.r.text}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                {b.r.carry && <span className="px-2 py-0.5 text-sm font-bold text-paper uppercase" style={{ background: reactionColor(b.r) }}>{CARRY_LABEL[b.r.carry]}</span>}
                {b.r.why && <span className="label text-ash-500">{b.r.why}</span>}
              </p>
            </li>
          ))}
          {inside.length === 0 && <li className="text-lg text-ash-300">…</li>}
        </ul>
      </div>

      <div>
        <p className="label text-ash-700">Outside · how the world answers</p>
        <ul className="mt-3 flex flex-col gap-3">
          {outside.map((b) => (
            <li key={b.r.who + b.r.text} className={`log-in border-l-4 py-1 pl-4 ${idx(b) === activeBeat ? "bg-mist" : ""}`} style={{ borderColor: reactionColor(b.r) }}>
              <p className="text-lg leading-snug md:text-xl"><Who id={b.r.who} /> {b.r.text}</p>
              {b.r.date && <p className="mt-1 label text-ash-500">{b.r.date}</p>}
            </li>
          ))}
          {outside.length === 0 && <li className="text-lg text-ash-300">…</li>}
        </ul>
      </div>

      {result && (
        <div className="log-in grid gap-4 border-t border-ink/70 pt-5 sm:grid-cols-2">
          <div>
            <p className="label text-break">New problems found</p>
            {round.breaks.length ? (
              <ul className="mt-2 flex flex-col gap-2">
                {round.breaks.map((b) => <li key={b.id} className="text-lg font-semibold text-break"><span className="figure mr-2">{b.id}</span>{b.text}</li>)}
              </ul>
            ) : <p className="mt-2 text-lg text-settle font-semibold">None</p>}
          </div>
          <div>
            <p className="label text-ash-500">Earlier problems re-checked</p>
            {round.recheck.length ? (
              <ul className="mt-2 flex flex-wrap gap-2">
                {round.recheck.map((c) => (
                  <li key={c.id} className={`px-2.5 py-1 text-lg font-bold text-paper ${c.pass ? "bg-settle" : "bg-break"}`}>{c.id} {c.pass ? "✓ OK" : "✗ still open"}</li>
                ))}
              </ul>
            ) : <p className="mt-2 text-lg text-ash-500">Nothing to re-check yet</p>}
          </div>
        </div>
      )}
    </div>
  );
}

function VerdictPanel({ run, onOneChange, onReplayPlanned, seenPlanned }: { run: Run; onOneChange: () => void; onReplayPlanned: () => void; seenPlanned: boolean }) {
  const spiral = run.verdict === "spirals";
  return (
    <section className={`border-t-2 border-ink ${spiral ? "bg-break-soft" : "bg-settle-soft"}`} aria-label="Verdict">
      <div className="mx-auto grid max-w-[1500px] gap-10 px-4 py-14 md:px-10 md:py-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <p className="label text-ash-700">Verdict · {run.label}</p>
          <p className={`display stamp mt-4 text-[clamp(5rem,15vw,13rem)] ${spiral ? "text-break" : "text-settle"}`}>{spiral ? "Spirals" : "Settles"}</p>
          <p className="mt-6 max-w-[32ch] text-2xl leading-snug text-ash-700">{run.summary}</p>
        </div>
        <dl className="grid grid-cols-2 gap-6 border-t-2 border-ink pt-6">
          <div>
            <dt className="label text-ash-700">Cost</dt>
            <dd className={`figure mt-2 text-6xl md:text-7xl ${spiral ? "text-break" : "text-settle"}`}><CountUp value={run.cost} format={fmtK} /></dd>
            <dd className="mt-1 text-lg text-ash-700">vs €90k planned</dd>
          </div>
          <div>
            <dt className="label text-ash-700">Last date to act</dt>
            <dd className="figure mt-2 text-6xl md:text-7xl">{run.lastDate}</dd>
            <dd className="mt-1 text-lg text-ash-700">the last weekly before the 4 Dec renewal</dd>
          </div>
        </dl>
      </div>
      <div className="border-t border-ink/30">
        <div className="mx-auto max-w-[1500px] px-4 py-10 md:px-10">
          {spiral ? (
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="label text-ash-700">One change</p>
                <p className="display mt-2 text-[clamp(2.2rem,4.5vw,3.8rem)]">Decide it at the 1 Dec weekly.</p>
                <p className="mt-2 text-xl text-ash-700">All six executives attend. Same fix.</p>
              </div>
              <button onClick={onOneChange} className="shrink-0 bg-settle px-7 py-5 text-xl font-semibold text-paper hover:bg-ink">▶ Play with one change</button>
            </div>
          ) : (
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <p className="display text-[clamp(2.2rem,4.5vw,3.8rem)]">{seenPlanned ? <>€1.24M → €180k.<br />Same fix, one meeting.</> : <>Compare it with the call on 26 Nov.</>}</p>
              <div className="flex flex-wrap gap-3">
                {!seenPlanned && <button onClick={onReplayPlanned} className="bg-ink px-6 py-4 text-lg font-semibold text-paper hover:bg-break">▶ Play the 26 Nov call</button>}
                <a href="#options" className="border-2 border-ink px-6 py-4 text-lg font-semibold hover:bg-paper">See options A–D ↓</a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
