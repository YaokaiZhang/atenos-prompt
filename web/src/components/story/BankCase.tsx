"use client";
import { ease, span } from "@/lib/motion";

/** Second industry: a supermarket cuts prices on 500 staples. Same actors, same blind spot. */

type Item = { side: "inside" | "outside"; text: string; why: string; hot?: boolean };

const ITEMS: Item[] = [
  { side: "outside", text: "A rival matches the cuts within a week", why: "past case" },
  { side: "outside", text: "Suppliers ask who pays for the cut", why: "contract" },
  { side: "inside", text: "Store managers are paid on margin", why: "company rule", hot: true },
  { side: "inside", text: "Shelf plans come from last quarter's sales", why: "stale report" },
];

export function BankCase({ p }: { p: number }) {
  return (
    <div>
      <div className="border-2 border-ink bg-card px-5 py-4" style={{ opacity: ease(span(p, 0, 0.08)) }}>
        <p className="label text-ash-700">The move</p>
        <p className="mt-1 text-2xl font-semibold">Cut prices on 500 staples.</p>
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3">
        {ITEMS.map((it, i) => {
          const t = ease(span(p, 0.1 + i * 0.13, 0.24 + i * 0.13));
          const inside = it.side === "inside";
          return (
            <li key={it.text} className={`border-l-4 py-1 pl-4 ${inside ? "col-start-1 border-inside" : "col-start-2 border-ink"}`} style={{ opacity: t, transform: `translateY(${(1 - t) * 12}px)`, gridRow: inside ? i - 1 : i + 1 }}>
              <p className={`label ${inside ? "text-inside" : "text-ash-700"}`}>{inside ? "Inside" : "Outside"} · {it.why}</p>
              <p className={`mt-1 text-xl leading-snug font-semibold ${it.hot ? "text-break" : ""}`}>{it.text}</p>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 border-2 border-break bg-break-soft px-5 py-4" style={{ opacity: span(p, 0.7, 0.8) }}>
        <p className="label text-break">Blind spot</p>
        <p className={`display mt-1 text-[2.6rem] text-break ${p > 0.7 ? "stamp" : ""}`}>The stores are paid to resist it</p>
      </div>
    </div>
  );
}
