#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { evaluateViability } from "../scripts/viability_math.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

// 1. SaaS with monthly churn
test("SaaS subscription with churn computes LTV, payback, and runway", () => {
  const res = evaluateViability({
    price: 29,
    directCost: 4,
    fixedMonthly: 1500,
    cac: 60,
    monthlyChurn: 0.08,
    capital: 12000,
  });
  assert.equal(res.metrics.contributionMargin, 25);
  assert.equal(res.metrics.expectedCustomerPeriods, 12.5);
  assert.equal(res.metrics.ltv, 312.5);
  assert.equal(res.metrics.ltvToCac, 5.21);
  assert.equal(res.metrics.cacPaybackPeriods, 2.4);
  assert.equal(res.metrics.maxAllowableCacFor3xLtv, 104.17);
  assert.equal(res.metrics.zeroRevenueRunwayMonths, 8);
  assert.equal(res.warnings.length, 0);
});

// 2. Sample D2C cold-brew scenario (matches examples/sample-evaluation.md)
test("D2C sample scenario matches documented numbers and warnings", () => {
  const res = evaluateViability({
    price: 18,
    directCost: 13.5,
    fixedMonthly: 600,
    cac: 22.5,
    repeat: 3.5,
    capital: 4000,
    targetMonthlyUnits: 150,
  });
  assert.equal(res.metrics.contributionMargin, 4.5);
  assert.equal(res.metrics.firstOrderNetAfterCac, -18);
  assert.equal(res.metrics.breakEvenUnitsPerMonth, 134);
  assert.equal(res.metrics.ltv, 15.75);
  assert.equal(res.metrics.ltvToCac, 0.7);
  assert.equal(res.metrics.maxAllowableCacFor3xLtv, 5.25);
  assert.equal(res.metrics.monthlyNetAtTarget, -889.29);
  assert.equal(res.metrics.runwayMonthsAtTarget, 4.5);
  assert.equal(res.scenarios.stressCase.contributionMargin, 2.48);
  assert.equal(res.scenarios.stressCase.runwayMonthsAtTarget, 1.9);
  assert.ok(res.warnings.some((w) => w.startsWith("LTV_CAC_BELOW_3")));
  assert.ok(res.warnings.some((w) => w.startsWith("FRAGILE_UNDER_STRESS")));
});

// 3. Marketplace with take-rate and refund-rate
test("Marketplace take-rate and refund-rate reduce realized revenue", () => {
  const res = evaluateViability({
    price: 100,
    takeRate: 0.15,
    refundRate: 0.1,
    directCost: 2,
    fixedMonthly: 2000,
    cac: 20,
    repeat: 6,
    capital: 12000,
  });
  // 100 * 0.15 * 0.90 = 13.50 realized revenue - 2 = 11.50 margin
  assert.equal(res.metrics.realizedRevenuePerUnit, 13.5);
  assert.equal(res.metrics.contributionMargin, 11.5);
  assert.equal(res.metrics.ltv, 69);
  assert.equal(res.metrics.ltvToCac, 3.45);
});

// 4. Negative margin & boundary cases
test("Negative contribution margin and zero-cost boundary cases behave safely", () => {
  const neg = evaluateViability({ price: 10, directCost: 12, fixedMonthly: 500, cac: 10 });
  assert.equal(neg.metrics.contributionMargin, -2);
  assert.equal(neg.metrics.breakEvenUnitsPerMonth, null);
  assert.equal(neg.metrics.cacPaybackPeriods, null);
  assert.ok(neg.warnings.some((w) => w.startsWith("NEGATIVE_OR_ZERO_CONTRIBUTION_MARGIN")));

  const zeroFixed = evaluateViability({ price: 50, directCost: 10, fixedMonthly: 0, cac: 0 });
  assert.equal(zeroFixed.metrics.breakEvenUnitsPerMonth, 0);
  assert.equal(zeroFixed.metrics.ltvToCac, null);
  assert.equal(zeroFixed.metrics.zeroRevenueRunwayMonths, null);

  const fullChurn = evaluateViability({ price: 50, directCost: 10, monthlyChurn: 1 });
  assert.equal(fullChurn.metrics.expectedCustomerPeriods, 1);
  assert.equal(fullChurn.metrics.ltv, 40);

  const zeroCapBurn = evaluateViability({
    price: 20,
    directCost: 10,
    fixedMonthly: 1000,
    cac: 20,
    capital: 0,
    targetMonthlyUnits: 50,
  });
  assert.equal(zeroCapBurn.metrics.monthlyNetAtTarget, -1500);
  assert.equal(zeroCapBurn.metrics.runwayMonthsAtTarget, 0);
});

