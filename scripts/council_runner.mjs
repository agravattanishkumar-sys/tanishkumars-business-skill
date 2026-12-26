#!/usr/bin/env node
/**
 * Automated Multi-Agent Council Runner (--council mode).
 * Runs 4 specialist adversarial personas (CFO, Municipal/Permit Auditor,
 * Customer Mom-Test Skeptic, Strategy/Supply Red Team), reconciles conflicts,
 * and outputs parallel subagent dispatch prompts for Claude Code / Codex / Antigravity.
 *
 * Usage:
 *   node scripts/council_runner.mjs --demo --json
 *   node scripts/council_runner.mjs --archetype local --location "Bengaluru, India" --region india --price 200 --direct-cost 70 --fixed-monthly 90000 --capital 800000 --target-monthly-units 1400 --json
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { evaluateViability } from "./viability_math.mjs";
import { backtestStrategies } from "./strategy_backtest.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BENCHMARKS_PATH = path.resolve(__dirname, "..", "data", "benchmarks.json");

function loadRegionalBenchmarks(region, archetype) {
  try {
    const db = JSON.parse(fs.readFileSync(BENCHMARKS_PATH, "utf8"));
    return db?.regions?.[region]?.archetypes?.[archetype] ?? null;
  } catch {
    return null;
  }
}

function clampScore(v) {
  return Math.max(0, Math.min(100, Math.round(v)));
}

/**
 * Evaluate a business across 4 independent specialist council roles and
 * synthesize consensus verdict, disagreements, and subagent prompts.
 */
