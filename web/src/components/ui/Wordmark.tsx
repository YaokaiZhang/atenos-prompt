import Link from "next/link";

/** A small settling spiral beside the name: the product's whole promise in one glyph. */
export function Glyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 12 m0 -1.5 a1.5 1.5 0 1 1 -1.5 1.5 a3.5 3.5 0 0 1 3.5 -3.5 a5.5 5.5 0 0 1 5.5 5.5 a7.5 7.5 0 0 1 -7.5 7.5 a9.5 9.5 0 0 1 -9.5 -9.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 text-ink" aria-label="Undertow home">
      <Glyph className="h-6 w-6 text-inside" />
      <span className="display text-[1.7rem] leading-none tracking-[0.02em]">Undertow</span>
    </Link>
  );
}
