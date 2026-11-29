/**
 * The pitch copy, in one place. The hero and the pillars are read by the landing
 * page, and the pillar labels by the demo, so a new tagline or a new pillar is a
 * one-file change. Order here is the order everywhere; numbers follow it.
 */

export const HERO = {
  kicker: "For leadership teams, before a big decision",
  /** Display lines; `hl` lines are highlighted. */
  lines: [
    { text: "See how everyone", hl: false },
    { text: "will respond,", hl: false },
    { text: "learned from what", hl: true },
    { text: "they actually did.", hl: true },
  ],
  sub: "Tested on your past first. Shows which fixes settle it, and the calls to make before you commit.",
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
  { id: "learned", label: "Learned, not imagined", title: ["What people do,", "not what they say."], line: "Each party is learned from its records, not made up from a persona." },
  { id: "inside", label: "Finds the problem inside", title: ["Your own sales team", "sinks the Asia plan."], line: "They are paid on US growth. The surprise is rarely the rival." },
  { id: "proven", label: "Proven on your past", title: ["Tested on your past.", "Self-improving."], line: "Three times, it saw only older records and predicted what came next. Each miss became a lesson." },
  { id: "fixes", label: "Test fixes", title: ["Try a fix.", "See if it holds."], line: "Found a problem? Change one thing, like how much of the sales bonus rides on the US, and play it out again with the same people. A good fix calms them down. A bad one starts a new problem." },
  { id: "check", label: "The calls to make", title: ["Leave with", "the calls to make."], line: "Who to call, by when, and what each answer changes." },
];

export const pillarNo = (id: PillarId) => PILLARS.findIndex((p) => p.id === id) + 1;
export const pillar = (id: PillarId) => PILLARS.find((p) => p.id === id)!;
