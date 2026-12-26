/**
 * Browser-safe & Node-safe deliverable exporters for business-validator-skill.
 * Zero Node built-in imports so web/index.html can import directly in the browser.
 * Generates:
 *   1. 60-Month Financial Model CSV (Excel / Google Sheets ready)
 *   2. 4-Tab Live-Formula Excel (.xlsx) Workbook
 *   3. 10-Slide Investor & Bank-Loan Pitch Outline (Markdown)
 *   4. Single-file HTML Smoke-Test Landing Page (7-day demand validation)
 *   5. Institutional Executive Report Markdown + Clean-Reader Blind-Spot Gate
 */
import { evaluateViability } from "./viability_math.mjs";
import { generateFinancialWorkbookXlsx } from "./xlsx_builder.mjs";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function csvCell(val) {
  if (val === null || val === undefined) return "";
  let s = String(val);
  // Prevent CSV/spreadsheet formula injection (CWE-1236) on non-numeric strings
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) {
    s = `'${s}`;
  }
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generate60MonthCsv(input) {
  const res = evaluateViability({ ...input, include60MonthSeries: true });
  const rows = res.sustainability5Years?.baseCase?.monthly;
  if (!rows || rows.length === 0) {
    throw new Error("Target Monthly Units must be > 0 to export the 60-month financial CSV.");
  }

  const header = [
    "Month",
    "Year",
    "Units",
    "New Customers",
    "Collected Revenue",
    "Direct Costs",
    "Inventory Stock Cost",
    "Ad Spend",
    "Fixed Costs",
    "Profit Tax",
    "Loan EMI",
    "Net Cashflow",
    "Ending Cash",
  ];

  const lines = [header.join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.month,
        r.year,
        r.units,
        r.newCustomers,
        r.collectedRevenue,
        r.directCosts,
        r.extraStockCost,
        r.adSpend,
        r.fixedCosts,
        r.profitTax,
        r.loanEmi,
        r.netCashflow,
        r.endingCash,
      ]
        .map(csvCell)
        .join(",")
    );
  }
  return `${lines.join("\n")}\n`;
}

