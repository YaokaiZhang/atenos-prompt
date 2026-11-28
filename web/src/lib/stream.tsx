"use client";
import { useEffect, useRef, useState } from "react";

/**
 * A replay of a generated run. Each segment first shows what the agent is doing
 * ("Brindlemoor · reading 2024 email"), then its text streams in at reading speed.
 * `instant` shows everything finished, with no streaming.
 */

export const CPS = 24; // characters a second: about 270 words a minute
export const STATUS_MS = 1200;

export type SegState = { phase: "hidden" | "status" | "streaming" | "done"; chars: number };

export function useScript(lengths: number[], { instant = false, run = true, onDone }: { instant?: boolean; run?: boolean; onDone?: () => void }) {
  const [t, setT] = useState(0);
  const done = useRef(false);
  const cb = useRef(onDone);
  cb.current = onDone;
  const key = lengths.join(",");
  const total = lengths.reduce((n, l) => n + STATUS_MS + (l / CPS) * 1000, 0);
  // read after mount, so the server and first client render agree
  const [reduced, setReduced] = useState(false);
  useEffect(() => { setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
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

/** Work in progress: a small spinner and a plain status line. */
export function Working({ text, wrap = false }: { text: string; wrap?: boolean }) {
  return (
    <p className="flex items-start gap-2.5 font-mono text-[14px] text-ash-700" role="status">
      <span aria-hidden className="mt-[3px] h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-line border-t-inside" />
      <span className={wrap ? "break-all" : "truncate"}>{text}</span>
    </p>
  );
}

/** Text arriving as it is generated, with a caret while it streams. */
export function Streamed({ text, s }: { text: string; s: SegState }) {
  if (s.phase === "done") return <>{text}</>;
  return (
    <>
      {text.slice(0, s.chars)}
      <span aria-hidden className="caret ml-0.5 inline-block h-[1em] w-[0.45em] translate-y-[0.15em] bg-inside" />
    </>
  );
}