export function runCouncilEvaluation(input = {}, meta = {}) {
  const res = evaluateViability(input);
  const strat = backtestStrategies({ ...input, strategyPitch: meta.strategyPitch || input.strategyPitch });
  const region = input.region || meta.region || "us_canada";
  const archetype = input.archetype || meta.archetype || "general";
  const location = meta.location || meta.city || region;
  const idea = meta.idea || `${archetype.toUpperCase()} Venture`;
  const regional = loadRegionalBenchmarks(region, archetype);

  // 1. Unit-Economics CFO
  let cfoScore = 80;
  const cfoFindings = [];
  if (res.metrics.contributionMargin <= 0) {
    cfoScore -= 60;
    cfoFindings.push("Negative contribution margin per sale; every unit loses money.");
  } else if (res.metrics.contributionMarginPct < 35) {
    cfoScore -= 20;
    cfoFindings.push(`Thin contribution margin (${res.metrics.contributionMarginPct}%).`);
  }
  if (res.metrics.ltvToCac !== null && res.metrics.ltvToCac < 3) {
    cfoScore -= 25;
    cfoFindings.push(`LTV:CAC is ${res.metrics.ltvToCac}x (< 3x safety threshold).`);
  }
  if (res.scenarios?.stressCase?.monthlyNetAtTarget !== null && res.scenarios?.stressCase?.monthlyNetAtTarget < 0) {
    cfoScore -= 20;
    cfoFindings.push(`Downside stress net cashflow turns negative (${res.scenarios.stressCase.monthlyNetAtTarget}/mo).`);
  }
  if ((res.debtAndWorkingCapital?.cashConversionCycleDays ?? 0) > 45) {
    cfoScore -= 10;
    cfoFindings.push(`Slow cash conversion cycle (${res.debtAndWorkingCapital.cashConversionCycleDays} days).`);
  }
  if (cfoFindings.length === 0) {
    cfoFindings.push("Base and stress unit economics remain cash-positive with strong LTV:CAC.");
  }
  cfoScore = clampScore(cfoScore);

  // 2. Local Catch & Municipal / Permit Auditor
  let muniScore = 78;
  const muniFindings = [];
  const day1Permits = regional?.mandatoryDay1Permits ?? [];
  const thresholdPermits = regional?.thresholdPermits ?? [];
  if (day1Permits.length > 0) {
    muniFindings.push(`Mandatory Day-1 municipal/statutory permits (${day1Permits.length}): ${day1Permits.slice(0, 3).join("; ")}.`);
  } else {
    muniFindings.push("No pre-mapped Day-1 permit dataset for this archetype—verify city zoning, trade license, and tax registration manually.");
    muniScore -= 8;
  }
  if (res.taxAndCompliance?.crossesTaxCliff || res.taxAndCompliance?.approachingTaxCliff) {
    muniScore -= 15;
    muniFindings.push(`Revenue triggers statutory tax cliff (${res.taxAndCompliance.indirectTaxRule || "GST/VAT registration required"}).`);
  }
  if (res.personalSurvival?.lossAbsorptionVerdict === "AT_RISK" || res.inputs?.pledgingProperty) {
    muniScore -= 25;
    muniFindings.push("Personal household bills or pledged property face severe loss exposure.");
  }
  if (regional?.localSaturationNote) {
    muniFindings.push(`Regional catch: ${regional.localSaturationNote}`);
  }
  muniScore = clampScore(muniScore);

  // 3. Skeptical Customer & Mom-Test Panelist
  let customerScore = 72;
  const customerFindings = [];
  const proof = input.proofLevel || "guessed";
  if (proof === "guessed") {
    customerScore -= 30;
    customerFindings.push("Demand is unverified ('guessed'); zero paying/pre-order evidence.");
  } else if (proof === "interviewed") {
    customerScore -= 12;
    customerFindings.push("Qualitative interviews only; requires pre-orders or deposits before capex.");
  } else if (proof === "paying") {
    customerScore += 15;
    customerFindings.push("Real paying customer proof reduces cold-start demand risk.");
  }
  if ((res.metrics.organicShare ?? 0) < 0.2 && (res.metrics.blendedCac ?? 0) > 0) {
    customerScore -= 12;
    customerFindings.push("Heavy paid-ad dependency (<20% organic traffic) risks auction inflation.");
  }
  if ((res.operationsAndRetention?.habitStrengthScore ?? 50) < 45) {
    customerScore -= 10;
    customerFindings.push("Low habit frequency increases churn unless retention triggers are built in.");
  }
  if (customerFindings.length === 0) {
    customerFindings.push("Customer urgency and organic acquisition mix look healthy.");
  }
  customerScore = clampScore(customerScore);

  // 4. Strategy, Moat & Supply-Chain Red Team
  let redTeamScore = 75;
  const redFindings = [];
  const activeMoats = strat?.strategyArchitecture?.sevenPowers?.activeCount ?? 0;
  if (activeMoats === 0) {
    redTeamScore -= 22;
    redFindings.push("Zero durable 7-Powers moats declared; vulnerable to 90-day incumbent cloning.");
  } else {
    redFindings.push(`Active moat pillars detected: ${activeMoats} (raises incumbent switching friction).`);
  }
  if (res.warnings.some((w) => w.startsWith("CUSTOMER_CONCENTRATION_RISK"))) {
    redTeamScore -= 18;
    redFindings.push("High single-customer concentration risk could collapse revenue abruptly.");
  }
  if (res.warnings.some((w) => w.startsWith("SINGLE_SUPPLIER_DEPENDENCY"))) {
    redTeamScore -= 15;
    redFindings.push("Single-supplier lock-in threatens fulfillment continuity.");
  }
  if ((strat?.strategyArchitecture?.rumeltKernel?.badStrategyFlags ?? []).length > 0) {
    redTeamScore -= 15;
    redFindings.push(`Strategy kernel weakness: ${strat.strategyArchitecture.rumeltKernel.badStrategyFlags[0]}`);
  }
  redTeamScore = clampScore(redTeamScore);

  const voteFor = (s) => (s >= 70 ? "GO" : s >= 45 ? "PIVOT" : "KILL");
  const members = [
    {
      role: "Unit-Economics CFO",
      score: cfoScore,
      vote: voteFor(cfoScore),
      findings: cfoFindings,
    },
    {
      role: "Municipal & Regulatory Auditor",
      score: muniScore,
      vote: voteFor(muniScore),
      findings: muniFindings,
    },
    {
      role: "Customer Skeptic & Mom-Test Panelist",
      score: customerScore,
      vote: voteFor(customerScore),
      findings: customerFindings,
    },
    {
      role: "Strategy & Supply Red Team",
      score: redTeamScore,
      vote: voteFor(redTeamScore),
      findings: redFindings,
    },
  ];

  const avgScore = Math.round(members.reduce((a, m) => a + m.score, 0) / members.length);
  const votes = members.map((m) => m.vote);
  const killVotes = votes.filter((v) => v === "KILL").length;
  const pivotVotes = votes.filter((v) => v === "PIVOT").length;

  let consensusVerdict = res.guardrails.recommendedDirectiveCap;
  if (killVotes > 0 && consensusVerdict === "GO_ELIGIBLE") {
    consensusVerdict = "PIVOT";
  }

  const disagreements = [];
  if (new Set(votes).size > 1) {
    const bulls = members.filter((m) => m.vote === "GO").map((m) => m.role);
    const bears = members.filter((m) => m.vote !== "GO").map((m) => `${m.role} (${m.vote})`);
    disagreements.push({
      summary: `Split council: ${bulls.join(", ") || "None"} optimistic vs. ${bears.join(", ")} cautious.`,
      tieBreakRule: "Hard cashflow/municipal guardrails override marketing optimism until resolved.",
    });
  }

  const subagentDispatchPrompts = [
    {
      role: "Local Catch & Municipal Permit Auditor",
      prompt: `Research existing competitors and mandatory Day-1/municipal permits for "${idea}" in "${location}". Return exact local operators, public prices, zoning/health permits, and saturation verdict.`,
    },
    {
      role: "Unit-Economics CFO",
      prompt: `Verify COGS, shipping, payment fees, working-capital lag (DSO+DIO-DPO), and Stress-case DSCR for "${idea}" at price ${input.price}. Challenge any hidden costs omitted from fixedMonthly=${input.fixedMonthly || 0}.`,
    },
    {
      role: "Skeptical Mom-Test Buyer",
      prompt: `Roleplay the target buyer (${meta.buyer || "primary customer"}) in ${location}. List top 3 objections, existing free/cheap alternatives, and design 3 non-leading validation tests costing <= 14 days.`,
    },
    {
      role: "Strategy & Red-Team Competitor",
      prompt: `Assume an incumbent in ${location} notices "${idea}" gaining traction. Outline their 90-day counter-move and audit whether any of Hamilton Helmer's 7 Powers hold.`,
    },
  ];

  return {
    idea,
    location,
    region,
    archetype,
    councilScore: avgScore,
    consensusVerdict,
    hardGuardrailCap: res.guardrails.recommendedDirectiveCap,
    voteTally: {
      GO: votes.filter((v) => v === "GO").length,
      PIVOT: pivotVotes,
      KILL: killVotes,
    },
    members,
    disagreements,
    subagentDispatchPrompts,
  };
}

