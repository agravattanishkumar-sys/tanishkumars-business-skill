# Real-World Post-Mortem & Book-Backed Turnaround Case Studies

Every number below is reproduced deterministically by [`scripts/viability_math.mjs`](../scripts/viability_math.mjs) (run `node scripts/demo_showcase.mjs` or open [`web/demo.html`](../web/demo.html) to replay them interactively). Each case shows **which included business book catches a specific failure mode** and the exact before/after math.

---

## Included Books Mapped to the Repository

| # | Book & Author | Repo Modules | Failure Mode It Catches |
| :-: | :--- | :--- | :--- |
| 1 | ***The Mom Test*** — Rob Fitzpatrick | [`adversarial-and-scoring.md`](../references/adversarial-and-scoring.md), [`discovery-questions.md`](../references/discovery-questions.md) | Compliments ("Cool idea!") with zero real buying commitment before spending cash |
| 2 | ***Profit First*** — Mike Michalowicz | [`profit-first-operating-system.md`](../references/profit-first-operating-system.md), `profitFirst` | Revenue looks busy, but rent, ads & EMI silently consume 100%+ of Real Revenue |
| 3 | ***\$100M Offers*** — Alex Hormozi | [`offer-and-efficiency-playbook.md`](../references/offer-and-efficiency-playbook.md), `growthLevers` (+15% Price) | Thin-margin commodities fighting on discounts instead of bundled value + guarantees |
| 4 | ***Simple Numbers, Straight Talk, Big Profits!*** — Greg Crabtree | [`offer-and-efficiency-playbook.md`](../references/offer-and-efficiency-playbook.md), `simpleNumbers` | Over-hiring early (`LER < 2.0x`), skipping owner salary, or surviving at `< 5%` profit |
| 5 | ***The Personal MBA*** — Josh Kaufman | [`offer-and-efficiency-playbook.md`](../references/offer-and-efficiency-playbook.md), `growthLevers` | Broken 5-Part Business Chain or blindly buying more ads instead of pricing/upsells |
| 6 | ***Good Strategy Bad Strategy*** — Richard Rumelt | [`strategy_backtest.mjs`](../scripts/strategy_backtest.mjs), `rumeltKernel` | Fluffy "go viral / best quality" plans missing diagnosis & coherent concrete actions |
| 7 | ***Playing to Win*** — A.G. Lafley & Roger Martin | [`strategy_backtest.mjs`](../scripts/strategy_backtest.mjs), `playingToWin` | Being "stuck in the middle"—trying to be both cheapest and premium without a wedge |
| 8 | ***7 Powers*** — Hamilton Helmer | [`strategy_backtest.mjs`](../scripts/strategy_backtest.mjs), `sevenPowers` | Zero competitive moat (`HIGH_COPYCAT_RISK`), allowing rivals to crush margins by Year 2 |
| 9 | ***Blue Ocean Strategy*** — W. Chan Kim & Renée Mauborgne | [`strategy_backtest.mjs`](../scripts/strategy_backtest.mjs), `blueOceanErrc` | Red-ocean price wars instead of **Eliminate–Reduce–Raise–Create (ERRC)** differentiation |

*(Plus **Frugal Bootstrapping Playbook — Zoho / Indian Bootstrappers** and Tycoon Backtests in [`tycoon-and-ad-playbooks.md`](../references/tycoon-and-ad-playbooks.md).)*

---

## Case 1: Indian D2C Skincare Crushed by 28% COD RTO (`d2c` + `india`)
**Books Applied:** *\$100M Offers* (Bundle & Bonus Stack) + *Profit First* (Real Revenue OpEx Cap) + *Personal MBA* (`+15% Price` Lever)

