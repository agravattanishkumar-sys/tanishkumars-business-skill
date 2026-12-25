#!/usr/bin/env node
/**
 * 5-Year (60-month) sustainability & capital-allocation backtest across all business archetypes.
 *
 * Usage:
 *   node scripts/backtest_archetypes.mjs
 *   node scripts/backtest_archetypes.mjs --json
 */
import { evaluateViability } from "./viability_math.mjs";

export const ARCHETYPE_BENCHMARKS = [
  {
    label: "1. B2B Niche SaaS (Healthy)",
    input: {
      archetype: "saas",
      price: 79,
      directCost: 6,
      fixedMonthly: 1800,
      cac: 150,
      organicShare: 0.3,
      monthlyChurn: 0.05,
      capital: 18000,
      upfrontCapex: 1000,
      targetMonthlyUnits: 60,
    },
  },
  {
    label: "2. D2C Cold Brew Low-Price (Fragile)",
    input: {
      archetype: "d2c",
      price: 18,
      directCost: 13.5,
      fixedMonthly: 600,
      cac: 22.5,
      repeat: 3.5,
      capital: 4000,
      targetMonthlyUnits: 150,
    },
  },
  {
    label: "3. D2C Bundle + Organic (Viable)",
    input: {
      archetype: "d2c",
      price: 44,
      refundRate: 0.04,
      directCost: 16,
      fixedMonthly: 1200,
      cac: 28,
      organicShare: 0.35,
      repeat: 3.5,
      capital: 16000,
      taxRate: 0.2,
      upfrontCapex: 3500,
      targetMonthlyUnits: 220,
    },
  },
  {
    label: "4. Local Cafe + 13% Loan (Over-Leveraged)",
    input: {
      archetype: "local",
      price: 180,
      platformFee: 0.08,
      refundRate: 0.02,
      directCost: 65,
      fixedMonthly: 140000,
      cac: 90,
      organicShare: 0.4,
      repeat: 4,
      capital: 600000,
      loanAmount: 800000,
      loanApr: 13,
      loanTermMonths: 36,
      upfrontCapex: 750000,
      targetMonthlyUnits: 1600,
    },
  },
  {
    label: "5. Local Cafe Combo + No Debt (Viable)",
    input: {
      archetype: "local",
      region: "india",
      price: 220,
      platformFee: 0.05,
      refundRate: 0.02,
      directCost: 70,
      fixedMonthly: 110000,
      cac: 70,
      organicShare: 0.55,
      repeat: 4.5,
      capital: 1200000,
      taxRate: 0.25,
      upfrontCapex: 450000,
      targetMonthlyUnits: 1600,
    },
  },
  {
    label: "6. Cloud Kitchen App-Only (Fragile)",
    input: {
      archetype: "local",
      price: 16,
      platformFee: 0.25,
      refundRate: 0.03,
      directCost: 5.6,
      fixedMonthly: 4200,
      cac: 8,
      organicShare: 0.25,
      repeat: 3,
      capital: 15000,
      upfrontCapex: 5000,
      targetMonthlyUnits: 900,
    },
  },
  {
    label: "7. B2B Retainer Agency (Healthy)",
    input: {
      archetype: "agency",
      price: 1500,
      directCost: 500,
      fixedMonthly: 2500,
      cac: 900,
      organicShare: 0.25,
      monthlyChurn: 0.08,
      capital: 15000,
      upfrontCapex: 1000,
      targetMonthlyUnits: 10,
    },
  },
  {
    label: "8. Two-Sided Marketplace 15% Cut (Healthy)",
    input: {
      archetype: "marketplace",
      price: 120,
      takeRate: 0.15,
      refundRate: 0.03,
      directCost: 2.5,
      fixedMonthly: 3000,
      cac: 22,
      organicShare: 0.25,
      repeat: 8,
      capital: 35000,
      taxRate: 0.2,
      upfrontCapex: 6000,
      targetMonthlyUnits: 600,
    },
  },
  {
    label: "9. Creator Paid Community (Healthy)",
    input: {
      archetype: "content",
      price: 29,
      platformFee: 0.05,
      directCost: 2,
      fixedMonthly: 800,
      cac: 20,
      organicShare: 0.6,
      monthlyChurn: 0.07,
      capital: 6000,
      upfrontCapex: 800,
      targetMonthlyUnits: 140,
    },
  },
];

export function runBacktest() {
  return ARCHETYPE_BENCHMARKS.map(({ label, input }) => {
    const res = evaluateViability(input);
    const s5 = res.sustainability5Years;
    return {
      label,
      archetype: res.inputs.archetype,
      directiveCap: res.guardrails.recommendedDirectiveCap,
      baseYearsSurvived: s5.baseCase.yearsSurvived,
      stressYearsSurvived: s5.stressCase.yearsSurvived,
      year1Cash: s5.baseCase.yearSnapshots[0].endingCash,
      year3Cash: s5.baseCase.yearSnapshots[2].endingCash,
      year5Cash: s5.baseCase.yearSnapshots[4].endingCash,
      year1RoiPct: s5.annualizedYear1RoiPct,
      recommendedMinCapital: res.capitalAllocation.recommendedMinimumCapital,
      monthlyAdCap: res.capitalAllocation.recommendedMonthlyAdBudgetCap,
    };
  });
}

const entryPath = typeof process !== "undefined" ? process.argv?.[1] : undefined;
const isMain =
  Boolean(entryPath) &&
  (import.meta.url === `file:///${entryPath.replace(/\\/g, "/")}` ||
    entryPath.endsWith("backtest_archetypes.mjs"));

if (isMain) {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    console.log("Usage: node scripts/backtest_archetypes.mjs [--json] [--help]");
    process.exit(0);
  }
  const results = runBacktest();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    console.table(results);
  }
}
