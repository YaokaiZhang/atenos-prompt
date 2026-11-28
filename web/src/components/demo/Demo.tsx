"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BREAK_TEXT, CHECK_BY_BREAK, CHECKS, IN_ROOM, MOVE, OPTION_NAME, ROUNDS, THE_RULE, actor, type ActorId, type Reaction, type Round } from "@/lib/vireon";
import { Ring, reactionColor } from "./Ring";
import { CountUp } from "./CountUp";
import { RankingFlip } from "@/components/ui/RankingFlip";
import { EvidenceChip } from "@/components/ui/Evidence";
import { Check } from "./Check";

type Beat = { kind: "fix" } | { kind: "inside"; r: Reaction } | { kind: "outside"; r: Reaction } | { kind: "result" };
type Status = "ready" | "playing" | "paused" | "done";

const beatsOf = (round: Round): Beat[] => {
  const ins = round.inside.map((r) => ({ kind: "inside" as const, r }));
  const outs = round.outside.map((r) => ({ kind: "outside" as const, r }));
  return [{ kind: "fix" }, ...(round.order === "out-in" ? [...outs, ...ins] : [...ins, ...outs]), { kind: "result" }];
};

const ALL_BREAKS = ROUNDS.flatMap((r) => r.breaks.map((b) => b.id));
const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;

