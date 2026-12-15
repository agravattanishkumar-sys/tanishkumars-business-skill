# Sample Evaluation: Delivery-Only Cloud Kitchen (`PIVOT` Verdict)

This example shows a real-life **delivery-only Cloud Kitchen** where Base Case unit economics look borderline viable (`LTV:CAC = 3.02x`), **but** `viability_math.mjs` flags `SHORT_RUNWAY` and `FRAGILE_UNDER_STRESS`, capping the directive at **`PIVOT`** (`guardrails.recommendedDirectiveCap: "PIVOT"`).

---

## Scenario & Inputs
- **Pitch:** *"I want to launch a delivery-only gourmet rice bowl cloud kitchen in Austin, TX selling \$16 bowls on UberEats/DoorDash using in-app sponsored ads."*
- **Inputs:** Price **\$16.00**, aggregator commission **25%** (`--platform-fee 0.25`), refund/spillage rate **3%** (`--refund-rate 0.03`), food + leak-proof packaging **\$5.60**, monthly fixed overhead (dark kitchen rent, 2 cooks, utilities) **\$4,200**, in-app ad CAC **\$8.00**, direct/organic repeat share **25%** (`--organic-share 0.25`), average repeat orders **3**, total starting cash **\$15,000**, upfront equipment/permits **\$5,000** (`workingCapital = \$10,000`), steady-state target **900 orders/month (30/day)**.

---

### 1. Verdict Summary
- **Directive & Survival Verdict:** `PIVOT (CONDITIONAL)` — **Score: 54/100** (Confidence: High)
- **Strategy Fit Verdict:** `NEEDS ADJUSTMENT`
- **Hypothesis Statement:** "Austin office/home diners order lunch/dinner 2–3×/week on UberEats/DoorDash, currently choose established local bowl spots, and will pay \$16/bowl via sponsored app listings because of fast delivery."
- **Bottom Line:** Even with 25% organic/direct order share (`LTV:CAC = 3.02x` Base), 900 orders/month (30/day) still loses **\$564/month**, and Stress Case friction drops `LTV:CAC` to **1.30x** (`-\$3,120/mo`, 3.2-month runway). Survivable only if you pivot AOV upward and shift repeat orders off aggregator apps.

### 2. Scorecard Breakdown (100 Points)
| Pillar | Score | Key Reason |
| :--- | :---: | :--- |
| Problem Urgency & Willingness to Pay | 14/20 | Strong daily lunch/dinner demand, though easy substitutes exist |
| Unit Economics & Runway Resilience | 10/25 | `LTV:CAC 3.02x` Base collapses to `1.30x` under Stress; only 2.4 mo zero-revenue runway |
| Strategy-to-Business Fit | 9/20 | App-only acquisition pays 25% commission + ad CAC on a single \$16 bowl |
| Competitive Position & Moat | 8/15 | Crowded delivery-app category with low switching cost |
| Execution, Supply & Regulatory Feasibility | 13/20 | Health permits, food spoilage, and leak-proof packaging discipline required |

### 3. The Hidden Catches & Local Area Competitors (Deep Research Findings)
- **Existing operators in target location:** Austin already has dense fast-casual bowl incumbents (CAVA, Chipotle, Honesty/local Thai & Poke kitchens) competing for top DoorDash/UberEats placement.
- **User Assumptions vs. Market Reality:**
  - *Assumption: 25% commission + \$8 ads leaves healthy profit -> Market Reality: Sponsored listings + promos often push total aggregator fees to 30%–35% -> The Catch:* Relying on app discovery permanently taxes every repeat order.

### 4. Survival Math, Stress-Test & Capacity Ceiling
- **Base Case:** Realized revenue **\$11.64** | Contribution margin **\$6.04 (51.9%)** | Blended CAC **\$6.00** | Break-even (excl. CAC) **696 orders/mo** | LTV (3 orders) **\$18.12** | LTV:CAC **3.02x** | Working capital **\$10,000** (2.4 mo zero-rev runway) | At 900 orders/mo: **−\$564/mo** (17.7 mo runway) | Guardrail: **`PIVOT`**.
- **Stress Case (CAC +50%, direct cost +15%, repeat −25%):** Margin **\$5.20 (44.7%)**, blended CAC **\$9.00**, LTV **\$11.70**, **LTV:CAC = 1.30x**, net burn at 900 orders/mo **−\$3,120/mo** (runway **3.2 months**).
- **Bottom-Up Capacity Ceiling:** 2 cooks easily produce 45–60 bowls/day (1,350–1,800/mo), so capacity is not the bottleneck—demand velocity and aggregator fees are.

