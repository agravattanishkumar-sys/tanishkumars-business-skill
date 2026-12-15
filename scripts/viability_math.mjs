#!/usr/bin/env node
/**
 * Zero-dependency unit economics & survival math helper for business-validator.
 * Security: Pure computation only (no fs, network, child_process, or external deps).
 *
 * Usage:
 *   node scripts/viability_math.mjs --price 49 --direct-cost 15 --fixed-monthly 2000 --cac 30 --repeat 3 --capital 10000
 *   node scripts/viability_math.mjs --price 29 --direct-cost 4 --fixed-monthly 1500 --cac 60 --monthly-churn 0.08 --capital 12000
 *   node scripts/viability_math.mjs --self-test
 */

const VALUE_FLAGS = new Set([
  "price",
  "direct-cost",
  "fixed-monthly",
  "cac",
  "repeat",
  "monthly-churn",
  "capital",
]);

const BOOLEAN_FLAGS = new Set(["help", "self-test"]);

export function parseArgs(argv) {
  if (!Array.isArray(argv) || argv.length > 32) {
    throw new Error("Invalid or excessive CLI arguments");
  }
  const args = Object.create(null);
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (typeof token !== "string" || !token.startsWith("--")) {
      throw new Error(`Unexpected positional argument: ${token}`);
    }
    const key = token.slice(2);
    if (BOOLEAN_FLAGS.has(key)) {
      args[key] = true;
      continue;
    }
    if (!VALUE_FLAGS.has(key)) {
      throw new Error(`Unknown flag: --${key}`);
    }
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) {
      throw new Error(`Missing value for --${key}`);
    }
    args[key] = next;
    i += 1;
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

export function evaluateViability(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Input must be an object");
  }
  const price = toNum(input.price);
  const directCost = toNum(input.directCost);
  const fixedMonthly = toNum(input.fixedMonthly, 0);
  const cac = toNum(input.cac, 0);
  const monthlyChurn = toNum(input.monthlyChurn, 0);
  const repeatPurchases = toNum(input.repeat, 1);
  const capital = toNum(input.capital, 0);

  if (price <= 0) {
    throw new Error("--price must be greater than 0");
  }
  if (directCost < 0 || fixedMonthly < 0 || cac < 0 || capital < 0) {
    throw new Error("Costs, CAC, and capital cannot be negative");
  }
  if (monthlyChurn < 0 || monthlyChurn > 1) {
    throw new Error("--monthly-churn must be between 0 and 1 (e.g. 0.08 for 8%)");
  }
  if (repeatPurchases <= 0) {
    throw new Error("--repeat must be greater than 0");
  }

  const contributionMargin = price - directCost;
  const contributionMarginPct = (contributionMargin / price) * 100;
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

  const zeroRevenueRunwayMonths =
    fixedMonthly > 0 ? capital / fixedMonthly : null;

  const warnings = [];
  if (contributionMargin <= 0) {
    warnings.push("NEGATIVE_OR_ZERO_CONTRIBUTION_MARGIN: Every sale loses or makes $0 before fixed costs and CAC.");
  }
  if (cac > 0 && firstOrderNet < 0 && monthlyChurn === 0 && repeatPurchases <= 1) {
    warnings.push("FIRST_ORDER_LOSS_NO_REPEAT: CAC exceeds margin on a one-time purchase.");
  }
  if (ltvToCac !== null && ltvToCac < 3) {
    warnings.push("LTV_CAC_BELOW_3: LTV:CAC is below 3.0x, leaving thin buffer for overhead and ad volatility.");
  }
  if (cacPaybackPeriods !== null && cacPaybackPeriods > 6) {
    warnings.push("SLOW_CAC_PAYBACK: CAC payback exceeds 6 periods/months, creating working-capital strain.");
  }
  if (zeroRevenueRunwayMonths !== null && zeroRevenueRunwayMonths < 6) {
    warnings.push("SHORT_RUNWAY: Capital covers fewer than 6 months of fixed burn at zero revenue.");
  }

  return {
    inputs: {
      price,
      directCost,
      fixedMonthly,
      cac,
      monthlyChurn: monthlyChurn || null,
      repeatPurchases: monthlyChurn > 0 ? null : repeatPurchases,
      capital,
    },
    metrics: {
      contributionMargin: Number(contributionMargin.toFixed(2)),
      contributionMarginPct: Number(contributionMarginPct.toFixed(1)),
      firstOrderNetAfterCac: Number(firstOrderNet.toFixed(2)),
      breakEvenUnitsPerMonth,
      expectedCustomerPeriods: Number(expectedPeriods.toFixed(2)),
      ltv: Number(ltv.toFixed(2)),
      ltvToCac: ltvToCac !== null ? Number(ltvToCac.toFixed(2)) : null,
      cacPaybackPeriods:
        cacPaybackPeriods !== null ? Number(cacPaybackPeriods.toFixed(2)) : null,
      zeroRevenueRunwayMonths:
        zeroRevenueRunwayMonths !== null
          ? Number(zeroRevenueRunwayMonths.toFixed(1))
          : null,
    },
    warnings,
  };
}

function assertThrows(fn, label) {
  let threw = false;
  try {
    fn();
  } catch {
    threw = true;
  }
  if (!threw) {
    throw new Error(`Expected failure for: ${label}`);
  }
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
  if (res.metrics.zeroRevenueRunwayMonths !== 4) throw new Error("Expected 4 months runway");

  assertThrows(() => evaluateViability({ price: true }), "boolean price");
  assertThrows(() => evaluateViability({ price: 1e15 }), "oversized price");
  assertThrows(() => parseArgs(["--__proto__", "polluted"]), "prototype key");
  assertThrows(() => parseArgs(["--unknown", "123"]), "unknown flag");
  assertThrows(() => parseArgs(["positional"]), "positional argument");

  console.log("Self-test passed:", JSON.stringify(res.metrics));
}

function printHelp() {
  console.log(`Usage: node scripts/viability_math.mjs [options]

Options:
  --price <num>          Selling price per unit / month (required)
  --direct-cost <num>    Direct cost per unit / month (COGS, shipping, fees, API)
  --fixed-monthly <num>  Monthly fixed overhead (rent, tools, salaries)
  --cac <num>            Customer acquisition cost per customer
  --repeat <num>         Expected total purchases per customer (non-subscription, default 1)
  --monthly-churn <num>  Monthly churn rate as decimal, e.g. 0.08 for 8%
  --capital <num>        Starting cash / runway budget
  --self-test            Run built-in verification test
  --help                 Show this help`);
}

const entryPath = process.argv[1];
const isMain =
  Boolean(entryPath) &&
  (import.meta.url === `file:///${entryPath.replace(/\\/g, "/")}` ||
    entryPath.endsWith("viability_math.mjs"));

if (isMain) {
  try {
    const args = parseArgs(process.argv.slice(2));
    if (args.help) {
      printHelp();
      process.exit(0);
    }
    if (args["self-test"]) {
      runSelfTest();
      process.exit(0);
    }
    const result = evaluateViability({
      price: args.price,
      directCost: args["direct-cost"] ?? 0,
      fixedMonthly: args["fixed-monthly"] ?? 0,
      cac: args.cac ?? 0,
      monthlyChurn: args["monthly-churn"] ?? 0,
      repeat: args.repeat ?? 1,
      capital: args.capital ?? 0,
    });
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error(`Error: ${err.message}\n`);
    printHelp();
    process.exit(1);
  }
}
