#!/usr/bin/env node
/**
 * Post-Launch Forecast Ledger & Calibration Engine (--review mode).
 * Stores Day-0 baseline forecasts (opt-in JSON ledger) and compares real Month-N
 * actuals (units, revenue, CAC, churn, fixed burn) against predicted numbers to
 * compute forecast accuracy, detect optimism bias, and issue calibrated re-verdicts.
 *
 * Usage:
 *   node scripts/forecast_ledger.mjs --demo
 *   node scripts/forecast_ledger.mjs --record --idea "My SaaS" --price 79 --target-monthly-units 60 --cac 150 --fixed-monthly 1800 --capital 18000
 *   node scripts/forecast_ledger.mjs --review --forecast-id fc_... --actual-month 3 --actual-units 42 --actual-revenue 3318 --actual-cac 215 --actual-fixed-monthly 2200
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { evaluateViability } from "./viability_math.mjs";

export const DEFAULT_LEDGER_FILENAME = ".business-validator-ledger.json";

export function createSnapshotFromEvaluation(input, meta = {}, evaluationResult = null) {
  const res = evaluationResult || evaluateViability(input);
  const stamp = Date.now().toString(36);
  return {
    forecastId: `fc_${stamp}_${Math.floor(Math.random() * 1000).toString(36)}`,
    createdAt: new Date().toISOString(),
    meta: {
      idea: meta.idea || "Venture",
      location: meta.location || input.region || "us_canada",
      archetype: input.archetype || "general",
    },
    baselineInput: { ...input },
    predictedBaseline: {
      targetMonthlyUnits: input.targetMonthlyUnits ?? 0,
      predictedMonthlyRevenue: Number(
        ((res.metrics.realizedRevenuePerUnit ?? 0) * (input.targetMonthlyUnits ?? 0)).toFixed(2)
      ),
      contributionMarginPct: res.metrics.contributionMarginPct,
      blendedCac: res.metrics.blendedCac,
      monthlyNetAtTarget: res.metrics.monthlyNetAtTarget,
      verdictCap: res.guardrails.recommendedDirectiveCap,
      twoYearSurvivalPct: res.survivalProbability?.twoYearPct ?? null,
    },
    calibrations: [],
  };
}

/**
 * Stateless & stateful calibration comparing Day-0 predicted baseline vs. real Month-N actuals.
 */
export function calibrateForecastActuals(snapshot, actuals = {}) {
  if (!snapshot?.baselineInput || !snapshot?.predictedBaseline) {
    throw new Error("Invalid forecast snapshot provided for calibration");
  }
  const actualMonth = Math.max(1, Number(actuals.actualMonth ?? 3));
  const predUnits = Math.max(1, Number(snapshot.predictedBaseline.targetMonthlyUnits || 1));
  const predRev = Math.max(1, Number(snapshot.predictedBaseline.predictedMonthlyRevenue || 1));
  const predCac = Math.max(1, Number(snapshot.predictedBaseline.blendedCac || 1));
  const predFixed = Math.max(1, Number(snapshot.baselineInput.fixedMonthly || 1));

  const actualUnits = Number(actuals.actualUnits ?? predUnits);
  const actualRevenue = Number(
    actuals.actualRevenue ?? actualUnits * (snapshot.baselineInput.price || 0)
  );
  const actualCac = Number(actuals.actualCac ?? predCac);
  const actualFixedMonthly = Number(
    actuals.actualFixedMonthly ?? snapshot.baselineInput.fixedMonthly ?? 0
  );
  const actualMonthlyChurn =
    actuals.actualMonthlyChurn !== undefined
      ? Number(actuals.actualMonthlyChurn)
      : snapshot.baselineInput.monthlyChurn ?? 0;

  const pctDiff = (actual, pred) => Number((((actual - pred) / pred) * 100).toFixed(1));
  const unitsVariancePct = pctDiff(actualUnits, predUnits);
  const revenueVariancePct = pctDiff(actualRevenue, predRev);
  const cacDriftPct = pctDiff(actualCac, predCac);
  const fixedCreepPct = pctDiff(actualFixedMonthly, predFixed);

  const absErrorAvg =
    (Math.abs(unitsVariancePct) +
      Math.abs(revenueVariancePct) +
      Math.abs(cacDriftPct) +
      Math.abs(fixedCreepPct)) /
    4;
  const calibrationAccuracyScore = Math.max(0, Math.min(100, Math.round(100 - absErrorAvg)));

  const biasFlags = [];
  if (revenueVariancePct <= -20) biasFlags.push(`REVENUE_SHORTFALL (${revenueVariancePct}% vs forecast)`);
  if (cacDriftPct >= 25) biasFlags.push(`CAC_INFLATION (+${cacDriftPct}% vs forecast)`);
  if (fixedCreepPct >= 20) biasFlags.push(`OVERHEAD_CREEP (+${fixedCreepPct}% vs forecast)`);
  if (biasFlags.length === 0) biasFlags.push("ON_MODEL: Actuals track within ±20% of baseline assumptions.");

  const calibratedInput = {
    ...snapshot.baselineInput,
    targetMonthlyUnits: actualUnits,
    cac: actuals.actualCac !== undefined ? actualCac : snapshot.baselineInput.cac,
    organicShare:
      actuals.actualCac !== undefined ? 0 : snapshot.baselineInput.organicShare ?? 0,
    fixedMonthly: actualFixedMonthly,
    monthlyChurn: actualMonthlyChurn,
    proofLevel: "paying",
  };
  const calibratedEval = evaluateViability(calibratedInput);

  let postLaunchStatus = "ON_TRACK";
  if (calibratedEval.guardrails.recommendedDirectiveCap === "KILL") {
    postLaunchStatus = "STOP_LOSS_TRIGGERED";
  } else if (
    calibratedEval.guardrails.recommendedDirectiveCap === "PIVOT" ||
    revenueVariancePct <= -20 ||
    cacDriftPct >= 30
  ) {
    postLaunchStatus = "DRIFT_WARNING";
  }

  return {
    forecastId: snapshot.forecastId,
    calibratedAt: new Date().toISOString(),
    actualMonth,
    variance: {
      unitsVariancePct,
      revenueVariancePct,
      cacDriftPct,
      fixedCreepPct,
    },
    calibrationAccuracyScore,
    postLaunchStatus,
    biasFlags,
    reEvaluatedVerdict: calibratedEval.guardrails.recommendedDirectiveCap,
    calibratedMonthlyNet: calibratedEval.metrics.monthlyNetAtTarget,
    calibratedRunwayMonths: calibratedEval.metrics.runwayMonthsAtTarget,
    notes: actuals.notes || "",
  };
}

