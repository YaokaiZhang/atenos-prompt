# See the response before you move: panel brainstorm report

**Challenge:** Atenos hackathon, "How might AI help a leadership team find out how others will respond to a strategic move before they commit?"
**Test case:** Vireon (fictional). The case date is 2026-11-23, and every figure comes from the mock data unless marked otherwise.
**Panel:** a senior industry expert, a frontier AI researcher, a macro/tariff trader, a historian of wargaming, and a skeptic.
**Process:** Round 1 was five independent briefs. In round 2 the coordinator sent the skeptic's cross-examination to each expert, and every expert answered, conceded where needed, and revised. The coordinator re-checked the key numbers against the CSVs.

---

## 1. Headline

**The panel converged on this: the most valuable thing the AI does is not role-play competitors. It is to surface the contradictions and collisions that already exist in the company's own data. After that, it plays out only those points, in a world model that does its arithmetic in code.**

All five panelists found the same hidden weakness on their own: **Vireon's 2027 incentive plan pays leadership to pursue the US, while the proposal sends the €6M to Southeast Asia.** No multi-agent role-play was needed to find it. A cross-document check finds it. That result reshaped the product design (section 4).

---

## 2. What the panel found in the Vireon data (verified)

| # | Finding | Evidence | Who found it |
|---|---|---|---|
| 1 | **The incentives contradict the strategy.** The sales director wrote the proposal, yet 60% of the sales director's bonus is tied to US bookings through Harbor Ridge, plus 3 months' salary for opening a US office. The 1.5x accelerator applies only in North America. Southeast Asia (SEA) new hires earn **no commission for 6 months**, which undermines the €2.5M hiring line. Executive long-term incentives vest only if the Americas reach 25% of revenue, and SEA revenue does not count. The US is at **14.4%** today. The plan changes only in December. | `incentive_plan_2027.csv`, `revenue_margin_monthly.csv` | All five |
| 2 | **A tripwire has fired, but the dashboard still says "holding".** Brno hours on US orders: 406 → **372 → 368 → 376 (plan)**, against a 400 threshold. The last official reading is still 410, from 19 Oct. US fitters fell from 12 to 10, and overtime is rising. The 11 open orders need 8,120 planned hours by late March. | `brno_assembly_hours_weekly.csv`, `assumptions.csv` | Skeptic, expert, trader |
| 3 | **Fired tripwires produced no action.** Renewals were at 84% against a 90% trigger ("condition met"), and hold-us-prices fired on 21 Oct. Both responses are still open. | `decisions.csv` | Historian, skeptic |
| 4 | **The SEA assumptions have no owner.** No tripwire watches for SEA going wrong; every indicator watches for the US getting better. | `assumptions.csv`, `instruments.csv` | Skeptic, historian |
| 5 | **Bad news can look like good news.** The lost-on-price share fell to 30% in October because **lead-time losses rose** (4 of 10, three of them to Keelson) and because orders were pulled forward. The probability of 3 or fewer price losses out of 10 at a 43% base rate is 31%, so this is noise. The trailing 12-month figure is still 43%. The proposal's "<20% → revisit US" trigger could fire because Vireon is failing on delivery. | `us_pipeline_deals.csv`, `us_lost_deals_price_share_monthly.csv` | Skeptic, trader, expert |
| 6 | **Two decisions collide at the same customers.** The tariff costs the 11 open orders **€620k** in total, **€225k** of it on the 4 customers asking for price protection. Two of those four, Brindlemoor (€108k a year) and Rushholt (€183k a year), have service renewals due **4 Dec and 20 Dec**, under a no-discount policy. Across the four, about €544k a year of service is at stake, at about 45% gross margin. | `us_separator_orders_open.csv`, `us_service_contract_renewals.csv` | Expert, skeptic |
| 7 | **The comparison looks at growth rates, not money.** The US dosing market is €1,695M and adds about €93M a year; SEA is €458M and adds about €43M. Vireon's US share is sliding from 2.0% to 1.7%. SEA deals are lost mainly to incumbent relationships and lead time, not price. | `dosing_pump_market_annual.csv`, `deals_closed_monthly.csv` | Expert, skeptic |
| 8 | **The distributor is starved, and its rebate may draw on the spearhead money.** Harbor Ridge's growth rebate has been €0 every quarter except one (€32k). It is "paid from the international growth budget", so a US rebound would draw on the same pot. | `harbor_ridge_monthly.csv`, `incentive_plan_2027.csv` | Expert, skeptic, trader |
| 9 | **A second, unpriced tariff: FX.** EUR/USD went from 1.039 to 1.117 (real ECB data). A 1% move is worth about 0.6pp of US margin, so the euro's rise cost about 4.5pp. | `fx_usd_eur_ecb.csv` | Trader |

