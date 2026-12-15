# Sample Evaluation: B2B Niche SaaS (`GO` Verdict)

This example demonstrates a business that passes both **Base Case** and **Stress Case** unit economics (`guardrails.recommendedDirectiveCap: "GO_ELIGIBLE"`) with a clear strategy fit.

---

## Scenario & Inputs
- **Pitch:** *"I want to build a \$79/month automated compliance & certificate-of-insurance (COI) tracker for commercial property managers in Texas, acquired through targeted LinkedIn outreach + SEO checklists."*
- **Inputs:** Price **\$79/mo**, direct cost (email/OCR API + support) **\$6/mo**, monthly fixed overhead **\$1,800**, paid outbound CAC **\$150**, organic/SEO share **30%** (`--organic-share 0.3`), monthly churn **5%** (`--monthly-churn 0.05`), starting capital **\$18,000**, upfront setup capex **\$1,000** (`workingCapital = \$17,000`), steady-state target **60 customers**.

---

### 1. Verdict Summary
- **Directive & Survival Verdict:** `GO (SURVIVE)` — **Score: 84/100** (Confidence: High)
- **Strategy Fit Verdict:** `WORKS`
- **Hypothesis Statement:** "Texas commercial property managers verify vendor insurance certificates monthly, currently track expirations in spreadsheets/email, and will pay \$79/mo via LinkedIn outbound + SEO templates because missed coverage exposes them to liability."
- **Bottom Line:** High 92.4% contribution margins (\$73/mo), fast 1.44-month CAC payback, and 9.4 months of zero-revenue runway survive both Stress Case and Severe Case downside friction cleanly.

### 2. Scorecard Breakdown (100 Points)
| Pillar | Score | Key Reason |
| :--- | :---: | :--- |
| Problem Urgency & Willingness to Pay | 17/20 | Uninsured contractor incident creates immediate legal/financial liability |
| Unit Economics & Runway Resilience | 23/25 | `LTV:CAC 13.9x` Base, `6.88x` Stress, `4.06x` Severe; `GO_ELIGIBLE` |
| Strategy-to-Business Fit | 17/20 | \$1,460 LTV easily funds \$150 LinkedIn outbound + high-intent SEO |
| Competitive Position & Moat | 11/15 | Crowded horizontal compliance tools exist, but Texas property-manager workflow is sharp |
| Execution, Supply & Regulatory Feasibility | 16/20 | Low capex (\$1,000), founder-buildable MVP, low regulatory barrier |

### 3. The Hidden Catches & Local Area Competitors (Deep Research Findings)
- **Existing operators in target location:** Enterprise property suites (e.g., Yardi, AppFolio add-ons) and dedicated COI trackers (e.g., myCOI, Billy) serve large portfolios, often at higher per-unit minimums or annual contracts.
- **User Assumptions vs. Market Reality:**
  - *Assumption: Property managers switch quickly from spreadsheets -> Market Reality: Switching requires importing 50–200 existing vendor PDFs -> The Catch:* Onboarding friction kills Month-1 activation unless you offer free concierge PDF import for the first 20 customers.

### 4. Survival Math, Stress-Test & Capacity Ceiling
- **Base Case:** Contribution margin **\$73.00 (92.4%)** | Blended CAC **\$105.00** | Break-even **25 customers** | LTV (20 mo) **\$1,460** | LTV:CAC **13.9x** | Payback **1.44 months** | Max allowable CAC (3:1) **\$486.67** | At 60 customers: **+\$2,265/mo net profit** | Guardrail: **`GO_ELIGIBLE`**.
- **Stress Case (CAC +50%, cost +15%, churn +33%):** Margin **\$72.10**, LTV **\$1,084.21**, LTV:CAC **6.88x**, payback **2.18 months**, net profit at 60 customers **+\$1,897.57/mo**.
- **Bottom-Up Capacity Ceiling:** 1,500+ mid-sized Texas commercial/HOA property management firms; capturing 4% (60 accounts) clears break-even by 2.4×.