const isMain =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log(
      "Usage: node scripts/council_runner.mjs [--demo] [--archetype saas] [--location \"City\"] [--region us_canada] [--price 79] [--direct-cost 6] [--fixed-monthly 1800] [--cac 150] [--capital 18000] [--target-monthly-units 60] [--proof-level guessed] [--json]"
    );
    process.exit(0);
  }
  const get = (f, fb = undefined) => {
    const idx = argv.indexOf(f);
    return idx !== -1 && argv[idx + 1] ? argv[idx + 1] : fb;
  };
  const input = argv.includes("--demo")
    ? {
        archetype: "saas",
        region: "us_canada",
        price: 79,
        directCost: 6,
        fixedMonthly: 1800,
        cac: 150,
        organicShare: 0.3,
        monthlyChurn: 0.05,
        capital: 18000,
        targetMonthlyUnits: 60,
        proofLevel: "interviewed",
      }
    : {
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
        loanAmount: Number(get("--loan-amount", 0)),
        loanApr: Number(get("--loan-apr", 0)),
        targetMonthlyUnits: Number(get("--target-monthly-units", 80)),
        proofLevel: get("--proof-level", "guessed"),
      };
  const meta = {
    idea: get("--idea", argv.includes("--demo") ? "B2B COI Compliance Tracker" : "Venture"),
    location: get("--location", "Austin, TX"),
    region: input.region,
    archetype: input.archetype,
  };
  const result = runCouncilEvaluation(input, meta);
  if (argv.includes("--json")) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`=== Multi-Agent Council Evaluation: ${result.idea} (${result.location}) ===`);
    console.log(`Council Score: ${result.councilScore}/100 | Consensus: ${result.consensusVerdict} | Guardrail Cap: ${result.hardGuardrailCap}`);
    console.table(
      result.members.map((m) => ({
        Role: m.role,
        Score: m.score,
        Vote: m.vote,
        KeyFinding: m.findings[0],
      }))
    );
  }
}
