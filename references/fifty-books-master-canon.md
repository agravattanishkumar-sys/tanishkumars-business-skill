# The 50-Book Business Validation Canon (`business-validator`)

Every rule in this skill is grounded in 50 foundational business books across five pillars. Rather than summarizing theory, each book enforces a concrete check inside `scripts/viability_math.mjs`, `scripts/strategy_backtest.mjs`, `scripts/marketing_audit.mjs`, `scripts/council_runner.mjs`, and `scripts/export_deliverables.mjs`.

---

## Pillar 1: Strategy & Management (Books #1–10)
1. **Good to Great (Jim Collins)** — *Hedgehog Concept & Flywheel*: Enforce focus on 1 highest-margin wedge before expanding SKUs (`buyerWedgePlaybook`).
2. **Competitive Strategy (Michael E. Porter)** — *Five Forces & Generic Strategies*: Flag "stuck-in-the-middle" pricing; force Cost Leadership or Differentiation (`CUSTOMER_CONCENTRATION_RISK`, `SINGLE_SUPPLIER_DEPENDENCY`).
3. **Blue Ocean Strategy (W. Chan Kim & Renée Mauborgne)** — *ERRC Grid*: Score Eliminate/Reduce/Raise/Create moves vs. crowded price wars (`blueOceanErrc`).
4. **The Innovator's Dilemma (Clayton M. Christensen)** — *Low-End / New-Market Disruption*: Check whether incumbents can ignore you long enough to establish a foothold (`counter_positioning`).
5. **The Effective Executive (Peter F. Drucker)** — *Contribution & Concentration on Priorities*: Cut low-ROI channels; focus founder time (`founderHoursPerWeek`).
6. **High Output Management (Andrew S. Grove)** — *Managerial Leverage*: Measure team output per payroll dollar via `simpleNumbers.laborEfficiencyRatio` (LER).
7. **Measure What Matters (John Doerr)** — *OKRs & One Metric That Matters (OMTM)*: Track archetype OMTM (`omtmByArchetype`) in post-launch review (`forecast_ledger.mjs`).
8. **Playing to Win (A.G. Lafley & Roger L. Martin)** — *Where to Play / How to Win*: Lock location zone + target buyer wedge before spending capex.
9. **7 Powers (Hamilton Helmer)** — *Durable Moat Audit*: Require >=1 enduring power before heavy scaling (`sevenPowers.activeCount`).
10. **Good Strategy Bad Strategy (Richard Rumelt)** — *Kernel (Diagnosis / Guiding Policy / Coherent Actions)*: Reject fluff-goal pitches (`rumeltKernel.badStrategyFlags`).

## Pillar 2: Startups, Operations & Scaling (Books #11–20)
11. **Zero to One (Peter Thiel)** — *10x Value & Secret Monopoly*: Test for commodity price competition vs. distinct niche advantage.
12. **The Lean Startup (Eric Ries)** — *Build-Measure-Learn MVP*: Require 7-day smoke test before leases (`smoke-test-pilot.html`).
13. **The E-Myth Revisited (Michael E. Gerber)** — *Technician Trap*: Flag solo founders >55 hrs/wk with `$0` staff payroll (`E_MYTH_TECHNICIAN_TRAP`).
14. **The Hard Thing About Hard Things (Ben Horowitz)** — *Wartime Survival & Stop-Loss*: Enforce explicit Stop-Loss cash-preservation cutoffs (`stopLossRule`).
15. **Traction (Gino Wickman)** — *EOS Accountability & Scorecard*: Weekly numbers review via `--review` post-launch calibration.
16. **Scaling Up (Verne Harnish)** — *Cash Conversion Cycle (DSO+DIO−DPO)*: Flag growth cash traps (`orderSurgeCrunchRisk`).
17. **Rework (Jason Fried & DHH)** — *Constraints & Bootstrapping*: Compare Debt/Raise path vs. Zoho lean zero-debt path.
18. **The Mom Test (Rob Fitzpatrick)** — *Past Behavior Over Compliments*: Require real spend/pre-orders (`proofLevel !== "guessed"`).
19. **Crossing the Chasm (Geoffrey A. Moore)** — *Bowling-Pin Beachhead*: Dominate 1 city/neighborhood zone before scaling nationally.
20. **Shoe Dog (Phil Knight)** — *Cash-Crunch Supplier Survival*: Stress-test inventory & supplier payment lag (`inventoryMonths`, `payableDays`).

## Pillar 3: Sales, Marketing & Offers (Books #21–30)
21. **$100M Offers (Alex Hormozi)** — *Value Equation & Grand Slam Bonuses*: Score clarity, proof, delay, effort, and guarantee (`marketing_audit.mjs`).
22. **$100M Leads (Alex Hormozi)** — *Core 4 Channels & Rule of 100*: Enforce daily outreach/content when paid ads are unsafe.
23. **Influence (Robert B. Cialdini)** — *Reciprocity, Proof, Scarcity & Authority*: Audit landing offers for concrete trust triggers.
24. **This Is Marketing (Seth Godin)** — *Smallest Viable Market*: Avoid mass ads; target high-WTP niche wedges first.
25. **Building a StoryBrand (Donald Miller)** — *Clear 1-Liner & Problem-Guide-Plan*: Keep hero headlines under 5-second cognitive load.
26. **Never Split the Difference (Chris Voss)** — *Calibrated Discovery Questions*: Use non-leading "How/What" prompts in customer discovery.
27. **SPIN Selling (Neil Rackham)** — *Situation-Problem-Implication-Need Payoff*: Quantify dollar cost of delay for B2B pitches.
28. **Made to Stick (Chip & Dan Heath)** — *SUCCESs Checklist*: Concrete numbers + credible proof over vague claims.
29. **Contagious (Jonah Berger)** — *STEPPS Referral K-Factor*: Raise `viralK` & organic share before scaling paid spend.
30. **Scientific Advertising (Claude C. Hopkins)** — *Trackable Attribution*: Mandate UTM/coupon/QR attribution before ad spend.

