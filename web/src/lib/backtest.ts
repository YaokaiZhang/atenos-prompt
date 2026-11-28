/**
 * The backtest, shared by the landing page and the demo so both tell the same story:
 * Undertow replays a past real decision using only the records from before it,
 * and is scored on how many real reactions it matched.
 */
export const BACKTEST = {
  replayed: "the 2025 US price rise",
  recordsTo: "records up to the day before",
};

export const BACKTEST_REACTIONS: { label: string; hit: boolean }[] = [
  { label: "Key accounts push back", hit: true },
  { label: "Distributor asks for a rebate", hit: true },
  { label: "Sales discounts in Q4", hit: true },
  { label: "Two OEMs delay orders", hit: true },
  { label: "Rival holds its price", hit: true },
  { label: "Rival matched in 3 weeks", hit: false },
  { label: "Finance slows approvals", hit: true },
  { label: "Plant overtime rises", hit: true },
  { label: "Service renewals slip", hit: true },
  { label: "Regulator stays quiet", hit: true },
  { label: "Largest dealer switched", hit: false },
];

export const BACKTEST_MATCHED = BACKTEST_REACTIONS.filter((r) => r.hit).length;
