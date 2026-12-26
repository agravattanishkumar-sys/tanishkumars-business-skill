#!/usr/bin/env node
/**
 * Zero-dependency MCP (Model Context Protocol) stdio JSON-RPC 2.0 server
 * for business-validator-skill.
 *
 * Exposes:
 *   - evaluate_business_viability
 *   - backtest_business_archetypes
 *   - get_industry_benchmarks
 */
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
import { evaluateViability } from "./viability_math.mjs";
import { runBacktest } from "./backtest_archetypes.mjs";
import { backtestStrategies } from "./strategy_backtest.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BENCHMARKS_PATH = path.resolve(__dirname, "..", "data", "benchmarks.json");

function loadBenchmarks() {
  return JSON.parse(fs.readFileSync(BENCHMARKS_PATH, "utf8"));
}

const TOOLS = [
  {
    name: "evaluate_business_viability",
    description:
      "Compute unit economics, Stress/Severe scenarios, 12-month & 5-year cashflow survival, loan EMI/DSCR, capital allocation, and Go/Pivot/Kill guardrails.",
    inputSchema: {
      type: "object",
      required: ["price"],
      properties: {
        archetype: {
          type: "string",
          enum: ["saas", "d2c", "local", "agency", "marketplace", "content", "general"],
        },
        price: { type: "number" },
        discountRate: { type: "number" },
        takeRate: { type: "number" },
        platformFee: { type: "number" },
        refundRate: { type: "number" },
        directCost: { type: "number" },
        fixedMonthly: { type: "number" },
        cac: { type: "number" },
        organicShare: { type: "number" },
        repeat: { type: "number" },
        monthlyChurn: { type: "number" },
        capital: { type: "number" },
        loanAmount: { type: "number" },
        loanApr: { type: "number" },
        loanTermMonths: { type: "number" },
        upfrontCapex: { type: "number" },
        targetMonthlyUnits: { type: "number" },
        ownerDraw: { type: "number" },
        inventoryMonths: { type: "number" },
        proofLevel: {
          type: "string",
          enum: ["guessed", "interviewed", "preorders", "paying"],
        },
        receivableDays: { type: "number" },
        prelaunchMonths: { type: "number" },
        taxRate: { type: "number" },
        maxMonthlyCapacity: { type: "number" },
        staffStepUnits: { type: "number" },
        staffStepCost: { type: "number" },
        gatewayFee: { type: "number" },
        badDebtRate: { type: "number" },
        founderHoursPerWeek: { type: "number" },
        monthlyLabor: { type: "number" },
        householdExpenses: { type: "number" },
        otherMonthlyIncome: { type: "number" },
        personalEmi: { type: "number" },
        emergencySavings: { type: "number" },
        creditScore: { type: "number" },
        pledgingProperty: { type: "boolean" },
        cofounders: { type: "number" },
        cofounderEqualSplit: { type: "boolean" },
        cofounderVesting: { type: "boolean" },
        raiseAmount: { type: "number" },
        valuationCap: { type: "number" },
        optionPoolPct: { type: "number" },
        wacc: { type: "number" },
        exitMultiple: { type: "number" },
        weatherSensitivity: {
          type: "string",
          enum: ["none", "low", "moderate", "high"],
        },
        viralK: { type: "number" },
        priceElasticity: { type: "number" },
        habitFrequency: {
          type: "string",
          enum: ["daily", "weekly", "monthly", "one_off"],
        },
        payableDays: { type: "number" },
        topCustomerPct: { type: "number" },
        singleSupplierRisk: { type: "boolean" },
        region: {
          type: "string",
          enum: ["india", "us_canada", "uk_eu", "sea", "latam", "mena"],
        },
        seasonality: {
          type: "string",
          enum: ["flat", "q4-peak", "monsoon-dip", "summer-peak"],
        },
        annualFixedInflation: { type: "number" },
        tiers: {
          type: "array",
          items: {
            type: "object",
            required: ["price", "share"],
            properties: {
              name: { type: "string" },
              price: { type: "number" },
              directCost: { type: "number" },
              share: { type: "number" },
            },
          },
        },
      },
    },
  },
  {
    name: "backtest_business_archetypes",
    description:
      "Run the 5-year sustainability & capital-allocation backtest across all 9 benchmark business archetypes.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "get_industry_benchmarks",
    description:
      "Lookup regional margins, platform fees, mandatory Day-1 government permits, silent failure catches, and recommended target buyer wedges.",
    inputSchema: {
      type: "object",
      properties: {
        region: { type: "string", enum: ["india", "us_canada", "uk_eu", "sea", "latam", "mena"] },
        archetype: {
          type: "string",
          enum: ["local", "d2c", "saas", "agency", "marketplace", "content"],
        },
      },
    },
  },
  {
    name: "backtest_tycoon_strategies",
    description:
      "Backtest iconic business leader playbooks (Tata, Ambani, Adani, Zoho, Costco, Bezos, Spanx) plus a custom turnaround strategy and CAC-matched advertising tactics for a business.",
    inputSchema: {
      type: "object",
      required: ["price"],
      properties: {
        archetype: {
          type: "string",
          enum: ["saas", "d2c", "local", "agency", "marketplace", "content", "general"],
        },
        price: { type: "number" },
        platformFee: { type: "number" },
        refundRate: { type: "number" },
        directCost: { type: "number" },
        fixedMonthly: { type: "number" },
        cac: { type: "number" },
        organicShare: { type: "number" },
        repeat: { type: "number" },
        monthlyChurn: { type: "number" },
        capital: { type: "number" },
        loanAmount: { type: "number" },
        loanApr: { type: "number" },
        upfrontCapex: { type: "number" },
        targetMonthlyUnits: { type: "number" },
        strategyPitch: { type: "string" },
        moats: {
          type: "array",
          items: {
            type: "string",
            enum: [
              "scale",
              "network",
              "counter_positioning",
              "switching_costs",
              "branding",
              "cornered_resource",
              "process_power",
            ],
          },
        },
      },
    },
  },
];

