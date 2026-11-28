"use client";
import { span } from "@/lib/motion";
import { FIXES } from "@/lib/vireon";
import { FixPlayback } from "@/components/ui/FixPlayback";

/** Chapter 6: the ship-date fix, played back as a move. */
export function FixStory({ p }: { p: number }) {
  const fix = FIXES[0];
  const n = fix.steps.length;
  const shown = p > 0.04 ? Math.min(n, 1 + Math.floor(span(p, 0.1, 0.8) * n)) : 0;
  return <FixPlayback fix={fix} shown={shown} verdict={p > 0.86} />;
}