---

## 3. Each panelist's core ideas (after cross-examination)

### Industry expert: "Simulate the P&L, not the press release"
- Every simulated reaction has to move a line an industrial CFO recognises: margin on specific orders, plant hours, renewals, the rebate.
- **Actors respond to how they are paid.** Load pay plans, commissions and tender rules as each actor's goals.
- **Service is first-order.** The installed base is a 10–20 year annuity, and customers punish equipment price moves by letting service lapse. The Q3 discount-then-lapse cluster is that pattern.
- Actor playbooks: Harbor Ridge reads "SEA" as deprioritisation and adds a local line (Tallgrass or Keelson). Utilities on fixed-price tenders treat mid-contract surcharges as grounds for a rebid. Brno fitters read "move assembly to the US" as a threat to their jobs.
- **Conceded in round 2:** US final assembly cannot help the 11 current orders. It takes 6–9 months with a contract assembler, or 12–18 months for an owned site, and EU modules may not pass the "substantial transformation" origin test. It is a 2027–28 decision. Lead time is not what loses new US deals; the risk is delivery on open orders.
- **Output that would change the €6M:** compare the SEA margin ramp under the *actual* pay plan with the US service erosion. Move €1–1.5M to US retention if SEA year 1 comes in below about €3M and US erosion above about €1M of gross margin.

### Frontier researcher: "A game master over grounded agents, scored by backtests"
- Architecture follows the **Concordia** pattern (DeepMind 2023): one game master owns a **typed numeric world state**. The LLM chooses actions from fixed menus, and code does all the accounting. For example, the README's 10pt tariff = 13pt margin rule should be computed, not narrated.
- Evidence for role-play: **Green (2002)**: role-play predicted conflict outcomes 64% of the time, against 27% for unaided experts. **Park et al. (2024)**: interview-grounded agents reach about 85% of humans' own test-retest consistency. Known biases: sycophancy (Sharma et al. 2023), too little variance (Bisbee et al. 2024), escalation bias (Rivera et al. 2024), and agents insensitive to persona traits with "harmonious" dialogue (Lamparth et al. 2024).
- **Backtests on the data:** freeze the world at 2026-06-30 and see whether the system predicts the Q3 renewal drop (actual 84%). The Tallgrass lead-time move is an honesty test, because the actual effect was muted (12 → 13 lead-time losses). A system that over-dramatises it should be penalised.
- **Conceded in round 2:**
  - 1,000 rollouts are not 1,000 outcomes; there are about 20–50 genuinely distinct worlds (hidden actor types × shocks). Report results per scenario cell and label seed noise separately.
  - The simulation would *not* have found the incentive conflict.
  - Free-form agent narration is the weakest part and should go first.
- **Revised product:** three layers, Integrity → Collision map → Simulation. Simulation runs last, and every agent claim must cite a row from layer 1 or 2.

### Trader: "Mark every assumption to market; stage the bet"
- Treat each "what would need to be true" as a position, re-marked whenever a live price moves.
- **Separator options on the 11 orders:**

  | Option | Margin |
  |---|---|
  | Hold price | €0.86M (18%) |
  | Full-recovery surcharge (needs **16.1%**, not 10%, because commission and duty both scale with list price) | €1.48M |
  | **Surcharge 7 orders, protect the 4** | about €1.26M |
  | Bring assembly forward | does not pay on this order book; it is worth several €M a year as a *structural* hedge from 2027 |