- **Before (`PIVOT` — Burns Out in `0.25` Years):**
  - **Setup:** ₹699 single-bottle serum, ₹340 COGS/shipping, **28% Cash-on-Delivery Return-to-Origin (`--refund-rate 0.28`)**, ₹220 Meta ad CAC, 1.8 repeats, ₹35,000 fixed burn + ₹25,000 owner draw, ₹3,00,000 capital (₹1,20,000 inventory capex), 500 orders/mo.
  - **Math Diagnosis:** Realized revenue drops to **₹503.28** (`margin: ₹163.28`, `LTV:CAC = 1.34x`). Net burn is **−₹39,471.11/mo** Base (`−₹1,26,082.22/mo` Stress). **Profit First** flags `OPEX_BLOATED`: overhead is **117.7% of Real Revenue** (₹96,111/mo vs. **₹24,492/mo** max safe cap). **2-Year Survival Probability: `0%`**.
- **After Turnaround (All 5 Books Applied — `5.0` Years Base & Stress, `100%` Survival):**
  - **\$100M Offers Fix:** Repackage into a **₹999 "30-Day Glow Kit"** with a free digital skin routine tracker (zero extra COGS), +₹50 prepaid UPI bonus + WhatsApp OTP check, cutting COD RTO from **28% -> 8%** (`--refund-rate 0.08`, `--organic-share 0.25`, `repeat: 2.4`).
  - **Verified Result:** Realized revenue jumps to **₹919.08** (`margin: ₹529.08`, `LTV:CAC = 7.7x`). Monthly net flips from **−₹39,471.11** to **+₹1,70,165/mo** Base (**+₹1,06,540/mo** Stress). Profit First shifts to **`PROFIT_FIRST_FIT`** (`pfMaxOpex: ₹79,362/mo`). Note: keep building cash toward 6 months zero-rev buffer with zero extra debt.

```bash
node scripts/viability_math.mjs --archetype d2c --region india --price 999 --refund-rate 0.08 --direct-cost 390 --fixed-monthly 35000 --owner-draw 25000 --cac 220 --organic-share 0.25 --repeat 2.4 --capital 300000 --upfront-capex 120000 --target-monthly-units 500 --proof-level preorders
```

---

## Case 2: Agency "Revenue Trap" Rescued from Payroll Creep (`agency` + `us_canada`)
**Books Applied:** *Simple Numbers* (`LER >= 2.0x`, `5/10/15%` Tiers, `coreCapitalTarget`) + *Profit First* + *Personal MBA* (`+20% Upsell`)

- **Before (`PIVOT` — Fails in `0.33` Years Despite \$33k/mo Top Line):**
  - **Setup:** 22 retainer clients at \$1,500/mo, \$250 direct software/subcontractor cost, \$22,000 fixed burn (**\$18,000 monthly payroll**) + \$5,000 owner draw, \$600 CAC, 15% monthly churn, \$40,000 starting capital.
  - **Math Diagnosis:** Despite strong `LTV:CAC` (`13.89x`), **Simple Numbers** triggers `LOW_LABOR_EFFICIENCY`: **`LER = 1.2x`** (`< 2.0x` minimum!), leaving **−4.5% Pre-Tax Profit** (`LIFE_SUPPORT` tier, net **−\$1,480/mo** Base / **−\$4,275.10/mo** Stress). **Profit First** shows OpEx at **87.2% of Real Revenue**. **5-Year Survival Probability: `5.7%`**.
- **After Turnaround (`GO_ELIGIBLE` — `5.0` Years Base & Stress, `100%` Survival):**
  - **Simple Numbers + \$100M Offers Fix:** Productize delivery + conditional ROI guarantee to raise price to **\$2,400/mo** across 24 clients, trim non-billable payroll to **\$12,000/mo** (`fixedMonthly: \$16,000`, `ownerDraw: \$6,000`), collect client referrals (`organicShare: 0.35`, `churn: 0.08`), and fund Core Capital reserve (`\$135,000`).
  - **Verified Result:** `LER` climbs from **1.2x -> 2.83x (`STRONG`)**, Pre-Tax Profit jumps to **48.8% (`GREAT`)**, monthly net hits **+\$28,131.20/mo**, `PROFIT_FIRST_FIT` (`pfMaxOpex: \$25,440/mo`), and **Personal MBA** ranks **+20% Upsell / Retainer Bundle (+\$10,176/mo)** #1.

---

