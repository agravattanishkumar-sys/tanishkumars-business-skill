#!/usr/bin/env node
/**
 * Historical Post-Mortem & Survivor Calibration Harness.
 * Evaluates 8 real-world benchmarked scenarios (4 documented failure cases vs.
 * 4 verified survivor cases) to measure True-Kill Catch Rate and False-Positive Prevention.
 *
 * Usage:
 *   node scripts/benchmark_accuracy.mjs
 *   node scripts/benchmark_accuracy.mjs --json
 */
import { evaluateViability } from "./viability_math.mjs";
import { backtestStrategies } from "./strategy_backtest.mjs";

const CALIBRATION_CASES = [
  {
    id: "fail-thin-d2c-cod",
    label: "Thin-Margin D2C Cold Brew on Paid Meta Ads + High RTO",
    expectedGroup: "FAILURE",
    allowedVerdicts: ["KILL"],
    input: {
      archetype: "d2c",
      region: "india",
      price: 450,
      platformFee: 0.25,
      refundRate: 0.24,
      directCost: 220,
      fixedMonthly: 45000,
      cac: 520,
      organicShare: 0.1,
      repeat: 1.4,
      capital: 300000,
      targetMonthlyUnits: 300,
      proofLevel: "guessed",
    },
  },
  {
    id: "fail-overleveraged-cafe",
    label: "Over-Leveraged Mall Cafe (High EMI + 6-Mo Fit-Out Wait)",
    expectedGroup: "FAILURE",
    allowedVerdicts: ["KILL", "PIVOT"],
    input: {
      archetype: "local",
      region: "india",
      price: 220,
      directCost: 90,
      fixedMonthly: 180000,
      ownerDraw: 40000,
      cac: 120,
      repeat: 3,
      capital: 400000,
      loanAmount: 1500000,
      loanApr: 15,
      loanTermMonths: 36,
      upfrontCapex: 1200000,
      prelaunchMonths: 4,
      targetMonthlyUnits: 1200,
      proofLevel: "guessed",
    },
  },
  {
    id: "fail-leaky-marketplace",
    label: "Subsidized Hyper-Local Errand Marketplace (Zero Retention + Disintermediation)",
    expectedGroup: "FAILURE",
    allowedVerdicts: ["KILL"],
    input: {
      archetype: "marketplace",
      region: "us_canada",
      price: 40,
      takeRate: 0.12,
      refundRate: 0.08,
      directCost: 3,
      fixedMonthly: 6000,
      cac: 35,
      organicShare: 0.1,
      repeat: 1.5,
      capital: 25000,
      targetMonthlyUnits: 400,
      proofLevel: "guessed",
    },
  },
  {
    id: "fail-single-client-agency",
    label: "1-Client Concentrated Agency With Net-60 Delay & Low Runway",
    expectedGroup: "FAILURE",
    allowedVerdicts: ["KILL", "PIVOT"],
    input: {
      archetype: "agency",
      region: "us_canada",
      price: 2500,
      directCost: 1100,
      fixedMonthly: 9000,
      monthlyLabor: 5000,
      cac: 1200,
      monthlyChurn: 0.18,
      capital: 8000,
      receivableDays: 60,
      topCustomerPct: 65,
      targetMonthlyUnits: 5,
      proofLevel: "interviewed",
    },
  },
  {
    id: "pass-b2b-compliance-saas",
    label: "Bootstrapped B2B Compliance SaaS (Paying Customers, 5% Churn)",
    expectedGroup: "SURVIVOR",
    allowedVerdicts: ["GO_ELIGIBLE"],
    input: {
      archetype: "saas",
      region: "us_canada",
      price: 79,
      directCost: 6,
      fixedMonthly: 1800,
      cac: 150,
      organicShare: 0.35,
      monthlyChurn: 0.05,
      capital: 25000,
      targetMonthlyUnits: 60,
      proofLevel: "paying",
    },
  },
  {
    id: "pass-prepaid-d2c-bundles",
    label: "Prepaid Consumable D2C 3-Pack Bundle (Organic + Low RTO)",
    expectedGroup: "SURVIVOR",
    allowedVerdicts: ["GO_ELIGIBLE"],
    input: {
      archetype: "d2c",
      region: "us_canada",
      price: 96,
      refundRate: 0.03,
      directCost: 24,
      fixedMonthly: 2200,
      cac: 35,
      organicShare: 0.35,
      repeat: 3.5,
      capital: 35000,
      taxRate: 0.21,
      targetMonthlyUnits: 200,
      proofLevel: "paying",
    },
  },
  {
    id: "pass-side-street-office-kitchen",
    label: "Lean Side-Street Office Lunch Kitchen (Direct B2B Accounts)",
    expectedGroup: "SURVIVOR",
    allowedVerdicts: ["GO_ELIGIBLE"],
    input: {
      archetype: "local",
      region: "india",
      price: 220,
      platformFee: 0.05,
      refundRate: 0.01,
      directCost: 70,
      fixedMonthly: 75000,
      ownerDraw: 30000,
      cac: 60,
      organicShare: 0.5,
      repeat: 6,
      capital: 900000,
      upfrontCapex: 200000,
      taxRate: 0.25,
      targetMonthlyUnits: 1400,
      proofLevel: "paying",
    },
  },
  {
    id: "pass-productized-b2b-agency",
    label: "Productized B2B Design/Automation Retainer (Upfront Monthly Billing)",
    expectedGroup: "SURVIVOR",
    allowedVerdicts: ["GO_ELIGIBLE"],
    input: {
      archetype: "agency",
      region: "us_canada",
      price: 3000,
      directCost: 800,
      fixedMonthly: 4500,
      monthlyLabor: 3000,
      cac: 900,
      organicShare: 0.45,
      monthlyChurn: 0.08,
      capital: 40000,
      receivableDays: 0,
      taxRate: 0.21,
      targetMonthlyUnits: 8,
      proofLevel: "paying",
    },
  },
];

