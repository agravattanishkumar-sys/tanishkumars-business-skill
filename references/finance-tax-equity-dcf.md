# Finance, Statutory Tax Cliffs, Equity/Cap Table, DCF & Offer Objections

Combines *Startup Operations / Cap Table*, *OpenAccountants* statutory tax triggers, *Corporate Finance DCF* (`scripts/corporate_finance_dcf.py` + `viability_math.mjs`), *Hormozi Objection Matrices*, and *Polymarket Macro Odds* (`scripts/market_pulse.mjs`). Zero paid external servers required.

---

## 1. SAFE / Equity Dilution vs. Bootstrap Math (`equityAndDcf`)

Never accept outside investor capital blindly. Pass `--raise-amount`, `--valuation-cap`, and `--option-pool-pct` to `viability_math.mjs`:
- **Founder Ownership Check:** Compare `bootstrapYear5TotalValue` (100% founder equity) vs. `founderValueWithSafeRaise` (post-dilution share).
- **Term-Sheet Red Flags:**
  1. Reject `> 1x` liquidation preference or **participating preferred** stock on early rounds.
  2. Never give away `> 25%` equity in a single pre-seed / SAFE round (`EXCESSIVE_EARLY_DILUTION`).
  3. Insist option pool expansion happens **post-money** (or pro-rata) and lock a **4-year vesting + 1-year cliff** on all co-founders (`--cofounder-vesting`).

---

## 2. Statutory Regional Tax Cliffs (`taxAndCompliance` & `benchmarks.json`)

Every model must pass `--region` and track exact statutory tax cliffs before pricing:
- **India:** Mandatory GST at **₹20L (services) / ₹40L (goods)** or Day 1 for interstate e-commerce; ~22%–25% SME corporate tax + TDS.
- **US & Canada:** US state sales-tax economic nexus (~**\$100k/state**) + ~21% federal corporate / self-employment tax; Canada GST/HST at **CAD \$30k**.
- **UK & EU:** UK VAT mandatory jump at **£90k** turnover (immediately compresses B2C margins if price cannot rise 20%); EU VAT OSS at **€10k**.
- **SEA & MENA:** Singapore GST (**S\$1M**), UAE/KSA VAT (**AED 375k / SAR 375k**), and UAE **9% corporate tax** above AED 375k profit.
- When `taxAndCompliance.crossesTaxCliff` triggers (`TAX_CLIFF_JUMP`), re-run `viability_math.mjs --tax-rate <suggested>` before locking pricing.

---

## 3. Corporate Finance 5-Year DCF & 13-Week Cash Trough

- **13-Week Cash Trough (`week13LowestCash`):** Tracks Months 1–3 cash dip caused by Net-30/60 receivables, MOQ inventory stock, and permit wait months (`--prelaunch-months`). Never launch if Month 1–3 cash drops below zero without a cash buffer.
- **5-Year DCF Enterprise Valuation (`enterpriseValueDcf`):** Discounts 5-year free cashflows + Year-5 exit multiple (`--wacc 0.15`, `--exit-multiple 4`). For Python workflows, run `python scripts/corporate_finance_dcf.py --cashflows ...` for a 10%–22% WACC sensitivity table.

---

## 4. Hormozi 6-Objection Offer Matrix & Macro Odds Check (`market_pulse.mjs`)

- **Pre-Empt All 6 Buyer Objections Inside the Offer:** **Money** (payment milestones / value > 10x price) | **Time** (Day-1 quick win) | **Effort** (done-with-you setup) | **Belief/Trust** (before/after proof + conditional guarantee) | **Partner Approval** (1-page ROI summary) | **Timing** (fast pilot cohort).
- **Optional Live Macro / Policy Odds (`node scripts/market_pulse.mjs`):** When online, pulls zero-API-key public prediction odds on interest-rate cuts, tariffs, or recession risk to calibrate `marketDownRecession` stress tests.
