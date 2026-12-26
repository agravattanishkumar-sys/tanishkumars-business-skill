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
import { computeCouncilMatrix } from "./export_deliverables.mjs";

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

  const core = computeCouncilMatrix(res, strat, regional, { ...meta, idea, location, region, archetype });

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
    ...core,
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
