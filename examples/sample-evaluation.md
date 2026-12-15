# Sample Evaluation Walkthrough

This example shows how an agent using `business-validator` handles a user pitch: restating the hypothesis, asking required questions first, running deep research to uncover hidden catches, running Base vs. Stress-Test math, challenging the idea with an adversarial panel, and delivering a scored `GO / PIVOT / KILL` verdict.

---

## Step 1: User Pitch

> "I want to start an online gourmet cold-brew coffee subscription targeting Austin, Texas (US). My strategy is to sell cheaper than big specialty brands (\$18 per box instead of \$26) and grow quickly with Instagram/TikTok paid ads. Will it survive?"

---

## Step 2: Hypothesis Restatement & Agent Intake (Phases 1 & 2)

**Agent response:**
> **Working Hypothesis:** *"Specialty coffee drinkers in Austin/US D2C markets drink cold brew weekly, currently buy \$26 D2C brands or \$6 grocery concentrates, and will pay \$18/box for a new subscription via paid Meta/TikTok ads because of the lower price."*
>
> You're proposing a D2C consumable brand in Austin/US competing on a **low-price + paid-ads** strategy. Before I run deep local & market research and score whether it survives, I need 6 quick details (rough estimates are fine):
>
> 1. **Direct cost per box:** What is your estimated cost for coffee, bottles/pouches, packaging, cold/insulated shipping, and payment fees per \$18 box?
> 2. **Retention & refunds:** How many months do you expect an average subscriber to stay before canceling, and what refund/damaged-shipment rate do you expect?
> 3. **Paid ads & volume target:** Roughly how much ad spend do you expect to pay per new subscriber (CAC), and how many boxes/month do you target selling at steady state?
> 4. **Fixed monthly costs:** What are your fixed monthly costs (kitchen/co-packer minimums, storage, software, insurance)?
> 5. **Starting capital:** How much total cash can you invest before the business must fund itself?
> 6. **Production edge:** How are you able to sell for \$18 when competitors charge \$26—do you own a roastery/co-packer or have a cheaper shipping method?

---

## Step 3: User Answers

> 1. Coffee + packaging + shipping + Stripe fees will be around \$13.50 per box.
> 2. Probably 3–4 months (3.5 orders) on average; minimal refunds assumed.
> 3. I hope ads cost around \$20–\$25 per customer (\$22.50 midpoint), targeting 150 boxes/month.
> 4. Fixed costs around \$600/month (Shopify, software, insurance, co-packer admin).
> 5. \$4,000 total starting cash.
> 6. No roastery yet—I'm using a contract co-packer, I just want to take lower profit so people choose me over \$26 brands.

---

## Step 4: Deep Research, Stress-Test & Scored Verdict (Phases 3–5)

### 1. Verdict Summary
- **Directive & Survival Verdict:** `KILL (HIGH RISK OF FAILURE)` — **Score: 34/100** (Confidence: High)
- **Strategy Fit Verdict:** `MISALIGNED`
- **Hypothesis Statement:** "Online specialty coffee drinkers drink cold brew weekly, currently pay \$26 D2C or \$6 grocery alternatives, and will pay \$18/box via Meta/TikTok ads because it is \$8 cheaper."
- **Bottom Line:** At \$18/box with \$13.50 direct costs and paid ads, every new customer loses \$18 upfront and yields only \$15.75 in lifetime gross profit (LTV:CAC = `0.70x`). Even at your target 150 boxes/month, you burn ~\$889/month and exhaust \$4,000 in ~4.5 months—and under mild stress (CAC +50%, cost +15%), runway collapses to 1.9 months.

### 2. Scorecard Breakdown (100 Points)
| Pillar | Score | Key Reason |
| :--- | :---: | :--- |
| Problem Urgency & Willingness to Pay | 12/20 | Real daily coffee habit, but grocery/café substitutes already exist |
| Unit Economics & Runway Resilience | 3/25 | LTV:CAC `0.70x` (needs ≥ `3.0x`); Stress Case drops margin to 13.8% |
| Strategy-to-Business Fit | 4/20 | Paid social ads + low-price undercutting without cost advantage burns cash |
| Competitive Position & Moat | 5/15 | Contract co-packer has zero structural cost edge over \$26 incumbents |
| Execution, Supply & Regulatory Feasibility | 10/20 | Food safety/shipping weight and co-packer MOQs strain \$4,000 capital |

### 3. The Hidden Catches & Local Area Competitors (Deep Research Findings)
- **Existing operators in target area (Austin, TX & US D2C):** Austin already has entrenched ready-to-drink cold brew brands and local roasters (e.g., *Chameleon Cold-Brew*, *High Brew Coffee* founded in Austin, *Houndstooth*, and supermarket jugs at H-E-B/Whole Foods). **Local saturation:** `Saturated` for standard ready-to-drink cold brew; `Balanced` only for specialized high-margin concentrates or office bulk kegs.
- **Catch 1 — Heavy Liquid & Freight Penalty:** Parcel-shipping liquid cans/bottles eats margin; D2C winners ship shelf-stable concentrates or \$38–\$50+ multi-box bundles.
- **Catch 2 — Paid Social CAC vs. Assumption:** You assumed \$22.50 CAC; D2C food/beverage paid social CAC frequently runs higher once creative fatigue and shipping sticker-shock hit checkout.
- **Catch 3 — Grocery Anchor Price:** Shoppers compare \$18 + shipping against \$5–\$10 multi-serve grocery cold-brew jugs with zero wait time.

