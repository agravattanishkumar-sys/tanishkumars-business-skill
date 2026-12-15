# Profit First Cash-Management System (Mike Michalowicz)

Use the **Profit First** system during **Phase 4** and **Phase 5** to stop founders from falling into the *"Sales − Expenses = Profit"* trap, where every extra rupee/dollar in the bank gets eaten by rent, ads, and overhead.

---

## 1. The Core Formula Change

- **Old Trap:** `Sales − Expenses = Profit` *(Profit is whatever leftover crumbs remain—usually zero).*
- **Profit First:** `Sales − Profit = Expenses` *(Take your profit and owner pay FIRST, then force business expenses to fit inside what is left—using Parkinson's Law in reverse).*

---

## 2. Step 1: Separate Materials First to Find "Real Revenue"

Never allocate percentages on total gross sales if you buy inventory, food stock, or pay subcontractors:
- **6th Account (`Materials & Subcontractors`):** For `d2c`, `local`, and `agency` businesses, transfer materials/stock/contractor money out of **Income** FIRST so you never accidentally spend supplier cash on rent or ads.
- **`Real Revenue` = `Total Sales` − `Materials, Subcontractors & Direct Delivery Costs`** (`targetMonthlyUnits × contributionMargin`).

---

## 3. Step 2: The 5 Core Accounts + "Second Bank" Rule

1. **Income Account (Main Bank):** Every customer payment lands here first. **Never pay any bill directly from this account.**
2. **Owner's Pay Account (Main Bank):** Pays your personal monthly salary reliably so you don't burn out.
3. **OpEx Account (Main Bank):** Rent, software, marketing, staff salaries, and loan EMI must fit strictly inside this account.
4. **Profit Account (SECOND BANK — No Debit Card!):** Kept at a completely separate bank out of sight and out of mind so you never raid it on slow days.
5. **Tax Account (SECOND BANK — No Debit Card!):** Holds tax money at the second bank so tax season never causes panic or emergency borrowing.

---

## 4. Target Allocation Percentages (TAPs) by Regional Real Revenue

Pass `--region` (`india | us_canada | uk_eu | sea | latam | mena`) to `viability_math.mjs` so India (INR) businesses use ₹-equivalent tiers instead of raw USD cutoffs:

| Annual Real Revenue (USD Equiv.) | Profit | Owner's Pay | Tax | OpEx (Max Allowed) |
| :--- | :---: | :---: | :---: | :---: |
| **$0 – $250k** *(~₹0–₹2.1 Cr)* | 5% | 50% | 15% | 30% |
| **$250k – $500k** *(~₹2.1–₹4.25 Cr)* | 10% | 35% | 15% | 40% |
| **$500k – $1M** *(~₹4.25–₹8.5 Cr)* | 15% | 20% | 15% | 50% |
| **$1M – $5M** | 10% | 10% | 15% | 65% |
| **$5M – $10M** | 15% | 5% | 15% | 65% |
| **$10M+** | 20% | 0%* | 15% | 65% |

*(\*At \$10M+, active executive compensation is paid via payroll inside OpEx.)*

---

## 5. Twice-Monthly Rhythm, 4-Quarter Rollout & Debt Freeze

1. **10th & 25th Rhythm:** Twice a month, subtract Materials from **Income**, then split `Real Revenue` into **Owner's Pay, OpEx, Profit (Bank #2), and Tax (Bank #2)**.
2. **4-Quarter Rollout (Q1 -> Q4):** Never jump straight from `0%` to `15%` Profit overnight—start at `1%` Profit (`starterProfitPct`) and step up `+1%–3%` per quarter across `quarterlyRollout` while trimming OpEx.
3. **Quarterly 90-Day Distribution (`quarterlyDistributionRule`):**
   - **If Debt-Free:** Take **50%** of the Profit account as your quarterly owner reward; leave **50%** untouched in the Second Bank vault.
   - **If You Have a Loan (`Debt Freeze`):** Halt ALL new borrowing immediately. Every 90 days, send **99% of the Profit distribution** directly to paying off loan principal and keep **1%** as a tiny reward until debt hits zero.
4. **80/20 OpEx Fat-Cutting Checklist (When `OPEX_BLOATED`):**
   - Cancel unused subscriptions/software, negotiate 10% vendor cuts, avoid prime high-rent leases, and drop the bottom low-margin busy-work products/clients (keep the top 20% driving 80% of Real Revenue).
