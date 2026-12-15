# Business Loans, Government Permissions & Founder Precautions

Use this guide during **Phase 3 (Deep Research)**, **Phase 4 (Debt & Risk Stress-Testing)**, and **Phase 5 (Actionable Guidance)** so founders avoid lethal debt, illegal launches, and preventable operational collapses.

---

## 1. Business Loans: When to Borrow, How Much %, & Debt Guardrails

### When to NEVER Take a Loan
- **Pre-validation / unproven demand:** Never borrow to test whether people want your product.
- **Broken unit economics:** Never borrow when contribution margin ≤ 0, `LTV:CAC < 1.0x`, or payback is longer than customer lifetime—debt only magnifies losses.
- **Covering recurring payroll/rent burn:** Loans should not plug chronic monthly operating deficits in an unprofitable model.

### When a Loan Makes Sense
- Unit economics are already validated (`GO_ELIGIBLE` or profitable pilot traction).
- The loan funds **productive revenue-generating assets or confirmed working capital** (machinery, confirmed purchase-order inventory, profitable branch expansion) where expected return comfortably exceeds borrowing cost.

### Safe Debt & Interest % Rules of Thumb
| Metric | Safe Benchmark | Danger Zone (Flag / Cap Verdict) |
| :--- | :--- | :--- |
| **Debt Share of Starting Funds** | ≤ 40%–50% equity-backed | > 60% debt on Day 1 (`HIGH_DEBT_RATIO`) |
| **Loan Interest Rate (APR)** | Below business return on capital (typically ≤ 10%–14% bank/SBA/Mudra-type business loans) | > 18% APR, credit-card debt, or merchant cash advances (`HIGH_INTEREST_APR`) |
| **Monthly EMI vs. Realized Revenue** | ≤ 10%–15% of monthly realized revenue | > 15% of monthly revenue (`HIGH_EMI_TO_REVENUE`) |
| **Debt Service Coverage Ratio (DSCR)** | ≥ **1.25x–1.50x** under **Stress Case** (`Operating Net / EMI`) | `< 1.25x` (`LOW_DSCR`); `< 1.0x` under Stress (`DEBT_DEFAULT_RISK_UNDER_STRESS` -> `KILL` cap) |

### Credit Score (CIBIL / FICO) & Property Collateral Guardrails
| Factor | Safe Benchmark | Danger Zone (Flag / Cap Verdict) |
| :--- | :--- | :--- |
| **Credit Score (CIBIL / FICO)** | `720–750+` (qualifies for prime bank/Mudra/SBA rates) | `< 680` (`LOW_CREDIT_SCORE_LOAN_TRAP`: high rejection risk or 24%–48% predatory APR) |
| **Home / Family Property Collateral** | Unsecured, equipment-backed, or only after proven profitable traction | Pledging home/family property on an unvalidated or fragile business (`COLLATERAL_HOME_RISK` -> `KILL` cap) |
| **Personal Emergency Buffer** | ≥ **6 months** of household bills + personal EMIs kept untouched outside business cash | `< 4 months` (`LOW_PERSONAL_EMERGENCY_BUFFER`) |

---

## 2. Government Permissions, Licenses & Tax Checklist

Always separate **Day-1 Mandatory (before selling unit #1)** from **Threshold-Triggered (required once crossing legal revenue/headcount limits)** in the user's exact city/country.

### Universal Setup (Verify Local Rules in Phase 3)
1. **Legal Entity & Tax ID:** Sole Proprietorship / LLC / Partnership / Private Limited + Tax ID (PAN/EIN/UTR).
2. **Sales / Indirect Tax:** GST (India), Sales Tax Nexus (US states), or VAT (UK/EU)—check small-business exemption thresholds vs. mandatory marketplace/interstate registration.
3. **Local Municipal & Labor:** Shop & Establishment registration / local city business license, zoning clearance, signage permit, and employer payroll/workers'-comp registration if hiring staff.

### Archetype-Specific Government Permissions
- **Food, Beverage, Café, Cloud Kitchen:**
  - *India:* FSSAI registration/state license, Municipal Trade License, Fire NOC (for commercial gas/size), kitchen exhaust/pollution NOC.
  - *US/UK/EU:* County/City Health Department inspection & food-handler permit, local Council food business registration (28 days before opening in UK), commercial kitchen zoning/cottage-food limits.
- **E-Commerce, Physical Product & Import/Export:**
  - Product safety/labeling standards (e.g., BIS/Legal Metrology in India; FDA/CPSC/FCC in US; CE/UKCA in Europe), Import/Export Code (IEC/customs) if importing, and marketplace tax compliance.
- **Offline Retail, Salon, Clinic, Gym, Workshop:**
  - Zoning & occupancy certificate, Fire & Safety NOC, biomedical/waste disposal permits (salons/clinics), professional practitioner licenses.
- **SaaS, AI, Fintech, EdTech & HealthTech:**
  - Privacy compliance (DPDP Act / GDPR / CCPA), terms of service & refund disclosures, PCI-DSS (handled via certified gateway), and strict sector approvals (RBI/SEBI/FINCEN/FCA for payments/lending; HIPAA for US health data).

> **Hidden Delay Catch:** Permits often take **30–90 days** to approve. Count permit fees AND dead rent paid during approval wait time inside `--upfront-capex`.

---

## 3. Essential Founder Precautions Before Investing

### Financial & Contract Precautions
- **Pilot before fixed lock-in:** Validate real paying demand with a shared space, pre-orders, or concierge MVP before signing a 12–36 month commercial lease or large supplier MOQ.
- **Protect personal assets:** Warn explicitly against pledging home/family property or personal guarantees for an unvalidated business.
- **Separate accounts & emergency reserve:** Keep business funds separate from personal accounts and preserve a 3–6 month emergency cash buffer outside `--capital`.

### Legal, Partner & IP Precautions
- **Written co-founder / partner agreement:** Lock in equity split, vesting, decision rights, and exit terms before investing cash.
- **Trademark & domain check:** Verify name availability before printing packaging, signage, or labels.
- **Liability insurance:** Carry basic commercial general / product liability insurance for food, physical goods, or on-site services.

### Operational, Platform & Exitable-Setup Precautions
- **Backup supplier rule:** Never rely on a single critical raw-material vendor, manufacturer, or AI API without a tested fallback.
- **Own your customer list:** Collect WhatsApp/email/SMS opt-ins legally so a sudden Meta ad-account ban, Amazon suspension, or delivery-app ranking drop never destroys 100% of your revenue.
- **Keep setup reversible (Asset-Recovery Plan):** For the first 60–90 days, prefer shared kitchens/co-working slots, rented/leased equipment with buy-out options, modular fixtures instead of sunk custom interiors, and short-notice lease exit clauses—so if your Day 60/90 Stop-Loss triggers, you recover maximum cash from deposits and resalable gear.