- **Expected value of the €6M** (the multiples are illustrative assumptions): SEA €7.8M against the US at about €6M at p(tariffs end) = 29%. **Break-even is about 50%**, so the proposal's 70% revisit trigger fires far too late.
- **Option:** put €4.5M into SEA and hold €1.5M in reserve. Holding pays whenever p > about 22%.
- Tariff history (general knowledge): "temporary" tariffs are sticky (Section 301, 232), and relief usually arrives as carve-outs. Prior for full removal on process equipment is about 10–15%. The 29% market is a basket contract with unknown liquidity, so treat it as an **upper bound**. The tail to simulate is *escalation*, for example a Section 232 machinery tariff.
- **Answer to the skeptic:**
  - The monthly duty series is only an audit line. The real trigger is a daily feed of trade notices.
  - **Adjusted for incentives:** if the plan is left unchanged, mark SEA down to about 1.0x. Break-even then falls to **about 29%, exactly today's market price**, so going all-in on SEA is no longer justified.

### Historian: "Adjudication, a free red side, and pre-committed signposts"
- **Kriegsspiel → Verdy's "free" Kriegsspiel (1876):** an umpire who gives reasons beats rigid rule tables.
- **Millennium Challenge 2002:** Red sank the Blue fleet, control "refloated" it, and Red's commander, Van Riper, quit. LLM agreeableness is the modern refloating risk.
- **Proud Prophet (1983):** the real decision-makers played themselves, and leaders dropped early nuclear use. **Shell/Wack:** scenarios changed decisions only when they reworked managers' own mental models.
- **Klein's pre-mortem:** prospective hindsight raises the number of reasons people can identify by about 30%.
- Analogues for Vireon:
  - Incentive plan against strategy: Wells Fargo, and Kerr's *"rewarding A while hoping for B"*.
  - Tariffs driving local assembly: Japan's 1981 export restraints leading to US transplant plants.
  - Tariff persistence: the 1964 Chicken Tax, still in force.
  - The unmodelled actor: the "kamikaze slot".
- **Round 2 (facts checked, five corrected; for example, the "318 games" figure was dropped and the AA 1992 losses restated):**
  - The **home team plays red.** Internal actors move first each round, with payoffs taken from the incentive plan. Precedents: Wells Fargo, and Sears auto centres in 1992.
  - **Signposts need owners and pre-agreed actions** (Army decision-support matrices, NASA launch commit criteria). Challenger shows what happens when criteria are renegotiated under pressure.
  - History favours **a few well-adjudicated, debriefed games over mass rollouts.** Use rollouts to triage, then play 2–3 branches in depth.
- **Output that would change the €6M:** "The SEA option is viable only if the incentive plan is amended *this December*, the only window before 2028."

### Skeptic: "If it doesn't change the €6M, it's theatre"
- **Would fund:**
  - a cross-document contradiction checker;
  - **tripwire stress tests** ("which worlds fire this, and can bad news look like good news?");
  - a **collision map** (joins on customer and calendar);
  - a **staleness alarm**;
  - pricing of reversibility and staging.
- **Would kill:**
  - persona chatbots without payoff functions ("fan fiction");
  - LLM-ensemble probabilities ("62% chance the rival matches");
  - more dashboard indicators;
  - simulating the tariff itself (use the market price);
  - a "digital twin" before anyone owns the assumptions.

---

## 4. Where the panel converged: the product concept

**Working name: "Response Rehearsal".** It is a pre-meeting pipeline with three layers.

1. **Integrity layer (deterministic, runs before every meeting).**
   - A contradiction checker across proposal ↔ incentives ↔ budget ↔ assumption owners ↔ live data.
   - A staleness alarm (Brno at 368 h while the status says "holding").
   - A tripwire audit: sample size, whether the trigger can fire for the wrong reason, missing downside triggers, owners.