export function generatePitchOutlineMarkdown(meta, res, stratOut, regionalData) {
  const m = res.metrics;
  const s = res.scenarios.stressCase;
  const s5 = res.sustainability5Years;
  const alloc = res.capitalAllocation;
  const ad = stratOut?.advertisingPlan;
  const best = stratOut?.bestStrategy;
  const permits = regionalData?.mandatoryDay1Permits ?? [
    "Business entity & tax registration",
    "Sector & local municipal licensing",
  ];

  return `# 10-Slide Investor & Bank-Loan Memo: ${meta.idea || "Venture Proposal"}

## Slide 1: Executive Summary & Verdict
- **Location / Market:** ${meta.location || "Target Market"} (${meta.region || "general"})
- **Archetype:** ${res.inputs.archetype}
- **Directive Guardrail:** \`${res.guardrails.recommendedDirectiveCap}\`
- **Core Value Proposition:** ${meta.idea || "Solving an urgent, budgeted customer pain point."}

## Slide 2: Target Buyer & Urgency
- **Primary Buyer Wedge:** ${meta.buyer || "High-urgency repeat buyer segment"}
- **Evidence Proof Level:** ${res.evidence?.confidenceNote ?? res.inputs.proofLevel}

## Slide 3: Unit Economics (Per Order / Customer)
- **Selling Price:** ${res.inputs.price} | **Realized Revenue:** ${m.realizedRevenuePerUnit}
- **Direct Cost:** ${res.inputs.directCost} | **Contribution Margin:** ${m.contributionMargin} (${m.contributionMarginPct}%)
- **Blended CAC:** ${m.blendedCac} | **LTV:** ${m.ltv} | **LTV:CAC:** ${m.ltvToCac ?? "N/A"}x (Payback: ${m.cacPaybackPeriods ?? "N/A"} periods)

## Slide 4: Downside Stress-Test, Tornado Sensitivity & Pre-Mortem
- **Stress Case (CAC +50%, Cost +15%, Retention -25%):** Margin ${s.contributionMargin} | LTV:CAC ${s.ltvToCac ?? "N/A"}x
- **#1 Tornado Fragility Driver:** ${res.sensitivityTornado?.topFragilityDriver ?? "Price / Demand"}
- **Scenario Matrix:** Boom ${res.scenarioConditions?.marketUpCase.monthlyNet ?? "N/A"}/mo | Recession ${res.scenarioConditions?.marketDownRecession.monthlyNet ?? "N/A"}/mo | No-Marketing ${res.scenarioConditions?.ifNoGoodMarketing.monthlyNet ?? "N/A"}/mo
- **Modeled Horizon:** Base ${s5?.baseCase.yearsSurvived ?? "N/A"} yrs | Stress ${s5?.stressCase.yearsSurvived ?? "N/A"} yrs | **Win Odds:** ${res.survivalProbability ? `${res.survivalProbability.survive2YearsPct}% (2-yr) / ${res.survivalProbability.survive5YearsPct}% (5-yr)` : "N/A"}
- **Pre-Mortem Risk Guard:** ${res.evidenceReport?.year3FailureObituary ?? "Verify demand with a 7-day pilot first."}

## Slide 5: Go-To-Market & Advertising Strategy
- **Best Backtested Strategy:** ${best ? `${best.leader} — ${best.name} (${best.directiveCap})` : "Unit-Economics-Tuned Growth"}
- **Recommended CAC Tier:** ${ad?.cacTier ?? "Matched to LTV:CAC"} | **Safe Monthly Ad Cap:** ${alloc.recommendedMonthlyAdBudgetCap}
- **Primary Channels:** ${(ad?.primaryAdTactics ?? []).join(" | ") || "Organic + targeted search/outbound"}
- **Stop-Loss Discipline:** ${ad?.stopLossRule ?? "Pause campaigns exceeding 1.5x max allowable CAC"}

## Slide 6: 5-Year Trajectory, Profit First & Simple Numbers CFO
${s5 ? s5.baseCase.yearSnapshots.map((y) => `- **Year ${y.year}:** Ending Cash **${y.endingCash}** (Cumulative Net: ${y.cumulativeNetProfit})`).join("\n") : "- Provide target monthly volume to model 5-year cash snapshots."}
- **Simple Numbers (LER / Pre-Tax):** LER ${res.simpleNumbers?.laborEfficiencyRatio ?? "N/A"}x | Pre-Tax Profit ${res.simpleNumbers?.preTaxProfitPct ?? "N/A"}% | 2-Mo Core Capital ${res.simpleNumbers?.coreCapitalTarget ?? "N/A"}
- **Profit First 10th/25th Cap:** Real Revenue ${res.profitFirst?.monthlyRealRevenue ?? "N/A"}/mo | Max Safe OpEx ${res.profitFirst?.maxHealthyMonthlyOpEx ?? "N/A"}/mo (${res.profitFirst?.diagnosis ?? "N/A"})
- **DCF Valuation & SAFE Dilution:** 5-Yr DCF ${res.equityAndDcf?.enterpriseValueDcf ?? "N/A"} | Founder Ownership ${res.equityAndDcf?.founderOwnershipAfterRoundPct ?? 100}%

## Slide 7: Capital Allocation & Minimum Ask
- **Total Starting Funds:** ${alloc.totalStartingFunds} (Own Cash: ${res.inputs.capital} + Loan: ${res.inputs.loanAmount})
- **Recommended Minimum Capital:** ${alloc.recommendedMinimumCapital} (Gap: ${alloc.capitalGap})
${Object.entries(alloc.buckets).map(([k, v]) => `- **${k}:** ${v.pct}% (${v.amount})`).join("\n")}

## Slide 8: Debt Service, +3% APR Shock, Cash Cycle & Governance
- **Loan Principal / APR / Term:** ${res.inputs.loanAmount} / ${res.inputs.loanApr}% / ${res.inputs.loanTermMonths ?? "N/A"} mo
- **Monthly EMI:** ${m.monthlyLoanEmi} (${m.emiToRevenuePctAtTarget ?? 0}% of target revenue)
- **DSCR Safety:** Base ${m.dscrAtTarget ?? "N/A"}x | Stress ${s.dscrAtTarget ?? "N/A"}x | **+3% Floating APR DSCR:** ${res.debtAndWorkingCapital?.dscrAtPlus3Apr ?? "N/A"}x
- **Cash-Conversion Cycle (DSO+DIO-DPO):** ${res.debtAndWorkingCapital?.cashConversionCycleDays ?? 0} days | +50% Order Surge Cash Need: ${res.debtAndWorkingCapital?.orderSurge50PctWorkingCapitalNeeded ?? 0}
- **Founder Loss-Survival & Partners:** ${res.personalSurvival?.lossAbsorptionVerdict ?? "NOT_PROVIDED"} (${res.personalSurvival?.personalRunwayIfBusinessFailsMonths ?? "N/A"} mo emergency buffer) | ${res.cofounderGovernance?.summary ?? "Solo"}

## Slide 9: Tax Cliffs, Concentration & Regulatory Safeguards
- **Statutory Tax Cliff:** ${res.taxAndCompliance?.indirectTaxRule ?? "Verify local threshold"} (${res.taxAndCompliance?.crossesTaxCliff ? "CROSSED" : "Under Cliff"})
- **Customer Concentration:** Top Client ${res.debtAndWorkingCapital?.topCustomerSharePct ?? 0}% | Single Supplier Risk: ${res.debtAndWorkingCapital?.singleSupplierDependency ? "YES" : "No"}
${permits.map((p) => `- **Mandatory Permit:** ${p}`).join("\n")}

## Slide 10: Next 14-Day Validation Milestones
${(res.recommendations?.fixMyBusiness?.actions ?? []).map((a) => `- ${a}`).join("\n")}
`;
}

