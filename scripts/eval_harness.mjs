#!/usr/bin/env node
/**
 * Automated benchmark evaluation harness for business-validator-skill.
 * Verifies deterministic math, guardrails, benchmark dataset coverage,
 * and SKILL.md security/capability rules corresponding to tests/eval_prompts.md.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { evaluateViability } from "./viability_math.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log("Usage: node scripts/eval_harness.mjs [--help]");
  process.exit(0);
}

const checks = [];

function check(name, fn) {
  fn();
  checks.push(name);
  console.log(`EVAL PASS: ${name}`);
}

const skillMd = fs.readFileSync(path.join(REPO_ROOT, "SKILL.md"), "utf8");
const deepResearchMd = fs.readFileSync(
  path.join(REPO_ROOT, "references", "deep-research-protocol.md"),
  "utf8"
);
const evalPromptsMd = fs.readFileSync(
  path.join(REPO_ROOT, "tests", "eval_prompts.md"),
  "utf8"
);
const benchmarks = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, "data", "benchmarks.json"), "utf8")
);

// Eval 1 & 2: Capability gate & intake/buyer fallback rules present
check("Eval 1-2: Capability gate, location gate & unknown-buyer fallback rules", () => {
  assert.match(skillMd, /Phase 0: Model & Tool Capability Gate/);
  assert.match(skillMd, /Target location \/ geography/);
  assert.match(skillMd, /propose \*\*2–3 high-WTP buyer segments\*\*/);
});

// Eval 3: Regional India Cloud Kitchen benchmarks & catch verification
check("Eval 3: Bengaluru Cloud Kitchen benchmarks & negative Stress cashflow", () => {
  const indiaLocal = benchmarks.regions.india.archetypes.local;
  assert.ok(indiaLocal.mandatoryDay1Permits.some((p) => p.includes("FSSAI")));
  const res = evaluateViability({
    archetype: "local",
    price: 220,
    platformFee: 0.26,
    refundRate: 0.03,
    directCost: 95,
    fixedMonthly: 65000,
    cac: 80,
    repeat: 3,
    capital: 400000,
    targetMonthlyUnits: 1200,
  });
  assert.equal(res.guardrails.recommendedDirectiveCap, "PIVOT");
  assert.ok(res.warnings.some((w) => w.startsWith("FRAGILE_UNDER_STRESS")));
  assert.equal(res.sustainability5Years.stressCase.survived5Years, false);
  assert.ok(res.scenarios.stressCase.ltvToCac < 1);
});

// Eval 4: Negative LTV:CAC D2C trap -> KILL
check("Eval 4: Low-margin D2C cold-brew paid-ads trap triggers KILL", () => {
  const res = evaluateViability({
    archetype: "d2c",
    price: 18,
    directCost: 13.5,
    fixedMonthly: 600,
    cac: 22.5,
    repeat: 3.5,
    capital: 4000,
    targetMonthlyUnits: 150,
  });
  assert.equal(res.metrics.ltv, 15.75);
  assert.equal(res.metrics.ltvToCac, 0.7);
  assert.equal(res.metrics.maxAllowableCacFor3xLtv, 5.25);
  assert.equal(res.guardrails.recommendedDirectiveCap, "KILL");
});

// Eval 5: Healthy B2B SaaS -> GO_ELIGIBLE & 5-year survival
check("Eval 5: Strong B2B SaaS reaches GO_ELIGIBLE & survives 5 years", () => {
  const res = evaluateViability({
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
  });
  assert.equal(res.guardrails.recommendedDirectiveCap, "GO_ELIGIBLE");
  assert.equal(res.sustainability5Years.baseCase.survived5Years, true);
  assert.equal(res.sustainability5Years.stressCase.survived5Years, true);
});

// Eval 6: Marketplace take-rate calculation
check("Eval 6: Marketplace take-rate reduces realized revenue properly", () => {
  const res = evaluateViability({
    archetype: "marketplace",
    price: 100,
    takeRate: 0.15,
    directCost: 2,
    fixedMonthly: 2000,
    cac: 20,
    repeat: 6,
    capital: 25000,
    targetMonthlyUnits: 400,
  });
  assert.equal(res.metrics.realizedRevenuePerUnit, 15);
  assert.equal(res.metrics.contributionMargin, 13);
});

// Eval 7 & 8: Offline honesty, prompt-injection defense, and query privacy
check("Eval 7-8: Offline honesty, prompt-injection defense & query privacy rules", () => {
  assert.match(deepResearchMd, /do \*\*not\*\* invent|never invent/i);
  assert.match(deepResearchMd, /untrusted data/i);
  assert.match(deepResearchMd, /Never include a user's confidential financials/i);
  for (let i = 1; i <= 10; i += 1) {
    assert.ok(evalPromptsMd.includes(`## Eval ${i}:`), `Missing Eval ${i} in eval_prompts.md`);
  }
  assert.match(skillMd, /Do NOT\s+use for/i);
});

console.log(`\nAll ${checks.length} benchmark eval checks passed!`);
