#!/usr/bin/env node
/**
 * Zero-dependency unit economics, stress-testing & survival math helper for business-validator.
 *
 * Usage:
 *   node scripts/viability_math.mjs --price 49 --direct-cost 15 --fixed-monthly 2000 --cac 30 --repeat 3 --capital 10000
 *   node scripts/viability_math.mjs --price 29 --direct-cost 4 --fixed-monthly 1500 --cac 60 --monthly-churn 0.08 --capital 12000
 *   node scripts/viability_math.mjs --price 16 --platform-fee 0.25 --refund-rate 0.03 --direct-cost 5.6 --fixed-monthly 4200 --cac 8 --organic-share 0.25 --repeat 3 --capital 15000 --upfront-capex 5000 --target-monthly-units 900
 *   node scripts/viability_math.mjs --self-test
 */

const VALID_FLAGS = new Set([
  "price",
  "discount-rate",
  "take-rate",
  "platform-fee",
  "refund-rate",
  "direct-cost",
  "fixed-monthly",
  "cac",
  "organic-share",
  "repeat",
  "monthly-churn",
  "capital",
  "upfront-capex",
  "target-monthly-units",
  "self-test",
  "help",
]);

function parseArgs(argv) {
  if (!Array.isArray(argv) || argv.length > 40) {
    throw new Error("Invalid or excessive CLI arguments");
  }
  const args = Object.create(null);
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (typeof token !== "string" || !token.startsWith("--")) {
      throw new Error(`Unexpected positional argument: ${token}`);
    }
    const eqIndex = token.indexOf("=");
    if (eqIndex !== -1) {
      const key = token.slice(2, eqIndex);
      if (!VALID_FLAGS.has(key)) {
        throw new Error(`Unknown option: --${key}`);
      }
      args[key] = token.slice(eqIndex + 1);
      continue;
    }
    const key = token.slice(2);
    if (!VALID_FLAGS.has(key)) {
      throw new Error(`Unknown option: --${key}`);
    }
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      args[key] = true;
    } else {
      args[key] = next;
      i += 1;
    }
  }
  return args;
}

function toNum(val, fallback = 0) {
  if (val === undefined || val === null) return fallback;
  if (typeof val === "boolean" || (typeof val === "string" && val.trim() === "")) {
    throw new Error(`Missing or invalid numeric value: ${val}`);
  }
  const n = Number(val);
  if (Number.isNaN(n) || !Number.isFinite(n)) {
    throw new Error(`Invalid numeric value: ${val}`);
  }
  if (Math.abs(n) > 1e12) {
    throw new Error(`Numeric value out of supported bounds: ${val}`);
  }
  return n;
}

