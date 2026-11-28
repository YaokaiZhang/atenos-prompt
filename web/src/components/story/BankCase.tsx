"use client";
import { ease, span } from "@/lib/motion";

/**
 * Chapter 6: the same loop in retail banking. Items alternate between the
 * inside lane (the mirror) and the outside lane (the world), then the
 * version that moves staff first settles.
 */

type Item = { side: "inside" | "outside"; text: string; why?: string; hot?: boolean };

const SPIRAL: Item[] = [
  { side: "inside", text: "Call centre staffed to last year's volumes", why: "Stale report" },
  { side: "inside", text: "Agents scored on short calls", why: "Pay" },
  { side: "outside", text: "Older customers wait 40 minutes", hot: true },
  { side: "outside", text: "Local press and an MP pick it up", hot: true },
  { side: "inside", text: "Complaint rule fires after 30 days", why: "Standing rule", hot: true },
];

function Row({ it, t }: { it: Item; t: number }) {
  const e = ease(t);
  const inside = it.side === "inside";
  return (
    <li className={`grid md:grid-cols-2 md:gap-10`} style={{ opacity: e, transform: `translateY(${(1 - e) * 14}px)` }}>
      <div className={`${inside ? "" : "md:col-start-2"} border-l-4 py-2 pl-4 ${inside ? "border-inside" : "border-ink"}`}>
        <p className={`label ${inside ? "text-inside" : "text-ash-500"}`}>{inside ? "Inside" : "Outside"}{it.why ? ` · ${it.why}` : ""}</p>
        <p className={`mt-1 text-xl leading-snug font-semibold md:text-[1.35rem] ${it.hot ? "text-break" : "text-ink"}`}>{it.text}</p>
      </div>
    </li>
  );
}

export function BankCase({ p }: { p: number }) {
  const move = span(p, 0.0, 0.06);
  return (
    <div>
      <div className="border-2 border-ink bg-card px-4 py-3" style={{ opacity: ease(move) }}>
        <p className="label text-ash-500">The move</p>
        <p className="mt-1 text-xl font-semibold md:text-2xl">Close branches. Promise phone support for older customers.</p>
      </div>
      <ul className="mt-5 flex flex-col gap-3">
        {SPIRAL.map((it, i) => <Row key={it.text} it={it} t={span(p, 0.08 + i * 0.09, 0.16 + i * 0.09)} />)}
      </ul>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="border-2 border-break px-4 py-3" style={{ opacity: span(p, 0.58, 0.64) }}>
          <p className="label text-break">As planned</p>
          <p className={`display mt-1 text-5xl text-break ${p > 0.58 ? "stamp" : ""}`}>Spirals</p>
        </div>
        <div className="border-2 border-settle bg-settle-soft px-4 py-3" style={{ opacity: span(p, 0.74, 0.82) }}>
          <p className="label text-settle">Move branch staff into the call team first</p>
          <p className={`display mt-1 text-5xl text-settle ${p > 0.78 ? "stamp" : ""}`}>Settles</p>
        </div>
      </div>
    </div>
  );
}