## Pillar 4: Finance, Profit & Wealth (Books #31–40)
31. **Profit First (Mike Michalowicz)** — *10th/25th Bank Vaults*: Enforce Real Revenue % & OpEx caps (`profitFirst`).
32. **Simple Numbers (Greg Crabtree)** — *LER & 2-Month Core Capital*: Measure labor leverage & tax-ready reserve (`simpleNumbers`).
33. **The Psychology of Money (Morgan Housel)** — *Room for Error & Survival*: Stress-test CAC +50% / Costs +15% / Recession survival (`scenarios.stressCase`).
34. **Rich Dad Poor Dad (Robert T. Kiyosaki)** — *Cash-Flowing Assets vs. Liabilities*: Reject fixed-debt capex before unit economics pay EMI safely (`DSCR >= 1.25x`).
35. **The Intelligent Investor (Benjamin Graham)** — *Margin of Safety*: Require Stress Case & +3% APR cushion before committing capital.
36. **Financial Intelligence (Karen Berman & Joe Knight)** — *Profit != Cash*: Expose profitable P&Ls starved by `receivableDays` (`PROFITABLE_YET_CASH_TRAPPED`).
37. **The Almanack of Naval Ravikant (Eric Jorgenson)** — *Specific Knowledge & Permissionless Leverage*: Favor high-margin repeatable code/media over pure labor.
38. **Principles (Ray Dalio)** — *Believability-Weighted Council & Post-Launch Feedback*: Synthesize 4-persona debate (`council_runner.mjs`) + `--review` error tracking.
39. **The Millionaire Fastlane (MJ DeMarco)** — *Need, Entry, Control, Scale, Time (CENTS)*: Flag platform/algorithm dependency (`platformFee`, single-channel traps).
40. **Your Money or Your Life (Vicki Robin)** — *Real Hourly Wage (Life-Energy Cost)*: Divide monthly net take-home by `founderHoursPerWeek * 4.3` to verify founder compensation beats minimum alternative wage.

## Pillar 5: Leadership, Habits & General Business (Books #41–50)
41. **The Personal MBA (Josh Kaufman)** — *5-Part Business System & 4 Growth Levers*: Balance acquisition, price, upsell, and cost control.
42. **The 7 Habits of Highly Effective People (Stephen R. Covey)** — *Begin with the End in Mind & Win/Win*: Lock co-founder vesting/buyout (`cofounderGovernance`) and Year-3/5 durability.
43. **Atomic Habits (James Clear)** — *Daily Repeatable System*: Embed 1% conversion/retention compounding checks (`operationsAndRetention`).
44. **Extreme Ownership (Jocko Willink & Leif Babin)** — *No Excuses Post-Launch Ownership*: Track Forecast vs. Actual variance directly (`forecast_ledger.mjs`).
45. **Start with Why (Simon Sinek)** — *Mission-Driven Loyalty*: Pair rational unit economics with clear buyer purpose for higher organic retention.
46. **Leaders Eat Last (Simon Sinek)** — *Circle of Safety & Staff Retention*: Ensure owner draw + fair payroll stability inside fixed costs (`E_MYTH` / `LER`).
47. **Radical Candor (Kim Scott)** — *Direct Unfiltered Critique*: Enforce brutal `KILL` / `PIVOT` truth over AI flattery (`guardrails.recommendedDirectiveCap`).
48. **Thinking, Fast and Slow (Daniel Kahneman)** — *Outside-View Reference Class Forecasting & Pre-Mortem*: Compare against sector base rates (`referenceClassAndEv`) + Year-3 Failure Obituary.
49. **How to Win Friends and Influence People (Dale Carnegie)** — *Buyer-First Empathy*: Frame discovery & outreach strictly around buyer problems (`brandVoiceProfile`).
50. **Deep Work (Cal Newport)** — *Protected High-Leverage Execution*: Keep founder operational distractions lean so high-value delivery ships cleanly.

---

## Tailored 3-Book Reading Orders (By Bottleneck)
- **If Profit / Cashflow Is Broken (`profit`):** 1) *Profit First* -> 2) *Simple Numbers* -> 3) *Financial Intelligence*
- **If Sales / Leads / Conversion Is Broken (`sales`):** 1) *The Mom Test* -> 2) *$100M Offers* -> 3) *Building a StoryBrand*
- **If Strategy / Moat / Differentiation Is Weak (`strategy`):** 1) *Good Strategy Bad Strategy* -> 2) *7 Powers* -> 3) *Blue Ocean Strategy*
- **If Launch / Scaling Execution Is Fragile (`startups`):** 1) *The Lean Startup* -> 2) *The E-Myth Revisited* -> 3) *Thinking, Fast and Slow*
