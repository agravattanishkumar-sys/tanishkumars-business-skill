# Adversarial Critique, Assumptions Matrix & Viability Scorecard

Use these frameworks to eliminate blind spots before delivering your final verdict.

---

## 1. Hypothesis Restatement

Rewrite the user's pitch into one testable sentence before running critiques:

> **"[Specific customer segment]** experiences **[specific urgent problem]** at **[frequency]**, currently solves it with **[current alternative/workaround]**, and will pay **[price]** for **[offer]** via **[proposed strategy/channel]** because **[differentiating edge]**."

If any bracket cannot be filled concretely, that missing piece is a risk until tested.

---

## 2. Five-Role Executive Adversarial Panel (Multi-Agent Review)

Simulate five independent executive stakeholders attacking the business from opposite angles (inspired by C-suite pods & multi-agent verification). Each role must surface **one concrete catch** grounded in the user's numbers and Phase 3 research:

1. **The Skeptical Target Customer**
   - *"Why would I switch from what I already do today (including doing nothing, spreadsheets, WhatsApp, or an existing provider)?"*
   - *"Is this pain urgent enough that I already have budget/time allocated for it, or is it a nice-to-have?"*
2. **The Competitor CEO / Incumbent**
   - *"How could my existing team copy, bundle for free, or undercut this in 90 days?"*
   - *"Where is your structural moat (`7 Powers`)—not just temporary effort or lower pricing?"*
3. **The Skeptical CFO / Investor**
   - *"What happens to your cash when CAC jumps 50%, market demand falls 30%, or bad weather hits?"*
   - *"Where do 13-week working capital dips, GST/VAT tax cliffs, or EMI payments drain your bank account?"*
4. **The CMO / Growth Critic**
   - *"If paid ads cost 2x expected CAC (`ifNoGoodMarketing`), what free SEO/AEO/WhatsApp/referral path keeps sales alive?"*
5. **The Compliance, Tax & Co-Founder Auditor (*Santa-Method Second Check*)**
   - *"Does any missing Day-1 permit, GST/VAT threshold, personal collateral risk, or 50/50 unvested co-founder split block safe execution?"*
   - Re-verify numbers and guardrails independently so optimistic mental math can never override `viability_math.mjs`.

---

## 3. Riskiest Assumptions Matrix

Rank the 4–6 assumptions that will make or break the business across four dimensions:

| Dimension | Core Question |
| :--- | :--- |
| **Desirability** | Do target customers urgently want this and prefer it over their current habit? |
| **Viability** | Can unit economics, CAC payback, and runway actually generate positive cash? |
| **Feasibility** | Can the founder deliver consistently within time, supply, tech, and legal constraints? |
| **Defensibility** | What prevents easy copycats, platform take-rate shocks, or incumbent price matching? |

Format each assumption as:
`Assumption | Dimension | Risk if Wrong (Fatal / High / Medium) | Current Evidence | Cheapest 7-Day Test`

---

## 4. Bottom-Up Market & Capacity Reality Check

Never use lazy top-down sizing ("1% of a \$10B market"). Choose the matching bottom-up check:
- **Scalable / Online / B2B Business:** `Reachable buyers in Year 1 × realistic conversion % × annual net revenue per buyer` = Year 1 realistic ceiling.
- **Local / Service / Physical Capacity Business:** `Max billable seats/hours/orders per day × realistic utilization % (weekday vs. weekend) × operating days/month × contribution margin` = Maximum possible monthly gross profit. Verify this ceiling comfortably clears fixed overhead + founder living draw.

---

## 5. 100-Point Weighted Viability Scorecard

Score each pillar honestly using evidence from Intake (Phase 2), Deep Research (Phase 3), and Stress-Test Math (Phase 4):

| Pillar | Max Points | Scoring Guide |
| :--- | :---: | :--- |
| **Problem Urgency & Willingness to Pay** | 20 | 16–20: Acute, frequent pain already budgeted; 9–15: Moderate/sporadic; 0–8: Vitamin / weak urgency |
| **Unit Economics & Runway Resilience** | 25 | 20–25: Survives Stress Case (LTV:CAC ≥ 3x, fast payback, ≥ 6 mo buffer); 10–19: Works in Base Case only; 0–9: Negative margin or cash exhaustion |
| **Strategy-to-Business Fit** | 20 | 16–20: Strategy matches ticket size, margins, and buyer habits; 9–15: Needs channel/pricing tweak; 0–8: Strategy structurally contradicts economics |
| **Competitive Position & Moat** | 15 | 12–15: Clear edge vs. incumbents/free alternatives; 6–11: Crowded but niche wedge; 0–5: Easily crushed/copied commodity |
| **Execution, Supply & Regulatory Feasibility** | 20 | 16–20: Founder can ship/deliver with low legal/platform risk; 9–15: Moderate bottlenecks; 0–8: Licensing, MOQ, or single-platform ban risk |

### Directive Mapping
- **75–100 (`GO / SURVIVE`):** Strong fundamentals; run small validation tests and execute.
- **50–74 (`PIVOT / CONDITIONAL`):** Viable core, but specific pricing, channel, or cost weaknesses must change before scaling.
- **0–49 (`KILL / HIGH RISK OF FAILURE`):** Fundamental structural flaw; do not invest major capital without a complete model redesign.

> **Fatal Deal-Breaker Override:** Even if total points ≥ 50, cap the directive at **`KILL / HIGH RISK OF FAILURE`** whenever contribution margin is ≤ 0, LTV:CAC < 1.0x with paid acquisition, upfront capex exceeds total starting funds (cash + loan), Stress Case DSCR < 1.0x on borrowed funds, runway at target volume is < 2 months, or a legal/licensing barrier blocks operation. When running `scripts/viability_math.mjs`, always respect `guardrails.recommendedDirectiveCap` (`KILL` or `PIVOT` caps cannot be overridden upward).

---

## 6. "Mom Test" Validation Interview Questions

When recommending customer discovery in the 7–14 day plan, write **4–5 non-leading Mom Test questions** tailored to the user's business:
- Ask about **past behavior**, never hypothetical future behavior (*"Tell me about the last time you dealt with X"*—never *"Would you buy my app for \$20?"*).
- Ask **what it cost them** in time, money, or lost revenue.
- Ask **what they tried and why it disappointed them**.

---

## 7. Multi-Horizon Sustainability Prediction

Survival at launch is not the same as multi-year sustainability. Evaluate durability across three horizons:

| Horizon | Core Question | Key Failure Signals |
| :--- | :--- | :--- |
| **Short-Term (0–6 Months)** | Does starting cash survive initial launch, licensing delays, and early CAC before break-even? | Negative first-order cash with no repeat/annual cash upfront; Stress Case runway < 4 months |
| **Medium-Term (6–24 Months)** | Once early adopters buy, do retention, repeat rate, and local market size sustain profitable growth? | High churn, saturated local neighborhood, rising ad CPMs, or founder delivery bottleneck |
| **Long-Term (2–5 Years)** | Can margins and market share survive copycats, incumbent price wars, platform fee hikes, and input inflation? | Zero structural moat, single-platform/single-API dependency, or commodity race-to-the-bottom |

Rate each horizon **`SUSTAINABLE`**, **`FRAGILE`**, or **`UNSUSTAINABLE`**, and name the exact **tipping point** (e.g., month/volume/CAC threshold) where the model stabilizes or collapses.
