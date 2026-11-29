/**
 * Records of behaviour go in on the left, the AI reads them, and realistic
 * reactions come out on the right. A missing record comes out marked "guess".
 */

type Row = { record: string; who: string; reaction: string; inside?: boolean; none?: boolean; guess?: string };
const ROWS: Row[] = [
  { record: "Pay plan", who: "Sales", reaction: "Chases US deals", inside: true },
  { record: "Renewals", who: "Customer", reaction: "Lets service lapse" },
  { record: "Lost-deal log", who: "Rival", reaction: "Wins on lead time", guess: "Cuts prices" },
  { record: "Plant hours", who: "Plant", reaction: "Below 400 h", inside: true },
  { record: "No record", who: "Regulator", reaction: "Guess", none: true },
];

function Doc({ empty }: { empty?: boolean }) {
  return (
    <svg viewBox="0 0 30 38" className="h-9 w-7 shrink-0" aria-hidden>
      <path d="M2 2 H20 L28 10 V36 H2 Z" fill={empty ? "none" : "var(--color-card)"} stroke={empty ? "var(--color-maybe)" : "var(--color-ink)"} strokeWidth={2.2} strokeDasharray={empty ? "4 3" : undefined} />
      {!empty && <path d="M20 2 V10 H28" fill="none" stroke="var(--color-ink)" strokeWidth={2.2} />}
      {!empty && [17, 23, 29].map((y) => <line key={y} x1={7} x2={23} y1={y} y2={y} stroke="var(--color-ash-300)" strokeWidth={2.2} />)}
    </svg>
  );
}

/** One stretch of the AI bar per row, so the bar reads as one column. */
function Bar({ first, last, children }: { first?: boolean; last?: boolean; children?: React.ReactNode }) {
  return <span className={`absolute inset-y-0 left-1/2 z-10 flex w-12 -translate-x-1/2 items-center justify-center bg-ink ${first ? "rounded-t-full" : ""} ${last ? "rounded-b-full" : ""}`}>{children}</span>;
}

export function RecordsFlow() {
  return (
    <div className="grid grid-cols-[12rem_4rem_minmax(0,1fr)]" role="img" aria-label="Records of what people do go in. The AI reads them. Realistic reactions come out. No record means a guess.">
      <p className="label pb-3 text-ash-700">What they do</p>
      <div className="relative"><Bar first><span className="pt-2 text-lg font-bold text-paper" style={{ fontStretch: "70%" }}>AI</span></Bar></div>
      <p className="label pb-3 pl-4 text-ash-700">How they react</p>
      {ROWS.map((r, i) => {
        const col = r.none ? "var(--color-maybe)" : r.inside ? "var(--color-inside)" : "var(--color-ink)";
        const last = i === ROWS.length - 1;
        return (
          <div key={r.record} className="contents">
            <div className={`reveal-fade flex items-center gap-3 border-t border-line py-4 pr-3 ${r.none ? "border-dashed" : ""}`} style={{ ["--d" as string]: `${300 + i * 140}ms` }}>
              <Doc empty={r.none} />
              <span className={`text-xl leading-tight font-semibold ${r.none ? "text-[#865800]" : ""}`}>{r.record}</span>
            </div>
            <div className="relative">
              <svg viewBox="0 0 120 20" preserveAspectRatio="none" className="absolute top-1/2 left-0 h-5 w-full -translate-y-1/2" aria-hidden>
                <line x1={0} x2={112} y1={10} y2={10} stroke={col} strokeWidth={3} strokeDasharray={r.none ? "6 5" : undefined} vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="absolute top-1/2 right-0 h-0 w-0 -translate-y-1/2 border-y-[7px] border-l-[11px] border-y-transparent" style={{ borderLeftColor: col }} aria-hidden />
              <Bar last={last} />
            </div>
            <div className={`reveal-fade flex items-center gap-3 border-t border-line py-4 pl-4 ${r.none ? "border-dashed" : ""}`} style={{ ["--d" as string]: `${420 + i * 140}ms` }}>
              <span className={`label w-[7.5rem] shrink-0 ${r.inside ? "text-inside" : "text-ash-700"}`}>{r.who}</span>
              {r.none ? (
                <span className="border-2 border-dashed border-maybe bg-maybe-soft px-2 py-0.5 text-base font-semibold uppercase tracking-wide text-[#865800]">Guess</span>
              ) : (
                <span className="text-xl leading-tight font-semibold whitespace-nowrap">
                  {r.guess && <s className="block text-base font-normal text-ash-500" title="What a made-up persona would guess">{r.guess}</s>}
                  {r.reaction}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
