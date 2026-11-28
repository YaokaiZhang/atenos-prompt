"use client";
import { useEffect, useRef, useState } from "react";

/**
 * A replay of a generated run. Each segment first shows what the AI is doing
 * ("Reading the 2027 pay plan"), then its text streams in at reading speed.
 * `instant` shows everything finished, with no streaming.
 */

export const CPS = 22; // characters a second: about 250 words a minute
export const STATUS_MS = 1100;

export type SegState = { phase: "hidden" | "status" | "streaming" | "done"; chars: number };

export function useScript(lengths: number[], { instant = false, run = true, onDone }: { instant?: boolean; run?: boolean; onDone?: () => void }) {
  const [t, setT] = useState(0);
  const done = useRef(false);
  const cb = useRef(onDone);
  cb.current = onDone;
  const key = lengths.join(",");
  const total = lengths.reduce((n, l) => n + STATUS_MS + (l / CPS) * 1000, 0);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finished = instant || reduced;

  useEffect(() => {
    done.current = false;
    setT(0);
  }, [key]);

  useEffect(() => {
    if (finished || !run) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const v = now - t0;
      setT(v);
      if (v < total) raf = requestAnimationFrame(tick);
      else if (!done.current) { done.current = true; cb.current?.(); }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [finished, run, total, key]);

  let at = 0;
  const states: SegState[] = lengths.map((l) => {
    if (finished) return { phase: "done", chars: l };
    const s0 = at, s1 = at + STATUS_MS, s2 = s1 + (l / CPS) * 1000;
    at = s2;
    if (!run || t < s0) return { phase: "hidden", chars: 0 };
    if (t < s1) return { phase: "status", chars: 0 };
    if (t < s2) return { phase: "streaming", chars: Math.floor(((t - s1) / 1000) * CPS) };
    return { phase: "done", chars: l };
  });
  return { states, complete: finished || t >= total };
}

/** The AI at work: a pulsing dot and a short line. */
export function Working({ text, dark = false }: { text: string; dark?: boolean }) {
  return (
    <p className={`log-in flex items-center gap-3 text-lg ${dark ? "text-paper/80" : "text-inside"}`} role="status">
      <span className="relative flex h-3 w-3 shrink-0" aria-hidden>
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-inside opacity-60" />
        <span className="relative inline-flex h-3 w-3 rounded-full bg-inside" />
      </span>
      <span>{text}…</span>
    </p>
  );
}

/** Text arriving as it is generated, with a caret while it streams. */
export function Streamed({ text, s }: { text: string; s: SegState }) {
  if (s.phase === "done") return <>{text}</>;
  return (
    <>
      {text.slice(0, s.chars)}
      <span aria-hidden className="caret ml-0.5 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] bg-inside" />
    </>
  );
}
