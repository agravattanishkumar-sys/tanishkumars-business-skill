# Profit First Cash-Management System (Mike Michalowicz)

Use the **Profit First** system during **Phase 4** and **Phase 5** to stop founders from falling into the *"Sales − Expenses = Profit"* trap, where every extra rupee/dollar in the bank gets eaten by rent, ads, and overhead.

---

## 1. The Core Formula Change

- **Old Trap:** `Sales − Expenses = Profit` *(Profit is whatever leftover crumbs remain—usually zero).*
- **Profit First:** `Sales − Profit = Expenses` *(Take your profit and owner pay FIRST, then force business expenses to fit inside what is left—using Parkinson's Law in reverse).*

---

## 2. Step 1: Calculate "Real Revenue" First

Never allocate percentages on total gross sales if you buy inventory or pay subcontractors.
- **`Real Revenue` = `Total Sales` − `Materials, Subcontractors & Direct Delivery Costs`**
- In `viability_math.mjs`, `Real Revenue = targetMonthlyUnits × contributionMargin`.

---

## 3. Step 2: The 5-Account Bank Setup

Recommend opening **5 separate accounts** (at a bank with zero minimum-balance fees):
1. **Income Account:** Every customer payment lands here first. **Never pay any bill directly from this account.**
2. **Profit Account:** Owner's reward + crisis cushion. Take **50%** as a quarterly owner bonus; leave **50%** untouched as a rainy-day vault. Never "borrow" from Profit to pay ads or rent.
3. **Owner's Pay Account:** Pays your personal monthly salary reliably so you don't burn out.
4. **Tax Account:** Holds tax money ahead of time so tax season never causes panic or debt.
5. **OpEx (Operating Expenses) Account:** Rent, software, marketing, staff salaries, and loan EMI must fit strictly inside this account. If there isn't enough in OpEx, you cannot afford that expense yet.

---

## 4. Target Allocation Percentages (TAPs) by Annual Real Revenue

| Annual Real Revenue | Profit | Owner's Pay | Tax | OpEx (Max Allowed) |
| :--- | :---: | :---: | :---: | :---: |
| **$0 – $250k** | 5% | 50% | 15% | 30% |
| **$250k – $500k** | 10% | 35% | 15% | 40% |
| **$500k – $1M** | 15% | 20% | 15% | 50% |
| **$1M – $5M** | 10% | 10% | 15% | 65% |
| **$5M – $10M** | 15% | 5% | 15% | 65% |
| **$10M+** | 20% | 0%* | 15% | 65% |

*(\*At \$10M+, active executive compensation is paid via payroll inside OpEx.)*

---

## 5. Twice-Monthly Rhythm (10th & 25th) & How to Fix Bloated OpEx

1. **Every 10th and 25th of the month:** Move all accumulated `Real Revenue` out of **Income** into **Profit, Owner's Pay, Tax, and OpEx**.
2. **If `Actual OpEx % > Target OpEx %` (`opExOverBudgetMonthly > 0`):**
   - Do **not** skip Profit First—start with **1% Profit** on Day 1 and raise it +1%–3% every quarter.
   - Cut recurring expenses (subscriptions, prime-street rent, unprofitable ads, excess staff) by the exact `opExOverBudgetMonthly` gap, or raise prices/bundles until OpEx fits inside its box.
   - Never take a loan to subsidize bloated OpEx.
