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

export function generateInteractiveInvestorHtml({ meta = {}, input = {}, res = {}, stratOut = null, regionalData = null } = {}) {
  const safeIdea = escapeHtml(meta.idea || `${(input.archetype || "Venture").toUpperCase()} Investor Report`);
  const safeLoc = escapeHtml(meta.location || input.region || "Global");
  const safeBuyer = escapeHtml(meta.buyer || "Target Customer Wedge");
  const verdict = escapeHtml(res?.guardrails?.recommendedDirectiveCap || "PIVOT");
  const confidence = Number(res?.evidenceReport?.evidenceConfidencePct ?? 25);

  const safeJson = (obj) => JSON.stringify(obj ?? {}).replace(/</g, "\\u003c");
  const tornadoBars = (res?.sensitivityTornado?.drivers ?? [])
    .map(
      (d) =>
        `<div class="bar-row"><span>${escapeHtml(d.variable)}</span><strong>${d.deltaMonthlyImpact >= 0 ? "+" : ""}${Math.round(d.deltaMonthlyImpact)}/mo</strong></div>`
    )
    .join("");
  const cohortRows = (res?.cohortRetentionGrid ?? [])
    .map(
      (c) =>
        `<tr><td>Month ${c.month}</td><td>${c.survivingPct}%</td><td>${c.cohortRevenuePer100Signups}</td></tr>`
    )
    .join("");
  const permitList = (regionalData?.mandatoryDay1Permits ?? [])
    .slice(0, 6)
    .map((p) => `<li>${escapeHtml(p)}</li>`)
    .join("");
  const topStrategy = stratOut?.rankedStrategies?.[0]?.name
    ? escapeHtml(stratOut.rankedStrategies[0].name)
    : "Custom Profitable Operating Playbook";

  const seedState = safeJson({
    price: Number(input.price || 50),
    discountRate: Number(input.discountRate || 0),
    platformFee: Number(input.platformFee || 0),
    takeRate: Number(input.takeRate ?? 1),
    refundRate: Number(input.refundRate || 0),
    gatewayFee: Number(input.gatewayFee || 0),
    directCost: Number(input.directCost || 0),
    fixedMonthly: Number(input.fixedMonthly || 0),
    ownerDraw: Number(input.ownerDraw || 0),
    cac: Number(input.cac || 0),
    organicShare: Number(input.organicShare || 0),
    capital: Number(input.capital || 10000),
    loanAmount: Number(input.loanAmount || 0),
    loanApr: Number(input.loanApr || 0),
    loanTermMonths: Number(input.loanTermMonths || 36),
    upfrontCapex: Number(input.upfrontCapex || 0),
    targetMonthlyUnits: Number(input.targetMonthlyUnits || 50),
  });

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Interactive Investor Report — ${safeIdea}</title>
    <style>
      :root { --bg: #0b1120; --card: #131c31; --border: #24324d; --text: #f1f5f9; --muted: #94a3b8; --accent: #38bdf8; --good: #22c55e; --warn: #f59e0b; --bad: #ef4444; }
      * { box-sizing: border-box; }
      body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); line-height: 1.5; padding: 1.5rem; }
      .wrap { max-width: 1120px; margin: 0 auto; display: grid; gap: 1.25rem; }
      .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem; }
      .hero { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; }
      .badge { padding: 0.35rem 0.85rem; border-radius: 999px; font-weight: 700; font-size: 0.9rem; border: 1px solid currentColor; }
      .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 0.85rem; }
      .kpi { background: #0f172a; border: 1px solid var(--border); border-radius: 10px; padding: 0.85rem; }
      .kpi small { color: var(--muted); display: block; font-size: 0.78rem; }
      .kpi strong { font-size: 1.25rem; color: var(--accent); }
      .sliders { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
      .slider-item label { display: flex; justify-content: space-between; font-size: 0.88rem; margin-bottom: 0.3rem; }
      input[type="range"] { width: 100%; accent-color: var(--accent); }
      .two-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.25rem; }
      table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
      th, td { text-align: left; padding: 0.45rem 0.6rem; border-bottom: 1px solid var(--border); }
      .bar-row { display: flex; justify-content: space-between; padding: 0.4rem 0; border-bottom: 1px dashed var(--border); font-size: 0.9rem; }
    </style>
  </head>
  <body>
    <main class="wrap">
      <section class="card hero">
        <div>
          <h1 style="margin:0 0 0.25rem;">${safeIdea} — Interactive Investor Due-Diligence Dashboard</h1>
          <div style="color:var(--muted);font-size:0.92rem;">Location: ${safeLoc} · Target Buyer: ${safeBuyer} · Evidence Confidence: ${confidence}% · Recommended Playbook: ${topStrategy}</div>
        </div>
        <span id="liveBadge" class="badge" style="color:var(--accent)">${verdict}</span>
      </section>

      <section class="card">
        <h2 style="margin-top:0;">Live Sensitivity Sandbox (Zero Backend — Adjust Assumptions)</h2>
        <div class="sliders">
          <div class="slider-item">
            <label>Price per Unit <strong id="valPrice"></strong></label>
            <input id="slPrice" type="range" />
          </div>
          <div class="slider-item">
            <label>Monthly Sales Volume <strong id="valUnits"></strong></label>
            <input id="slUnits" type="range" />
          </div>
          <div class="slider-item">
            <label>Paid CAC <strong id="valCac"></strong></label>
            <input id="slCac" type="range" />
          </div>
          <div class="slider-item">
            <label>Fixed Monthly Burn <strong id="valFixed"></strong></label>
            <input id="slFixed" type="range" />
          </div>
          <div class="slider-item">
            <label>Loan APR % <strong id="valApr"></strong></label>
            <input id="slApr" type="range" />
          </div>
        </div>
        <div class="kpi-grid" style="margin-top:1rem;">
          <div class="kpi"><small>Contribution Margin / Unit</small><strong id="kpiMargin">-</strong></div>
          <div class="kpi"><small>Break-Even Units / Mo</small><strong id="kpiBreakEven">-</strong></div>
          <div class="kpi"><small>Base Monthly Net</small><strong id="kpiNet">-</strong></div>
          <div class="kpi"><small>Stress Net (CAC+50%, Cost+15%)</small><strong id="kpiStress">-</strong></div>
          <div class="kpi"><small>Stress Debt Coverage (DSCR)</small><strong id="kpiDscr">-</strong></div>
          <div class="kpi"><small>Pre-Mortem Year-3 Risk</small><strong style="font-size:0.88rem;color:var(--warn)">${escapeHtml(res?.evidenceReport?.evidenceConfidencePct ?? 25)}% Proof</strong></div>
        </div>
      </section>

      <section class="two-col">
        <div class="card">
          <h3 style="margin-top:0;">Deterministic Tornado Sensitivity</h3>
          ${tornadoBars || "<p>Run viability math to populate sensitivity bars.</p>"}
        </div>
        <div class="card">
          <h3 style="margin-top:0;">12-Month Vintage Retention Decay</h3>
          <table><thead><tr><th>Horizon</th><th>Surviving %</th><th>Rev / 100 Signups</th></tr></thead><tbody>${cohortRows}</tbody></table>
        </div>
      </section>

      <section class="two-col">
        <div class="card">
          <h3 style="margin-top:0;">Profit First & Cash Cycle</h3>
          <p><strong>Real Revenue %:</strong> ${res?.profitFirst?.targetCaps?.realRevenuePct ?? 100}% · <strong>Cash Conversion Cycle:</strong> ${res?.debtAndWorkingCapital?.cashConversionCycleDays ?? 0} days</p>
          <p><strong>Year-3 Failure Obituary:</strong> ${escapeHtml(res?.evidenceReport?.year3FailureObituary || "Add real customer proof before committing leases or fixed debt.")}</p>
        </div>
        <div class="card">
          <h3 style="margin-top:0;">Mandatory Day-1 Permits & Precautions</h3>
          <ul>${permitList || "<li>Verify city zoning, trade license & statutory tax registration locally.</li>"}</ul>
        </div>
      </section>
    </main>
    <script>
      const BASE = ${seedState};
      const fmt = (n) => Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "N/A";
      const setupSlider = (id, min, max, step, val) => {
        const el = document.getElementById(id);
        el.min = min; el.max = max; el.step = step; el.value = val;
        return el;
      };
      const sPrice = setupSlider("slPrice", Math.max(1, Math.round(BASE.price * 0.4)), Math.max(10, Math.round(BASE.price * 2.5)), Math.max(1, Math.round(BASE.price * 0.02)), BASE.price);
      const sUnits = setupSlider("slUnits", 1, Math.max(20, Math.round(BASE.targetMonthlyUnits * 3)), 1, BASE.targetMonthlyUnits);
      const sCac = setupSlider("slCac", 0, Math.max(50, Math.round(BASE.cac * 3 || 200)), 1, BASE.cac);
      const sFixed = setupSlider("slFixed", 0, Math.max(1000, Math.round((BASE.fixedMonthly + BASE.ownerDraw) * 2.5)), 50, BASE.fixedMonthly);
      const sApr = setupSlider("slApr", 0, 36, 0.5, BASE.loanApr);

      function emi(principal, apr, months) {
        if (principal <= 0) return 0;
        const r = apr / 100 / 12;
        if (r === 0) return principal / months;
        return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
      }

      function recalc() {
        const price = Number(sPrice.value);
        const units = Number(sUnits.value);
        const cac = Number(sCac.value);
        const fixed = Number(sFixed.value) + BASE.ownerDraw;
        const apr = Number(sApr.value);

        document.getElementById("valPrice").textContent = fmt(price);
        document.getElementById("valUnits").textContent = fmt(units);
        document.getElementById("valCac").textContent = fmt(cac);
        document.getElementById("valFixed").textContent = fmt(fixed);
        document.getElementById("valApr").textContent = fmt(apr) + "%";

        const realized = price * (1 - BASE.discountRate) * BASE.takeRate * (1 - BASE.platformFee) * (1 - BASE.refundRate) * (1 - BASE.gatewayFee);
        const margin = realized - BASE.directCost;
        const blendedCac = cac * (1 - BASE.organicShare);
        const netUnitAfterCac = margin - blendedCac * 0.35;
        const debt = emi(BASE.loanAmount, apr, BASE.loanTermMonths);
        const baseNet = units * margin - units * blendedCac - fixed - debt;
        const stressMargin = realized - BASE.directCost * 1.15;
        const stressCac = blendedCac * 1.5;
        const stressNet = units * stressMargin - units * stressCac - fixed * 1.05 - debt;
        const dscr = debt > 0 ? (stressNet + debt) / debt : null;
        const be = margin > 0 ? Math.ceil((fixed + debt) / margin) : Infinity;

        document.getElementById("kpiMargin").textContent = fmt(margin);
        document.getElementById("kpiBreakEven").textContent = Number.isFinite(be) ? fmt(be) : "Unprofitable";
        document.getElementById("kpiNet").textContent = fmt(baseNet);
        document.getElementById("kpiStress").textContent = fmt(stressNet);
        document.getElementById("kpiDscr").textContent = dscr === null ? "No Loan" : dscr.toFixed(2) + "x";

        const badge = document.getElementById("liveBadge");
        if (margin <= 0 || (stressNet < 0 && netUnitAfterCac < 0)) {
          badge.textContent = "KILL / UNPROFITABLE";
          badge.style.color = "var(--bad)";
        } else if (stressNet < 0 || (dscr !== null && dscr < 1.25)) {
          badge.textContent = "PIVOT / FIX TERMS";
          badge.style.color = "var(--warn)";
        } else {
          badge.textContent = "GO ELIGIBLE";
          badge.style.color = "var(--good)";
        }
      }

      [sPrice, sUnits, sCac, sFixed, sApr].forEach((el) => el.addEventListener("input", recalc));
      recalc();
    </script>
  </body>
</html>
`;
}

export function buildFullBundlePayloads({ meta, input, res, stratOut, regionalData }) {
  return {
    "validation-report.md": generateExecutiveReportMarkdown(meta, res, stratOut, regionalData),
    "investor-dashboard.html": generateInteractiveInvestorHtml({ meta, input, res, stratOut, regionalData }),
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
