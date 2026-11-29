/**
 * Questions a leader can put to any party. Each answer rests on
 * that person's own records (or is marked as a guess, with who should answer it).
 */
import { actor, type ActorId, type RecordId } from "./vireon";

export type Answer = { text: string; rec?: RecordId; guess?: string };
export const ASK_QUESTIONS = ["Why?", "What would change your mind?", "What are you unsure of?"] as const;

const WRITTEN: Partial<Record<ActorId, [Answer, Answer, Answer]>> = {
  sellers: [
    { text: "The 1.5× commission pays only on North American sales.", rec: "payAccel" },
    { text: "A 1.5× commission that counts Southeast Asia too, signed this December.", rec: "payReview" },
    { text: "New Southeast Asia hires get no commission for 6 months. Will they stay?", rec: "payHires" },
  ],
  sdir: [
    { text: "I wrote the Southeast Asia plan. But 60% of my bonus is US sales growth.", rec: "payBonus" },
    { text: "A bonus weighted on the plan I wrote.", rec: "payBonus" },
    { text: "Four price requests are still open. Nobody owns the answer.", rec: "decHold" },
  ],
  cco: [
    { text: "I own the decision to hold US prices. Its warning sign went off on 21 Oct.", rec: "decHold" },
    { text: "The 1.5× commission counting Southeast Asia too.", rec: "payAccel" },
    { text: "Whether the other 7 customers ask for the same deal.", guess: "Ask the distributor by 2 Dec" },
  ],
  board: [
    { text: "Pay is reviewed each December and changes only at the start of a year.", rec: "payReview" },
    { text: "A pay change on the December agenda.", rec: "payReview" },
    { text: "What a pay change costs. There is no estimate yet.", guess: "Ask the CFO by 2 Dec" },
  ],
  ceo: [
    { text: "We get our shares only if the Americas reach 25% of revenue by 2028.", rec: "payLtip" },
    { text: "A share target that counts Southeast Asia.", rec: "payLtip" },
    { text: "My factory figure is from 19 Oct. The factory says it has changed.", rec: "dash" },
  ],
  cfo: [
    { text: "I own the assumption that the tariff stays under 10%. It is 15%.", rec: "tariff" },
    { text: "Tariff odds above 70%, the limit the proposal set itself.", rec: "odds" },
    { text: "The tariff adds €620k to the open orders. Who pays it is open.", rec: "orders" },
  ],
  sea: [
    { text: "New hires earn no commission for their first six months.", rec: "payHires" },
    { text: "Commission from day one for new hires.", rec: "payHires" },
    { text: "Whether we can hire €2.5M worth of sellers on those terms.", rec: "budget" },
  ],
  kest: [
    { text: "We raised prices with the market in 2025 and 2026.", rec: "rivals" },
    { text: "Nothing on price. We win where a rival delivers late.", rec: "pipeline" },
    { text: "Whether Vireon fixes its delivery times.", guess: "No record" },
  ],
  tanjong: [
    { text: "We opened a service centre in Ho Chi Minh City in February.", rec: "seaRival" },
    { text: "No record on that.", guess: "No record" },
    { text: "Whether Vireon builds local service.", guess: "No record" },
  ],
  brindle: [
    { text: "We asked to keep our old price on 22 Oct. No answer yet.", rec: "asks" },
    { text: "An answer on price before our 4 Dec renewal.", rec: "renewals" },
    { text: "We bought from a faster rival in April. Would we again?", rec: "pipeline" },
  ],
  evp: [
    { text: "Our rule: renewals go out at full price, no discounts.", rec: "decRenew" },
    { text: "The rule says revisit under 90%. We are at 84%.", rec: "renewQ" },
    { text: "Of 6 customers refused a discount, 5 let service lapse.", rec: "renewals" },
  ],
  coo: [
    { text: "I own the assumption that the factory gives 400 hours a week to US orders.", rec: "hours" },
    { text: "Being in the room when the tariff is decided.", rec: "meeting" },
    { text: "Can we staff the March orders with 10 workers?", rec: "hours" },
  ],
  plant: [
    { text: "US-order hours: 372, 368, then 376 planned.", rec: "hours" },
    { text: "Two more workers on US orders.", rec: "hours" },
    { text: "Whether the Finnish plant can take some March orders.", guess: "Ask the head of operations by 29 Jan" },
  ],
  staff: [
    { text: "Two of us resigned in September.", rec: "resign" },
    { text: "A clear answer on the factory's place in the plan.", guess: "No record" },
    { text: "Whether more leave.", guess: "Ask the head of operations by 15 Jan" },
  ],
  harbor: [
    { text: "We earn 23% commission. The growth bonus paid €32k in two years.", rec: "rebates" },
    { text: "A flat fee instead of a growth bonus.", rec: "harborTerms" },
    { text: "Whether the other 7 customers ask for the same deal.", guess: "No record" },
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
