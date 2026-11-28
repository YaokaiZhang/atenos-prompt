"use client";
import type { ReactNode } from "react";
import { ease, span } from "@/lib/motion";
import { FIXES } from "@/lib/vireon";

/**
 * Step 3 on the landing page, as a four-frame strip:
 * 1 the rehearsal finds a problem, 2 the team tries a fix, 3 the fix goes
 * through the rehearsal again and every party reacts to it, 4 it settles or
 * spirals (and a spiral sends the team back to frame 2). Below: the case's
 * four fixes and where each one landed. Vireon's ship-date fix is the example.
 */

type Status = "none" | "break" | "settle" | "maybe";
const COL: Record<Status, string> = {
  none: "var(--color-card)",
  break: "var(--color-break)",
  settle: "var(--color-settle)",
  maybe: "var(--color-maybe)",
};
const GLYPH: Record<Status, string> = { none: "", break: "!", settle: "✓", maybe: "?" };

const C = 160, CY = 150, R = 104;
/** The parties around the company, on the diagonals so labels sit above and below. */
const PARTIES = [
  { id: "asked", label: "4 customers", a: -135 },
  { id: "others", label: "7 others", a: -45 },
  { id: "dist", label: "Distributor", a: 45 },
  { id: "brind", label: "Key customer", a: 135 },
] as const;
type PartyId = (typeof PARTIES)[number]["id"];
const pos = (a: number, r = R) => ({ x: C + r * Math.cos((a * Math.PI) / 180), y: CY + r * Math.sin((a * Math.PI) / 180) });

function Stage({
  token,
  status,
  lines,
  ripple = 0,
  small = false,
}: {
  token: "MOVE" | "FIX";
  status: Partial<Record<PartyId, Status>>;
  /** 0 → 1 draw progress of the line from the centre to each party. */
  lines: Partial<Record<PartyId, number>>;
  ripple?: number;
  small?: boolean;
}) {
  return (
    <svg viewBox="0 0 320 300" className="w-full" aria-hidden>
      <circle cx={C} cy={CY} r={R + 26} fill="none" stroke="var(--color-ink)" strokeOpacity={0.14} strokeDasharray="2 7" />
      <circle cx={C} cy={CY} r={56} fill="var(--color-inside-soft)" stroke="var(--color-inside)" strokeOpacity={0.35} />
      {ripple > 0 && ripple < 1 && (
        <circle cx={C} cy={CY} r={40 + ripple * (R - 30)} fill="none" stroke="var(--color-ink)" strokeWidth={3} opacity={(1 - ripple) * 0.6} />
      )}
      {PARTIES.map((p) => {
        const t = lines[p.id] ?? 0;
        if (t <= 0) return null;
        const end = pos(p.a, 40 + (R - 54) * t);
        const st = status[p.id] ?? "none";
        return <line key={p.id} x1={C} y1={CY} x2={end.x} y2={end.y} stroke={st === "none" ? "var(--color-ink)" : COL[st]} strokeWidth={4} strokeLinecap="round" />;
      })}
      {PARTIES.map((p) => {
        const q = pos(p.a);
        const st = status[p.id] ?? "none";
        const s = st === "none" ? 26 : 34;
        const top = p.a < 0;
        return (
          <g key={p.id}>
            <rect x={q.x - s / 2} y={q.y - s / 2} width={s} height={s} fill={COL[st]} stroke={st === "none" ? "var(--color-ink)" : COL[st]} strokeWidth={2.5} style={{ transition: "all 400ms" }} />
            <text x={q.x} y={q.y + 9} textAnchor="middle" fontSize={24} fontWeight={800} fill="var(--color-paper)">{GLYPH[st]}</text>
            {!small && (
              <text x={q.x} y={top ? q.y - 28 : q.y + 46} textAnchor="middle" fontSize={22} fontWeight={600} fill="var(--color-ink)" style={{ fontStretch: "78%" }}>{p.label}</text>
            )}
          </g>
        );
      })}
      <circle cx={C} cy={CY} r={36} fill={token === "FIX" ? "var(--color-inside)" : "var(--color-ink)"} />
      <text x={C} y={CY + 8} textAnchor="middle" fontSize={23} fontWeight={700} fill="var(--color-paper)" style={{ fontStretch: "70%", letterSpacing: "0.04em" }}>{token}</text>
    </svg>
  );
}

function Frame({ n, title, sub, on, children }: { n: number; title: ReactNode; sub: ReactNode; on: number; children: ReactNode }) {
  return (
    <li className="flex min-w-0 flex-1 flex-col" style={{ opacity: 0.18 + 0.82 * on, transform: `translateY(${(1 - on) * 10}px)` }}>
      <p className="flex min-h-[4.2rem] items-baseline gap-2.5 border-t-2 border-ink pt-3">
        <span className="figure text-3xl">{n}</span>
        <span className="text-[1.3rem] leading-tight font-semibold">{title}</span>
      </p>
      <div className="mx-auto mt-1 w-full max-w-[255px]">{children}</div>
      <p className="mt-1 text-lg leading-snug text-ash-700">{sub}</p>
    </li>
  );
}