function round(n, decimals = 2) {
  if (n === null || n === undefined) return null;
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

function computeCase({
  price,
  discountRate,
  takeRate,
  platformFee,
  refundRate,
  directCost,
  fixedMonthly,
  cac,
  organicShare,
  monthlyChurn,
  repeatPurchases,
  workingCapital,
  targetMonthlyUnits,
}) {
  const realizedRevenue =
    price *
    (1 - discountRate) *
    takeRate *
    (1 - platformFee) *
    (1 - refundRate);
  const contributionMargin = realizedRevenue - directCost;
  const contributionMarginPct =
    realizedRevenue > 0 ? (contributionMargin / realizedRevenue) * 100 : 0;

  const blendedCac = cac * (1 - organicShare);
  const firstOrderNet = contributionMargin - blendedCac;

  const breakEvenUnitsPerMonth =
    contributionMargin > 0 && fixedMonthly > 0
      ? Math.ceil(fixedMonthly / contributionMargin)
      : fixedMonthly === 0 && contributionMargin > 0
        ? 0
        : null;

  const expectedPeriods =
    monthlyChurn > 0 ? 1 / monthlyChurn : repeatPurchases;

  const ltv = contributionMargin * expectedPeriods;
  const ltvToCac = blendedCac > 0 ? ltv / blendedCac : null;
  const cacPaybackPeriods =
    blendedCac > 0 && contributionMargin > 0
      ? blendedCac / contributionMargin
      : null;

  const maxAllowableCacFor3xLtv = ltv > 0 ? ltv / 3 : 0;
  const maxAllowableCacFirstOrder = Math.max(0, contributionMargin);

  const zeroRevenueRunwayMonths =
    fixedMonthly > 0 ? workingCapital / fixedMonthly : null;

  let monthlyNetAtTarget = null;
  let runwayMonthsAtTarget = null;
  if (targetMonthlyUnits > 0) {
    const newCustomersPerMonth = targetMonthlyUnits / expectedPeriods;
    monthlyNetAtTarget =
      targetMonthlyUnits * contributionMargin -
      newCustomersPerMonth * blendedCac -
      fixedMonthly;
    if (monthlyNetAtTarget < 0) {
      runwayMonthsAtTarget =
        workingCapital > 0 ? workingCapital / Math.abs(monthlyNetAtTarget) : 0;
    }
  }

  return {
    realizedRevenuePerUnit: round(realizedRevenue, 2),
    contributionMargin: round(contributionMargin, 2),
    contributionMarginPct: round(contributionMarginPct, 1),
    blendedCac: round(blendedCac, 2),
    firstOrderNetAfterCac: round(firstOrderNet, 2),
    breakEvenUnitsPerMonth,
    expectedCustomerPeriods: round(expectedPeriods, 2),
    ltv: round(ltv, 2),
    ltvToCac: round(ltvToCac, 2),
    cacPaybackPeriods: round(cacPaybackPeriods, 2),
    maxAllowableCacFor3xLtv: round(maxAllowableCacFor3xLtv, 2),
    maxAllowableCacFirstOrder: round(maxAllowableCacFirstOrder, 2),
    zeroRevenueRunwayMonths: round(zeroRevenueRunwayMonths, 1),
    monthlyNetAtTarget: round(monthlyNetAtTarget, 2),
    runwayMonthsAtTarget: round(runwayMonthsAtTarget, 1),
  };
}

function simulateCashflow12Months({
  targetMonthlyUnits,
  contributionMargin,
  blendedCac,
  expectedPeriods,
  fixedMonthly,
  workingCapital,
}) {
  if (targetMonthlyUnits <= 0) return null;

  const rampWeights = [0.4, 0.7];
  const retentionRate = Math.max(0, 1 - 1 / expectedPeriods);

  let cash = workingCapital;
  let prevUnits = 0;
  let lowestCashBalance = workingCapital;
  let lowestCashMonth = 0;
  let firstPositiveNetMonth = null;
  let runsOutOfCashMonth = cash < 0 ? 0 : null;
  const monthly = [];

  for (let month = 1; month <= 12; month += 1) {
    const ramp = rampWeights[month - 1] ?? 1;
    const units = targetMonthlyUnits * ramp;
    const retainedUnits = prevUnits * retentionRate;
    const newCustomers = Math.max(0, units - retainedUnits);
    const netCashflow =
      units * contributionMargin - newCustomers * blendedCac - fixedMonthly;
    cash += netCashflow;

    if (netCashflow > 0 && firstPositiveNetMonth === null) {
      firstPositiveNetMonth = month;
    }
    if (cash < lowestCashBalance) {
      lowestCashBalance = cash;
      lowestCashMonth = month;
    }
    if (cash < 0 && runsOutOfCashMonth === null) {
      runsOutOfCashMonth = month;
    }

    monthly.push({
      month,
      units: round(units, 1),
      newCustomers: round(newCustomers, 1),
      netCashflow: round(netCashflow, 2),
      endingCash: round(cash, 2),
    });
    prevUnits = units;
  }

  return {
    assumptions: "3-month launch ramp (40% -> 70% -> 100% of targetMonthlyUnits)",
    startingWorkingCapital: round(workingCapital, 2),
    lowestCashBalance: round(lowestCashBalance, 2),
    lowestCashMonth,
    endingCashMonth12: round(cash, 2),
    firstPositiveNetMonth,
    runsOutOfCashMonth,
    monthly,
  };
}

export function evaluateViability(input) {
  const price = toNum(input.price);
  const discountRate = toNum(input.discountRate, 0);
  const takeRate = toNum(input.takeRate, 1);
  const platformFee = toNum(input.platformFee, 0);
  const refundRate = toNum(input.refundRate, 0);
  const directCost = toNum(input.directCost, 0);
  const fixedMonthly = toNum(input.fixedMonthly, 0);
  const cac = toNum(input.cac, 0);
  const organicShare = toNum(input.organicShare, 0);
  const monthlyChurn = toNum(input.monthlyChurn, 0);
  const repeatPurchases = toNum(input.repeat, 1);
  const capital = toNum(input.capital, 0);
  const upfrontCapex = toNum(input.upfrontCapex, 0);
  const targetMonthlyUnits = toNum(input.targetMonthlyUnits, 0);

  if (price <= 0) {
    throw new Error("--price must be greater than 0");
  }
  if (discountRate < 0 || discountRate >= 1) {
    throw new Error("--discount-rate must be between 0 (inclusive) and 1 (exclusive)");
  }
  if (takeRate <= 0 || takeRate > 1) {
    throw new Error("--take-rate must be between 0 (exclusive) and 1 (inclusive)");
  }
  if (platformFee < 0 || platformFee >= 1) {
    throw new Error("--platform-fee must be between 0 (inclusive) and 1 (exclusive)");
  }
  if (refundRate < 0 || refundRate >= 1) {
    throw new Error("--refund-rate must be between 0 (inclusive) and 1 (exclusive)");
  }
  if (organicShare < 0 || organicShare > 1) {
    throw new Error("--organic-share must be between 0 and 1");
  }
  if (
    directCost < 0 ||
    fixedMonthly < 0 ||
    cac < 0 ||
    capital < 0 ||
    upfrontCapex < 0 ||
    targetMonthlyUnits < 0
  ) {
    throw new Error("Costs, CAC, capital, capex, and target volume cannot be negative");
  }
  if (monthlyChurn < 0 || monthlyChurn > 1) {
    throw new Error("--monthly-churn must be between 0 and 1 (e.g. 0.08 for 8%)");
  }
  if (repeatPurchases <= 0) {
    throw new Error("--repeat must be greater than 0");
  }

  const workingCapital = Math.max(0, capital - upfrontCapex);

  const metrics = computeCase({
    price,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    directCost,
    fixedMonthly,
    cac,
    organicShare,
    monthlyChurn,
    repeatPurchases,
    workingCapital,
    targetMonthlyUnits,
  });

  const stressChurn =
    monthlyChurn > 0 ? Math.min(1, monthlyChurn * 1.33) : 0;
  const stressRepeat =
    monthlyChurn > 0 ? repeatPurchases : Math.max(1, repeatPurchases * 0.75);

  const stressCase = computeCase({
    price,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    directCost: directCost * 1.15,
    fixedMonthly,
    cac: cac * 1.5,
    organicShare,
    monthlyChurn: stressChurn,
    repeatPurchases: stressRepeat,
    workingCapital,
    targetMonthlyUnits,
  });

  const severeChurn =
    monthlyChurn > 0 ? Math.min(1, monthlyChurn * 1.5) : 0;
  const severeRepeat =
    monthlyChurn > 0 ? repeatPurchases : Math.max(1, repeatPurchases * 0.65);

  const severeCase = computeCase({
    price: price * 0.9,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    directCost: directCost * 1.2,
    fixedMonthly,
    cac: cac * 2,
    organicShare,
    monthlyChurn: severeChurn,
    repeatPurchases: severeRepeat,
    workingCapital,
    targetMonthlyUnits,
  });

  const pricePlus20Pct = computeCase({
    price: price * 1.2,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    directCost,
    fixedMonthly,
    cac,
    organicShare,
    monthlyChurn,
    repeatPurchases,
    workingCapital,
    targetMonthlyUnits,
  });

  const priceMinus15Pct = computeCase({
    price: price * 0.85,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    directCost,
    fixedMonthly,
    cac,
    organicShare,
    monthlyChurn,
    repeatPurchases,
    workingCapital,
    targetMonthlyUnits,
  });

  const cacMinus30Pct = computeCase({
    price,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    directCost,
    fixedMonthly,
    cac: cac * 0.7,
    organicShare,
    monthlyChurn,
    repeatPurchases,
    workingCapital,
    targetMonthlyUnits,
  });

  const cashflow12Months = simulateCashflow12Months({
    targetMonthlyUnits,
    contributionMargin: metrics.contributionMargin,
    blendedCac: metrics.blendedCac,
    expectedPeriods: metrics.expectedCustomerPeriods,
    fixedMonthly,
    workingCapital,
  });

  const warnings = [];
  const fatalDealBreakers = [];

  if (upfrontCapex > capital) {
    fatalDealBreakers.push(
      "INSUFFICIENT_CAPITAL_FOR_CAPEX: Upfront capex/inventory exceeds total starting capital before Day 1."
    );
  }
  if (metrics.contributionMargin <= 0) {
    fatalDealBreakers.push(
      "NON_POSITIVE_CONTRIBUTION_MARGIN: Every sale loses or makes $0 before fixed costs and CAC."
    );
    warnings.push(
      "NEGATIVE_OR_ZERO_CONTRIBUTION_MARGIN: Every sale loses or makes $0 before fixed costs and CAC."
    );
  }
  if (
    metrics.blendedCac > 0 &&
    metrics.ltvToCac !== null &&
    metrics.ltvToCac < 1
  ) {
    fatalDealBreakers.push(
      "LTV_BELOW_CAC: Lifetime gross profit is lower than blended customer acquisition cost."
    );
  }
  if (
    metrics.runwayMonthsAtTarget !== null &&
    metrics.runwayMonthsAtTarget < 2
  ) {
    fatalDealBreakers.push(
      "IMMEDIATE_RUNWAY_COLLAPSE: Working capital burns out in under 2 months at target volume."
    );
  }

  if (
    metrics.blendedCac > 0 &&
    metrics.firstOrderNetAfterCac < 0 &&
    monthlyChurn === 0 &&
    repeatPurchases <= 1
  ) {
    warnings.push(
      "FIRST_ORDER_LOSS_NO_REPEAT: Blended CAC exceeds margin on a one-time purchase."
    );
  }
  if (metrics.ltvToCac !== null && metrics.ltvToCac < 3) {
    warnings.push(
      "LTV_CAC_BELOW_3: LTV:CAC is below 3.0x, leaving thin buffer for overhead and ad volatility."
    );
  }
  if (metrics.cacPaybackPeriods !== null && metrics.cacPaybackPeriods > 6) {
    warnings.push(
      "SLOW_CAC_PAYBACK: CAC payback exceeds 6 periods/months, creating working-capital strain."
    );
  }
  if (
    metrics.zeroRevenueRunwayMonths !== null &&
    metrics.zeroRevenueRunwayMonths < 6
  ) {
    warnings.push(
      "SHORT_RUNWAY: Working capital covers fewer than 6 months of fixed burn at zero revenue."
    );
  }
  if (
    stressCase.contributionMargin <= 0 ||
    (stressCase.ltvToCac !== null && stressCase.ltvToCac < 2)
  ) {
    warnings.push(
      "FRAGILE_UNDER_STRESS: Unit economics break when CAC rises 50%, costs rise 15%, and retention drops 25%."
    );
  }

  const recommendedDirectiveCap =
    fatalDealBreakers.length > 0
      ? "KILL"
      : warnings.length > 0
        ? "PIVOT"
        : "GO_ELIGIBLE";

  return {
    inputs: {
      price,
      discountRate,
      takeRate,
      platformFee,
      refundRate,
      directCost,
      fixedMonthly,
      cac,
      organicShare,
      monthlyChurn: monthlyChurn || null,
      repeatPurchases: monthlyChurn > 0 ? null : repeatPurchases,
      capital,
      upfrontCapex,
      workingCapital: round(workingCapital, 2),
      targetMonthlyUnits: targetMonthlyUnits || null,
    },
    metrics,
    scenarios: {
      stressCase: {
        assumptions: "CAC +50%, directCost +15%, retention/repeat -25%",
        ...stressCase,
      },
      severeCase: {
        assumptions: "CAC x2, price -10%, directCost +20%, retention/repeat -35%",
        ...severeCase,
      },
    },
    sensitivity: {
      pricePlus20Pct: {
        assumptions: "Price +20%, all else equal",
        ...pricePlus20Pct,
      },
      priceMinus15Pct: {
        assumptions: "Price -15%, all else equal",
        ...priceMinus15Pct,
      },
      cacMinus30Pct: {
        assumptions: "CAC -30% (higher organic/referral efficiency)",
        ...cacMinus30Pct,
      },
    },
    cashflow12Months,
    guardrails: {
      recommendedDirectiveCap,
      fatalDealBreakers,
    },
    warnings,
  };
}

function runSelfTest() {
  const res = evaluateViability({
    price: 50,
    directCost: 20,
    fixedMonthly: 3000,
    cac: 25,
    repeat: 4,
    capital: 12000,
  });
  if (res.metrics.contributionMargin !== 30) throw new Error("Expected margin 30");
  if (res.metrics.breakEvenUnitsPerMonth !== 100) throw new Error("Expected 100 break-even units");
  if (res.metrics.ltv !== 120) throw new Error("Expected LTV 120");
  if (res.metrics.maxAllowableCacFor3xLtv !== 40) throw new Error("Expected maxAllowableCacFor3xLtv 40");
  if (res.metrics.zeroRevenueRunwayMonths !== 4) throw new Error("Expected 4 months runway");
  if (res.guardrails.recommendedDirectiveCap !== "PIVOT") throw new Error("Expected PIVOT cap on 4mo runway");
  if (!res.scenarios.stressCase) throw new Error("Expected stressCase scenario");

  let threwOnBoolean = false;
  try {
    evaluateViability({ price: true });
  } catch {
    threwOnBoolean = true;
  }
  if (!threwOnBoolean) throw new Error("Expected boolean price to throw");

  console.log("Self-test passed:", JSON.stringify(res.metrics));
}

function printHelp() {
  console.log(`Usage: node scripts/viability_math.mjs [options]

Options:
  --price <num>                 Selling price or GMV per order/month (required)
  --discount-rate <0..1>        Average promotional discount rate (default 0)
  --take-rate <0..1>            Marketplace take-rate kept by platform (default 1)
  --platform-fee <0..1>         Third-party platform commission paid by seller (default 0)
  --refund-rate <0..1>          Expected refund/return rate (default 0)
  --direct-cost <num>           Direct cost per unit / month (COGS, shipping, fees, API)
  --fixed-monthly <num>         Monthly fixed overhead (rent, tools, salaries)
  --cac <num>                   Paid customer acquisition cost per customer
  --organic-share <0..1>        Share of customers acquired at $0 CAC (default 0)
  --repeat <num>                Expected total purchases per customer (non-subscription, default 1)
  --monthly-churn <0..1>        Monthly churn rate as decimal, e.g. 0.08 for 8%
  --capital <num>               Total starting cash budget
  --upfront-capex <num>         Upfront fit-out, equipment, or initial MOQ inventory (default 0)
  --target-monthly-units <num>  Optional monthly sales volume target to model burn/profit
  --self-test                   Run built-in verification test
  --help                        Show this help`);
}

const entryPath = process.argv[1];
const isMain =
  Boolean(entryPath) &&
  (import.meta.url === `file:///${entryPath.replace(/\\/g, "/")}` ||
    entryPath.endsWith("viability_math.mjs"));

if (isMain) {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}\n`);
    printHelp();
    process.exit(1);
  }
  if (args.help) {
    printHelp();
    process.exit(0);
  }
  if (args["self-test"]) {
    runSelfTest();
    process.exit(0);
  }
  try {
    const result = evaluateViability({
      price: args.price,
      discountRate: args["discount-rate"] ?? 0,
      takeRate: args["take-rate"] ?? 1,
      platformFee: args["platform-fee"] ?? 0,
      refundRate: args["refund-rate"] ?? 0,
      directCost: args["direct-cost"] ?? 0,
      fixedMonthly: args["fixed-monthly"] ?? 0,
      cac: args.cac ?? 0,
      organicShare: args["organic-share"] ?? 0,
      monthlyChurn: args["monthly-churn"] ?? 0,
      repeat: args.repeat ?? 1,
      capital: args.capital ?? 0,
      upfrontCapex: args["upfront-capex"] ?? 0,
      targetMonthlyUnits: args["target-monthly-units"] ?? 0,
    });
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error(`Error: ${err.message}\n`);
    printHelp();
    process.exit(1);
  }
}
