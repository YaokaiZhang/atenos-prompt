"use client";
import { useEffect, useRef, useState } from "react";

/** Maps p inside [a, b] to 0 → 1, clamped. */
export const span = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
/** Smoothstep. */
export const ease = (t: number) => t * t * (3 - 2 * t);
/** Ease-out cubic. */
export const out = (t: number) => 1 - Math.pow(1 - t, 3);

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduced(m.matches);
    set();
    m.addEventListener("change", set);
    return () => m.removeEventListener("change", set);
  }, []);
  return reduced;
}

/**
 * Plays p 0 → 1 over `duration` ms once the element scrolls into view.
 * Reduced motion pins p to 1. `replay()` runs it again.
 */
export function useAutoPlay<T extends HTMLElement>(duration: number, threshold = 0.35) {
  const ref = useRef<T>(null);
  const [p, setP] = useState(0);
  const [shown, setShown] = useState(false);
  const [run, setRun] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => { setShown(true); setP(1); });
      return () => cancelAnimationFrame(id);
    }
    let raf = 0, t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const v = Math.min(1, Math.max(0, (now - t0) / duration));
      setP(v);
      raf = v < 1 ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setShown(true);
      setP(0);
      raf = requestAnimationFrame(() => { t0 = performance.now() + 120; raf = requestAnimationFrame(tick); });
    }, { threshold, rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [duration, run, threshold]);
  return { ref, p, shown, replay: () => setRun((n) => n + 1) };
}

/** A looping clock in seconds, paused when off screen. Reduced motion freezes it at `still`. */
export function useLoopClock<T extends Element>(period: number, still: number) {
  const ref = useRef<T>(null);
  const [t, setT] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setT(still));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0, visible = true, base = performance.now(), acc = 0;
    const tick = (now: number) => {
      setT(((acc + (now - base) / 1000) % period));
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !visible) { visible = true; base = performance.now(); raf = requestAnimationFrame(tick); }
      else if (!e.isIntersecting && visible) { visible = false; acc += (performance.now() - base) / 1000; cancelAnimationFrame(raf); }
    });
    io.observe(el);
    raf = requestAnimationFrame(tick);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [period, still]);
  return { ref, t };
}
