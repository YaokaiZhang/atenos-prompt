/** A chip naming the record a finding rests on. */
export function SourceChip({ text, dark = false }: { text: string; dark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 border px-2 py-0.5 text-base font-medium whitespace-nowrap ${dark ? "border-paper/40 text-paper/85" : "border-ash-500 bg-card text-ash-700"}`}>
      <svg viewBox="0 0 12 14" className="h-3.5 w-3 shrink-0" aria-hidden>
        <path d="M1 1h7l3 3v9H1z" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M3 7h6M3 10h6" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      <span><span className="sr-only">Source: </span>{text}</span>
    </span>
  );
}