export function loadLedger(ledgerPath = path.resolve(process.cwd(), DEFAULT_LEDGER_FILENAME)) {
  if (!fs.existsSync(ledgerPath)) return { snapshots: [] };
  return JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
}

export function saveSnapshotToLedger(
  input,
  meta = {},
  ledgerPath = path.resolve(process.cwd(), DEFAULT_LEDGER_FILENAME)
) {
  const ledger = loadLedger(ledgerPath);
  const snap = createSnapshotFromEvaluation(input, meta);
  ledger.snapshots.push(snap);
  fs.writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2), "utf8");
  return snap;
}

export function reviewForecastInLedger(
  ledgerPath = path.resolve(process.cwd(), DEFAULT_LEDGER_FILENAME),
  forecastId,
  actuals
) {
  const ledger = loadLedger(ledgerPath);
  const idx = forecastId
    ? ledger.snapshots.findIndex((s) => s.forecastId === forecastId)
    : ledger.snapshots.length - 1;
  if (idx === -1 || !ledger.snapshots[idx]) {
    throw new Error(`Forecast snapshot not found (${forecastId || "no records in ledger"})`);
  }
  const calibration = calibrateForecastActuals(ledger.snapshots[idx], actuals);
  ledger.snapshots[idx].calibrations.push(calibration);
  fs.writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2), "utf8");
  return calibration;
}

const isMain =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log(
      "Usage:\n  node scripts/forecast_ledger.mjs --demo\n  node scripts/forecast_ledger.mjs --record [--ledger file.json] --price 79 --target-monthly-units 60 --cac 150 --fixed-monthly 1800 --capital 18000\n  node scripts/forecast_ledger.mjs --review [--ledger file.json] [--forecast-id fc_...] --actual-month 3 --actual-units 42 --actual-revenue 3318 --actual-cac 215 --actual-fixed-monthly 2200"
    );
    process.exit(0);
  }
  const get = (f, fb = undefined) => {
    const idx = argv.indexOf(f);
    return idx !== -1 && argv[idx + 1] ? argv[idx + 1] : fb;
  };

  if (argv.includes("--demo")) {
    const snap = createSnapshotFromEvaluation(
      {
        archetype: "saas",
        price: 79,
        directCost: 6,
        fixedMonthly: 1800,
        cac: 150,
        organicShare: 0.3,
        monthlyChurn: 0.05,
        capital: 18000,
        targetMonthlyUnits: 60,
      },
      { idea: "Demo B2B Compliance SaaS", location: "Austin, TX" }
    );
    const cal = calibrateForecastActuals(snap, {
      actualMonth: 3,
      actualUnits: 42,
      actualRevenue: 3318,
      actualCac: 195,
      actualFixedMonthly: 2150,
      notes: "Paid search CPC ran higher than expected in Month 2-3",
    });
    console.log(JSON.stringify({ snapshot: snap, calibration: cal }, null, 2));
    process.exit(0);
  }

  const ledgerFile = get("--ledger", path.resolve(process.cwd(), DEFAULT_LEDGER_FILENAME));
  if (argv.includes("--record")) {
    const snap = saveSnapshotToLedger(
      {
        archetype: get("--archetype", "general"),
        region: get("--region", "us_canada"),
        price: Number(get("--price", 50)),
        directCost: Number(get("--direct-cost", 15)),
        fixedMonthly: Number(get("--fixed-monthly", 2000)),
        cac: Number(get("--cac", 25)),
        organicShare: Number(get("--organic-share", 0.2)),
        monthlyChurn: Number(get("--monthly-churn", 0)),
        repeat: Number(get("--repeat", 2)),
        capital: Number(get("--capital", 15000)),
        targetMonthlyUnits: Number(get("--target-monthly-units", 80)),
      },
      {
        idea: get("--idea", "Venture"),
        location: get("--location", "City"),
      },
      ledgerFile
    );
    console.log(JSON.stringify(snap, null, 2));
  } else if (argv.includes("--review")) {
    const cal = reviewForecastInLedger(ledgerFile, get("--forecast-id"), {
      actualMonth: Number(get("--actual-month", 3)),
      actualUnits: get("--actual-units") ? Number(get("--actual-units")) : undefined,
      actualRevenue: get("--actual-revenue") ? Number(get("--actual-revenue")) : undefined,
      actualCac: get("--actual-cac") ? Number(get("--actual-cac")) : undefined,
      actualFixedMonthly: get("--actual-fixed-monthly")
        ? Number(get("--actual-fixed-monthly"))
        : undefined,
      actualMonthlyChurn: get("--actual-churn") ? Number(get("--actual-churn")) : undefined,
      notes: get("--notes", ""),
    });
    console.log(JSON.stringify(cal, null, 2));
  } else {
    console.log(JSON.stringify(loadLedger(ledgerFile), null, 2));
  }
}