### 5. Strategy Stress-Test
- **What the strategy assumes:** Reachable property managers on LinkedIn respond to compliance-risk outreach and free COI audit templates.
- **Does it work in this business?** **Yes.** \$1,460 LTV supports direct B2B outbound, unlike sub-\$20 B2C apps.
- **Where it breaks under pressure:** Cold inbox spam filters and manual vendor-PDF migration friction.
- **Recommended strategy adjustment:** Pair outreach with a "free 30-vendor COI audit" concierge offer to eliminate onboarding friction.

### 6. Adversarial Panel & Riskiest Assumptions
- **Skeptical Customer:** *"I already have folders in Google Drive and calendar reminders—why spend an afternoon uploading 100 vendor PDFs?"*
- **Competitor CEO:** *"Your property accounting suite could bundle basic expiration reminders, though it rarely chases subcontractors automatically."*
- **Skeptical CFO:** *"Unit economics are strong; the main risk is taking >6 months to reach 25 paying customers while burning \$1,800/mo."*

| Assumption | Dimension | Risk if Wrong | Current Evidence | Cheapest 7-Day Test |
| :--- | :--- | :--- | :--- | :--- |
| Managers pay \$79/mo to replace spreadsheets | Desirability | Fatal | Unverified | 10 Mom Test calls + 3 paid concierge pilots |
| Blended CAC stays ≤ \$150 | Viability | Medium | Estimated | 100 targeted LinkedIn/email outreach tests |

### 7. What Must Be True to Survive
- Reach ≥ **25 paying accounts** within 6–7 months (before \$17,000 working capital drops below 3 months buffer).
- Keep automated/concierge onboarding under 45 minutes per new account.

### 8. Cheapest 7–14 Day Validation Plan & Mom Test Questions
1. **Manual Concierge Pilot (\$0):** Run a spreadsheet + OCR script manually for 3 local Texas property managers at \$79/mo (paid upfront) before building a full dashboard.
2. **Outbound Message Smoke Test (\$50):** Send 100 targeted messages offering a free COI expiration audit; pass criteria ≥ 8 replies and ≥ 3 discovery calls.

**Mom Test Interview Questions:**
1. *"Walk me through the last time a vendor's insurance expired on one of your properties—how did you catch it?"*
2. *"How many hours a week does your team spend chasing updated certificates from subcontractors?"*
3. *"Have you looked at dedicated COI software before? What stopped you from buying or kept you on spreadsheets?"*

### 9. Sustainability Prediction (Short / Medium / Long Term)
- **0–6 Months:** `SUSTAINABLE` — \$17,000 working capital provides 9.4 months zero-revenue runway to reach the 25-customer break-even mark.
- **6–24 Months:** `SUSTAINABLE` — High retention and automated vendor-chasing workflow create word-of-mouth referrals across regional property managers.
- **2–5 Years:** `FRAGILE -> SUSTAINABLE WITH MOAT` — Long-term durability depends on building vendor-side network effects (pre-verified local contractors) so property suites cannot easily displace it.

### 10. Loans, Government Permissions & Founder Precautions
- **Loan Advice:** **No loan needed at launch** (\$18,000 cash covers 9.4 months runway). If borrowing later to accelerate sales hiring once at 25+ customers, cap debt so monthly EMI stays ≤ 10% of revenue (\$474/mo at 60 accounts) and Stress Case DSCR ≥ `1.5x` at ≤ 12% APR.
- **Government Permissions (US / Texas):** Texas LLC + EIN, Texas Franchise Tax / Sales Tax assessment (SaaS is partially taxable in Texas—verify with CPA), Terms of Service + Privacy Policy, and SOC-2-ready data handling for stored vendor insurance documents.
- **Essential Precautions:** Use a written co-founder vesting agreement if partnering, run a USPTO trademark search before branding, maintain a backup OCR/email provider, and never store raw sensitive PII without encryption.
