# Sample Evaluation Walkthrough

This example shows how an agent using `business-validator` handles a user pitch: understanding the idea, asking required questions first, stress-testing the strategy, and delivering an honest verdict.

---

## Step 1: User Pitch

> "I want to start an online gourmet cold-brew coffee subscription. My strategy is to sell cheaper than big specialty brands (\$18 per box instead of \$26) and grow quickly with Instagram/TikTok paid ads. Will it survive?"

---

## Step 2: Agent Intake (Phases 1 & 2)

**Agent response:**
> You're proposing a D2C subscription food/beverage brand competing on a **low-price + paid-ads** strategy. Before I tell you whether it will survive and whether that strategy works, I need 6 quick details (rough estimates are fine):
>
> 1. **Direct cost per box:** What is your estimated cost for coffee, bottles/pouches, packaging, cold/insulated shipping, and payment fees per \$18 box?
> 2. **Subscription vs. repeat rate:** How many months do you expect an average subscriber to stay before canceling?
> 3. **Ad & acquisition expectation:** Roughly how much ad spend do you expect to pay per new subscriber (CAC), or what is your monthly ad budget?
> 4. **Fixed monthly costs:** What are your fixed monthly costs (kitchen/co-packer minimums, storage, software, your living draw if needed)?
> 5. **Starting capital:** How much total cash can you invest before the business must fund itself?
> 6. **Production edge:** How are you able to sell for \$18 when competitors charge \$26—do you own a roastery/co-packer or have a cheaper shipping method?

---

## Step 3: User Answers

> 1. Coffee + packaging + shipping + Stripe fees will be around \$13.50 per box.
> 2. Probably 3–4 months on average.
> 3. I hope ads cost around \$20–\$25 per customer. I have \$4,000 total to start.
> 4. Fixed costs around \$600/month (Shopify, software, insurance, co-packer admin).
> 5. \$4,000 total starting cash.
> 6. No roastery yet—I'm using a contract co-packer, I just want to take lower profit so people choose me over \$26 brands.

---

## Step 4: Agent Deep Research, Stress-Test & Verdict (Phases 3–5)

*(In Phase 3, the agent searches real specialty cold-brew competitors, D2C beverage shipping/cold-chain costs, and beverage Meta/TikTok CAC benchmarks to find hidden catches before finalizing the numbers.)*

### 1. Verdict Summary
- **Business Survival Verdict:** `HIGH RISK OF FAILURE` (Confidence: High)
- **Strategy Fit Verdict:** `MISALIGNED`
- **Bottom Line:** At \$18/box with \$13.50 direct costs and paid ads, every new customer loses money upfront and barely breaks even after 4 months—meaning your \$4,000 capital will run out before the business becomes self-sustaining. The "be cheaper + run paid ads" strategy is mathematically incompatible with shipping heavy liquid via a co-packer.

### 2. Business & Strategy Snapshot
- **Model:** D2C consumable subscription (cold-brew coffee).
- **Proposed Strategy:** Price-undercutting (\$18 vs. \$26) + paid social ads.
- **Confirmed Inputs:** Price \$18, direct cost \$13.50, fixed costs \$600/mo, capital \$4,000, estimated retention 3–4 orders, estimated CAC \$20–\$25.

### 3. The Hidden Catches (Deep Research Findings)
- **Catch 1 — Heavy Liquid & Cold-Chain Penalty:** Ready-to-drink cans/bottles are heavy and low-margin to parcel-ship; competitors either sell multi-box bundles (\$36–\$50+), shelf-stable concentrates, or distribute through retail grocery to amortize freight.
- **Catch 2 — Paid Social CAC vs. User Guess:** You assumed \$20–\$25 CAC, while D2C food/beverage paid social CAC commonly lands much higher once creative fatigue and shipping drop-off at checkout hit.
- **Catch 3 — Supermarket & Café Substitutes:** Buyers aren't only comparing against \$26 D2C brands; they also buy \$5–\$10 multi-serve cold-brew bottles at local grocery stores with zero shipping delay.

### 4. Survival Math & Unit Economics
- **Contribution margin:** \$18.00 − \$13.50 = **\$4.50/box (25% margin)**
- **First-order net after CAC (at \$22.50 midpoint CAC):** \$4.50 − \$22.50 = **−\$18.00 cash lost per new subscriber**
- **CAC payback period:** \$22.50 / \$4.50 = **5 orders** (longer than your 3–4 month expected retention!)
- **LTV (at 3.5 orders):** 3.5 × \$4.50 = **\$15.75** -> **LTV:CAC = 0.70x** (needs ≥ 3.0x to be healthy)
- **Monthly break-even (excluding CAC):** \$600 / \$4.50 = **134 boxes/month**
- **Runway check:** With \$4,000 capital, acquiring just 150 customers via ads burns ~\$3,375 on CAC alone before co-packer MOQs and \$600/mo overhead.

### 5. Strategy Stress-Test
- **What the strategy assumes:** Lowering price to \$18 will make paid ads convert cheaply enough to offset thin margins.
- **Does it work in this business?** **No.** Shipping liquid/cold-brew is expensive, and you have no cost advantage over incumbents (you're using a co-packer).
- **Where it breaks:** Paid social CPMs/CPCs punish low-margin products. Even at your optimistic \$22.50 CAC, you lose money over the customer's lifetime.
- **Recommended strategy adjustment:** Do **not** compete on price. Either raise AOV via bundles/concentrate (e.g., \$38–\$48 multipacks or shelf-stable concentrate that ships cheaply to hit 55–65% gross margin) and/or start with local farmers markets, office subscriptions, or organic content instead of paid ads.

### 6. Top 3 Failure Modes (Ranked)
1. **Negative LTV:CAC from Paid Ads** — Paying \$20–\$45 to earn \$15.75 in lifetime gross profit guarantees cash exhaustion.
2. **Co-Packer MOQ & Spoilage Trap** — \$4,000 will not cover minimum production runs + cold-chain shipping losses.
3. **No Moat Against Incumbent Price Match** — Established brands with lower COGS can easily run "30% off first box" promos and starve a low-price newcomer.

### 7. What Must Be True to Survive
- Contribution margin per order must reach **≥ \$20–\$25** (e.g., concentrate pouches or multi-box bundles at \$39+ with ≤ \$15 landed cost).
- First-order payback or **LTV:CAC ≥ 3.0x** before scaling paid ads.
- Validated repeat rate ≥ 4 orders without heavy discounting.

### 8. Cheapest 7–14 Day Validation Plan
1. **Landing Page + Waitlist / Deposit Test (\$50–\$100):** Test whether buyers convert at **\$38–\$42** for a concentrated 12-serving bundle (not \$18) before paying a co-packer. Pass criteria: ≥ 5% checkout-intent click rate or 10 paid pre-orders from 200 targeted visitors.
2. **Local Office / Farmers Market Pilot (\$150):** Sell small batches face-to-face to validate taste, repeat buying, and pricing resistance directly from customers before buying ads.