export function lintReportForBlindSpots(markdownText, res) {
  const blindSpots = [];
  const txt = String(markdownText ?? "");

  if ((res?.evidenceReport?.evidenceConfidencePct ?? 0) < 40) {
    blindSpots.push(
      `LOW_PROOF_CONFIDENCE (${res?.evidenceReport?.evidenceConfidencePct ?? 0}%): Key demand numbers are still estimates—run a 7-day pre-order test before signing leases/loans.`
    );
  }
  if (
    (res?.inputs?.loanAmount ?? 0) > 0 &&
    res?.personalSurvival?.lossAbsorptionVerdict === "NOT_PROVIDED"
  ) {
    blindSpots.push(
      "MISSING_LENDER_PERSONAL_FALLBACK: Business requests a loan without personal living-bill / property collateral stress check."
    );
  }
  if (!/break-even|DSCR|contribution margin|Profit First/i.test(txt)) {
    blindSpots.push("MISSING_UNIT_ECONOMICS_CONTEXT: Add break-even and cashflow safety explanations.");
  }
  if (!/Mandatory Permit|GST|FSSAI|Tax Cliff/i.test(txt)) {
    blindSpots.push("MISSING_PERMIT_OR_TAX_SECTION: Include Day-1 permits and statutory tax threshold.");
  }

  const readerQualityScore = Math.max(0, 100 - blindSpots.length * 20);
  return {
    readerQualityScore,
    passed: blindSpots.length === 0,
    blindSpots,
  };
}

export function generateExecutiveReportMarkdown(meta, res, stratOut, regionalData) {
  const tornadoRows = (res.sensitivityTornado?.drivers ?? [])
    .map((d) => `| ${d.variable} | ${d.shockedMonthlyValue} | ${d.deltaMonthlyImpact >= 0 ? "+" : ""}${d.deltaMonthlyImpact} |`)
    .join("\n");
  const cohortRows = (res.cohortRetentionGrid ?? [])
    .map((c) => `| Month ${c.month} | ${c.survivingPct}% | ${c.cohortRevenuePer100Signups} |`)
    .join("\n");

  const draft = `# Business Viability & Institutional Due-Diligence Report: ${meta.idea || "Venture"}

- **Verdict Cap:** \`${res.guardrails.recommendedDirectiveCap}\` | **Evidence Confidence:** ${res.evidenceReport?.evidenceConfidencePct ?? 25}% \`[Exact Math + ${res.evidence?.confidenceNote ?? "Estimate"}]\`
- **Year-3 Failure Pre-Mortem:** ${res.evidenceReport?.year3FailureObituary ?? "N/A"}
- **Live Interactive Link:** ${res.simulatorShareUrl}

## Deterministic Tornado Sensitivity (${res.sensitivityTornado?.metricMeasured ?? "Monthly Net"})
| Single Variable Shock | Resulting Value | Net Impact Delta |
| :--- | :---: | :---: |
${tornadoRows}

## 12-Month Vintage Retention Cohort Decay
| Horizon | Surviving Customers % | Monthly Revenue / 100 Signups |
| :--- | :---: | :---: |
${cohortRows}

${generatePitchOutlineMarkdown(meta, res, stratOut, regionalData)}
`;

  const lint = lintReportForBlindSpots(draft, res);
  const auditFooter = `\n## Second-Pass Clean-Reader Blind-Spot Audit (\`doc-coauthoring\` Gate)\n- **Reader Readiness Score:** ${lint.readerQualityScore}/100\n${lint.blindSpots.length ? lint.blindSpots.map((b) => `- **Flag:** ${b}`).join("\n") : "- **Status:** All required proof, loan, tax, and safety checks passed."}\n`;
  return `${draft}${auditFooter}`;
}

