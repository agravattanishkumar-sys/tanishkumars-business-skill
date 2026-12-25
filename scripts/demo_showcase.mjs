#!/usr/bin/env node
/**
 * Interactive CLI Demo Showcase reproducing all 4 book-backed case studies
 * across The Mom Test, Profit First, $100M Offers, Simple Numbers, and The Personal MBA.
 *
 * Usage:
 *   node scripts/demo_showcase.mjs
 */
import { pathToFileURL } from "node:url";
import { evaluateViability } from "./viability_math.mjs";
import { backtestStrategies } from "./strategy_backtest.mjs";

export const BOOK_CASE_DEMOS = [
  {
    id: "d2c-skincare-india",
    title: "Case 1: Indian D2C Skincare (28% COD RTO -> Glow Bundle)",
    books: ["$100M Offers", "Profit First", "The Personal MBA"],
    before: {
      archetype: "d2c",
      region: "india",
      price: 699,
      refundRate: 0.28,
      directCost: 340,
      fixedMonthly: 35000,
      ownerDraw: 25000,
      cac: 220,
      repeat: 1.8,
      capital: 300000,
      upfrontCapex: 120000,
      targetMonthlyUnits: 500,
      proofLevel: "guessed",
    },
    after: {
      archetype: "d2c",
      region: "india",
      price: 999,
      refundRate: 0.08,
      directCost: 390,
      fixedMonthly: 35000,
      ownerDraw: 25000,
      cac: 220,
      organicShare: 0.25,
      repeat: 2.4,
      capital: 300000,
      upfrontCapex: 120000,
      targetMonthlyUnits: 500,
      proofLevel: "preorders",
    },
  },
  {
    id: "agency-payroll-trap",
    title: "Case 2: B2B Agency Revenue Trap (LER 1.2x -> 2.83x)",
    books: ["Simple Numbers (Crabtree)", "Profit First", "$100M Offers", "The Personal MBA"],
    before: {
      archetype: "agency",
      region: "us_canada",
      price: 1500,
      directCost: 250,
      fixedMonthly: 22000,
      monthlyLabor: 18000,
      ownerDraw: 5000,
      cac: 600,
      monthlyChurn: 0.15,
      capital: 40000,
      targetMonthlyUnits: 22,
      proofLevel: "paying",
    },
    after: {
      archetype: "agency",
      region: "us_canada",
      price: 2400,
      directCost: 280,
      fixedMonthly: 16000,
      monthlyLabor: 12000,
      ownerDraw: 6000,
      cac: 600,
      organicShare: 0.35,
      monthlyChurn: 0.08,
      capital: 135000,
      taxRate: 0.21,
      targetMonthlyUnits: 24,
      proofLevel: "paying",
    },
  },
  {
    id: "home-pledged-cafe",
    title: "Case 3: Home-Pledged Cafe Loan Blocked -> Zero-Debt Office Kitchen",
    books: ["The Mom Test", "Frugal Bootstrapping (Zoho)", "Profit First"],
    before: {
      archetype: "local",
      region: "india",
      price: 220,
      directCost: 85,
      fixedMonthly: 95000,
      ownerDraw: 30000,
      cac: 110,
      repeat: 4,
      capital: 400000,
      loanAmount: 900000,
      loanApr: 16,
      loanTermMonths: 36,
      upfrontCapex: 750000,
      householdExpenses: 40000,
      personalEmi: 18000,
      otherMonthlyIncome: 15000,
      emergencySavings: 80000,
      creditScore: 640,
      pledgingProperty: true,
      targetMonthlyUnits: 1200,
      proofLevel: "guessed",
    },
    after: {
      archetype: "local",
      region: "india",
      price: 280,
      platformFee: 0.05,
      directCost: 90,
      fixedMonthly: 48000,
      ownerDraw: 30000,
      cac: 90,
      organicShare: 0.5,
      repeat: 6,
      capital: 400000,
      loanAmount: 0,
      upfrontCapex: 140000,
      householdExpenses: 40000,
      personalEmi: 18000,
      otherMonthlyIncome: 15000,
      emergencySavings: 220000,
      creditScore: 720,
      pledgingProperty: false,
      targetMonthlyUnits: 900,
      proofLevel: "preorders",
    },
  },
  {
    id: "ai-wrapper-saas",
    title: "Case 4: $12 AI Token-Bleed SaaS -> $79 B2B Compliance Workflow",
    books: ["$100M Offers", "The Mom Test", "The Personal MBA"],
    before: {
      archetype: "saas",
      region: "us_canada",
      price: 12,
      directCost: 9.5,
      fixedMonthly: 2500,
      cac: 35,
      monthlyChurn: 0.14,
      capital: 10000,
      targetMonthlyUnits: 400,
      proofLevel: "guessed",
    },
    after: {
      archetype: "saas",
      region: "us_canada",
      price: 79,
      directCost: 6,
      fixedMonthly: 2500,
      ownerDraw: 3000,
      monthlyLabor: 0,
      cac: 150,
      organicShare: 0.3,
      monthlyChurn: 0.05,
      capital: 35000,
      taxRate: 0.21,
      upfrontCapex: 1000,
      targetMonthlyUnits: 120,
      proofLevel: "paying",
    },
  },
];

