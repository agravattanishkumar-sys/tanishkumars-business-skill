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
  {
    id: "fail-micro-saas-high-churn",
    label: "Low-Price Consumer Utility SaaS With 18% Monthly Churn & High CAC",
    expectedGroup: "FAILURE",
    allowedVerdicts: ["KILL"],
    input: {
      archetype: "saas",
      region: "us_canada",
      price: 9,
      directCost: 2,
      fixedMonthly: 2500,
      cac: 85,
      organicShare: 0.1,
      monthlyChurn: 0.18,
      capital: 12000,
      targetMonthlyUnits: 300,
      proofLevel: "guessed",
    },
  },
  {
    id: "fail-bloated-agency-overhead",
    label: "Custom Dev Agency With High Payroll Fixed Burn & Net-90 Payment Delay",
    expectedGroup: "FAILURE",
    allowedVerdicts: ["KILL", "PIVOT"],
    input: {
      archetype: "agency",
      region: "uk_eu",
      price: 4000,
      directCost: 2200,
      fixedMonthly: 18000,
      monthlyLabor: 15000,
      cac: 2500,
      monthlyChurn: 0.15,
      capital: 20000,
      receivableDays: 90,
      targetMonthlyUnits: 7,
      proofLevel: "interviewed",
    },
  },
  {
    id: "fail-low-rpm-content-ads",
    label: "Paid-Ad Driven Creator Newsletter With Thin Sponsorship Margin",
    expectedGroup: "FAILURE",
    allowedVerdicts: ["KILL"],
    input: {
      archetype: "content",
      region: "india",
      price: 99,
      directCost: 50,
      fixedMonthly: 35000,
      cac: 320,
      organicShare: 0.15,
      monthlyChurn: 0.22,
      capital: 120000,
      targetMonthlyUnits: 250,
      proofLevel: "guessed",
    },
  },
  {
    id: "fail-weather-dependent-stall",
    label: "Seasonal Resort Kiosk Collapsing During Monsoon/Off-Season",
    expectedGroup: "FAILURE",
    allowedVerdicts: ["KILL", "PIVOT"],
    input: {
      archetype: "local",
      region: "sea",
      price: 12,
      directCost: 5,
      fixedMonthly: 3500,
      cac: 4,
      repeat: 2.5,
      capital: 8000,
      weatherSensitivity: "high",
      targetMonthlyUnits: 600,
      proofLevel: "guessed",
    },
  },
  {
    id: "fail-single-supplier-unvested",
    label: "50/50 Unvested Startup Reliant On Single API Vendor + Thin Runway",
    expectedGroup: "FAILURE",
    allowedVerdicts: ["KILL", "PIVOT"],
    input: {
      archetype: "saas",
      region: "us_canada",
      price: 49,
      directCost: 18,
      fixedMonthly: 6000,
      cac: 110,
      monthlyChurn: 0.08,
      capital: 15000,
      cofounders: 2,
      cofounderEqualSplit: true,
      cofounderVesting: false,
      singleSupplierRisk: true,
      targetMonthlyUnits: 120,
      proofLevel: "interviewed",
    },
  },
  {
    id: "fail-lossmaking-unit-ecommerce",
    label: "Underpriced Dropship Gadget (Price < COGS + Platform Cut + Refunds)",
    expectedGroup: "FAILURE",
    allowedVerdicts: ["KILL"],
    input: {
      archetype: "d2c",
      region: "latam",
      price: 30,
      platformFee: 0.2,
      refundRate: 0.15,
      directCost: 22,
      fixedMonthly: 1200,
      cac: 18,
      repeat: 1.3,
      capital: 6000,
      targetMonthlyUnits: 200,
      proofLevel: "guessed",
    },
  },
  {
    id: "pass-vertical-b2b-marketplace",
    label: "Curated B2B Industrial Spare-Parts Marketplace (18% Take Rate)",
    expectedGroup: "SURVIVOR",
    allowedVerdicts: ["GO_ELIGIBLE"],
    input: {
      archetype: "marketplace",
      region: "us_canada",
      price: 500,
      takeRate: 0.18,
      refundRate: 0.02,
      directCost: 8,
      fixedMonthly: 2500,
      cac: 90,
      organicShare: 0.4,
      repeat: 5,
      capital: 45000,
      taxRate: 0.21,
      targetMonthlyUnits: 150,
      proofLevel: "paying",
    },
  },
  {
    id: "pass-b2b-newsletter-templates",
    label: "Niche FinOps B2B Membership & Playbook Library (High Organic Share)",
    expectedGroup: "SURVIVOR",
    allowedVerdicts: ["GO_ELIGIBLE"],
    input: {
      archetype: "content",
      region: "us_canada",
      price: 99,
      directCost: 5,
      fixedMonthly: 1200,
      cac: 80,
      organicShare: 0.6,
      monthlyChurn: 0.06,
      capital: 20000,
      taxRate: 0.21,
      targetMonthlyUnits: 90,
      proofLevel: "paying",
    },
  },
  {
    id: "pass-uk-vat-budgeted-saas",
    label: "UK B2B Logistics SaaS With VAT & Corp Tax Budgeted",
    expectedGroup: "SURVIVOR",
    allowedVerdicts: ["GO_ELIGIBLE"],
    input: {
      archetype: "saas",
      region: "uk_eu",
      price: 120,
      directCost: 10,
      fixedMonthly: 2800,
      cac: 220,
      organicShare: 0.35,
      monthlyChurn: 0.04,
      capital: 35000,
      taxRate: 0.19,
      targetMonthlyUnits: 75,
      proofLevel: "paying",
    },
  },
  {
    id: "pass-sea-export-agency",
    label: "SEA Lean Remote QA & Automation Agency Serving Global Clients",
    expectedGroup: "SURVIVOR",
    allowedVerdicts: ["GO_ELIGIBLE"],
    input: {
      archetype: "agency",
      region: "sea",
      price: 2500,
      directCost: 600,
      fixedMonthly: 3500,
      monthlyLabor: 2500,
      cac: 700,
      organicShare: 0.5,
      monthlyChurn: 0.07,
      capital: 30000,
      receivableDays: 7,
      taxRate: 0.17,
      targetMonthlyUnits: 8,
      proofLevel: "paying",
    },
  },
  {
    id: "pass-mena-vat-cloud-ops",
    label: "UAE B2B Cloud-Ops Retainer (VAT-Ready, Upfront Billing)",
    expectedGroup: "SURVIVOR",
    allowedVerdicts: ["GO_ELIGIBLE"],
    input: {
      archetype: "agency",
      region: "mena",
      price: 4500,
      directCost: 1200,
      fixedMonthly: 8000,
      monthlyLabor: 6000,
      cac: 1100,
      organicShare: 0.45,
      monthlyChurn: 0.06,
      capital: 85000,
      receivableDays: 10,
      taxRate: 0.09,
      targetMonthlyUnits: 10,
      proofLevel: "paying",
    },
  },
  {
    id: "pass-latam-prepaid-coffee-sub",
    label: "LATAM Prepaid Specialty Coffee Subscription (Direct Fulfilled)",
    expectedGroup: "SURVIVOR",
    allowedVerdicts: ["GO_ELIGIBLE"],
    input: {
      archetype: "d2c",
      region: "latam",
      price: 65,
      refundRate: 0.02,
      directCost: 18,
      fixedMonthly: 1800,
      cac: 32,
      organicShare: 0.4,
      monthlyChurn: 0.07,
      capital: 22000,
      taxRate: 0.2,
      targetMonthlyUnits: 180,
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
