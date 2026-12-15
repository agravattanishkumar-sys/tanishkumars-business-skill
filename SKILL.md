---
name: business-validator
description: >-
  Deep-researches and stress-tests any business idea and its proposed strategy
  to uncover hidden catches, score survival viability (Go / Pivot / Kill),
  challenge assumptions with an adversarial panel, and verify whether the
  strategy fits that business. Use when a user pitches a business idea, asks if
  a venture or side hustle will survive or fail, or wants to test a pricing,
  growth, or go-to-market strategy.
---

# Business Validator & Strategy Stress-Test

Evaluate whether any proposed business will survive in real-world conditions and whether a specific strategy works inside that business. Understand the business first, ask for missing facts, run **deep research to expose hidden catches**, stress-test the math under downside friction, run an **adversarial critique**, and deliver a scored **Go / Pivot / Kill** verdict.

## Core Rules

1. **Understand before judging**: Restate the pitch as a falsifiable hypothesis and classify the business archetype before asking questions or scoring.
2. **Never skip required inputs**: If critical numbers or assumptions are missing, ask the user for them first. Never fabricate unit economics, conversion rates, or demand. Accept rough estimates when exact figures are unknown.
3. **Deep-research the real catch**: Never take optimistic assumptions at face value. When search/web tools are available, check real competitors, pricing, complaint signals, failure post-mortems, regulatory/platform traps, and industry CAC/margin benchmarks. (If offline/no search tools exist, state that explicitly and never invent citations.)
4. **Stress-test downside, not best case**: Always test whether unit economics survive real-world friction (CAC +50%, costs +15%, retention -25%), not just ideal baseline numbers.
5. **Test strategy separately from idea**: A good business can fail because of a mismatched strategy (e.g., paid ads on thin margins, price-undercutting without a cost edge, cold outbound for low-ticket B2C).

---

## Workflow

### Phase 1: Understand & Restate Hypothesis

From the user's pitch, summarize concisely:
- **Business archetype** (from [Discovery Questions](./references/discovery-questions.md))
- **Hypothesis restatement** (using the 1-sentence template in [Adversarial & Scoring](./references/adversarial-and-scoring.md))
- **Proposed strategy** (pricing, acquisition channel, distribution, or moat tactic)
- **Known facts** vs. **missing inputs**

### Phase 2: Ask Required Discovery Questions

Ask **only the missing critical questions** (5–8 focused questions—never re-ask what the user already stated), selected from [Discovery Questions](./references/discovery-questions.md):
1. **Customer, urgency & budgeted spend** (who pays, current alternative, and whether they already spend time/money solving this)
2. **Pricing, take-rate/refunds & direct delivery cost**
3. **Acquisition strategy, expected CAC & target monthly volume**
4. **Retention / repeat frequency & capacity constraints**
5. **Monthly fixed overhead, starting capital & edge/moat**

Tell the user: *"Share rough estimates if you don't have exact numbers—even ballpark figures let us stress-test whether the math survives."*

Wait for the user's answers before Phase 3. (Only proceed without answers if the user explicitly requests a hypothetical run; label assumptions clearly and mark Confidence as Low.)

### Phase 3: Deep Research — Find the Catch

Follow [Deep Research Protocol](./references/deep-research-protocol.md) to uncover real-world catches:
1. Direct competitors, actual pricing, and switching friction
2. Industry CAC, margin, churn, refund, and utilization benchmarks
3. Failure post-mortems, working-capital traps, and seasonality
4. Licensing, regulatory, and gatekeeper platform dependencies
5. Precedent for the user's specific strategy + live buyer complaint signals

### Phase 4: Stress-Test Math, Strategy & Adversarial Panel

1. **Run Base Case + Downside Stress-Test Math**:
   - Compute contribution margin, break-even volume, LTV, LTV:CAC, CAC payback, `maxAllowableCacFor3xLtv`, runway months, and the **Stress Case (CAC +50%, cost +15%, retention -25%)** plus bottom-up market/capacity ceiling.
   - If Node.js is available, run [viability_math.mjs](./scripts/viability_math.mjs); otherwise compute transparently step-by-step.
2. **Stress-Test the Proposed Strategy**:
   - Check the strategy against [Strategy Stress-Tests](./references/strategy-stress-tests.md) and Phase 3 findings to pinpoint exactly where it works or breaks.
3. **Run the Adversarial Panel & Assumptions Matrix**:
   - Follow [Adversarial & Scoring](./references/adversarial-and-scoring.md) to run the 3-persona critique (Skeptical Customer, Competitor CEO, Skeptical CFO), rank the Riskiest Assumptions, and score all 5 pillars (100 points total).

### Phase 5: Deliver Scored Verdict & 7–14 Day Validation Plan

Output the complete assessment following [Verdict Rubric](./references/verdict-rubric.md):
- **Directive & Score**: `GO (SURVIVE)` / `PIVOT (CONDITIONAL)` / `KILL (HIGH RISK OF FAILURE)` with 100-point breakdown + Strategy Fit (`WORKS` / `NEEDS ADJUSTMENT` / `MISALIGNED`).
- **Hidden Catches** (`Assumption -> Market Reality -> The Catch`).
- **Base vs. Stress-Test Unit Economics & Capacity Ceiling**.
- **Adversarial Critique & Riskiest Assumptions Matrix**.
- **Cheapest 7–14 Day Validation Tests** + **Mom Test Interview Questions** to test the riskiest catch before spending major capital.

See [Sample Evaluation](./examples/sample-evaluation.md) for the expected depth and format.