export function Demo() {
  const [ri, setRi] = useState(0);
  const [bi, setBi] = useState(-1);
  const [status, setStatus] = useState<Status>("ready");
  const [view, setView] = useState<number | null>(null);
  const [flip, setFlip] = useState<0 | 1 | 2>(0);
  const [facts, setFacts] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const [flipNear, setFlipNear] = useState(false);
  useEffect(() => {
    const el = flipRef.current;
    if (!el) return;
    // the round bar steps aside once the result section is coming into view
    const io = new IntersectionObserver(([e]) => setFlipNear(e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: "0px 0px -15% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const round = ROUNDS[ri];
  const beats = useMemo(() => beatsOf(round), [round]);

  const advance = useCallback(() => {
    if (bi < beats.length - 1) { setBi(bi + 1); return; }
    if (ri < ROUNDS.length - 1) { setRi(ri + 1); setBi(0); return; }
    setStatus("done");
  }, [bi, beats.length, ri]);

  useEffect(() => {
    if (status !== "playing") return;
    const b = beats[bi];
    // round 1 plays slowly so the idea lands; later rounds go faster; the key round slows again
    const k = ri === 0 ? 1 : round.key ? 0.85 : 0.55;
    const ms = (!b ? 500 : b.kind === "result" ? 2600 : b.kind === "fix" ? 1800 : 2300) * k;
    const id = setTimeout(advance, ms);
    return () => clearTimeout(id);
  }, [status, bi, ri, beats, advance, round.key]);

  // when the rounds finish, the ranking flip plays: on paper, then through Vireon
  useEffect(() => {
    if (status !== "done") return;
    setFlip(0); setFacts(0);
    // land on "On paper" (A first), hold a beat, then play into "Through Vireon" and fill the reasons
    const timers = [
      setTimeout(() => flipRef.current?.scrollIntoView({ behavior: smooth(), block: "start" }), 300),
      setTimeout(() => setFlip(1), 3600),
      ...[0, 1, 2, 3].map((i) => setTimeout(() => setFacts(i + 1), 4900 + i * 450)),
    ];
    return () => timers.forEach(clearTimeout);
  }, [status]);

  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (status !== "playing" && status !== "paused") return;
    const el = cardRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    const bar = 120;
    if (top < bar) window.scrollBy({ top: top - bar, behavior: smooth() });
  }, [ri, status]);

  const toStage = () => setTimeout(() => {
    const el = stageRef.current;
    if (el && Math.abs(el.getBoundingClientRect().top) > 8) el.scrollIntoView({ behavior: smooth(), block: "start" });
  }, 60);
  const start = () => { setRi(0); setBi(0); setView(null); setStatus("playing"); toStage(); };
  const reset = () => { setRi(0); setBi(-1); setView(null); setStatus("ready"); setFlip(0); setFacts(0); };
  const step = () => {
    setView(null);
    if (status === "ready") { setBi(0); setStatus("paused"); toStage(); return; }
    if (status === "playing") setStatus("paused");
    if (status === "done") return;
    advance();
  };
  const jumpToFlip = () => { setRi(ROUNDS.length - 1); setBi(beatsOf(ROUNDS[ROUNDS.length - 1]).length - 1); setView(null); setStatus("done"); };

  const shownRi = view ?? ri;
  const shownRound = ROUNDS[shownRi];
  const shownBeats = beatsOf(shownRound);
  const shownBi = view !== null ? shownBeats.length - 1 : bi;
  const visible = shownBeats.slice(0, shownBi + 1);
  const active = view === null && bi >= 0 && status !== "done" ? beats[bi] : null;
  const activeReaction = active && (active.kind === "inside" || active.kind === "outside") ? active.r : null;
  const reacted = new Map<ActorId, Reaction>();
  visible.forEach((b) => { if (b.kind === "inside" || b.kind === "outside") reacted.set(b.r.who, b.r); });
  const resultShown = visible.some((b) => b.kind === "result");

  const found = new Set<string>();
  ROUNDS.forEach((r, i) => { if (i < shownRi || (i === shownRi && resultShown)) r.breaks.forEach((b) => found.add(b.id)); });
  const phase: "fix" | "inside" | "outside" | "result" | "idle" = active ? active.kind : "idle";

  return (
    <div>
      {/* The move */}
      <section className="mx-auto max-w-[1500px] px-4 pt-2 pb-6 md:px-10">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-10">
          <div>
            <p className="label text-ash-700">The move · Vireon, a mid-size pump maker with a plant in Brno</p>
            <h1 className="display mt-2 text-[clamp(2.8rem,4.6vw,4.4rem)]">{MOVE.title}</h1>
          </div>
          <div>
          <p className="label mb-2 text-ash-700">Three strategic options</p>
          <div className="flex gap-2">
            {(["A", "B", "C"] as const).map((k) => (
              <div key={k} className={`flex-1 border-2 px-3 py-2.5 ${k === "A" ? "border-ink bg-ink text-paper" : "border-ink bg-card"}`}>
                <span className="figure text-3xl">{k}</span>
                <span className="mt-1 block text-base leading-tight font-semibold">{OPTION_NAME[k]}</span>
              </div>
            ))}
          </div>
          </div>
        </div>
      </section>

      {/* Step 1: the check */}
      <Check onRehearse={start} />

      {/* Stage */}
      <section ref={stageRef} className="scroll-mt-2 border-t border-ink/80" aria-label="Round by round playback">
        <div className={`sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur transition-[transform,opacity] duration-300 ${flipNear ? "pointer-events-none -translate-y-full opacity-0" : ""}`}>
          <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 md:px-10">
            <ol className="flex flex-wrap items-center gap-1.5" aria-label="Rounds">
              {ROUNDS.map((r, i) => {
                const done = i < ri || (i === ri && (status === "done" || resultShown));
                const live = i === ri && bi >= 0;
                const on = shownRi === i && bi >= 0;
                return (
                  <li key={r.n}>
                    <button disabled={!done && !live} onClick={() => setView(i === ri ? null : i)} aria-label={`Round ${r.n}: ${r.title}`}
                      className={`flex h-[3.6rem] flex-col justify-center border-2 px-3 text-left transition-colors disabled:cursor-default ${on ? (r.key ? "border-break bg-break text-paper" : "border-ink bg-ink text-paper") : done ? "border-ink hover:bg-mist" : "border-line text-ash-300"}`}>
                      <span className="text-base leading-none font-semibold">Round {r.n}</span>
                      <span className="mt-1 text-base leading-none whitespace-nowrap opacity-90">{r.key ? "Pay review" : r.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="flex items-baseline gap-3 border-l-2 border-ink pl-5" aria-live="polite">
              <span className="text-lg leading-tight font-medium text-ash-700">Blind spots<br />found</span>
              <span className={`figure text-5xl ${found.size ? "text-break" : ""}`}><CountUp value={found.size} format={(n) => String(Math.round(n))} ms={500} /></span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 lg:ml-auto">
              {status === "ready" && <button onClick={start} className="bg-inside px-6 py-3.5 text-lg font-semibold text-paper hover:bg-ink">▶ Play the rounds</button>}
              {status === "playing" && <button onClick={() => setStatus("paused")} className="border-2 border-ink px-5 py-3 text-lg font-semibold hover:bg-mist">❚❚ Pause</button>}
              {status === "paused" && <button onClick={() => setStatus("playing")} className="bg-inside px-6 py-3.5 text-lg font-semibold text-paper hover:bg-ink">▶ Play</button>}
              {status !== "done" && <button onClick={step} className="border-2 border-ink px-5 py-3 text-lg font-semibold hover:bg-mist">Step →</button>}
              {status !== "done" && <button onClick={jumpToFlip} className="px-2 py-3 text-lg font-medium underline underline-offset-4">Skip to the result</button>}
              {status !== "ready" && <button onClick={reset} className="px-2 py-3 text-lg font-medium underline underline-offset-4">Restart</button>}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[1500px] px-4 py-6 md:px-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
            <div>
              <div className="mx-auto max-w-[440px]">
                <Ring inRoom={IN_ROOM} reacted={reacted} active={activeReaction} activeKey={`${ri}-${bi}`} round={bi < 0 ? 0 : shownRound.n} phase={phase} />
              </div>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-lg text-ash-700">
                <span className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 rounded-full bg-inside" />Inside Vireon</span>
                <span className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 border-2 border-ink" />Customers and the distributor</span>
                <span className="flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-dashed border-ash-500" />Not at the 26 Oct meeting</span>
              </div>
              <div className="mt-5 border-t border-ink/70 pt-4">
                <p className="label text-ash-700">Blind spots</p>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {ALL_BREAKS.map((id) => (
                    <li key={id} className={`flex items-baseline gap-3 text-lg leading-snug transition-colors duration-500 ${found.has(id) ? (id === "B5" ? "font-semibold text-break" : "text-ink") : "text-ash-300"}`}>
                      <span className={`figure w-8 shrink-0 text-xl ${found.has(id) ? "text-break" : ""}`}>{id}</span>
                      <span>{found.has(id) ? BREAK_TEXT[id] : "…"}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div ref={cardRef} className="min-w-0 scroll-mt-32">
              {bi < 0 && view === null ? (
                <div className="flex h-full flex-col justify-center border-2 border-dashed border-line p-6 md:p-10">
                  <p className="label text-ash-700">Step 2 · Rehearse, with the four conflicts loaded in</p>
                  <p className="display mt-4 text-[clamp(2.4rem,4.5vw,4rem)]">Five rounds,<br />on the real calendar</p>
                  <p className="mt-5 max-w-[36ch] text-xl text-ash-700">From the US tariff in October to the December pay review. Every answer shows its evidence.</p>
                  <button onClick={start} className="mt-8 self-start bg-inside px-6 py-4 text-lg font-semibold text-paper hover:bg-ink">▶ Play the rounds</button>
                </div>
              ) : (
                <RoundCard round={shownRound} visible={visible} activeBeat={view === null ? bi : -1} />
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
                <span className="label">Found in step 1</span>
                <span>Contradiction: {CHECKS[0].title.toLowerCase()}</span>
              </a>
              <p className="label mt-4 text-break">The key result · what it does at the December pay review</p>
              <h2 className="display mt-3 text-[clamp(2.8rem,5vw,4.8rem)]">
                {flip === 0 ? "How the options rank" : flip === 1 ? <>A drops. <span className="text-break">Paid against it.</span></> : <>One rule. <span className="text-settle">A is first again.</span></>}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {flip < 2 ? (
                <button onClick={() => { setFlip(2); setFacts(4); }} disabled={flip === 0 && status !== "done"}
                  className={`fix-cta bg-settle px-6 py-4 text-lg font-semibold text-paper hover:bg-ink disabled:opacity-40 ${flip === 1 ? "" : "[animation:none]"}`}>
                  + Add the rule: {THE_RULE.text}
                </button>
              ) : (
                <button onClick={() => { setFlip(1); setFacts(4); }} className="border-2 border-ink px-5 py-3.5 text-lg font-semibold hover:bg-paper">Remove the rule</button>
              )}
            </div>
          </div>
          <div className="mt-8">
            <RankingFlip fromCheck stage={flip} onStage={(s) => { setFlip(s); setFacts(4); }} factsShown={flip === 1 ? facts : 4} />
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

function ReactionItem({ r, active, side }: { r: Reaction; active: boolean; side: "inside" | "outside" }) {
  return (
    <li className={`log-in border-l-4 py-1.5 pl-4 ${active ? (side === "inside" ? "bg-inside-soft/60" : "bg-mist") : ""}`} style={{ borderColor: reactionColor(r) }}>
      <p className="text-xl leading-snug"><Who id={r.who} /> {r.text}{r.date && <span className="ml-2 text-lg whitespace-nowrap text-ash-500">· {r.date}</span>}</p>
      {r.ev && <p className="mt-2"><EvidenceChip ev={r.ev} big /></p>}
    </li>
  );
}

function RoundCard({ round, visible, activeBeat }: { round: Round; visible: Beat[]; activeBeat: number }) {
  const inside = visible.filter((b): b is Extract<Beat, { kind: "inside" }> => b.kind === "inside");
  const outside = visible.filter((b): b is Extract<Beat, { kind: "outside" }> => b.kind === "outside");
  const result = visible.some((b) => b.kind === "result");
  const idx = (b: Beat) => visible.indexOf(b);
  const lanes = [
    { key: "outside", label: "Outside · customers and the distributor", items: outside, has: round.outside.length > 0 },
    { key: "inside", label: "Inside · how Vireon actually behaves", items: inside, has: round.inside.length > 0 },
  ] as const;
  const ordered = round.order === "out-in" ? lanes : [lanes[1], lanes[0]];
  return (
    <div key={round.n} className="flex flex-col gap-6">
      <div className={`border-b-2 pb-4 ${round.key ? "border-break" : "border-ink"}`}>
        <p className={`label ${round.key ? "text-break" : "text-ash-700"}`}>Round {round.n} · {round.date} · {round.flow}</p>
        <p className={`display mt-2 text-[clamp(2.4rem,3.6vw,3.4rem)] ${round.key ? "text-break" : ""}`}>{round.title}</p>
      </div>
      {ordered.filter((l) => l.has).map((l) => (
        <div key={l.key}>
          <p className={`label ${l.key === "inside" ? "text-inside" : "text-ash-700"}`}>{l.label}</p>
          <ul className="mt-3 flex flex-col gap-3">
            {l.items.map((b) => <ReactionItem key={b.r.who + b.r.text} r={b.r} side={l.key} active={idx(b) === activeBeat} />)}
            {l.items.length === 0 && <li className="text-lg text-ash-300">…</li>}
          </ul>
        </div>
      ))}
      {result && (
        <div className={`log-in border-2 p-4 ${round.key ? "border-break bg-break-soft" : "border-break/60"}`}>
          <p className="label text-break">Blind spot found</p>
          {round.breaks.map((b) => (
            <div key={b.id}>
              <p className={`mt-1 font-semibold text-break ${round.key ? "display text-[clamp(2rem,3vw,2.8rem)]" : "text-xl"}`}><span className="figure mr-2">{b.id}</span>{b.text}</p>
              {CHECK_BY_BREAK[b.id] && (
                <p className={`mt-2 text-lg ${round.key ? "font-semibold text-ink" : "text-ash-700"}`}>
                  {round.key ? "This is what the pay-plan contradiction from step 1 costs. The ranking flips below." : `Flagged in step 1 · ${CHECK_BY_BREAK[b.id].label.toLowerCase()}`}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