### 4. Survival Math, Stress-Test & Capacity Ceiling
- **Base Case:** Realized revenue \$18.00 | Direct cost \$13.50 | Contribution margin **\$4.50 (25.0%)** | First-order net after CAC **−\$18.00** | Monthly break-even (excl. CAC) **134 boxes** | LTV (3.5 orders) **\$15.75** | LTV:CAC **0.70x** | Max allowable CAC for 3:1 LTV:CAC **\$5.25** | At 150 boxes/mo: **−\$889.29/mo net burn** (4.5 months runway).
- **Stress Case (CAC +50% to \$33.75, cost +15% to \$15.53, repeat -25% to 2.63 orders):** Contribution margin drops to **\$2.48 (13.8%)**, LTV drops to **\$6.50** (LTV:CAC **0.19x**), net burn at 150 boxes/mo worsens to **−\$2,157.32/mo** (runway **1.9 months**).
- **Bottom-Up Capacity / Funnel Ceiling:** With \$4,000 total cash, paying \$22.50 CAC limits you to <175 ad-acquired trials before accounting for inventory MOQs and fixed overhead.

### 5. Strategy Stress-Test
- **What the strategy assumes:** Lowering price to \$18 will make paid ads convert cheaply enough to overcome thin margins.
- **Does it work in this business?** **No.**
- **Where it breaks:** Max allowable CAC for a healthy 3:1 LTV:CAC at \$18/box is **\$5.25**—virtually impossible on cold paid social ads.
- **Recommended strategy adjustment:** Do **not** undercut on price. Pivot to a **\$39–\$48 concentrated/multipack bundle** targeting 55–65% gross margin, and acquire first customers via local offices, farmers markets, or organic creator sampling before touching paid ads.

### 6. Adversarial Panel & Riskiest Assumptions
- **Skeptical Customer:** *"I already grab a bottle at the grocery store for \$7—why pay \$18 online and wait for shipping?"*
- **Competitor CEO:** *"I have lower co-packer volume pricing; I can run a '30% off first box' Meta promo tomorrow and starve you out."*
- **Skeptical CFO:** *"Paying \$22.50 to earn \$15.75 gross profit means every new subscriber destroys cash. Scaling ads only accelerates bankruptcy."*

| Assumption | Dimension | Risk if Wrong | Current Evidence | Cheapest 7-Day Test |
| :--- | :--- | :--- | :--- | :--- |
| Meta/TikTok CAC ≤ \$22.50 | Viability | Fatal | Unverified guess | \$100 ad-click + deposit smoke test |
| Buyers leave grocery cold brew for \$18 D2C | Desirability | Fatal | None | 10 Mom Test interviews + local tasting |
| Subscribers stay ≥ 3.5 orders | Viability | High | Assumed | Cohort tracking on manual pre-order batch |

### 7. What Must Be True to Survive
- Contribution margin per order **≥ \$20–\$25** (via shelf-stable concentrate or multi-pack bundles at \$39+).
- **LTV:CAC ≥ 3.0x** and CAC payback ≤ 2 orders before scaling paid ads.

### 8. Cheapest 7–14 Day Validation Plan & Mom Test Questions
1. **Landing Page + Paid Deposit Test (\$100):** Test conversion at **\$39** for a 12-serving concentrate pack (pass criteria: ≥ 10 paid pre-orders or ≥ 5% checkout intent from 200 targeted clicks).
2. **Farmers Market / Office Pilot (\$150):** Sell 30 small-batch units in person to verify repeat demand and pricing acceptance.

**Mom Test Interview Questions:**
1. *"Walk me through the last time you bought or made cold brew—what did you pick and why?"*
2. *"How much did you spend on cold brew or iced coffee over the past two weeks?"*
3. *"What annoyed you most about the last ready-to-drink or concentrate coffee you bought?"*
4. *"Have you ever tried an online coffee subscription? Why did you keep or cancel it?"*

### 9. Sustainability Prediction (Short / Medium / Long Term)
- **0–6 Months (Launch Survival):** `UNSUSTAINABLE` — At −\$889/mo Base Case burn (and −\$2,157/mo under Stress), \$4,000 capital runs out in 1.9–4.5 months before reaching break-even.
- **6–24 Months (Market & Local Saturation):** `UNSUSTAINABLE` — Paid social ad fatigue and Austin/grocery substitutes prevent repeatable acquisition below the \$5.25 max allowable CAC.
- **2–5 Years (Long-Term Moat & External Shocks):** `UNSUSTAINABLE` — Using a contract co-packer with a low-price strategy offers zero defense against roaster cost spikes, freight inflation, or incumbent promos.

### 10. Loans, Government Permissions & Founder Precautions
- **Loan Advice:** **Do NOT take a business loan.** With `LTV:CAC = 0.70x` and negative monthly net cashflow, borrowing at any interest rate only accelerates personal debt default.
- **Government Permissions (US / Texas):** Business entity + EIN, Texas Sales Tax permit (food/beverage taxability check), FDA food labeling compliance, and co-packer food-manufacturing facility registration (verify co-packer's valid permits before contracting).
- **Essential Precautions:** Do not commit to a large co-packer MOQ or print 5,000 pouches before passing the \$100 deposit test; carry product liability insurance for consumable beverages.
