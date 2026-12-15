---
name: business-validator
description: >-
  Stress-tests a business idea and its proposed strategy to determine whether
  the business will survive or fail, and whether the strategy actually fits
  that business. Use when a user pitches a business idea, asks if a venture or
  side hustle will work, wants to test a growth, pricing, or go-to-market
  strategy, or asks for a viability and survival assessment.
---

# Business Validator & Strategy Stress-Test

Evaluate whether a proposed business will survive in real-world conditions and whether a specific strategy will actually work inside that business. Never give blind encouragement or generic advice—understand the business first, ask for the missing facts needed to test it, do the math, and deliver an honest verdict.

## Core Rules

1. **Understand before judging**: Extract the business model, target customer, pricing, geography/market, stage, and any proposed strategy before asking questions or drawing conclusions.
2. **Never skip required inputs**: If critical numbers or assumptions are missing, ask the user for them first. Do not fabricate unit economics, conversion rates, or demand. If the user does not know exact figures, ask for realistic ranges or clearly label any industry estimates as assumptions.
3. **Test the strategy separately from the idea**: A good business can fail because of the wrong strategy (e.g., paid ads on a low-margin product, cold enterprise outbound for a \$10/month tool, or price-undercutting without a cost advantage). Explicitly evaluate strategy-to-business fit.
4. **Prioritize survival math over hype**: Cash flow, contribution margin, customer acquisition cost (CAC), payback period, and execution bottlenecks decide survival.

---

## Workflow

### Phase 1: Understand the Business

From the user's initial message, identify and summarize briefly:
- **What is being sold** (product, service, SaaS, marketplace, content, local retail, etc.)
- **Business archetype** (choose the closest fit from [Discovery Questions](./references/discovery-questions.md))
- **Proposed strategy** (if stated: pricing, marketing, distribution, differentiation, or growth tactic)
- **What is already known** vs. **what is missing** to test survival

### Phase 2: Ask Required Discovery Questions

Before giving a survival verdict, ask **only the missing critical questions** (typically 5–8 focused questions—never re-ask what the user already answered).

Read [Discovery Questions](./references/discovery-questions.md) and select questions covering:
1. **Customer & Pain**: Who pays, what urgent problem it solves, and what alternative they use today.
2. **Offer & Unit Economics**: Selling price, direct cost to deliver (COGS/fulfillment/time), and gross margin.
3. **Acquisition & Strategy**: How customers will find and buy it, expected cost/effort per customer, and how the proposed strategy is supposed to work.
4. **Retention & Frequency**: One-time purchase vs. repeat/subscription, expected churn or repeat rate.
5. **Capital, Fixed Costs & Constraints**: Starting budget/runway, monthly fixed overhead, founder capacity, and regulatory/supply dependencies.

Tell the user: *"Share rough estimates if you don't have exact numbers—even ballpark figures let us stress-test whether the math survives."*

Wait for the user's answers before moving to Phase 3. (If the user explicitly refuses to answer or asks for a hypothetical test with assumed ranges, state your assumptions clearly upfront and mark confidence as Low.)

### Phase 3: Stress-Test Survival & Strategy Fit

Once you have the user's answers:

1. **Run the Survival Math**:
   - Compute contribution margin per unit/customer, monthly break-even volume, CAC payback period, LTV:CAC (if recurring/repeat), and runway survival months.
   - If a shell/Node runtime is available, verify numbers with [viability_math.mjs](./scripts/viability_math.mjs); otherwise compute step-by-step and show the arithmetic transparently.
2. **Audit Failure Modes**:
   - **Demand risk**: Is this a must-have painkiller or a nice-to-have vitamin? Is switching friction too high?
   - **Economic risk**: Does acquisition cost wipe out margin? Does working capital or slow payback drain cash before break-even?
   - **Competitive risk**: Why won't incumbents, free tools, or lower-cost copycats win?
   - **Operational/External risk**: Supply chain, platform dependency, licensing/regulation, founder bandwidth, or chicken-and-egg liquidity.
3. **Stress-Test the Proposed Strategy**:
   - Consult [Strategy Stress-Tests](./references/strategy-stress-tests.md) for the user's strategy type.
   - Answer directly: **Will this strategy work in *this* business with *these* margins, ticket size, and buyer behavior?** Explain *where it breaks* and *what strategy change* would fix it.

### Phase 4: Deliver the Verdict & Next Tests

Format your final assessment using the structure and scoring rules in [Verdict Rubric](./references/verdict-rubric.md):
- **Business Survival Verdict**: `SURVIVE`, `CONDITIONAL (Fragile)`, or `HIGH RISK OF FAILURE`, with confidence level (`High`, `Medium`, `Low`).
- **Strategy Fit Verdict**: `WORKS`, `NEEDS ADJUSTMENT`, or `MISALIGNED`, explaining why.
- **Unit Economics & Break-Even Summary**: Key numbers and assumptions clearly separated.
- **Top 3 Reasons It Could Fail** (ranked by impact and likelihood).
- **What Must Be True to Survive** (concrete thresholds or pivots).
- **Cheapest 7–14 Day Validation Tests**: Low-cost real-world experiments to prove demand and strategy before investing significant money.

See [Sample Evaluation](./examples/sample-evaluation.md) for an example of the expected tone and depth.