### 5. Strategy Stress-Test
- **What the strategy assumes:** In-app sponsored ads build enough 3-order repeat volume to cover \$4,200/month overhead.
- **Does it work in this business?** **Needs adjustment.** At \$16 AOV, 25% commission + ad spend leaves zero margin for food inflation.
- **Where it breaks under pressure:** If repeat rate drops from 3 to 2.25 orders or ads rise 50%, working capital vanishes in ~3 months.
- **Recommended strategy adjustment:** Raise AOV to **\$21–\$24** via bowl+drink combos, put a QR/WhatsApp direct-order discount card inside every delivery bag to move repeat orders to 0% commission, and lock in 2–3 recurring B2B office catering accounts before signing a dedicated lease.

### 6. Adversarial Panel & Riskiest Assumptions
- **Skeptical Customer:** *"Why order from an unknown ghost kitchen when CAVA has 2,000+ reviews at the same price?"*
- **Competitor CEO:** *"I can outbid your DoorDash ad CPC with higher multi-bowl AOV and dine-in cash flow."*
- **Skeptical CFO:** *"Spending \$5,000 of your \$15,000 upfront leaves only 2.4 months of zero-revenue rent—one slow launch quarter wipes you out."*

| Assumption | Dimension | Risk if Wrong | Current Evidence | Cheapest 7-Day Test |
| :--- | :--- | :--- | :--- | :--- |
| Customers average ≥ 3 orders | Viability | Fatal | Assumed | Track cohort re-orders in 2-week pop-up |
| Direct/organic share hits 25%+ | Viability | High | Assumed | Bag-insert QR direct-ordering test |

### 7. What Must Be True to Survive
- Raise AOV ≥ **\$21** or bring food + packaging ≤ **30%**.
- Secure ≥ **6 months working capital** after upfront fit-out, or launch from a shared commissary slot first.

### 8. Cheapest 7–14 Day Validation Plan & Mom Test Questions
1. **Shared Commissary Weekend Pop-Up (\$350):** Run 2 weekends via shared kitchen space to measure real aggregator conversion, packaging spillage, and repeat rate before signing a lease.
2. **Office Lunch Pre-Order Test (\$100):** Pitch 5 nearby offices a 20-bowl weekly lunch drop directly (0% app fee).

**Mom Test Interview Questions:**
1. *"What did you order for lunch the last three workdays, and which app or spot did you use?"*
2. *"What usually frustrates you when ordering rice bowls for delivery?"*
3. *"If your favorite lunch spot offered direct ordering by link/WhatsApp without app fees, would you actually use it?"*

### 9. Sustainability Prediction (Short / Medium / Long Term)
- **0–6 Months:** `FRAGILE` — 2.4 months zero-revenue runway leaves almost no buffer during the 3–6 month app rating ramp.
- **6–24 Months:** `CONDITIONAL` — Survives only if AOV increases and ≥25–30% of repeat demand shifts off aggregator apps.
- **2–5 Years:** `FRAGILE -> SUSTAINABLE WITH DIRECT BASE` — Long-term survival requires owned direct ordering, catering contracts, or a physical pickup window to escape rising aggregator fees.

### 10. Loans, Government Permissions & Founder Precautions
- **Loan Advice:** **Do NOT borrow for launch lease/fit-out** while `LTV:CAC` collapses to `1.30x` under Stress. Only consider an equipment/expansion loan (< 40% of capital, ≤ 12%–14% APR, Stress DSCR ≥ `1.25x`, EMI ≤ 10%–15% of revenue) after 3 months of profitable unit economics.
- **Government Permissions (Austin, TX):** Texas LLC + EIN + Texas Sales Tax Permit, Austin/Travis County Health Department food establishment permit + commercial kitchen inspection, Certified Food Manager & Food Handler cards, Fire Marshal hood/suppression clearance, and local zoning/commissary agreement.
- **Essential Precautions:** Rent a shared commissary kitchen first instead of signing a 24-month dark-kitchen lease; carry commercial general + product liability insurance; add a WhatsApp/QR direct-order card inside every bag so aggregator dependency drops below 70%.