function Arrow({ on }: { on: number }) {
  return (
    <svg viewBox="0 0 24 40" className="mt-36 w-6 shrink-0 self-start" aria-hidden style={{ opacity: 0.15 + 0.85 * on }}>
      <path d="M4 6 L18 20 L4 34" fill="none" stroke="var(--color-ink)" strokeWidth={3.5} />
    </svg>
  );
}

const V_TONE = { settles: "text-settle", spirals: "text-break", reopens: "text-break", conditional: "text-[#865800]" } as const;
const V_BG = { settles: "bg-settle", spirals: "bg-break", reopens: "bg-break", conditional: "bg-maybe" } as const;
const V_MARK = { settles: "✓", spirals: "!", reopens: "!", conditional: "?" } as const;

export function FixStory({ p }: { p: number }) {
  const f1 = ease(span(p, 0.02, 0.1));
  const f2 = ease(span(p, 0.2, 0.28));
  const f3 = ease(span(p, 0.38, 0.44));
  const f4 = ease(span(p, 0.66, 0.74));
  const loop = ease(span(p, 0.8, 0.86));
  const list = ease(span(p, 0.88, 0.96));

  // frame 3: a ripple, then a line to each party in turn, each answering
  const r = span(p, 0.42, 0.62);
  const lineT = (i: number) => ease(span(r, 0.12 + i * 0.2, 0.28 + i * 0.2));
  const react = (i: number, st: Status): Status => (lineT(i) >= 1 ? st : "none");

  return (
    <div>
      <ol className="flex items-stretch gap-3" aria-label="How a fix is tested">
        <Frame n={1} on={f1} title="The rehearsal finds a problem" sub={<>€2.3M of customer requests go unanswered.</>}>
          <Stage token="MOVE" status={{ asked: "break" }} lines={{ asked: 1 }} />
        </Frame>
        <Arrow on={f2} />
        <Frame n={2} on={f2} title="The team tries a fix" sub={<>“{FIXES[0].title}.”</>}>
          <Stage token="FIX" status={{ asked: "break" }} lines={{}} />
        </Frame>
        <Arrow on={f3} />
        <Frame n={3} on={f3} title="Rehearse it again: everyone reacts to the fix" sub={<>The 4 customers ship by 29 Jan. The 7 others want the same promise.</>}>
          <Stage token="FIX" ripple={span(r, 0, 0.14)}
            status={{ asked: lineT(0) >= 1 ? "settle" : "break", others: react(1, "maybe"), dist: react(2, "none"), brind: react(3, "break") }}
            lines={{ asked: lineT(0), others: lineT(1), dist: lineT(2), brind: lineT(3) }} />
        </Frame>
        <Arrow on={f4} />
        <Frame n={4} on={f4} title="It settles or it spirals" sub={<>This fix spirals: the March orders slip, and a key customer is hit on 18 Dec.</>}>
          <div className="flex flex-col gap-2 pt-2">
            <Outcome kind="settle" />
            <Outcome kind="spiral" picked />
          </div>
        </Frame>
      </ol>

      {/* a spiral sends the team back to frame 2 */}
      <div className="relative mt-2 h-14" aria-hidden style={{ opacity: loop }}>
        <div className="absolute top-0 h-8 rounded-b-xl border-x-[3px] border-b-[3px] border-dashed border-break" style={{ left: "37.5%", right: "12.5%" }} />
        <span className="absolute -top-3 -translate-x-1/2 text-xl leading-none text-break" style={{ left: "37.5%" }}>▲</span>
        <span className="absolute top-4 -translate-x-1/2 bg-paper px-3 text-lg font-semibold whitespace-nowrap text-break" style={{ left: "62.5%" }}>Spirals? Try another fix and rehearse again.</span>
      </div>

      <div className="mt-2" style={{ opacity: 0.2 + 0.8 * list }}>
        <p className="label text-ash-700">Four fixes from the case</p>
        <ul className="mt-2 grid grid-cols-4 gap-3">
          {FIXES.map((f) => (
            <li key={f.id} className="flex items-start gap-3 border-t border-line pt-2.5">
              <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center text-base font-extrabold text-paper ${V_BG[f.verdict]}`}>{V_MARK[f.verdict]}</span>
              <span className="min-w-0">
                <span className="block text-base leading-snug text-ash-700">{f.title}</span>
                <span className={`block text-lg leading-snug font-semibold ${V_TONE[f.verdict]}`}>{f.verdictText}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The two ways a re-run can end, each drawn as a small stage. */
function Outcome({ kind, picked = false }: { kind: "settle" | "spiral"; picked?: boolean }) {
  const settle = kind === "settle";
  const st: Status = settle ? "settle" : "break";
  return (
    <div className={`flex items-center gap-3 border-2 px-2 py-1.5 ${picked ? "border-break bg-break-soft" : "border-transparent"}`}>
      <div className="w-[104px] shrink-0">
        <Stage small token="FIX" status={{ asked: st, others: st, dist: settle ? "settle" : "none", brind: st }} lines={{ asked: 1, others: 1, dist: 1, brind: 1 }} />
      </div>
      <div className="min-w-0">
        <p className={`display text-[2rem] ${settle ? "text-settle" : "text-break"}`}>{settle ? "Settles" : "Spirals"}</p>
        <p className="text-base leading-snug text-ash-700">{settle ? "Things calm down." : "It sets off a bigger problem."}</p>
      </div>
    </div>
  );
}