export function runBookDemoShowcase() {
  return BOOK_CASE_DEMOS.map((item) => {
    const before = evaluateViability(item.before);
    const after = evaluateViability(item.after);
    const stratAfter = backtestStrategies(item.after);
    return {
      id: item.id,
      title: item.title,
      books: item.books,
      beforeSummary: {
        directive: before.guardrails.recommendedDirectiveCap,
        monthlyNet: before.metrics.monthlyNetAtTarget,
        ltvToCac: before.metrics.ltvToCac,
        ler: before.simpleNumbers.laborEfficiencyRatio,
        survive5YrPct: before.survivalProbability?.survive5YearsPct ?? null,
        fatalDealBreakers: before.guardrails.fatalDealBreakers,
        personalVerdict: before.personalSurvival.lossAbsorptionVerdict,
      },
      afterSummary: {
        directive: after.guardrails.recommendedDirectiveCap,
        monthlyNet: after.metrics.monthlyNetAtTarget,
        ltvToCac: after.metrics.ltvToCac,
        ler: after.simpleNumbers.laborEfficiencyRatio,
        survive5YrPct: after.survivalProbability?.survive5YearsPct ?? null,
        yearsSurvivedBase: after.sustainability5Years?.baseCase.yearsSurvived ?? null,
        topGrowthLever: after.recommendations.growthLevers?.bestGrowthLever ?? null,
        moatRisk: stratAfter.strategyArchitecture?.sevenPowers?.copycatRisk ?? null,
        blueOceanState: stratAfter.strategyArchitecture?.blueOceanErrc?.oceanState ?? null,
      },
    };
  });
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    console.log("Usage: node scripts/demo_showcase.mjs [--help]");
    process.exit(0);
  }
  const results = runBookDemoShowcase();
  console.log("=== Business Validator: 5-Book Case Study Demo Showcase ===\n");
  for (const r of results) {
    console.log(`${r.title}`);
    console.log(`  Books Applied : ${r.books.join(" | ")}`);
    console.log(
      `  BEFORE        : ${r.beforeSummary.directive} | Net/mo=${r.beforeSummary.monthlyNet} | LTV:CAC=${r.beforeSummary.ltvToCac}x | LER=${r.beforeSummary.ler ?? "N/A"}x | 5YrProb=${r.beforeSummary.survive5YrPct}%`
    );
    if (r.beforeSummary.fatalDealBreakers.length > 0) {
      console.log(`  STOP FLAGS    : ${r.beforeSummary.fatalDealBreakers.join(" ; ")}`);
    }
    console.log(
      `  AFTER         : ${r.afterSummary.directive} | Net/mo=${r.afterSummary.monthlyNet} | LTV:CAC=${r.afterSummary.ltvToCac}x | LER=${r.afterSummary.ler ?? "N/A"}x | BaseYrs=${r.afterSummary.yearsSurvivedBase} | 5YrProb=${r.afterSummary.survive5YrPct}%`
    );
    console.log(`  #1 LEVER      : ${r.afterSummary.topGrowthLever}`);
    console.log(`  MOAT (7 Powers): ${r.afterSummary.moatRisk}\n`);
  }
}