export function buildFullBundlePayloads({ meta, input, res, stratOut, regionalData }) {
  return {
    "validation-report.md": generateExecutiveReportMarkdown(meta, res, stratOut, regionalData),
    "cashflow-60mo.csv": generate60MonthCsv(input),
    "financial-model-4tabs.xlsx": generateFinancialWorkbookXlsx(input),
    "pitch-memo-10slides.md": generatePitchOutlineMarkdown(meta, res, stratOut, regionalData),
    "smoke-test-pilot.html": generateSmokeTestLandingHtml({
      title: meta.idea || "Early-Access Pilot",
      subtitle: `Built for ${meta.buyer || "early adopters"} in ${meta.location || "your area"}`,
      priceLabel: String(input.price),
    }),
    "founder-state.json": JSON.stringify(
      {
        updatedAt: new Date().toISOString(),
        meta,
        input,
        summary: {
          verdict: res.guardrails.recommendedDirectiveCap,
          confidencePct: res.evidenceReport?.evidenceConfidencePct,
        },
      },
      null,
      2
    ),
  };
}

export function generateSmokeTestLandingHtml({
  title,
  subtitle,
  priceLabel,
  ctaText = "Reserve Early Access",
  offerBullets = [],
}) {
  const safeTitle = escapeHtml(title || "Early-Access Offer");
  const safeSub = escapeHtml(
    subtitle || "Validate real demand in 7 days before committing major capital."
  );
  const safePrice = escapeHtml(priceLabel || "$49");
  const safeCta = escapeHtml(ctaText);
  const bullets =
    offerBullets.length > 0
      ? offerBullets
      : [
          "Solve the #1 urgent pain point without messy workarounds",
          "Founding-member pricing locked in before public launch",
          "100% refundable if pilot batch does not ship on schedule",
        ];

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <style>
      body { font-family: system-ui, sans-serif; margin: 0; background: #0f172a; color: #f8fafc; line-height: 1.5; }
      .wrap { max-width: 680px; margin: 4rem auto; padding: 2rem; background: #1e293b; border: 1px solid #334155; border-radius: 12px; }
      .price { display: inline-block; background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid #38bdf8; padding: 0.25rem 0.7rem; border-radius: 999px; font-weight: 700; font-size: 0.9rem; }
      h1 { margin: 0.75rem 0 0.5rem; font-size: 1.9rem; }
      p { color: #cbd5e1; }
      ul { margin: 1.25rem 0; padding-left: 1.25rem; }
      li { margin-bottom: 0.45rem; }
      form { display: flex; flex-wrap: wrap; gap: 0.65rem; margin-top: 1.5rem; }
      input { flex: 1; min-width: 220px; padding: 0.7rem 0.85rem; border-radius: 8px; border: 1px solid #475569; background: #0f172a; color: #f8fafc; }
      button { padding: 0.7rem 1.2rem; border-radius: 8px; border: none; background: #0284c7; color: #fff; font-weight: 700; cursor: pointer; }
      .note { margin-top: 0.85rem; font-size: 0.85rem; color: #94a3b8; }
    </style>
  </head>
  <body>
    <main class="wrap">
      <span class="price">Pilot Offer: ${safePrice}</span>
      <h1>${safeTitle}</h1>
      <p>${safeSub}</p>
      <ul>
        ${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("\n        ")}
      </ul>
      <form onsubmit="event.preventDefault(); document.getElementById('status').textContent = 'Recorded intent! Connect Formspree/Stripe/WhatsApp link before running ads.';">
        <input type="email" required placeholder="Enter your email or WhatsApp number" />
        <button type="submit">${safeCta}</button>
      </form>
      <p id="status" class="note">Smoke-test template generated by business-validator-skill. Wire your checkout/deposit link before driving traffic.</p>
    </main>
  </body>
</html>
`;
}

const entryPath = typeof process !== "undefined" ? process.argv?.[1] : undefined;
const isMain =
  Boolean(entryPath) &&
  (import.meta.url === `file:///${entryPath.replace(/\\/g, "/")}` ||
    entryPath.endsWith("export_deliverables.mjs"));

if (isMain) {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log("Usage: node scripts/export_deliverables.mjs --smoke-test --title \"Offer\" --subtitle \"Details\" --price \"$49\"");
    process.exit(0);
  }
  const getFlag = (name) => {
    const idx = argv.indexOf(name);
    return idx !== -1 ? argv[idx + 1] : null;
  };
  if (argv.includes("--smoke-test")) {
    const html = generateSmokeTestLandingHtml({
      title: getFlag("--title") || "Early-Access Pilot Offer",
      subtitle: getFlag("--subtitle") || "Validate real demand in 7 days before committing major capital.",
      priceLabel: getFlag("--price") || "$49",
    });
    process.stdout.write(html);
  } else {
    console.log("Usage: node scripts/export_deliverables.mjs --smoke-test --title \"Offer\" --subtitle \"Details\" --price \"$49\"");
  }
}