// 5. Input validation errors
test("Invalid inputs throw clear errors", () => {
  assert.throws(() => evaluateViability({ price: 0 }), /--price/);
  assert.throws(() => evaluateViability({ price: true }), /numeric/);
  assert.throws(() => evaluateViability({ price: 10, takeRate: 1.5 }), /--take-rate/);
  assert.throws(() => evaluateViability({ price: 10, takeRate: 0 }), /--take-rate/);
  assert.throws(() => evaluateViability({ price: 10, refundRate: 1 }), /--refund-rate/);
  assert.throws(() => evaluateViability({ price: 10, directCost: -1 }), /negative/);
  assert.throws(() => evaluateViability({ price: 10, monthlyChurn: 1.2 }), /--monthly-churn/);
  assert.throws(() => evaluateViability({ price: 10, repeat: 0 }), /--repeat/);
});

// 6. CLI execution tests
test("CLI --self-test, --help, JSON run, and invalid CLI handling work", () => {
  const scriptPath = path.join(REPO_ROOT, "scripts", "viability_math.mjs");
  const helpOut = execFileSync(process.execPath, [scriptPath, "--help"], { encoding: "utf8" });
  assert.match(helpOut, /--take-rate/);

  const selfOut = execFileSync(process.execPath, [scriptPath, "--self-test"], { encoding: "utf8" });
  assert.match(selfOut, /Self-test passed/);

  const jsonOut = execFileSync(
    process.execPath,
    [scriptPath, "--price", "100", "--direct-cost", "25", "--cac", "50", "--repeat", "4"],
    { encoding: "utf8" }
  );
  const parsed = JSON.parse(jsonOut);
  assert.equal(parsed.metrics.contributionMargin, 75);
  assert.equal(parsed.metrics.ltvToCac, 6);

  const eqOut = execFileSync(
    process.execPath,
    [scriptPath, "--price=80", "--direct-cost=20", "--cac=30", "--repeat=3"],
    { encoding: "utf8" }
  );
  const eqParsed = JSON.parse(eqOut);
  assert.equal(eqParsed.metrics.contributionMargin, 60);
  assert.equal(eqParsed.metrics.ltv, 180);

  for (const badArgs of [
    ["--price", "--cac", "10"],
    ["--price=10", "--directcost", "5"],
    ["--price="],
    ["unexpected-arg"],
  ]) {
    let badExited = false;
    try {
      execFileSync(process.execPath, [scriptPath, ...badArgs], { stdio: "pipe" });
    } catch (err) {
      badExited = err.status === 1;
    }
    assert.ok(badExited, `Expected CLI error exit code 1 for: ${badArgs.join(" ")}`);
  }
});

// 7. SKILL.md frontmatter, links, and structural consistency
test("SKILL.md frontmatter, relative links, and reference consistency pass", () => {
  const skillPath = path.join(REPO_ROOT, "SKILL.md");
  const skillContent = fs.readFileSync(skillPath, "utf8");
  const fmMatch = skillContent.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(fmMatch, "SKILL.md must start with YAML frontmatter");
  const fm = fmMatch[1];
  const nameMatch = fm.match(/^name:\s*(.+)$/m);
  assert.ok(nameMatch, "Frontmatter must include name");
  assert.match(nameMatch[1].trim(), /^[a-z0-9-]+$/);
  assert.match(fm, /^description:/m, "Frontmatter must include description");

  // Check all markdown relative links across every .md file
  const mdFiles = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".md")) mdFiles.push(full);
    }
  }
  walk(REPO_ROOT);

  for (const mdFile of mdFiles) {
    const text = fs.readFileSync(mdFile, "utf8");
    const linkMatches = [...text.matchAll(/\[[^\]]+\]\((\.[^)]+)\)/g)];
    for (const m of linkMatches) {
      const target = path.resolve(path.dirname(mdFile), m[1]);
      assert.ok(fs.existsSync(target), `Broken link in ${mdFile}: ${m[1]}`);
    }
  }

  // Ensure every file in references/ is linked from SKILL.md
  const refDir = path.join(REPO_ROOT, "references");
  for (const refFile of fs.readdirSync(refDir)) {
    assert.ok(
      skillContent.includes(`./references/${refFile}`),
      `Reference file not linked from SKILL.md: ${refFile}`
    );
  }

  // Ensure Phase 0 capability gate and mandatory location/sustainability exist in SKILL.md
  assert.ok(skillContent.includes("## Phase 0: Model & Tool Capability Gate"), "SKILL.md missing Phase 0 capability gate");
  assert.ok(skillContent.includes("Sustainability"), "SKILL.md missing sustainability prediction");

  // Ensure sample evaluation includes all 9 required sections from verdict-rubric.md
  const sampleContent = fs.readFileSync(path.join(REPO_ROOT, "examples", "sample-evaluation.md"), "utf8");
  for (let i = 1; i <= 9; i += 1) {
    assert.ok(
      sampleContent.includes(`### ${i}.`),
      `Sample evaluation missing section ### ${i}.`
    );
  }
});

console.log(`\nAll ${passed} test suites passed!`);
