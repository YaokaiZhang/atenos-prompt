"use client";
import { ease, span } from "@/lib/motion";

/**
 * Chapter 1: what the plan assumes (a fix lands the day it is decided) against
 * what happens (it lands late and partly, and sets off a bigger problem, whose
 * fix sets off a bigger one still). Steps grow and redden as they cascade.
 */

type Step = { text: string; kind: "problem" | "fix" | "late" | "done"; scale: number; note?: string };

const PLAN: Step[] = [
  { text: "Problem", kind: "problem", scale: 1 },
  { text: "Fix", kind: "fix", scale: 1 },
  { text: "Solved", kind: "done", scale: 1 },
];

const REAL: Step[] = [
  { text: "Problem", kind: "problem", scale: 1 },
  { text: "Fix", kind: "fix", scale: 1 },
  { text: "Lands late, partly", kind: "late", scale: 1, note: "3 weeks" },
  { text: "New problem", kind: "problem", scale: 1.3 },
  { text: "Bigger fix", kind: "fix", scale: 1.3 },
  { text: "Bigger problem", kind: "problem", scale: 1.75 },
];

function Chip({ s, t, hot }: { s: Step; t: number; hot: number }) {
  const e = ease(t);
  const base =
    s.kind === "problem"
      ? hot > 0
        ? "bg-break text-paper border-break"
        : "bg-card text-ink border-ink"
      : s.kind === "fix"
        ? "bg-ink text-paper border-ink"
        : s.kind === "done"
          ? "bg-settle-soft text-settle border-settle"
          : "bg-maybe-soft text-ink border-maybe border-dashed";
  return (
    <span
      className={`inline-flex items-center border-2 px-3 py-1.5 font-semibold whitespace-nowrap transition-colors duration-500 ${base}`}
      style={{ opacity: e, transform: `translateY(${(1 - e) * 12}px) scale(${0.9 + 0.1 * e})`, fontSize: `${1.25 * s.scale}rem`, fontStretch: "80%" }}
    >
      {s.kind === "done" && "✓ "}
      {s.text}
    </span>
  );
}

function Arrow({ t, dashed }: { t: number; dashed?: boolean }) {
  return (
    <svg viewBox="0 0 40 12" className="h-3 w-8 shrink-0 md:w-10" aria-hidden>
      <path d="M0 6 H34 M28 1 L35 6 L28 11" fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray={dashed ? "3 3" : undefined}
        pathLength={1} style={{ strokeDashoffset: 0, opacity: t, transition: "opacity 300ms" }} />
    </svg>
  );
}

export function Cascade({ p }: { p: number }) {
  const planT = (i: number) => span(p, 0.02 + i * 0.05, 0.09 + i * 0.05);
  const realT = (i: number) => span(p, 0.16 + i * 0.09, 0.24 + i * 0.09);
  const cost = Math.round(90 + 1150 * ease(span(p, 0.5, 0.9)));
  return (
    <div className="flex flex-col gap-12">
      <div>
        <p className="label text-ash-500">What the plan assumes</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-3">
          {PLAN.map((s, i) => (
            <span key={s.text} className="contents">
              {i > 0 && <Arrow t={planT(i)} />}
              <Chip s={s} t={planT(i)} hot={0} />
            </span>
          ))}
        </div>
      </div>

      <div className="border-t border-line pt-8">
        <p className="label text-break">What actually happens</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-4">
          {REAL.map((s, i) => (
            <span key={s.text} className="contents">
              {i > 0 && <Arrow t={realT(i)} dashed={s.kind === "late"} />}
              <Chip s={s} t={realT(i)} hot={i > 0 && s.kind === "problem" ? realT(i) : 0} />
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-x-8 gap-y-4 border-t border-line pt-6">
        <div>
          <p className="label text-ash-500">Planned cost</p>
          <p className="figure mt-2 text-6xl md:text-7xl">€90k</p>
        </div>
        <div style={{ opacity: span(p, 0.45, 0.55) }}>
          <p className="label text-break">Real cost</p>
          <p className="figure mt-2 text-7xl text-break md:text-[7.5rem]">€{cost >= 1000 ? (cost / 1000).toFixed(2) + "M" : cost + "k"}</p>
        </div>
      </div>
    </div>
  );
}
