/**
 * The pitch copy, in one place. The hero and the pillars are read by the landing
 * page, and the pillar labels by the demo, so a new tagline or a new pillar is a
 * one-file change. Order here is the order everywhere; numbers follow it.
 */

export const HERO = {
  kicker: "For leadership teams, before a big decision",
  /** Display lines; the last one is highlighted. */
  lines: ["Rehearse", "the move.", "With everyone."],
  /** Subline: text before, the highlighted phrase, text after. */
  sub: ["Your customers, rivals and your own team, each ", "learned from your records", ". See how they respond before you commit."] as const,
  cta: "Play the Vireon case →",
};

export type PillarId = "learned" | "inside" | "proven" | "fixes" | "check";

export type PillarCopy = {
  id: PillarId;
  /** The short name, used as the tag in the demo and the 5-up strip. */
  label: string;
  /** The band's headline: two short lines, the second highlighted. */
  title: [string, string];
  /** One short line under it. */
  line: string;
};

export const PILLARS: PillarCopy[] = [
  { id: "learned", label: "Learned, not imagined", title: ["What people do,", "not what they say."], line: "Every party is learned from its records. Other tools make up personas." },
  { id: "inside", label: "Finds the problem inside", title: ["Your own sales team", "sinks plan A."], line: "They are paid on US growth. The surprise is rarely the rival." },
  { id: "proven", label: "Proven on your past", title: ["Tested on your past", "first."], line: "Before it looks ahead, it replays the last 5 weeks from older records." },
  { id: "fixes", label: "Test fixes", title: ["Try a fix.", "See if it settles."], line: "Change the pay plan, run it again. Every real outcome sharpens it." },
  { id: "check", label: "Tells you what to check", title: ["Know what to check", "before you decide."], line: "Every unknown gets a price, an owner and a date." },
];

export const pillarNo = (id: PillarId) => PILLARS.findIndex((p) => p.id === id) + 1;
export const pillar = (id: PillarId) => PILLARS.find((p) => p.id === id)!;
