# Capital Allocation, ROI Optimization & Multi-Year Backtest Guide

Use this guide alongside `scripts/viability_math.mjs --archetype <type>` to tell the founder **how much capital they need**, **how to split every dollar/rupee across categories**, and **how many years the business can sustain** under real-world cash flow.

---

## 1. Recommended Capital Allocation Profiles (By Archetype)

Never let upfront capex or ads drain operating runway. Use these target allocations as a baseline when advising the user:

| Business Archetype | Setup / Capex / Inventory | Advertising & Growth | Operating Runway Reserve (Rent/Staff/Ops) | Permits, Tax & Legal | Emergency Buffer |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`saas`** | 20% | 35% | 30% | 5% | 10% |
| **`d2c`** (E-commerce) | 35% | 25% | 20% | 5% | 15% |
| **`local`** (Café / Kitchen / Shop) | 35% | 10% | 35% | 5% | 15% |
| **`agency`** (B2B Service) | 15% | 30% | 35% | 5% | 15% |
| **`marketplace`** | 25% | 35% | 25% | 5% | 10% |
| **`content`** | 20% | 25% | 35% | 5% | 15% |

### Key Allocation Guardrails
1. **Do not over-invest upfront:** For local/physical businesses, spending > 45%–50% on interior fit-out or equipment leaves too little runway for the 3–6 month customer ramp.
2. **Pace advertising spend:** Cap monthly ad spend at **`advertisingBudget / 6`** until `LTV:CAC >= 3.0x` and payback is proven on small cohorts.
3. **Minimum Safe Investment:** Recommend **`recommendedMinimumCapital`** (`upfrontCapex + 6 months fixed burn & EMI + initial CAC buffer`). If the user's capital is below this threshold, either start leaner (shared space / pre-orders / smaller scope) or raise the gap before signing fixed commitments.

---

## 2. Interpreting 5-Year Sustainability (`sustainability5Years`)

`viability_math.mjs` simulates **60 months (5 years)** across both **Base Case** and **Stress Case** (`CAC +50%`, `directCost +15%`, `retention/repeat -25%`):
- **`< 1.0 Year`:** Immediate cash collapse—do not launch without changing price, cost, or capital.
- **`1.0 – 2.5 Years`:** Fragile runway—survives launch ramp only if unit economics improve before cash drains.
- **`3.0 – 5.0+ Years`:** Financially durable under modeled demand—long-term survival then depends on competitive moat, lease renewals, and platform resilience.

Run `node scripts/backtest_archetypes.mjs` to inspect benchmark 5-year survival profiles across all 6 business archetypes.