export function runCalibrationBenchmark() {
  const results = CALIBRATION_CASES.map((c) => {
    const res = evaluateViability(c.input);
    const strat = backtestStrategies(c.input);
    const verdict = res.guardrails.recommendedDirectiveCap;
    const passed = c.allowedVerdicts.includes(verdict);
    return {
      id: c.id,
      expectedGroup: c.expectedGroup,
      verdict,
      passed,
      burnMultiple: res.vcEfficiencyMetrics.burnMultiple,
      expectedValueYr5: res.referenceClassAndEv.expectedValueYear5Cash,
      booksApplied: strat.fiftyBooksInsights.totalCanonicalBooksApplied,
    };
  });

  const failures = results.filter((r) => r.expectedGroup === "FAILURE");
  const survivors = results.filter((r) => r.expectedGroup === "SURVIVOR");
  const failureCatchPct = Math.round(
    (failures.filter((r) => r.passed).length / Math.max(1, failures.length)) * 100
  );
  const survivorAccuracyPct = Math.round(
    (survivors.filter((r) => r.passed).length / Math.max(1, survivors.length)) * 100
  );
  const overallAccuracyPct = Math.round(
    (results.filter((r) => r.passed).length / Math.max(1, results.length)) * 100
  );

  return {
    totalCases: results.length,
    failureCatchPct,
    survivorAccuracyPct,
    overallAccuracyPct,
    passedThreshold: overallAccuracyPct === 100,
    results,
  };
}

const isMain =
  Boolean(process.argv[1]) &&
  (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` ||
    process.argv[1].endsWith("benchmark_accuracy.mjs"));

if (isMain) {
  const out = runCalibrationBenchmark();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(out, null, 2));
  } else {
    console.log(
      `Calibration Accuracy: ${out.overallAccuracyPct}% (${out.totalCases} cases | Failure Catch: ${out.failureCatchPct}% | Survivor Accuracy: ${out.survivorAccuracyPct}%)`
    );
    console.table(out.results);
  }
  if (!out.passedThreshold) process.exit(1);
}
