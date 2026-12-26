#!/usr/bin/env node
/**
 * Zero-dependency Live Benchmark, FX & Macro-Inflation Calibration Updater.
 * Computes annualized CPI / Ad-CPM inflation multipliers and optionally queries
 * public open FX rates (no API keys, no PII, offline fallback built in).
 * Writes back to data/benchmarks.json ONLY when --apply is passed.
 *
 * Usage:
 *   node scripts/refresh_benchmarks.mjs --dry-run
 *   node scripts/refresh_benchmarks.mjs --region india --cpi-pct 6.5 --ad-cpm-pct 12 --json
 *   node scripts/refresh_benchmarks.mjs --live-fx --apply
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BENCHMARKS_PATH = path.resolve(__dirname, "..", "data", "benchmarks.json");

const DEFAULT_MACRO = {
  india: { cpiPct: 5.5, adCpmInflationPct: 12, fxPerUsd: 85.0 },
  us_canada: { cpiPct: 3.1, adCpmInflationPct: 10, fxPerUsd: 1.0 },
  uk_eu: { cpiPct: 2.9, adCpmInflationPct: 9, fxPerUsd: 0.92 },
  sea: { cpiPct: 3.8, adCpmInflationPct: 11, fxPerUsd: 1.34 },
  latam: { cpiPct: 5.2, adCpmInflationPct: 13, fxPerUsd: 5.6 },
  mena: { cpiPct: 2.6, adCpmInflationPct: 10, fxPerUsd: 3.67 },
};

export function computeBenchmarkCalibration({
  benchmarksDb,
  targetYear = new Date().getFullYear(),
  region = null,
  cpiPct = null,
  adCpmPct = null,
  liveRates = null,
}) {
  const baseYear = Number(benchmarksDb?.baselineYear || 2026);
  const yearsElapsed = Math.max(0, targetYear - baseYear);
  const regionKeys = region && benchmarksDb?.regions?.[region]
    ? [region]
    : Object.keys(benchmarksDb?.regions || {});

  const updates = {};
  for (const rk of regionKeys) {
    const fallback = DEFAULT_MACRO[rk] || { cpiPct: 4.0, adCpmInflationPct: 10.0, fxPerUsd: 1.0 };
    const effectiveCpi = cpiPct !== null ? Number(cpiPct) : fallback.cpiPct;
    const effectiveCpm = adCpmPct !== null ? Number(adCpmPct) : fallback.adCpmInflationPct;
    const cpiMultiplier = Number(Math.pow(1 + effectiveCpi / 100, Math.max(1, yearsElapsed)).toFixed(3));
    const cacInflationMultiplier = Number(Math.pow(1 + effectiveCpm / 100, Math.max(1, yearsElapsed)).toFixed(3));
    const currency = benchmarksDb?.regions?.[rk]?.currency || "USD";
    const liveFx = liveRates && liveRates[currency] ? Number(liveRates[currency].toFixed(3)) : fallback.fxPerUsd;

    updates[rk] = {
      currency,
      fxPerUsd: liveFx,
      assumedAnnualCpiPct: effectiveCpi,
      assumedAnnualAdCpmPct: effectiveCpm,
      fixedCostMultiplier: cpiMultiplier,
      cacInflationMultiplier,
      recommendedStressCacBufferPct: Math.round((cacInflationMultiplier - 1) * 100 + 35),
    };
  }

  return {
    baselineYear: baseYear,
    targetYear,
    source: liveRates ? "live-open-fx+macro" : "offline-macro-baseline",
    regionUpdates: updates,
  };
}

export async function refreshBenchmarks({
  liveFx = false,
  apply = false,
  region = null,
  cpiPct = null,
  adCpmPct = null,
  targetYear = new Date().getFullYear(),
  benchmarksPath = BENCHMARKS_PATH,
} = {}) {
  const db = JSON.parse(fs.readFileSync(benchmarksPath, "utf8"));
  let liveRates = null;
  let liveFetchError = null;

  if (liveFx) {
    try {
      const resp = await fetch("https://open.er-api.com/v6/latest/USD", {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(5000),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const payload = await resp.json();
      if (payload?.rates && typeof payload.rates === "object") {
        liveRates = payload.rates;
      }
    } catch (err) {
      liveFetchError = err.message;
    }
  }

  const calibration = computeBenchmarkCalibration({
    benchmarksDb: db,
    targetYear,
    region,
    cpiPct,
    adCpmPct,
    liveRates,
  });

  if (apply) {
    db.baselineYear = targetYear;
    db.lastRefreshedAt = new Date().toISOString();
    db.macroInflationMultipliers = calibration.regionUpdates;
    fs.writeFileSync(benchmarksPath, `${JSON.stringify(db, null, 2)}\n`, "utf8");
  }

  return {
    applied: apply,
    liveFetchError,
    ...calibration,
  };
}

const isMain =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log(
      "Usage: node scripts/refresh_benchmarks.mjs [--dry-run] [--region india] [--cpi-pct 5.5] [--ad-cpm-pct 12] [--live-fx] [--apply] [--json]"
    );
    process.exit(0);
  }
  const get = (f) => {
    const idx = argv.indexOf(f);
    return idx !== -1 && argv[idx + 1] ? argv[idx + 1] : null;
  };
  const out = await refreshBenchmarks({
    liveFx: argv.includes("--live-fx"),
    apply: argv.includes("--apply") && !argv.includes("--dry-run"),
    region: get("--region"),
    cpiPct: get("--cpi-pct") ? Number(get("--cpi-pct")) : null,
    adCpmPct: get("--ad-cpm-pct") ? Number(get("--ad-cpm-pct")) : null,
    targetYear: get("--year") ? Number(get("--year")) : new Date().getFullYear(),
  });
  console.log(JSON.stringify(out, null, 2));
}