## Case 3: Home-Pledged Cafe Loan Blocked (`KILL`) & Rebuilt Safely (`local` + `india`)
**Books Applied:** *The Mom Test* (Zero-Debt Customer Pre-Selling) + *Frugal Zoho Arbitrage* + Founder Personal Loss-Survival Guardrail

- **Before (`KILL` — Family Home at Risk + `0.7%` 5-Yr Survival):**
  - **Setup:** Neighborhood cafe in India, ₹220 ticket, ₹85 COGS, ₹95,000 fixed burn + ₹30,000 owner draw, ₹4,00,000 savings + **₹9,00,000 loan at 16% APR** secured by **`--pledging-property true`** with **`creditScore: 640`**, household expenses ₹40,000 + personal EMI ₹18,000 vs. ₹15,000 spouse income and only **₹80,000 emergency cash**.
  - **Math Diagnosis:** `fatalDealBreakers` fires BOTH **`COLLATERAL_HOME_RISK`** and **`DEBT_DEFAULT_RISK_UNDER_STRESS`** (`DSCR = 0.13x`), **`LOW_CREDIT_SCORE_LOAN_TRAP`**, and **`PERSONAL_CRISIS_RISK`** (`1.9` months family emergency runway). Burns **−₹27,641.33/mo** Base (`−₹75,941.33/mo` Stress).
- **After Turnaround (Zero Loan, Zero Home Pledge — `5.0` Years Base & Stress, `100%` Survival):**
  - **Mom Test + Frugal Arbitrage Fix:** Use **Mom Test** interviews with 25 nearby offices/clinics (`"How did you handle team snacks last week and what did that cost?"`) to lock pre-paid **₹280 corporate lunch/tea subscriptions** before signing any shop lease. Rent a **low-cost Tier-2/back-lane shared prep kitchen (`fixedMonthly: ₹48,000`, `upfrontCapex: ₹1,40,000`)**, **take ₹0 bank loan (`pledgingProperty: false`)**, and ring-fence **₹2,20,000** family emergency buffer (`5.1` months).
  - **Verified Result:** Net profit jumps to **+₹73,650/mo** Base (**+₹54,750/mo** Stress), `LER = 5.28x`, **Pre-Tax Profit = 30.8%**, and **5-Year Survival Probability = `100%`**—protecting the family home completely.

---

## Case 4: Low-Ticket AI Wrapper SaaS Token Bleed -> B2B Niche Pivot (`saas` + `us_canada`)
**Books Applied:** *\$100M Offers* (Niche High-Value Pricing) + *The Mom Test* (Urgent Pain) + *The Personal MBA* (`+20% Upsell`)

- **Before (`KILL` — Runs Out of Cash in Month 2 / `0.17` Years):**
  - **Setup:** \$12/mo generic AI wrapper costing **\$9.50/mo in API tokens**, \$2,500 fixed burn, \$35 paid CAC, 14% monthly churn, \$10,000 capital, 400 users.
  - **Math Diagnosis:** Contribution margin is only **\$2.50/user**, **`LTV:CAC = 0.51x` (`LTV_BELOW_CAC`)**, Pre-Tax Profit **−72.1%**, and **2-Year Survival = `0%`**. Fix-My-Business solver proves minimum safe price is **\$30.48/mo**.
- **After Turnaround (`GO_ELIGIBLE` — `5.0` Years Base & Stress, `93.7%` 5-Yr Survival):**
  - **\$100M Offers + Mom Test Fix:** Reposition for a painful B2B compliance workflow at **\$79/mo**, cap LLM context tokens (**\$6 direct cost**), keep zero staff overhead (`monthlyLabor: 0`, `ownerDraw: \$3,000`, `fixedMonthly: \$2,500`), add partner referrals (`30% organic`, `5% churn`), validate with paying pilot accounts (`\$35,000` capital, 120 seats).
  - **Verified Result:** `LTV:CAC = 13.9x`, net profit **+\$2,630/mo** Base (**+\$1,895.15/mo** Stress), **`LER = 2.92x`**, Pre-Tax Profit **27.7%**, and top Growth Lever is **+20% Upsell / Multi-Seat Add-on (+\$1,752/mo)**.
