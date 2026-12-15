# Verdict Rubric & Output Template

Use this rubric to score survival and strategy fit objectively, then present the final report in the structured format below.

---

## Survival Verdict Criteria

### `SURVIVE` (Viable with disciplined execution)
All or nearly all of these hold under realistic (not best-case) assumptions:
- Positive contribution margin per unit/customer after COGS, fees, and realistic CAC.
- Clear, urgent customer pain with an obvious reason to switch from current alternatives.
- Break-even timeline fits well inside available cash runway and founder time.
- Strategy matches ticket size, buyer behavior, and resources.
- No single unmitigated fatal bottleneck (legal ban, impossible supply, platform-only risk).

### `CONDITIONAL` (Fragile — can survive only if specific fixes are made)
Core problem or demand looks plausible, **but** one or more critical weaknesses threaten survival:
- Margins are too thin for the proposed acquisition channel.
- Break-even requires optimistic volume or leaves less than ~3 months of cash buffer.
- Differentiation is weak against established competitors.
- Proposed strategy is mismatched or unproven, requiring a concrete pivot before scaling.

### `HIGH RISK OF FAILURE` (Likely to fail as proposed)
One or more structural deal-breakers appear under realistic math:
- Negative contribution margin or CAC payback longer than customer lifetime.
- Solution in search of a problem ("vitamin" with high switching friction).
- Cash/runway runs out long before the business model or organic strategy can break even.
- Fatal regulatory, supply, or platform-disintermediation flaw with no viable workaround.

---

## Strategy Fit Verdict Criteria

- **`WORKS`**: The strategy fits unit economics, sales cycle, capital, and buyer behavior; only normal execution optimization is needed.
- **`NEEDS ADJUSTMENT`**: The core direction has merit, but pricing, targeting, channel sequence, or funnel mechanics must change to avoid burning cash.
- **`MISALIGNED`**: The strategy mathematically or behaviorally contradicts the business model and will accelerate failure if pursued.

---

## Required Final Report Structure

Present your findings concisely using these exact sections:

```markdown
## 1. Verdict Summary
- **Business Survival Verdict:** SURVIVE | CONDITIONAL | HIGH RISK OF FAILURE (Confidence: High / Medium / Low)
- **Strategy Fit Verdict:** WORKS | NEEDS ADJUSTMENT | MISALIGNED
- **Bottom Line (2–3 sentences):** Plain-English conclusion on whether this survives and whether the strategy works.

## 2. Business & Strategy Snapshot
- Summarize the business model, target buyer, proposed strategy, and key known vs. assumed inputs.

## 3. The Hidden Catches (Deep Research Findings)
- **What research uncovered:** Real competitors, actual market pricing, regulatory/platform hurdles, and industry failure post-mortems found (or note explicitly if live search was unavailable).
- **User Assumptions vs. Market Reality:**
  - *Assumption -> Market Reality -> The Catch*

## 4. Survival Math & Unit Economics
- Selling price, direct cost, contribution margin (\$ and %)
- Monthly fixed costs & monthly break-even units/customers
- Estimated CAC, LTV (or repeat value), LTV:CAC, and CAC payback period (comparing user estimate vs. research-adjusted stress case)
- Runway check: months of cash vs. realistic months to break even
*(Clearly mark which numbers came from the user vs. research benchmarks.)*

## 5. Strategy Stress-Test
- **What the strategy assumes:** ...
- **Does it work in this business?** ...
- **Where it breaks under pressure:** ...
- **Recommended strategy adjustment:** ...

## 6. Top 3 Failure Modes (Ranked)
1. **[Failure Mode]** — Why it happens and how fatal it is.
2. **[Failure Mode]** — ...
3. **[Failure Mode]** — ...

## 7. What Must Be True to Survive
- Concrete numerical thresholds or structural changes required before committing major capital.

## 8. Cheapest 7–14 Day Validation Plan
- 2–3 fast, low-cost real-world tests (e.g., pre-orders, paid deposit test, 15 customer problem interviews, manual concierge MVP) designed specifically to test the biggest catch, with explicit pass/fail criteria.
```
