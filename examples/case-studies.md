# Real-World Post-Mortem & Turnaround Case Library

Three benchmark cases verified with `scripts/viability_math.mjs` showing why real businesses fail silently and the exact numeric fixes that make them survive.

---

## Case 1: Indian D2C Skincare Crushed by 28% COD RTO (`d2c` + `india`)
- **Setup:** ₹699 single-bottle skincare offer, ₹340 COGS + forward/reverse shipping, ₹220 Meta ad CAC, 1.8 repeat orders, ₹35,000/mo fixed burn, ₹3,00,000 capital (₹1,20,000 upfront inventory), **28% Cash-on-Delivery Return-to-Origin (`--refund-rate 0.28`)**, targeting 500 orders/mo.
- **Why It Dies:** Realized revenue drops from ₹699 to **₹503.28** (`contributionMargin: ₹163.28`, `LTV:CAC = 1.34x` Base). Under Stress Case (CAC +50%, cost +15%, repeat -25%), `LTV:CAC` collapses to **`0.46x`**, burning **−₹1,01,082/mo** (`1.8` months runway).
- **The Fix:**
  - Raise price/AOV by **+20% (₹839 bundle)** -> flips Base Case from **−₹14,471/mo** to **+₹35,857/mo**!
  - Add WhatsApp/OTP confirmation + ₹50 prepaid discount to cut RTO from 28% to ≤ 10%.

---

## Case 2: Low-Ticket AI Wrapper SaaS Token Bleed (`saas` + `us_canada`)
- **Setup:** \$12/month AI assistant, **\$9.50/mo average API token cost** (`--direct-cost 9.5`), \$2,500/mo fixed burn, \$35 paid ad CAC, 14% monthly churn, \$10,000 capital, targeting 400 users.
- **Why It Dies:** Contribution margin is only **\$2.50/user (20.8%)**, `LTV` is \$17.86, **`LTV:CAC = 0.51x` (`KILL`)**, and 300-run Monte Carlo survival probability is **0% over 2 years** (runs out of cash in Month 2!).
- **The Fix (`fixMyBusiness`):**
  - Raise pricing to **≥ \$30.48/mo** (usage caps / B2B tier), cap AI token usage per seat, and shift acquisition to SEO/content + B2B outbound before spending on paid ads.

---

## Case 3: Neighborhood Cloud Kitchen Pivot to Office Combos (`local` + `india`)
- **Setup:** Shifted from ₹180 single bowls on 26%-fee apps to **₹260 combo meals**, blending 45% direct WhatsApp/office orders (`--platform-fee 0.12` blended, `--organic-share 0.45`), ₹82 food+packaging, ₹65,000/mo fixed burn, ₹4,50,000 capital (₹1,40,000 shared-kitchen setup), targeting 1,100 orders/mo.
- **Result:** Contribution margin reaches **₹167.44**, Base Case builds **₹11.17L Year-1 cash (`179.4%` ROI)** and **₹49.98L by Year 5**, Stress Case survives **all 5.0 years (`₹35.62L`)**, and 300-run Monte Carlo survival probability hits **100%** (only flagged `SHORT_RUNWAY` on ₹5.62L recommended capital vs. ₹4.5L actual).
