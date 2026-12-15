#!/usr/bin/env node
/**
 * Zero-dependency unit economics, stress-testing & survival math helper for business-validator.
 *
 * Usage:
 *   node scripts/viability_math.mjs --price 49 --direct-cost 15 --fixed-monthly 2000 --cac 30 --repeat 3 --capital 10000
 *   node scripts/viability_math.mjs --price 29 --direct-cost 4 --fixed-monthly 1500 --cac 60 --monthly-churn 0.08 --capital 12000
 *   node scripts/viability_math.mjs --price 100 --take-rate 0.15 --direct-cost 2 --fixed-monthly 2000 --cac 25 --repeat 6 --capital 15000
 *   node scripts/viability_math.mjs --self-test
 */

const VALID_FLAGS = new Set([
  "price",
  "take-rate",
  "refund-rate",
  "direct-cost",
  "fixed-monthly",
  "cac",
  "repeat",
  "monthly-churn",
  "capital",
  "target-monthly-units",
  "self-test",
  "help",
]);

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith("--")) {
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
  return n;
}

function round(n, decimals = 2) {
  if (n === null || n === undefined) return null;
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

function computeCase({
  price,
  takeRate,
  refundRate,
  directCost,
  fixedMonthly,
  cac,
  monthlyChurn,
  repeatPurchases,
  capital,
  targetMonthlyUnits,
}) {
  const realizedRevenue = price * takeRate * (1 - refundRate);
  const contributionMargin = realizedRevenue - directCost;
  const contributionMarginPct =
    realizedRevenue > 0 ? (contributionMargin / realizedRevenue) * 100 : 0;
  const firstOrderNet = contributionMargin - cac;

  const breakEvenUnitsPerMonth =
    contributionMargin > 0 && fixedMonthly > 0
      ? Math.ceil(fixedMonthly / contributionMargin)
      : fixedMonthly === 0 && contributionMargin > 0
        ? 0
        : null;

  const expectedPeriods =
    monthlyChurn > 0 ? 1 / monthlyChurn : repeatPurchases;

  const ltv = contributionMargin * expectedPeriods;
  const ltvToCac = cac > 0 ? ltv / cac : null;
  const cacPaybackPeriods =
    cac > 0 && contributionMargin > 0 ? cac / contributionMargin : null;

  const maxAllowableCacFor3xLtv = ltv > 0 ? ltv / 3 : 0;
  const maxAllowableCacFirstOrder = Math.max(0, contributionMargin);

  const zeroRevenueRunwayMonths =
    fixedMonthly > 0 ? capital / fixedMonthly : null;

  let monthlyNetAtTarget = null;
  let runwayMonthsAtTarget = null;
  if (targetMonthlyUnits > 0) {
    // Assumes steady-state customer acquisition proportional to target units / expectedPeriods
    const newCustomersPerMonth = targetMonthlyUnits / expectedPeriods;
    monthlyNetAtTarget =
      targetMonthlyUnits * contributionMargin -
      newCustomersPerMonth * cac -
      fixedMonthly;
    if (monthlyNetAtTarget < 0) {
      runwayMonthsAtTarget = capital > 0 ? capital / Math.abs(monthlyNetAtTarget) : 0;
    }
  }

  return {
    realizedRevenuePerUnit: round(realizedRevenue, 2),
    contributionMargin: round(contributionMargin, 2),
    contributionMarginPct: round(contributionMarginPct, 1),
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

export function evaluateViability(input) {
  const price = toNum(input.price);
  const takeRate = toNum(input.takeRate, 1);
  const refundRate = toNum(input.refundRate, 0);
  const directCost = toNum(input.directCost, 0);
  const fixedMonthly = toNum(input.fixedMonthly, 0);
  const cac = toNum(input.cac, 0);
  const monthlyChurn = toNum(input.monthlyChurn, 0);
  const repeatPurchases = toNum(input.repeat, 1);
  const capital = toNum(input.capital, 0);
  const targetMonthlyUnits = toNum(input.targetMonthlyUnits, 0);

  if (price <= 0) {
    throw new Error("--price must be greater than 0");
  }
  if (takeRate <= 0 || takeRate > 1) {
    throw new Error("--take-rate must be between 0 (exclusive) and 1 (inclusive)");
  }
  if (refundRate < 0 || refundRate >= 1) {
    throw new Error("--refund-rate must be between 0 (inclusive) and 1 (exclusive)");
  }
  if (
    directCost < 0 ||
    fixedMonthly < 0 ||
    cac < 0 ||
    capital < 0 ||
    targetMonthlyUnits < 0
  ) {
    throw new Error("Costs, CAC, capital, and target volume cannot be negative");
  }
  if (monthlyChurn < 0 || monthlyChurn > 1) {
    throw new Error("--monthly-churn must be between 0 and 1 (e.g. 0.08 for 8%)");
  }
  if (repeatPurchases <= 0) {
    throw new Error("--repeat must be greater than 0");
  }

  const metrics = computeCase({
    price,
    takeRate,
    refundRate,
    directCost,
    fixedMonthly,
    cac,
    monthlyChurn,
    repeatPurchases,
    capital,
    targetMonthlyUnits,
  });

  // Stress-test scenarios (real-world friction)
  const stressChurn =
    monthlyChurn > 0 ? Math.min(1, monthlyChurn * 1.33) : 0;
  const stressRepeat =
    monthlyChurn > 0 ? repeatPurchases : Math.max(1, repeatPurchases * 0.75);

  const stressCase = computeCase({
    price,
    takeRate,
    refundRate,
    directCost: directCost * 1.15,
    fixedMonthly,
    cac: cac * 1.5,
    monthlyChurn: stressChurn,
    repeatPurchases: stressRepeat,
    capital,
    targetMonthlyUnits,
  });

  const severeChurn =
    monthlyChurn > 0 ? Math.min(1, monthlyChurn * 1.5) : 0;
  const severeRepeat =
    monthlyChurn > 0 ? repeatPurchases : Math.max(1, repeatPurchases * 0.65);

  const severeCase = computeCase({
    price: price * 0.9,
    takeRate,
    refundRate,
    directCost: directCost * 1.2,
    fixedMonthly,
    cac: cac * 2,
    monthlyChurn: severeChurn,
    repeatPurchases: severeRepeat,
    capital,
    targetMonthlyUnits,
  });

  const warnings = [];
  if (metrics.contributionMargin <= 0) {
    warnings.push(
      "NEGATIVE_OR_ZERO_CONTRIBUTION_MARGIN: Every sale loses or makes $0 before fixed costs and CAC."
    );
  }
  if (
    cac > 0 &&
    metrics.firstOrderNetAfterCac < 0 &&
    monthlyChurn === 0 &&
    repeatPurchases <= 1
  ) {
    warnings.push(
      "FIRST_ORDER_LOSS_NO_REPEAT: CAC exceeds margin on a one-time purchase."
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
      "SHORT_RUNWAY: Capital covers fewer than 6 months of fixed burn at zero revenue."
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

  return {
    inputs: {
      price,
      takeRate,
      refundRate,
      directCost,
      fixedMonthly,
      cac,
      monthlyChurn: monthlyChurn || null,
      repeatPurchases: monthlyChurn > 0 ? null : repeatPurchases,
      capital,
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
  --take-rate <0..1>            Platform take-rate for marketplaces (default 1)
  --refund-rate <0..1>          Expected refund/return rate (default 0)
  --direct-cost <num>           Direct cost per unit / month (COGS, shipping, fees, API)
  --fixed-monthly <num>         Monthly fixed overhead (rent, tools, salaries)
  --cac <num>                   Customer acquisition cost per customer
  --repeat <num>                Expected total purchases per customer (non-subscription, default 1)
  --monthly-churn <0..1>        Monthly churn rate as decimal, e.g. 0.08 for 8%
  --capital <num>               Starting cash / runway budget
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
      takeRate: args["take-rate"] ?? 1,
      refundRate: args["refund-rate"] ?? 0,
      directCost: args["direct-cost"] ?? 0,
      fixedMonthly: args["fixed-monthly"] ?? 0,
      cac: args.cac ?? 0,
      monthlyChurn: args["monthly-churn"] ?? 0,
      repeat: args.repeat ?? 1,
      capital: args.capital ?? 0,
      targetMonthlyUnits: args["target-monthly-units"] ?? 0,
    });
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error(`Error: ${err.message}\n`);
    printHelp();
    process.exit(1);
  }
}
