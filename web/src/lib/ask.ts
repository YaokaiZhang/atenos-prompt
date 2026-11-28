/**
 * Questions a leader can put to any person in the rehearsal. Each answer rests on
 * that person's own records (or is marked as a guess, with who should answer it).
 */
import { actor, type ActorId, type RecordId } from "./vireon";

export type Answer = { text: string; rec?: RecordId; guess?: string };
export const ASK_QUESTIONS = ["Why?", "What would change your mind?", "What are you unsure of?"] as const;

const WRITTEN: Partial<Record<ActorId, [Answer, Answer, Answer]>> = {
  sellers: [
    { text: "60% of our bonus is US growth. Last Q4 we took discounts from 6% to 11% to hit it.", rec: "discounts" },
    { text: "Commission that counts Southeast Asia, signed this December.", rec: "comp" },
    { text: "New Southeast Asia hires get no commission for 6 months. Will they stay?", rec: "comp" },
  ],
  sdir: [
    { text: "I wrote the Southeast Asia plan. But 60% of my bonus is US growth.", rec: "comp" },
    { text: "A bonus weighted on the plan I wrote.", rec: "comp" },
    { text: "Four price requests are still open. Nobody owns the answer.", rec: "crmtasks" },
  ],
  cco: [
    { text: "Top commission pays on North American sales only.", rec: "comp" },
    { text: "The accelerator counting Southeast Asia too.", rec: "comp" },
    { text: "Whether the distributor's 7 customers ask for the same deal.", guess: "Ask the distributor by 4 Dec" },
  ],
  board: [
    { text: "We meet once a year, in December. What we sign runs a full year.", rec: "paycom" },
    { text: "A pay change on the December agenda.", rec: "paycom" },
    { text: "What a pay change costs. There is no estimate yet.", guess: "Ask the CFO by 4 Dec" },
  ],
  ceo: [
    { text: "Our shares vest only if the Americas reach 25% of revenue.", rec: "ltip" },
    { text: "A share target that counts Southeast Asia.", rec: "ltip" },
    { text: "My plant figure is from 19 Oct. The plant says it has changed.", rec: "dash" },
  ],
  cfo: [
    { text: "After the Q4 2024 discounting, every discount above 8% needs my sign-off.", rec: "finmemo" },
    { text: "Discounts back under 8%.", rec: "discounts" },
    { text: "That rule added 12 days to the median deal. Tenders can't wait that long.", rec: "cycle" },
  ],
  kest: [
    { text: "We matched the last two price cuts in the region within 6 and 8 days.", rec: "kpl" },
    { text: "Nothing on price. We move on accounts where a rival delivers late.", rec: "kar" },
    { text: "Whether Vireon assembles locally.", guess: "Watch the trade press" },
  ],
  tanjong: [
    { text: "We won 4 of 6 utility tenders, each 10–14% under the lowest foreign bid.", rec: "tanjong" },
    { text: "A foreign bidder with local assembly.", rec: "tanjong" },
    { text: "Whether the local-content rule passes.", guess: "Ask the CEO by 15 Jan" },
  ],
  partner: [
    { text: "Utility tenders need a price within 5 working days. Vireon's median reply took 16.", rec: "lotusmail" },
    { text: "A price desk that answers within a week.", rec: "lotusmail" },
    { text: "Final assembly needs a separate agreement. We don't have one.", rec: "lotusmou" },
  ],
  upb: [
    { text: "Our chair wants public tenders to build local industry.", rec: "upbspeech" },
    { text: "Local final assembly by a partner.", rec: "gaz24" },
    { text: "There is one past case: valves, 2024, 14 months after entry.", rec: "gaz24" },
  ],
  brindle: [
    { text: "After two late deliveries in 12 months, we may qualify a second source.", rec: "brindk" },
    { text: "Deliveries back on time, and an answer to our price request.", rec: "brindk" },
    { text: "We renewed angry in 2024 too. Would we again?", rec: "brind24" },
  ],
  evp: [
    { text: "Our rule: renewals go out at full list price.", rec: "svcrules" },
    { text: "Engineers kept at home during the launch.", rec: "svclog" },
    { text: "When engineers left in 2025, renewals fell from 91% to 84%.", rec: "svclog" },
  ],
  coo: [
    { text: "For the Poland launch we sent 3 of 9 senior engineers for 10 weeks.", rec: "poland" },
    { text: "Launch staffing planned before the launch, not during it.", rec: "poland" },
    { text: "Can we staff the March orders? Hiring takes 6–8 weeks' notice.", rec: "notice" },
  ],
  plant: [
    { text: "US assembly hours: 372, then 368 a week.", rec: "hours" },
    { text: "Two more assemblers, hired before February.", rec: "notice" },
    { text: "Whether launch units take 40 hours a week again, as in Poland.", rec: "poland" },
  ],
  staff: [
    { text: "Both October leavers said the line's future was unclear.", rec: "exits" },
    { text: "A clear answer on whether the plant is in the growth plan.", rec: "wc" },
    { text: "In 2023, 4 of 6 senior welders left within 10 weeks of a move announcement.", rec: "castings" },
  ],
  harbor: [
    { text: "We passed Vireon's 2024 rebate terms to other dealers within 6 days.", rec: "harbor24" },
    { text: "A flat fee instead of a rebate.", rec: "rebates" },
    { text: "We have no order history by account to share.", rec: "harborlist" },
  ],
};

/** The three answers for a person: written ones where they exist, else read from what they learned. */
export function answersFor(id: ActorId): [Answer, Answer, Answer] {
  const w = WRITTEN[id];
  if (w) return w;
  const a = actor(id);
  const l0 = a.learned[0];
  const l1 = a.learned[1];
  const latest = a.records[a.records.length - 1];
  return [
    l0 ? { text: l0.text, rec: l0.rec, guess: l0.kind === "guess" ? "No record" : undefined } : { text: "I have no record on that.", guess: "No record" },
    { text: "A newer record than the ones I have.", rec: latest },
    l1 ? { text: l1.text, rec: l1.rec, guess: l1.kind === "guess" ? `Ask ${a.owner ?? "the Head of sales"}` : undefined } : { text: "Anything my records don't cover.", guess: `Ask ${a.owner ?? "the Head of sales"}` },
  ];
}

/** Match a typed question to one of the three. */
export function matchQuestion(q: string): number | null {
  const s = q.toLowerCase();
  if (/(change|mind|convince|differently|unless)/.test(s)) return 1;
  if (/(unsure|not sure|know|risk|doubt|uncertain|worry)/.test(s)) return 2;
  if (/(why|reason|because|how come)/.test(s)) return 0;
  return null;
}