2. **Collision map.** Join decisions on customer, calendar, plant and budget to find where two moves hit the same account in the same window (protection requests × December renewals; the Harbor Ridge rebate × the spearhead pot; Brno hours × US assembly forward).
3. **Response simulation, seeded only from layers 1 and 2.**
   - A game master with a numeric world ledger; all accounting in code.
   - Actor agents choose from action menus. Their goals are their *documented* payoffs: commission, rebate, quota, tender rules, pay plan.
   - The **home team moves first** (sales director, SEA new hires, Brno fitters, leadership).
   - Diversity comes from explicit hidden types (for example, Tallgrass as share-taker, harvester or capacity-constrained), not from temperature.
   - Surprise events come from a base-rate hazard model calibrated on `events_log.csv`.
   - There is always an "unmodelled actor" slot.

**In the meeting (60–90 minutes):**
- Open with the alarms, then a pre-mortem: "It's 2028 and the SEA bet failed. Why?"
- Play 2–3 seeded branches live. Executives play Vireon; agents play everyone else. An independent umpire, *not* the proposer, owns the red side.
- Every ruling cites a data row and can be overruled on the record. Red's successes stay in the record; nothing is refloated.

**Outputs:** clusters of outcomes, not probabilities. Each scenario cell shows its driving assumptions, failure chains, and the signposts to watch. **Every tripwire gets an owner and a pre-agreed action.**

**Credibility slide:** a live backtest, showing the system predicted the Q3 renewal drop from data frozen on 30 June. The Tallgrass test shows it does not over-dramatise. Caveat: the data is generated, so this proves the pipeline works, not that it predicts.

---

## 5. What the tool would tell Vireon's leadership (demo storyline)

1. **Fix the 2027 incentive plan before releasing the €6M.** The December review is the only window. Unchanged, the plan pushes SEA's expected return down to break-even with the US at today's market price.
2. **Stage the €6M.**
   - Commit now to the money that addresses SEA's real loss reasons: application engineering €0.8M plus distributors/service €1.5M.
   - Gate the €2.5M of hiring and part of marketing on H1 milestones and fixed commission terms.
   - Hold about €1–1.5M as a US option: retention, pre-agreed Harbor Ridge terms, and a letter of intent with a US contract assembler. Release it when p(tariffs end) passes about 50% or the US service erosion threshold is hit.
   - Retire the 70% trigger.
3. **US tariff response.** Grant price protection to the 4 customers, decided before the **4 Dec and 20 Dec** renewals. Surcharge the other 7 orders at about 16% for full recovery. Treat US assembly as a structural 2027–28 hedge, not a Q1 fix.
4. **Repair the dashboard.**
   - Brno has fired: add a retention bonus and shift work to Tampere.
   - Replace monthly lost-on-price with a trailing-3-month measure (at least 25 deals) shown alongside the lead-time share.
   - Add SEA downside tripwires covering hiring ramp, win rate and share.
   - Assign owners who are not the proposer; the CFO should own one-market-focus.
   - Cap the Harbor Ridge rebate's claim on the growth budget, and hedge FX on US receivables.

---

## 6. Open disagreements (left unresolved on purpose)

| Topic | Positions |
|---|---|
| **How much to stage** | The trader holds back €1.5M as a pure option. The expert warns that "tranche 2 pending" gets you the distributors' B-team and would only gate the hiring and marketing lines. |
| **Role of agents** | The researcher still sees value in agents for *consequences*, such as the hiring-lag estimate and the protection → lapse → Harbor Ridge chain. The skeptic would ship layers 1–2 alone. |
| **Rollouts vs deep games** | The researcher wants about 20–50 scenario cells. The historian wants a few adjudicated games. Compromise: rollouts to triage, deep play on 2–3 branches. |
| **Tariff probability** | The market says 29%; the trader's prior for full removal on process equipment is 10–15%, with escalation as the tail. |

## 7. Hackathon build (about 48 h)
- pandas world model over the CSVs, covering margin, Brno capacity, renewals and pipeline.
- Integrity checks (contradictions, staleness, tripwire audit) as deterministic rules with citations.
- Collision map joining on customer, date and budget.
- 6–8 actor cards in JSON (payoff source, constraints, action menu, evidence rows), plus one LLM game master. 3 rounds × 3 moves (SEA all-in, staged, US-assembly hedge).
- Streamlit board: alarms, collision timeline, outcome clusters, red-cell "what kills this plan", and the backtest slide.
