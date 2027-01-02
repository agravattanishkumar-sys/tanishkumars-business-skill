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
import { runCouncilEvaluation } from "./council_runner.mjs";
import { deriveValidatorInputsFromLedger } from "./import_ledger.mjs";
import { calibrateForecastActuals, createSnapshotFromEvaluation } from "./forecast_ledger.mjs";
import { auditMarketingAndCopy } from "./marketing_audit.mjs";
import { analyzeRedditPosts } from "./reddit_pain_miner.mjs";
import {
  computeCouncilMatrix,
  generateBundleStartHereHtml,
  generateExecutiveReportMarkdown,
  generateInteractiveInvestorHtml,
  generateVerdictCardSvg,
  lintReportForBlindSpots,
} from "./export_deliverables.mjs";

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
        useInflationYear3Stress: { type: "boolean", description: "Apply Year-3 regional CPI overhead & Ad-CPM CAC multipliers to Stress Case" },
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
        focusCategory: {
          type: "string",
          enum: ["auto", "profit", "sales", "strategy", "startups"],
        },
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
  {
    name: "run_multi_agent_council",
    description:
      "Execute the 4-persona Multi-Agent Council evaluation (Unit-Economics CFO, Municipal/Permit Auditor, Mom-Test Skeptic, Strategy Red Team) and return consensus verdict plus subagent dispatch prompts.",
    inputSchema: {
      type: "object",
      required: ["price"],
      properties: {
        idea: { type: "string", description: "Short name of the business venture" },
        location: { type: "string", description: "Target city and country" },
        region: { type: "string", enum: ["india", "us_canada", "uk_eu", "sea", "latam", "mena"] },
        archetype: { type: "string", enum: ["saas", "d2c", "local", "agency", "marketplace", "content", "general"] },
        price: { type: "number" },
        directCost: { type: "number" },
        fixedMonthly: { type: "number" },
        cac: { type: "number" },
        capital: { type: "number" },
        targetMonthlyUnits: { type: "number" },
        proofLevel: { type: "string", enum: ["guessed", "interviewed", "preorders", "paying"] },
      },
    },
  },
  {
    name: "import_financial_ledger",
    description:
      "Parse Stripe, Shopify, Razorpay, UPI, or bank transaction CSV text locally with PII redaction (emails/phones hashed), deriving hard unit-economics inputs and optional viability stress-test.",
    inputSchema: {
      type: "object",
      required: ["csvText"],
      properties: {
        csvText: { type: "string", description: "Raw CSV ledger text with header and transaction rows" },
        archetype: { type: "string", enum: ["saas", "d2c", "local", "agency", "marketplace", "content", "general"] },
        region: { type: "string", enum: ["india", "us_canada", "uk_eu", "sea", "latam", "mena"] },
        capital: { type: "number" },
        evaluate: { type: "boolean", description: "If true, immediately run evaluateViability on derived metrics" },
      },
    },
  },
  {
    name: "calibrate_post_launch_forecast",
    description:
      "Compare Day-0 baseline predictions against real Month-N actuals (units, revenue, CAC, fixed burn, churn) to compute calibration accuracy, optimism bias flags, and post-launch re-verdict.",
    inputSchema: {
      type: "object",
      required: ["baselineInput"],
      properties: {
        baselineInput: { type: "object", description: "Original input parameters passed to evaluate_business_viability" },
        actualMonth: { type: "number", description: "Operating month number being reviewed (default 3)" },
        actualUnits: { type: "number" },
        actualRevenue: { type: "number" },
        actualCac: { type: "number" },
        actualFixedMonthly: { type: "number" },
        actualMonthlyChurn: { type: "number" },
        notes: { type: "string" },
      },
    },
  },
  {
    name: "audit_marketing_and_voice",
    description:
      "Grade landing page offer & SEO/AEO/GEO readiness (0-100), calibrate Brand-Voice cadence from writing samples, strip AI clichés, and generate CAC-matched hooks and outreach templates.",
    inputSchema: {
      type: "object",
      required: ["archetype"],
      properties: {
        archetype: { type: "string", enum: ["saas", "d2c", "local", "agency", "marketplace", "content", "general"] },
        maxAllowableCac: { type: "number" },
        headline: { type: "string" },
        guarantee: { type: "string" },
        mechanismText: { type: "string" },
        ctaText: { type: "string" },
        targetBuyer: { type: "string" },
        dreamOutcome: { type: "string" },
        hasSchemaMarkup: { type: "boolean" },
        voiceSamples: { type: "array", items: { type: "string" } },
      },
    },
  },
  {
    name: "generate_investor_deliverables",
    description:
      "Generate executive due-diligence Markdown report with Second-Pass Clean-Reader Blind-Spot score and standalone Interactive HTML Investor Dashboard payload.",
    inputSchema: {
      type: "object",
      required: ["price"],
      properties: {
        idea: { type: "string" },
        brandName: { type: "string", description: "Optional custom company/studio header name on reports & verdict cards" },
        currency: { type: "string", description: "Optional native currency override e.g. ₹, $, €, £" },
        reportTone: { type: "string", enum: ["simple", "hinglish", "spanish", "boardroom"], description: "Humanized language/tone style for summaries" },
        location: { type: "string" },
        region: { type: "string", enum: ["india", "us_canada", "uk_eu", "sea", "latam", "mena"] },
        archetype: { type: "string", enum: ["saas", "d2c", "local", "agency", "marketplace", "content", "general"] },
        price: { type: "number" },
        directCost: { type: "number" },
        fixedMonthly: { type: "number" },
        cac: { type: "number" },
        capital: { type: "number" },
        targetMonthlyUnits: { type: "number" },
        painPosts: {
          type: "array",
          description: "Optional social/review posts to analyze for failure precedents alongside investor deliverables",
          items: { type: "object" },
        },
        query: { type: "string" },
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
  if (name === "run_multi_agent_council") {
    return runCouncilEvaluation(args, { idea: args.idea, location: args.location });
  }
  if (name === "import_financial_ledger") {
    const parsed = deriveValidatorInputsFromLedger(args.csvText, {
      archetype: args.archetype,
      region: args.region,
      capital: args.capital,
    });
    return args.evaluate ? { ...parsed, viabilityEvaluation: evaluateViability(parsed.derivedInput) } : parsed;
  }
  if (name === "calibrate_post_launch_forecast") {
    const snap = createSnapshotFromEvaluation(args.baselineInput);
    return calibrateForecastActuals(snap, {
      actualMonth: args.actualMonth,
      actualUnits: args.actualUnits,
      actualRevenue: args.actualRevenue,
      actualCac: args.actualCac,
      actualFixedMonthly: args.actualFixedMonthly,
      actualMonthlyChurn: args.actualMonthlyChurn,
      notes: args.notes,
    });
  }
  if (name === "audit_marketing_and_voice") {
    return auditMarketingAndCopy(args);
  }
  if (name === "generate_investor_deliverables") {
    const res = evaluateViability(args);
    const stratOut = backtestStrategies(args);
    const db = loadBenchmarks();
    const regionalData = args.region && args.archetype ? db?.regions?.[args.region]?.archetypes?.[args.archetype] ?? null : null;
    const meta = {
      idea: args.idea || "Venture",
      brandName: args.brandName || undefined,
      currencySymbol: args.currency || res?.currencyInfo?.symbol || "$",
      reportTone: args.reportTone || "simple",
      location: args.location || args.region || "Global",
      region: args.region,
      archetype: args.archetype,
      buyerWedges: args.archetype && db?.buyerWedgePlaybook ? db.buyerWedgePlaybook[args.archetype] ?? [] : [],
      bestLocationZones: args.archetype && db?.bestLocationZones ? db.bestLocationZones[args.archetype] ?? [] : [],
    };
    const councilMatrix = computeCouncilMatrix(res, stratOut, regionalData, meta);
    const reportMarkdown = generateExecutiveReportMarkdown(meta, res, stratOut, regionalData);
    const blindSpotAudit = lintReportForBlindSpots(reportMarkdown, res);
    const interactiveInvestorHtml = generateInteractiveInvestorHtml({ meta, input: args, res, stratOut, regionalData });
    const bundleStartHereHtml = generateBundleStartHereHtml({ meta, res });
    const verdictCardSvg = generateVerdictCardSvg({ meta, res, baselineRes: args.baselineEvaluation || null, stratOut });
    const painSignals = Array.isArray(args.painPosts) ? analyzeRedditPosts(args.painPosts, args.query || meta.idea) : null;
    return { councilMatrix, blindSpotAudit, reportMarkdown, interactiveInvestorHtml, verdictCardSvg, bundleStartHereHtml, painSignals };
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
