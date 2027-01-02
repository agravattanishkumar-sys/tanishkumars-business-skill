#!/usr/bin/env node
/**
 * Interactive CLI wizard & multi-mode launcher for business-validator-skill.
 *
 * Usage:
 *   node bin/business-validator.mjs                  # Interactive interview + report
 *   node bin/business-validator.mjs --out report.md  # Save exported Markdown memo
 *   node bin/business-validator.mjs --backtest       # Run 5-year multi-archetype backtest
 *   node bin/business-validator.mjs --web            # Launch local Web Simulator UI
 *   node bin/business-validator.mjs --mcp            # Start stdio MCP server
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import readline from "node:readline/promises";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { evaluateViability } from "../scripts/viability_math.mjs";
import { runBacktest } from "../scripts/backtest_archetypes.mjs";
import { backtestStrategies } from "../scripts/strategy_backtest.mjs";
import {
  buildFullBundlePayloads,
  generate60MonthCsv,
  generateInteractiveInvestorHtml,
  generatePitchOutlineMarkdown,
  generateSmokeTestLandingHtml,
  generateVerdictCardSvg,
} from "../scripts/export_deliverables.mjs";
import { generateFinancialWorkbookXlsx } from "../scripts/xlsx_builder.mjs";
import { runCouncilEvaluation } from "../scripts/council_runner.mjs";
import { deriveValidatorInputsFromLedger } from "../scripts/import_ledger.mjs";
import { reviewForecastInLedger, saveSnapshotToLedger } from "../scripts/forecast_ledger.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
};

function loadBenchmarks() {
  return JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, "data", "benchmarks.json"), "utf8")
  );
}

function printHelp() {
  console.log(`business-validator CLI

Usage:
  business-validator [options]

Options:
  --out <file.md>             Save a Markdown validation report in interactive mode
  --csv <file.csv>            Export 60-month cashflow & P&L CSV in interactive mode (or with --demo)
  --xlsx <file.xlsx>          Export 5-tab live-formula Excel (.xlsx) workbook
  --investor-html <file.html> Export standalone interactive HTML Investor Report
  --verdict-card <file.svg>   Export shareable 1200x630 Verdict Scorecard SVG
  --pitch-outline <file.md>   Export 10-slide investor/bank pitch memo
  --smoke-test <file.html>    Generate a ready-to-host HTML smoke-test waitlist page
  --bundle <dir>              One-command 9-file turnkey export (00-START-HERE + verdict-card + report + Interactive HTML + CSV + 5-Tab XLSX + pitch + smoke + state)
  --tone <mode>               Output voice tone: simple | hinglish | spanish | boardroom (default simple)
  --council                   Run 4-persona Multi-Agent Council Runner (--demo or interactive flags)
  --ledger <file.csv>         Import real Stripe/Shopify/Razorpay/bank CSV locally (PII-stripped) & evaluate
  --record-forecast           Save Day-0 forecast snapshot into .business-validator-ledger.json
  --review                    Compare post-launch Month-N actuals against saved forecast ledger
  --demo                      Use built-in sample scenario with exports or --council
  --backtest                  Run the 5-year sustainability backtest across all archetypes
  --strategies                Backtest tycoon playbooks & ad tactics on sample business
  --web                       Launch the local interactive Web Simulator (default port 4173)
  --port <num>                Port for --web (default 4173)
  --mcp                       Start the stdio MCP JSON-RPC server
  --help                      Show this help`);
}

export function createWebServer() {
  const allowedPrefixes = ["web/", "scripts/", "data/", "assets/"];
  const repoRealRoot = fs.realpathSync(REPO_ROOT);
  const securityHeaders = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy":
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
  };

  return http.createServer((req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { ...securityHeaders, "Content-Type": "text/plain; charset=utf-8" });
      res.end("Method Not Allowed");
      return;
    }

    let rawPath;
    try {
      rawPath = decodeURIComponent((req.url || "/").split("?")[0]).replace(/\\/g, "/");
    } catch {
      res.writeHead(400, { ...securityHeaders, "Content-Type": "text/plain; charset=utf-8" });
      res.end("Bad Request");
      return;
    }

    if (rawPath === "/" || rawPath === "/index.html") {
      res.writeHead(302, { ...securityHeaders, Location: "/web/index.html" });
      res.end();
      return;
    }
    if (rawPath === "/demo.html") {
      res.writeHead(302, { ...securityHeaders, Location: "/web/demo.html" });
      res.end();
      return;
    }

    let relPath = rawPath.replace(/^\/+/, "");
    relPath = path.posix.normalize(relPath);

    if (
      relPath.includes("..") ||
      !allowedPrefixes.some((prefix) => relPath.startsWith(prefix))
    ) {
      res.writeHead(403, { ...securityHeaders, "Content-Type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }

    const fullPath = path.resolve(REPO_ROOT, relPath);
    if (!fullPath.startsWith(REPO_ROOT) || !fs.existsSync(fullPath)) {
      res.writeHead(404, { ...securityHeaders, "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    let realPath;
    try {
      realPath = fs.realpathSync(fullPath);
    } catch {
      res.writeHead(404, { ...securityHeaders, "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    if (!realPath.startsWith(repoRealRoot) || !fs.statSync(realPath).isFile()) {
      res.writeHead(403, { ...securityHeaders, "Content-Type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }

    const ext = path.extname(realPath);
    res.writeHead(200, {
      ...securityHeaders,
      "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream",
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(realPath).pipe(res);
  });
}

function startWebServer(port = 4173) {
  const server = createWebServer();
  server.listen(port, "127.0.0.1", () => {
    console.log(`Business Validator Web Simulator running at http://127.0.0.1:${port}/web/index.html`);
    console.log(`Interactive Book Demo running at        http://127.0.0.1:${port}/web/demo.html`);
    console.log("Press Ctrl+C to stop.");
  });
  return server;
}

function formatMarkdownReport(meta, res, regionalData, buyerWedges, stratOut) {
  const m = res.metrics;
  const s = res.scenarios.stressCase;
  const s5 = res.sustainability5Years;
  const alloc = res.capitalAllocation;

  const allocRows = Object.entries(alloc.buckets)
    .map(([k, v]) => `| ${k} | ${v.pct}% | ${v.amount} |`)
    .join("\n");

  const permits = regionalData?.mandatoryDay1Permits?.length
    ? regionalData.mandatoryDay1Permits.map((p) => `- ${p}`).join("\n")
    : "- Verify entity registration, sales tax/GST/VAT, and local municipal/industry permits before launch.";

  const catches = regionalData?.silentCatches?.length
    ? regionalData.silentCatches.map((c) => `- ${c}`).join("\n")
    : "- Check real competitor pricing, hidden platform fees, and 90-day incumbent responses.";

  return `# Business Validation Report: ${meta.idea}

- **Location / Region:** ${meta.location} (${meta.region})
- **Archetype:** ${meta.archetype}
- **Target Buyer:** ${meta.buyer}
- **Directive Cap:** \`${res.guardrails.recommendedDirectiveCap}\`
${res.guardrails.fatalDealBreakers.length ? `- **Fatal Deal-Breakers:**\n${res.guardrails.fatalDealBreakers.map((d) => `  - ${d}`).join("\n")}` : ""}
${res.warnings.length ? `- **Warnings:**\n${res.warnings.map((w) => `  - ${w}`).join("\n")}` : "- **Warnings:** None"}

## Recommended Buyer Wedges
${(buyerWedges ?? []).map((w) => `- ${w}`).join("\n") || "- Focus on the narrowest high-urgency segment first."}

## Unit Economics & 5-Year Horizon
- **Realized Revenue / Unit:** ${m.realizedRevenuePerUnit}
- **Contribution Margin:** ${m.contributionMargin} (${m.contributionMarginPct}%)
- **Blended CAC:** ${m.blendedCac} | **LTV:** ${m.ltv} | **LTV:CAC:** ${m.ltvToCac ?? "N/A"}x
- **Break-Even Units / Month:** ${m.breakEvenUnitsPerMonth ?? "Unreachable"}
- **Monthly Loan EMI:** ${m.monthlyLoanEmi} | **Base DSCR:** ${m.dscrAtTarget ?? "N/A"}x | **Stress DSCR:** ${s.dscrAtTarget ?? "N/A"}x
- **Base Case Survival:** ${s5 ? `${s5.baseCase.yearsSurvived} years (5-yr survived: ${s5.baseCase.survived5Years})` : "N/A (provide target monthly units)"}
- **Stress Case Survival:** ${s5 ? `${s5.stressCase.yearsSurvived} years (5-yr survived: ${s5.stressCase.survived5Years})` : "N/A"}

## Recommended Capital Allocation
- **Total Starting Funds:** ${alloc.totalStartingFunds} | **Recommended Min Capital:** ${alloc.recommendedMinimumCapital} | **Capital Gap:** ${alloc.capitalGap}
- **Safe Monthly Advertising Cap:** ${alloc.recommendedMonthlyAdBudgetCap}

| Category | Share | Amount |
| :--- | :---: | :---: |
${allocRows}

## Mandatory Day-1 Government Permissions (${meta.region})
${permits}

## Regional Silent Catches to Watch
${catches}

## Tycoon Strategy Backtest & Advertising Tactics
- **Best Ranked Strategy:** ${stratOut.bestStrategy.leader} — ${stratOut.bestStrategy.name} (\`${stratOut.bestStrategy.directiveCap}\`, Stress Survival: ${stratOut.bestStrategy.stressYearsSurvived ?? "N/A"} yrs)
- **CAC Tier:** ${stratOut.advertisingPlan.cacTier} (Max Allowable CAC: ${stratOut.advertisingPlan.maxAllowableCacFor3xLtv})
- **Stop-Loss Rule:** ${stratOut.advertisingPlan.stopLossRule}
${stratOut.advertisingPlan.primaryAdTactics.map((t) => `- **Ad Tactic:** ${t}`).join("\n")}
${stratOut.advertisingPlan.profitOptimizationLevers.map((l) => `- **Profit Lever:** ${l}`).join("\n")}
`;
}

async function runInteractiveWizard(opts = {}) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const ask = async (label, fallback = "") => {
    const suffix = fallback !== "" ? ` [${fallback}]` : "";
    const ans = (await rl.question(`${label}${suffix}: `)).trim();
    return ans === "" ? String(fallback) : ans;
  };

  const askNum = async (label, fallback = 0) => {
    while (true) {
      const raw = await ask(label, fallback);
      const n = Number(raw);
      if (!Number.isNaN(n) && Number.isFinite(n)) return n;
      console.log("Please enter a valid number.");
    }
  };

  try {
    const db = loadBenchmarks();
    console.log("\n=== Business Validator Interactive Wizard ===\n");

    const idea = await ask("1. What business or product do you want to test?", "Specialty Cafe");
    const location = await ask("2. City & country?", "Bengaluru, India");
    const region = await ask("3. Region key (india / us_canada / uk_eu / other)", "india");
    const archetype = await ask(
      "4. Archetype (saas / d2c / local / agency / marketplace / content / general)",
      "local"
    );

    const buyerInput = await ask(
      "5. Who is your target buyer? (type 'unknown' for suggestions)",
      "unknown"
    );

    const buyerWedges = db.buyerWedgePlaybook[archetype] ?? [];
    let buyer = buyerInput;
    if (buyerInput.toLowerCase() === "unknown" || buyerInput.toLowerCase() === "dont know") {
      console.log("\nRecommended high-WTP buyer segments for this archetype:");
      buyerWedges.forEach((w, idx) => console.log(`  ${idx + 1}. ${w}`));
      buyer = buyerWedges[0] ?? "High-urgency local/B2B repeat buyers";
      console.log(`Selected starter wedge: ${buyer}\n`);
    }

    const price = await askNum("6. Selling price per unit/order/month", 200);
    const platformFee = await askNum("7. Platform/aggregator commission (0..0.99, e.g. 0.25 for 25%)", 0.05);
    const refundRate = await askNum("8. Expected refund/return/RTO rate (0..0.99)", 0.02);
    const directCost = await askNum("9. Direct cost per unit (COGS, packaging, API, shipping)", 70);
    const fixedMonthly = await askNum("10. Monthly fixed costs (rent, staff, tools)", 90000);
    const cac = await askNum("11. Paid customer acquisition cost (CAC)", 70);
    const organicShare = await askNum("12. Organic/direct customer share (0..1)", 0.4);
    const isSub = (await ask("13. Subscription? (y/n)", "n")).toLowerCase() === "y";
    const monthlyChurn = isSub ? await askNum("    Monthly churn rate (0..1, e.g. 0.05)", 0.05) : 0;
    const repeat = isSub ? 1 : await askNum("    Average repeat orders per customer", 4);
    const capital = await askNum("14. Your own starting cash (equity)", 800000);
    const loanAmount = await askNum("15. Business loan amount (0 if none)", 0);
    const loanApr = loanAmount > 0 ? await askNum("    Loan interest rate APR %", 12) : 0;
    const loanTermMonths = loanAmount > 0 ? await askNum("    Loan term (months)", 36) : 36;
    const upfrontCapex = await askNum("16. Upfront capex/fit-out/permits/MOQ", 300000);
    const targetMonthlyUnits = await askNum("17. Target monthly sales volume", 1400);

    const inputObj = {
      archetype,
      price,
      platformFee,
      refundRate,
      directCost,
      fixedMonthly,
      cac,
      organicShare,
      monthlyChurn,
      repeat,
      capital,
      loanAmount,
      loanApr,
      loanTermMonths,
      upfrontCapex,
      targetMonthlyUnits,
    };
    const res = evaluateViability(inputObj);
    const stratOut = backtestStrategies(inputObj);

    const regionalData = db.regions[region]?.archetypes?.[archetype] ?? null;
    const report = formatMarkdownReport(
      { idea, location, region, archetype, buyer },
      res,
      regionalData,
      buyerWedges,
      stratOut
    );

    console.log(`\n${report}`);

    const savePath = opts.out || (await ask("Save report to file? (enter path or press Enter to skip)", ""));
    if (savePath) {
      fs.writeFileSync(path.resolve(process.cwd(), savePath), report, "utf8");
      console.log(`Saved report to ${savePath}`);
    }
    if (opts.csv) {
      const csv = generate60MonthCsv(inputObj);
      fs.writeFileSync(path.resolve(process.cwd(), opts.csv), csv, "utf8");
      console.log(`Saved 60-month CSV to ${opts.csv}`);
    }
    if (opts.pitchOutline) {
      const pitch = generatePitchOutlineMarkdown(
        { idea, location, region, archetype, buyer },
        res,
        stratOut,
        regionalData
      );
      fs.writeFileSync(path.resolve(process.cwd(), opts.pitchOutline), pitch, "utf8");
      console.log(`Saved 10-slide pitch outline to ${opts.pitchOutline}`);
    }
    if (opts.smokeTest) {
      const html = generateSmokeTestLandingHtml({
        title: idea,
        subtitle: `Built for ${buyer} in ${location}`,
        priceLabel: String(price),
      });
      fs.writeFileSync(path.resolve(process.cwd(), opts.smokeTest), html, "utf8");
      console.log(`Saved smoke-test HTML page to ${opts.smokeTest}`);
    }
    if (opts.xlsx) {
      fs.writeFileSync(path.resolve(process.cwd(), opts.xlsx), generateFinancialWorkbookXlsx(inputObj));
      console.log(`Saved 5-tab formula Excel workbook to ${opts.xlsx}`);
    }
    const richMeta = {
      idea,
      location,
      region,
      archetype,
      buyer,
      reportTone: opts.tone || "simple",
      brandName: opts.brandName || undefined,
      currencySymbol: opts.currency || res.currencyInfo?.symbol || "$",
      buyerWedges,
      bestLocationZones: db.bestLocationZones?.[archetype] ?? [],
    };
    if (opts.investorHtml) {
      fs.writeFileSync(
        path.resolve(process.cwd(), opts.investorHtml),
        generateInteractiveInvestorHtml({
          meta: richMeta,
          input: inputObj,
          res,
          stratOut,
          regionalData,
        }),
        "utf8"
      );
      console.log(`Saved interactive HTML investor report to ${opts.investorHtml}`);
    }
    if (opts.verdictCard) {
      fs.writeFileSync(
        path.resolve(process.cwd(), opts.verdictCard),
        generateVerdictCardSvg({ meta: richMeta, res, stratOut }),
        "utf8"
      );
      console.log(`Saved shareable Verdict Card SVG to ${opts.verdictCard}`);
    }
    if (opts.recordForecast) {
      const snap = saveSnapshotToLedger(inputObj, { idea, location, region, archetype });
      console.log(`Recorded baseline forecast snapshot ${snap.forecastId} to .business-validator-ledger.json`);
    }
    if (opts.bundle) {
      const targetDir = path.resolve(process.cwd(), opts.bundle);
      fs.mkdirSync(targetDir, { recursive: true });
      const payloads = buildFullBundlePayloads({
        meta: richMeta,
        input: inputObj,
        res,
        stratOut,
        regionalData,
      });
      for (const [name, content] of Object.entries(payloads)) {
        const dest = path.join(targetDir, name);
        if (typeof content === "string") fs.writeFileSync(dest, content, "utf8");
        else fs.writeFileSync(dest, content);
      }
      console.log(`Saved full 9-file validation bundle to ${opts.bundle}`);
    }
    if (res.simulatorShareUrl) {
      console.log(`\nShareable Live Web Simulator Link:\n  ${res.simulatorShareUrl}`);
    }
  } finally {
    rl.close();
  }
}

const entryPath = typeof process !== "undefined" ? process.argv?.[1] : undefined;
const isMain =
  Boolean(entryPath) &&
  (import.meta.url === `file:///${entryPath.replace(/\\/g, "/")}` ||
    entryPath.endsWith("business-validator.mjs"));

if (isMain) {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    printHelp();
    process.exit(0);
  }
  if (argv.includes("--backtest")) {
    console.table(runBacktest());
    process.exit(0);
  }
  if (argv.includes("--strategies")) {
    const demo = backtestStrategies({
      archetype: "local",
      price: 180,
      platformFee: 0.08,
      refundRate: 0.02,
      directCost: 65,
      fixedMonthly: 140000,
      cac: 90,
      organicShare: 0.4,
      repeat: 4,
      capital: 600000,
      loanAmount: 800000,
      loanApr: 13,
      loanTermMonths: 36,
      upfrontCapex: 750000,
      targetMonthlyUnits: 1600,
    });
    console.table(demo.rankedStrategies);
    console.log(JSON.stringify(demo.advertisingPlan, null, 2));
    process.exit(0);
  }
  if (argv.includes("--mcp")) {
    const child = spawn(
      process.execPath,
      [path.join(REPO_ROOT, "scripts", "mcp_server.mjs")],
      { stdio: "inherit" }
    );
    child.on("exit", (code) => process.exit(code ?? 0));
  } else if (argv.includes("--web")) {
    const portIdx = argv.indexOf("--port");
    const port = portIdx !== -1 && argv[portIdx + 1] ? Number(argv[portIdx + 1]) : 4173;
    startWebServer(Number.isFinite(port) && port > 0 ? port : 4173);
  } else {
    const getFlag = (name) => {
      const idx = argv.indexOf(name);
      return idx !== -1 ? argv[idx + 1] : null;
    };
    const csvPath = getFlag("--csv");
    const xlsxPath = getFlag("--xlsx");
    const investorHtmlPath = getFlag("--investor-html");
    const verdictCardPath = getFlag("--verdict-card");
    const pitchPath = getFlag("--pitch-outline");
    const smokePath = getFlag("--smoke-test");
    const outPath = getFlag("--out");
    const bundleDir = getFlag("--bundle");
    const ledgerCsvPath = getFlag("--ledger");

    if (argv.includes("--council")) {
      const councilOut = runCouncilEvaluation(
        {
          archetype: getFlag("--archetype") || "saas",
          region: getFlag("--region") || "us_canada",
          price: Number(getFlag("--price") || 79),
          directCost: Number(getFlag("--direct-cost") || 6),
          fixedMonthly: Number(getFlag("--fixed-monthly") || 1800),
          cac: Number(getFlag("--cac") || 150),
          organicShare: Number(getFlag("--organic-share") || 0.3),
          monthlyChurn: Number(getFlag("--monthly-churn") || 0.05),
          capital: Number(getFlag("--capital") || 18000),
          targetMonthlyUnits: Number(getFlag("--target-monthly-units") || 60),
          proofLevel: getFlag("--proof-level") || "interviewed",
        },
        {
          idea: getFlag("--idea") || "Venture Evaluation",
          location: getFlag("--location") || "Austin, TX",
        }
      );
      console.log(JSON.stringify(councilOut, null, 2));
      process.exit(0);
    }

    if (ledgerCsvPath) {
      const rawCsv = fs.readFileSync(path.resolve(process.cwd(), ledgerCsvPath), "utf8");
      const parsed = deriveValidatorInputsFromLedger(rawCsv, {
        archetype: getFlag("--archetype") || "general",
        region: getFlag("--region") || "us_canada",
        capital: getFlag("--capital") ? Number(getFlag("--capital")) : undefined,
      });
      console.log(JSON.stringify({ ...parsed, viabilityEvaluation: evaluateViability(parsed.derivedInput) }, null, 2));
      process.exit(0);
    }

    if (argv.includes("--review")) {
      const cal = reviewForecastInLedger(
        getFlag("--ledger-json") || undefined,
        getFlag("--forecast-id") || undefined,
        {
          actualMonth: Number(getFlag("--actual-month") || 3),
          actualUnits: getFlag("--actual-units") ? Number(getFlag("--actual-units")) : undefined,
          actualRevenue: getFlag("--actual-revenue") ? Number(getFlag("--actual-revenue")) : undefined,
          actualCac: getFlag("--actual-cac") ? Number(getFlag("--actual-cac")) : undefined,
          actualFixedMonthly: getFlag("--actual-fixed-monthly") ? Number(getFlag("--actual-fixed-monthly")) : undefined,
          notes: getFlag("--notes") || "",
        }
      );
      console.log(JSON.stringify(cal, null, 2));
      process.exit(0);
    }

    if (argv.includes("--demo") && (csvPath || xlsxPath || investorHtmlPath || verdictCardPath || pitchPath || smokePath || bundleDir)) {
      const demoInput = {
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
      };
      const res = evaluateViability(demoInput);
      const stratOut = backtestStrategies(demoInput);
      const db = loadBenchmarks();
      const regionalData = db.regions.us_canada.archetypes.saas;
      const demoMeta = {
        idea: "B2B Compliance Tracker",
        brandName: getFlag("--brand-name") || undefined,
        currencySymbol: getFlag("--currency") || res.currencyInfo?.symbol || "$",
        reportTone: getFlag("--tone") || "simple",
        location: "Texas, US",
        region: "us_canada",
        archetype: "saas",
        buyer: "Commercial Property Managers",
        buyerWedges: db.buyerWedgePlaybook?.saas ?? [],
        bestLocationZones: db.bestLocationZones?.saas ?? [],
      };
      if (csvPath) {
        fs.writeFileSync(path.resolve(process.cwd(), csvPath), generate60MonthCsv(demoInput), "utf8");
        console.log(`Saved demo 60-month CSV to ${csvPath}`);
      }
      if (xlsxPath) {
        fs.writeFileSync(path.resolve(process.cwd(), xlsxPath), generateFinancialWorkbookXlsx(demoInput));
        console.log(`Saved demo 5-tab Excel workbook to ${xlsxPath}`);
      }
      if (investorHtmlPath) {
        fs.writeFileSync(
          path.resolve(process.cwd(), investorHtmlPath),
          generateInteractiveInvestorHtml({
            meta: demoMeta,
            input: demoInput,
            res,
            stratOut,
            regionalData,
          }),
          "utf8"
        );
        console.log(`Saved demo interactive HTML investor report to ${investorHtmlPath}`);
      }
      if (verdictCardPath) {
        fs.writeFileSync(
          path.resolve(process.cwd(), verdictCardPath),
          generateVerdictCardSvg({ meta: demoMeta, res, stratOut }),
          "utf8"
        );
        console.log(`Saved demo Verdict Card SVG to ${verdictCardPath}`);
      }
      if (pitchPath) {
        fs.writeFileSync(
          path.resolve(process.cwd(), pitchPath),
          generatePitchOutlineMarkdown(
            demoMeta,
            res,
            stratOut,
            regionalData
          ),
          "utf8"
        );
        console.log(`Saved demo pitch outline to ${pitchPath}`);
      }
      if (smokePath) {
        fs.writeFileSync(
          path.resolve(process.cwd(), smokePath),
          generateSmokeTestLandingHtml({
            title: "Automated COI Compliance Tracker",
            subtitle: "Save 5+ hours/week chasing subcontractor insurance certificates",
            priceLabel: "$79/mo",
          }),
          "utf8"
        );
        console.log(`Saved demo smoke-test HTML to ${smokePath}`);
      }
      if (bundleDir) {
        const targetDir = path.resolve(process.cwd(), bundleDir);
        fs.mkdirSync(targetDir, { recursive: true });
        const payloads = buildFullBundlePayloads({
          meta: demoMeta,
          input: demoInput,
          res,
          stratOut,
          regionalData,
        });
        for (const [name, content] of Object.entries(payloads)) {
          const dest = path.join(targetDir, name);
          if (typeof content === "string") fs.writeFileSync(dest, content, "utf8");
          else fs.writeFileSync(dest, content);
        }
        console.log(`Saved demo turnkey bundle to ${bundleDir}`);
      }
      process.exit(0);
    }

    runInteractiveWizard({
      out: outPath,
      csv: csvPath,
      xlsx: xlsxPath,
      investorHtml: investorHtmlPath,
      verdictCard: verdictCardPath,
      pitchOutline: pitchPath,
      smokeTest: smokePath,
      bundle: bundleDir,
      tone: getFlag("--tone") || "simple",
      brandName: getFlag("--brand-name") || undefined,
      currency: getFlag("--currency") || undefined,
      recordForecast: argv.includes("--record-forecast"),
    }).catch((err) => {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    });
  }
}
