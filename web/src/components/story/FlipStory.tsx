"use client";
import { span } from "@/lib/motion";
import { RankingFlip } from "@/components/ui/RankingFlip";

/** Chapter 5: the ranking flip, played by scroll-triggered time. */
export function FlipStory({ p }: { p: number }) {
  const stage = (p < 0.24 ? 0 : p < 0.64 ? 1 : 2) as 0 | 1 | 2;
  const facts = Math.round(4 * span(p, 0.3, 0.55));
  return <RankingFlip fromCheck stage={stage} factsShown={stage === 1 ? facts : 4} />;
}