function sanitizeArgs(raw) {
  if (raw === undefined || raw === null) return Object.create(null);
  if (typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Tool arguments must be a JSON object");
  }
  const clean = Object.create(null);
  for (const [k, v] of Object.entries(raw)) {
    if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
    clean[k] = v;
  }
  return clean;
}

function handleToolCall(name, rawArgs = {}) {
  const args = sanitizeArgs(rawArgs);
  if (name === "evaluate_business_viability") {
    return evaluateViability(args);
  }
  if (name === "backtest_business_archetypes") {
    return { benchmarks: runBacktest() };
  }
  if (name === "backtest_tycoon_strategies") {
    return backtestStrategies(args);
  }
  if (name === "get_industry_benchmarks") {
    const db = loadBenchmarks();
    const regionKey = args.region ? String(args.region).toLowerCase() : null;
    const archKey = args.archetype ? String(args.archetype).toLowerCase() : null;
    if (regionKey && !Object.hasOwn(db.regions, regionKey)) {
      throw new Error(`Unknown region: ${regionKey}. Available: ${Object.keys(db.regions).join(", ")}`);
    }
    const regionData = regionKey ? db.regions[regionKey] : db.regions;
    const archetypeData =
      regionKey && archKey && Object.hasOwn(db.regions[regionKey].archetypes, archKey)
        ? db.regions[regionKey].archetypes[archKey]
        : null;
    return {
      region: regionKey,
      archetype: archKey,
      benchmarks: archetypeData ?? regionData,
      recommendedBuyerWedges: archKey
        ? (Object.hasOwn(db.buyerWedgePlaybook, archKey) ? db.buyerWedgePlaybook[archKey] : null)
        : db.buyerWedgePlaybook,
      bestLocationZones: archKey
        ? (db.bestLocationZones && Object.hasOwn(db.bestLocationZones, archKey)
            ? db.bestLocationZones[archKey]
            : null)
        : (db.bestLocationZones ?? null),
    };
  }
  throw new Error(`Unknown tool: ${name}`);
}

export function handleJsonRpc(msg) {
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0") {
    return {
      jsonrpc: "2.0",
      id: msg?.id ?? null,
      error: { code: -32600, message: "Invalid JSON-RPC 2.0 request" },
    };
  }

  const { id, method, params } = msg;

  // Notifications have no id and expect no response
  if (id === undefined || id === null) {
    return null;
  }

  try {
    if (method === "initialize") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: {
            name: "business-validator-mcp",
            version: "1.0.0",
          },
        },
      };
    }
    if (method === "ping") {
      return { jsonrpc: "2.0", id, result: {} };
    }
    if (method === "tools/list") {
      return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
    }
    if (method === "tools/call") {
      const toolName = params?.name;
      const toolArgs = params?.arguments ?? {};
      const data = handleToolCall(toolName, toolArgs);
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
          isError: false,
        },
      };
    }
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    };
  } catch (err) {
    if (method === "tools/call") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: `Error: ${err.message}` }],
          isError: true,
        },
      };
    }
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32602, message: err.message },
    };
  }
}

const entryPath = typeof process !== "undefined" ? process.argv?.[1] : undefined;
const isMain =
  Boolean(entryPath) &&
  (import.meta.url === `file:///${entryPath.replace(/\\/g, "/")}` ||
    entryPath.endsWith("mcp_server.mjs"));

if (isMain) {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    console.log("Usage: node scripts/mcp_server.mjs [--help]  (reads JSON-RPC 2.0 requests from stdin)");
    process.exit(0);
  }
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });
  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    if (Buffer.byteLength(trimmed, "utf8") > 1_000_000) {
      process.stdout.write(
        `${JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32600, message: "Request too large" },
        })}\n`
      );
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      process.stdout.write(
        `${JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Parse error" },
        })}\n`
      );
      return;
    }
    const response = handleJsonRpc(parsed);
    if (response !== null) {
      process.stdout.write(`${JSON.stringify(response)}\n`);
    }
  });
}
