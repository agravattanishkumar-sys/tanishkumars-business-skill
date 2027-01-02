/**
 * Browser-safe & Node-safe deliverable exporters for business-validator-skill.
 * Zero Node built-in imports so web/index.html can import directly in the browser.
 * Generates:
 *   0. 00-START-HERE.html Turnkey Diligence Bundle Index
 *   1. Executive Report Markdown (In Simple Words, Council, Turnaround, Benchmarks, Blind-Spot Gate)
 *   2. Interactive Investor HTML Dashboard (3 Live SVG Charts, Presets, Print PDF, Copy JSON)
 *   3. 60-Month Financial Model CSV (Excel / Google Sheets ready)
 *   4. 5-Tab Live-Formula Excel (.xlsx) Workbook
 *   5. 10-Slide Investor & Bank-Loan Pitch Outline (Markdown)
 *   6. Single-file HTML Smoke-Test Landing Page (7-day demand validation)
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
  if (/\b(delve|synergy|tapestry|paradigm shift|game-changer)\b/i.test(txt)) {
    blindSpots.push("AI_SLOP_TONE: Replace robotic buzzwords (delve, synergy, tapestry, game-changer) with plain everyday words.");
  }

  const readerQualityScore = Math.max(0, 100 - blindSpots.length * 20);
  return {
    readerQualityScore,
    passed: blindSpots.length === 0,
    blindSpots,
  };
}

export function resolveEvidenceBadge(res, meta = {}) {
  if (meta?.provenanceLabel) return meta.provenanceLabel;
  const proof = res?.inputs?.proofLevel || "guessed";
  if (proof === "paying") return "[Paying Pilot / Verified]";
  if (proof === "preorders") return "[Pre-Orders / Paid Deposit]";
  if (proof === "interviewed") return "[Customer Interviews]";
  return "[Unverified Guess — High Risk]";
}

/**
 * Pure browser-safe & Node-safe 4-Persona Multi-Agent Council evaluator.
 */
export function computeCouncilMatrix(res, stratOut = null, regionalData = null, meta = {}) {
  const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
  const inp = res?.inputs || {};
  const m = res?.metrics || {};
  const region = inp.region || meta.region || "us_canada";
  const archetype = inp.archetype || meta.archetype || "general";
  const location = meta.location || meta.city || region;
  const idea = meta.idea || `${archetype.toUpperCase()} Venture`;

  // 1. Unit-Economics CFO
  let cfoScore = 80;
  const cfoFindings = [];
  if ((m.contributionMargin ?? 0) <= 0) {
    cfoScore -= 60;
    cfoFindings.push("Negative contribution margin per sale; every unit loses money.");
  } else if ((m.contributionMarginPct ?? 0) < 35) {
    cfoScore -= 20;
    cfoFindings.push(`Thin contribution margin (${m.contributionMarginPct}%).`);
  }
  if (m.ltvToCac !== null && m.ltvToCac !== undefined && m.ltvToCac < 3) {
    cfoScore -= 25;
    cfoFindings.push(`LTV:CAC is ${m.ltvToCac}x (< 3x safety threshold).`);
  }
  if (res?.scenarios?.stressCase?.monthlyNetAtTarget !== null && res?.scenarios?.stressCase?.monthlyNetAtTarget !== undefined && res.scenarios.stressCase.monthlyNetAtTarget < 0) {
    cfoScore -= 20;
    cfoFindings.push(`Downside stress net cashflow turns negative (${res.scenarios.stressCase.monthlyNetAtTarget}/mo).`);
  }
  if ((res?.debtAndWorkingCapital?.cashConversionCycleDays ?? 0) > 45) {
    cfoScore -= 10;
    cfoFindings.push(`Slow cash conversion cycle (${res.debtAndWorkingCapital.cashConversionCycleDays} days).`);
  }
  if (cfoFindings.length === 0) {
    cfoFindings.push("Base and stress unit economics remain cash-positive with strong LTV:CAC.");
  }
  cfoScore = clamp(cfoScore);

  // 2. Local Catch & Municipal / Regulatory Auditor
  let muniScore = 78;
  const muniFindings = [];
  const day1Permits = regionalData?.mandatoryDay1Permits ?? [];
  if (day1Permits.length > 0) {
    muniFindings.push(`Mandatory Day-1 municipal/statutory permits (${day1Permits.length}): ${day1Permits.slice(0, 3).join("; ")}.`);
  } else {
    muniFindings.push("No pre-mapped Day-1 permit dataset for this archetype—verify city zoning, trade license, and tax registration manually.");
    muniScore -= 8;
  }
  if (res?.taxAndCompliance?.crossesTaxCliff || res?.taxAndCompliance?.approachingTaxCliff) {
    muniScore -= 15;
    muniFindings.push(`Revenue triggers statutory tax cliff (${res.taxAndCompliance.indirectTaxRule || "GST/VAT registration required"}).`);
  }
  if (res?.personalSurvival?.lossAbsorptionVerdict === "AT_RISK" || inp.pledgingProperty) {
    muniScore -= 25;
    muniFindings.push("Personal household bills or pledged property face severe loss exposure.");
  }
  if (regionalData?.silentCatches?.[0]) {
    muniFindings.push(`Regional catch: ${regionalData.silentCatches[0]}`);
  }
  muniScore = clamp(muniScore);

  // 3. Skeptical Customer & Mom-Test Panelist
  let customerScore = 72;
  const customerFindings = [];
  const proof = inp.proofLevel || "guessed";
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
  if ((m.organicShare ?? 0) < 0.2 && (m.blendedCac ?? 0) > 0) {
    customerScore -= 12;
    customerFindings.push("Heavy paid-ad dependency (<20% organic traffic) risks auction inflation.");
  }
  if ((res?.operationsAndRetention?.habitStrengthScore ?? 50) < 45) {
    customerScore -= 10;
    customerFindings.push("Low habit frequency increases churn unless retention triggers are built in.");
  }
  if (customerFindings.length === 0) {
    customerFindings.push("Customer urgency and organic acquisition mix look healthy.");
  }
  customerScore = clamp(customerScore);

  // 4. Strategy, Moat & Supply-Chain Red Team
  let redTeamScore = 75;
  const redFindings = [];
  const activeMoats = stratOut?.strategyArchitecture?.sevenPowers?.activeCount ?? 0;
  if (activeMoats === 0) {
    redTeamScore -= 22;
    redFindings.push("Zero durable 7-Powers moats declared; vulnerable to 90-day incumbent cloning.");
  } else {
    redFindings.push(`Active moat pillars detected: ${activeMoats} (raises incumbent switching friction).`);
  }
  if ((res?.warnings || []).some((w) => w.startsWith("CUSTOMER_CONCENTRATION_RISK"))) {
    redTeamScore -= 18;
    redFindings.push("High single-customer concentration risk could collapse revenue abruptly.");
  }
  if ((res?.warnings || []).some((w) => w.startsWith("SINGLE_SUPPLIER_DEPENDENCY"))) {
    redTeamScore -= 15;
    redFindings.push("Single-supplier lock-in threatens fulfillment continuity.");
  }
  if ((stratOut?.strategyArchitecture?.rumeltKernel?.badStrategyFlags ?? []).length > 0) {
    redTeamScore -= 15;
    redFindings.push(`Strategy kernel weakness: ${stratOut.strategyArchitecture.rumeltKernel.badStrategyFlags[0]}`);
  }
  if (redFindings.length === 0) {
    redFindings.push("Supply chain, concentration, and strategic positioning clear red-team checks.");
  }
  redTeamScore = clamp(redTeamScore);

  const voteFor = (s) => (s >= 70 ? "GO" : s >= 45 ? "PIVOT" : "KILL");
  const members = [
    { role: "Unit-Economics CFO", score: cfoScore, vote: voteFor(cfoScore), findings: cfoFindings },
    { role: "Municipal & Regulatory Auditor", score: muniScore, vote: voteFor(muniScore), findings: muniFindings },
    { role: "Customer Skeptic & Mom-Test Panelist", score: customerScore, vote: voteFor(customerScore), findings: customerFindings },
    { role: "Strategy & Supply Red Team", score: redTeamScore, vote: voteFor(redTeamScore), findings: redFindings },
  ];

  const councilScore = Math.round(members.reduce((a, x) => a + x.score, 0) / members.length);
  const votes = members.map((x) => x.vote);
  const killVotes = votes.filter((v) => v === "KILL").length;
  const pivotVotes = votes.filter((v) => v === "PIVOT").length;

  let consensusVerdict = res?.guardrails?.recommendedDirectiveCap || "PIVOT";
  if (killVotes > 0 && consensusVerdict === "GO_ELIGIBLE") {
    consensusVerdict = "PIVOT";
  }

  const disagreements = [];
  if (new Set(votes).size > 1) {
    const bulls = members.filter((x) => x.vote === "GO").map((x) => x.role);
    const bears = members.filter((x) => x.vote !== "GO").map((x) => `${x.role} (${x.vote})`);
    disagreements.push({
      summary: `Split council: ${bulls.join(", ") || "None"} optimistic vs. ${bears.join(", ")} cautious.`,
      tieBreakRule: "Hard cashflow/municipal guardrails override marketing optimism until resolved.",
    });
  }

  return {
    idea,
    location,
    region,
    archetype,
    councilScore,
    consensusVerdict,
    hardGuardrailCap: res?.guardrails?.recommendedDirectiveCap || "PIVOT",
    voteTally: { GO: votes.filter((v) => v === "GO").length, PIVOT: pivotVotes, KILL: killVotes },
    members,
    disagreements,
  };
}

export function fmtCurrency(val, res = {}, meta = {}) {
  if (val === null || val === undefined || !Number.isFinite(Number(val))) return "N/A";
  const sym = meta?.currencySymbol || res?.currencyInfo?.symbol || "$";
  const n = Number(val);
  const abs = Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  return `${n < 0 ? "-" : ""}${sym}${abs}`;
}

export function buildHumanLocalizedScripts({ reportTone = "simple", priceLabel = "", dreamOutcome = "fix your #1 daily headache" } = {}) {
  const tone = String(reportTone || "simple").toLowerCase();
  const offerPrice = priceLabel || "this starter price";
  if (tone === "hinglish") {
    return {
      pilotScript: `Bhai/Sir, ek seedhi baat — main bada kharcha karne se pehle 14-day pilot chala raha hoon (${offerPrice}). Agar kaam pasand na aaye toh 100% paisa wapas. Try karenge?`,
      landlordScript: "Sir, pehle 6 mahine ka trial lock aur max 5% yearly rent increase likh dete hain. Agar kaam sahi chala toh 3 saal ka pakka agreement kar lenge — chalega?",
    };
  }
  if (tone === "spanish") {
    return {
      pilotScript: `Hola — antes de firmar gastos fijos grandes estoy probando un piloto de 14 días por ${offerPrice} para ${dreamOutcome}. Si no te sirve, te devuelvo el 100%. ¿Lo probamos?`,
      landlordScript: "Hola — busco un contrato inicial de 6 meses con tope de aumento anual del 5% antes de invertir en local. Si todo va bien al mes 6, firmamos 3 años fijos. ¿Te funciona?",
    };
  }
  if (tone === "boardroom") {
    return {
      pilotScript: `We are running a capped 14-day validation cohort at ${offerPrice} backed by an unconditional refund SLA to verify willingness-to-pay prior to capex lock-in.`,
      landlordScript: "We propose a 6-month break-clause pilot with a 5% annual escalation cap before committing to a 36-month commercial lease.",
    };
  }
  return {
    pilotScript: `Hey [Name], quick honest check — I'm testing a small batch before locking a full lease or big budget. Want a 14-day pilot at ${offerPrice} with 100% money back if it doesn't help?`,
    landlordScript: "Hi [Name], before we spend on fit-out/signage, can we sign a 6-month trial option with a 5% annual rent cap? If demand passes Month 6, we lock a 3-year lease.",
  };
}

export const REPORT_TONES = {
  simple: "Simple English (Explain Like I'm 18)",
  hinglish: "Hinglish / Indian Street Founder",
  spanish: "Español Simple (Claro y Directo)",
  boardroom: "Boardroom / Institutional VC",
};

/**
 * Normalizes a full viability evaluation (or pre-summarized snapshot) into compact comparison metrics.
 */
export function summarizeRunForComparison(resOrSummary) {
  if (!resOrSummary) return null;
  if ("directive" in resOrSummary && !("guardrails" in resOrSummary)) {
    return resOrSummary;
  }
  return {
    directive: resOrSummary?.guardrails?.recommendedDirectiveCap ?? "N/A",
    baseYearsSurvived: resOrSummary?.sustainability5Years?.baseCase?.yearsSurvived ?? null,
    stressYearsSurvived: resOrSummary?.sustainability5Years?.stressCase?.yearsSurvived ?? null,
    ltvToCac: resOrSummary?.metrics?.ltvToCac ?? null,
    monthlyNetAtTarget: resOrSummary?.metrics?.monthlyNetAtTarget ?? null,
    dscrAtTarget: resOrSummary?.metrics?.dscrAtTarget ?? null,
    realHourlyWage: resOrSummary?.founderRealityCheck?.realHourlyWage ?? null,
    survive2YearsPct: resOrSummary?.survivalProbability?.survive2YearsPct ?? null,
    breakEvenUnitsPerMonth: resOrSummary?.metrics?.breakEvenUnitsPerMonth ?? null,
  };
}

/**
 * Computes side-by-side metric comparison rows with directional improvement flags.
 */
export function buildRunComparisonRows(
  currentResOrSummary,
  baselineResOrSummary,
  {
    formatNumber = (n) => (n === null || n === undefined ? "N/A" : Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 })),
    formatMoney = (n) => (n === null || n === undefined ? "N/A" : `${Number(n) < 0 ? "-" : ""}$${Math.abs(Number(n)).toLocaleString(undefined, { maximumFractionDigits: 2 })}`),
  } = {}
) {
  const c = summarizeRunForComparison(currentResOrSummary);
  const b = summarizeRunForComparison(baselineResOrSummary);
  if (!c || !b) return [];

  const rank = { KILL: 0, PIVOT: 1, GO_ELIGIBLE: 2 };
  const dirDiff = (rank[c.directive] ?? -1) - (rank[b.directive] ?? -1);
  const dirStatus = dirDiff > 0 ? "better" : dirDiff < 0 ? "worse" : "neutral";

  const makeRow = (label, curr, prev, { suffix = "", isMoney = false, lowerIsBetter = false } = {}) => {
    if (curr === null || curr === undefined || prev === null || prev === undefined) {
      return { label, value: "N/A", diff: 0, direction: "neutral" };
    }
    const diff = Number(curr) - Number(prev);
    const fmtVal = (v) => (isMoney ? formatMoney(v) : `${formatNumber(v)}${suffix}`);
    const absFmt = isMoney ? formatMoney(diff) : `${diff > 0 ? "+" : ""}${formatNumber(diff)}${suffix}`;
    const signedDiff = isMoney && diff > 0 ? `+${absFmt}` : absFmt;
    let direction = "neutral";
    if (Math.abs(diff) > 1e-6) {
      direction = (lowerIsBetter ? diff < 0 : diff > 0) ? "better" : "worse";
    }
    return {
      label,
      value: `${fmtVal(curr)} (${signedDiff})`,
      diff,
      direction,
    };
  };

  return [
    { label: "Directive", value: `${c.directive} (vs ${b.directive})`, diff: dirDiff, direction: dirStatus },
    makeRow("Base Survival", c.baseYearsSurvived, b.baseYearsSurvived, { suffix: " yrs" }),
    makeRow("Stress Survival", c.stressYearsSurvived, b.stressYearsSurvived, { suffix: " yrs" }),
    makeRow("2-Yr Win %", c.survive2YearsPct, b.survive2YearsPct, { suffix: "%" }),
    makeRow("LTV : CAC", c.ltvToCac, b.ltvToCac, { suffix: "x" }),
    makeRow("Monthly Net", c.monthlyNetAtTarget, b.monthlyNetAtTarget, { isMoney: true }),
    makeRow("Real Hourly Wage", c.realHourlyWage, b.realHourlyWage, { isMoney: true }),
    makeRow("Break-Even Sales", c.breakEvenUnitsPerMonth, b.breakEvenUnitsPerMonth, { suffix: "/mo", lowerIsBetter: true }),
    makeRow("DSCR", c.dscrAtTarget, b.dscrAtTarget, { suffix: "x" }),
  ];
}

export function buildInSimpleWordsLines(res, meta = {}) {
  const m = res?.metrics || {};
  const runway = m.runwayMonthsAtTarget ?? m.zeroRevenueRunwayMonths ?? "N/A";
  const personal = res?.personalSurvival?.lossAbsorptionVerdict || "NOT_PROVIDED";
  const safety =
    m.dscrAtTarget !== null && m.dscrAtTarget !== undefined
      ? `${m.dscrAtTarget}x debt cushion (>=1.25x is safe)`
      : "Zero business debt";
  const reality = res?.founderRealityCheck;
  const hourly =
    reality?.realHourlyWage !== undefined
      ? `${fmtCurrency(reality.realHourlyWage, res, meta)}/hr across ~${reality.hoursPerWeekAssumed} hrs/wk`
      : null;

  const tone = String(meta?.reportTone || "simple").toLowerCase();
  const kept = fmtCurrency(m.contributionMargin ?? 0, res, meta);
  const netBase = fmtCurrency(m.monthlyNetAtTarget, res, meta);
  const netStress = fmtCurrency(res?.scenarios?.stressCase?.monthlyNetAtTarget, res, meta);
  const beUnits = m.breakEvenUnitsPerMonth ?? "N/A";

  if (tone === "hinglish") {
    return [
      `**Har sale par aapke haath mein bachta hai:** ${kept} (${m.contributionMarginPct ?? 0}% margin after costs & fees)`,
      `**Mahine ka fixed kharcha aur bills nikalne ke liye chahiye:** Kam se kam **${beUnits} sales/month**`,
      `**Target volume par mahine ki net kamai:** ${netBase} (Mushkil mahine / Stress case mein: ${netStress})`,
      `**Agar sale ruk jaye toh cash kitne mahine chalega:** ${runway} months | **Loan Safety:** ${safety}`,
      `**Agar business fail ho toh ghar aur family safety:** ${personal}${hourly ? ` | **Asli Ghante ki Kamai:** ${hourly}` : ""}`,
    ];
  }

  if (tone === "spanish") {
    return [
      `**Ganancia neta por cada venta:** ${kept} (${m.contributionMarginPct ?? 0}% libre después de costos y comisiones)`,
      `**Ventas mínimas al mes para pagar gastos fijos:** ${beUnits} ventas/mes`,
      `**Ganancia mensual estimada con tu meta:** ${netBase} (En escenario difícil: ${netStress})`,
      `**Meses de reserva si bajan las ventas:** ${runway} meses | **Seguridad de deuda:** ${safety}`,
      `**Respaldo personal si el negocio falla:** ${personal}${hourly ? ` | **Pago real por hora:** ${hourly}` : ""}`,
    ];
  }

  if (tone === "boardroom") {
    return [
      `**Unit Contribution Margin:** ${kept} (${m.contributionMarginPct ?? 0}% after fees & COGS)`,
      `**Operating Break-Even Volume:** ${beUnits} units/month`,
      `**Monthly Operating Net (Base vs. Stress):** ${netBase} vs. ${netStress}`,
      `**Zero-Revenue Liquidity Runway & Covenant Cushion:** ${runway} months | ${safety}`,
      `**Guarantor Solvency & Founder Hourly Yield:** ${personal}${hourly ? ` | ${hourly}` : ""}`,
    ];
  }

  return [
    `**Profit kept per sale:** ${kept} (${m.contributionMarginPct ?? 0}% of revenue kept after direct costs & fees)`,
    `**Sales needed per month to pay bills:** ${beUnits} units/month`,
    `**Monthly profit after bills at target sales:** ${netBase} (Worst-case Stress: ${netStress})`,
    `**Months before cash runs out if stalled:** ${runway} months | **Loan safety margin:** ${safety}`,
    `**Personal survival check if the business fails:** ${personal}${hourly ? ` | **Real Founder Hourly Wage:** ${hourly}` : ""}`,
  ];
}

function buildBenchmarkComparisonRows(res, regionalData) {
  if (!regionalData) return [];
  const m = res?.metrics || {};
  const inp = res?.inputs || {};
  const rows = [];
  if (Array.isArray(regionalData.typicalGrossMarginPct)) {
    const [lo, hi] = regionalData.typicalGrossMarginPct;
    const status = m.contributionMarginPct >= lo ? "Matches/Beats Baseline" : `Below ${lo}% Norm`;
    rows.push({ metric: "Contribution Margin %", yours: `${m.contributionMarginPct}%`, benchmark: `${lo}%–${hi}%`, status });
  }
  const churnNorm = regionalData.monthlyChurnPct;
  if (Array.isArray(churnNorm) && (inp.monthlyChurn ?? 0) > 0) {
    const yoursChurn = Math.round(inp.monthlyChurn * 1000) / 10;
    rows.push({
      metric: "Monthly Churn %",
      yours: `${yoursChurn}%`,
      benchmark: `${churnNorm[0]}%–${churnNorm[1]}%`,
      status: yoursChurn <= churnNorm[1] ? "Within Safe Band" : "Higher Than Norm",
    });
  }
  const feeNorm = regionalData.aggregatorCommissionPct || regionalData.marketplaceCommissionPct || regionalData.typicalTakeRatePct;
  if (Array.isArray(feeNorm)) {
    const yoursFee = Math.round((inp.platformFee ?? 0) * 1000) / 10;
    rows.push({
      metric: "Platform / App Fee %",
      yours: `${yoursFee}%`,
      benchmark: `${feeNorm[0]}%–${feeNorm[1]}%`,
      status: yoursFee < feeNorm[0] ? "Verify App Commission Not Under-Estimated" : "Realistic",
    });
  }
  if (Array.isArray(regionalData.codRtoReturnPct)) {
    const yoursRef = Math.round((inp.refundRate ?? 0) * 1000) / 10;
    rows.push({
      metric: "Refund / COD RTO %",
      yours: `${yoursRef}%`,
      benchmark: `${regionalData.codRtoReturnPct[0]}%–${regionalData.codRtoReturnPct[1]}%`,
      status: yoursRef < regionalData.codRtoReturnPct[0] ? "Warning: Check COD RTO Cushion" : "Realistic",
    });
  }
  return rows;
}

export function generateExecutiveReportMarkdown(meta = {}, res = {}, stratOut = null, regionalData = null) {
  const badge = resolveEvidenceBadge(res, meta);
  const simpleWords = buildInSimpleWordsLines(res, meta);
  const brandLabel = meta?.brandName ? `${meta.brandName} — ` : "";
  const council = computeCouncilMatrix(res, stratOut, regionalData, meta);
  const reality = res?.founderRealityCheck || null;
  const fix = res?.recommendations?.fixMyBusiness || {};
  const benchRows = buildBenchmarkComparisonRows(res, regionalData);
  const buyerWedges = meta?.buyerWedges ?? [];
  const bestZones = meta?.bestLocationZones ?? [];

  const tornadoRows = (res.sensitivityTornado?.drivers ?? [])
    .map((d) => `| ${d.variable} | ${d.shockedMonthlyValue} | ${d.deltaMonthlyImpact >= 0 ? "+" : ""}${d.deltaMonthlyImpact} |`)
    .join("\n");
  const cohortRows = (res.cohortRetentionGrid ?? [])
    .map((c) => `| Month ${c.month} | ${c.survivingPct}% | ${c.cohortRevenuePer100Signups} |`)
    .join("\n");
  const councilRows = council.members
    .map((m) => `| ${m.role} | ${m.score}/100 | **${m.vote}** | ${m.findings[0] || "N/A"} |`)
    .join("\n");
  const vc = res.vcEfficiencyMetrics || {};
  const refEv = res.referenceClassAndEv || {};
  const channelSplitRows = (res.channelSplitCohorts ?? [])
    .map((c) => `| Month ${c.month} | ${c.organicSurvivingPct}% | ${c.paidAdSurvivingPct}% | ${c.channelGapPct} pts |`)
    .join("\n");
  const waterfallRows = (res.leakyBucketWaterfall ?? [])
    .filter((w) => [1, 3, 6, 9, 12].includes(w.month))
    .map((w) => `| Month ${w.month} | ${w.startingCustomers} | +${w.newCustomers} | -${w.churnedCustomers} | **${w.endingCustomers}** | ${w.leakyBucketFlag ? "LEAKY_BUCKET" : "Compounding"} |`)
    .join("\n");
  const contradictions = res.narrativeContradictions?.contradictions ?? [];
  const fiftyBookTrack = stratOut?.fiftyBooksInsights?.recommended3BookTrack ?? [];
  const scripts = buildHumanLocalizedScripts({
    reportTone: meta?.reportTone || "simple",
    priceLabel: fmtCurrency(res?.inputs?.price ?? 0, res, meta),
  });

  const draft = `# ${brandLabel}Business Viability & Institutional Due-Diligence Report: ${meta.idea || "Venture"}

- **Verdict Cap:** \`${res.guardrails.recommendedDirectiveCap}\` | **Evidence Confidence:** ${res.evidenceReport?.evidenceConfidencePct ?? 25}% \`${badge}\` | **Currency:** ${meta?.currencySymbol || res?.currencyInfo?.symbol || "$"}
- **Year-3 Failure Pre-Mortem:** ${res.evidenceReport?.year3FailureObituary ?? "N/A"}
- **Live Interactive Link:** ${res.simulatorShareUrl}

## In Simple Words (Plain-English Executive Summary)
${simpleWords.map((line) => `- ${line}`).join("\n")}

${reality ? `## Human Reality Check: A Real Tuesday, Street Rules & 3-Line Human Script
- **What a Rainy Tuesday Looks Like:** ${reality.dailyTuesdayReality}
- **Real Hourly Take-Home:** **${fmtCurrency(reality.realHourlyWage, res, meta)}/hr** (at ~${reality.hoursPerWeekAssumed} hrs/week)
${(reality.lifestyleFrictionAlerts || []).map((a) => `- **Founder Stamina Check:** ${a}`).join("\n")}
${(reality.unwrittenStreetCatches || []).map((s) => `- **Unwritten Street Catch:** ${s}`).join("\n")}
- **Human 3-Line Pilot Ask (${meta?.reportTone || "simple"}):** *"${scripts.pilotScript}"*
- **Human Landlord / Supplier Script (${meta?.reportTone || "simple"}):** *"${scripts.landlordScript}"*
` : ""}

## VC Efficiency Triad, Reference Class Base Rate & Expected-Value (EV) Tree
| Institutional Metric | Modeled Value | Benchmark / Audit Signal |
| :--- | :---: | :--- |
| **Burn Multiple** | ${vc.burnMultiple ?? 0}x | ${vc.burnMultipleStatus ?? "N/A"} |
| **Rule of 40 Score** | ${vc.ruleOf40Score ?? 0}% | ${vc.zeroSumTrap ? "ZERO_SUM_TRAP (Growth masks burn)" : "Growth + Operating Margin %"} |
| **GTM Magic Number** | ${vc.magicNumber ?? 0}x | ${vc.magicNumberVerdict ?? "N/A"} |
| **Paid-Only vs. Blended Payback** | ${vc.paidOnlyPaybackPeriods ?? 0}p vs. ${vc.blendedPaybackPeriods ?? 0}p | ${vc.organicMaskingPaidRisk ? "WARNING: Organic traffic masks >18p Paid CAC" : "Healthy channel payback"} |
| **Reference Class Base Rate (Outside View)** | ${refEv.archetypeBaseRateSurvivalPct ?? 35}% 5-yr survival | ${refEv.insideViewOptimismGap ? "INSIDE-VIEW BIAS: Unverified assumptions exceed sector median" : `Anchored to ${refEv.referenceClassLabel ?? "Sector"}`} |
| **3-Node Expected Value (Year-5 Cash)** | **${refEv.expectedValueYear5Cash ?? "N/A"}** | Success odds: **${refEv.combinedSuccessProbPct ?? 0}%** across Pilot x CAC x Survival |

${contradictions.length ? `## Narrative vs. Numbers Contradiction Audit
${contradictions.map((c) => `- **Contradiction Flag:** ${c}`).join("\n")}
` : ""}
## 4-Persona Multi-Agent Council Vote (${council.councilScore}/100 — Consensus: \`${council.consensusVerdict}\`)
| Council Persona | Score | Vote | Primary Finding |
| :--- | :---: | :---: | :--- |
${councilRows}
${council.disagreements.length ? `\n- **Conflict Resolution:** ${council.disagreements[0].summary} *(${council.disagreements[0].tieBreakRule})*` : ""}

## Turn \`KILL\` / \`PIVOT\` Into \`GO\` (Before vs. After Turnaround Bridge)
| Key Operating Lever | Current Plan \`${badge}\` | Fix-My-Business Target |
| :--- | :---: | :---: |
| Selling Price / AOV | ${res.inputs?.price ?? 0} | **${fix.targetPriceForGo ?? res.inputs?.price ?? 0}** (${fix.priceIncreasePct ? `+${fix.priceIncreasePct}%` : "No change"}) |
| Blended CAC | ${res.metrics?.blendedCac ?? 0} | **<= ${fix.maxBlendedCacForGo ?? 0}** |
| Organic Acquisition Share % | ${Math.round((res.inputs?.organicShare ?? 0) * 100)}% | **${fix.organicShareNeededPct ?? 0}%** |
| Minimum Starting Capital | ${res.capitalAllocation?.totalStartingFunds ?? 0} | **${res.capitalAllocation?.recommendedMinimumCapital ?? 0}** (Gap: ${res.capitalAllocation?.capitalGap ?? 0}) |
| Stress Monthly Net Cashflow | ${res.scenarios?.stressCase?.monthlyNetAtTarget ?? "N/A"} | Target Positive + Stress DSCR >= 1.25x |

${benchRows.length ? `## Your Numbers vs. Regional Industry Baselines
| Metric | Your Input | Regional Benchmark | Reality Check |
| :--- | :---: | :---: | :--- |
${benchRows.map((r) => `| ${r.metric} | ${r.yours} \`${badge}\` | ${r.benchmark} | ${r.status} |`).join("\n")}
` : ""}${buyerWedges.length || bestZones.length ? `## High-Profit Location Arbitrage & Target Buyer Wedges
${bestZones.map((z) => `- **High-Profit Zone:** ${z}`).join("\n")}
${buyerWedges.map((w) => `- **High-WTP Buyer Wedge:** ${w}`).join("\n")}
` : ""}
## Deterministic Tornado Sensitivity (${res.sensitivityTornado?.metricMeasured ?? "Monthly Net"})
| Single Variable Shock | Resulting Value | Net Impact Delta |
| :--- | :---: | :---: |
${tornadoRows}

## 12-Month Vintage Retention Cohort Decay & Channel Split (Organic vs. Paid Ads)
| Horizon | Surviving Customers % | Monthly Revenue / 100 Signups |
| :--- | :---: | :---: |
${cohortRows}

${channelSplitRows ? `### Paid-Ad vs. Organic Cohort Retention Split (No "Smearing")
| Horizon | Organic Retention | Paid-Ad Retention | Retention Gap |
| :--- | :---: | :---: | :---: |
${channelSplitRows}
` : ""}${waterfallRows ? `## 12-Month "Leaky-Bucket" Customer Waterfall
| Month | Starting | + New | - Churned | Ending Active | Leak Check |
| :--- | :---: | :---: | :---: | :---: | :---: |
${waterfallRows}
` : ""}${fiftyBookTrack.length ? `## 50-Book Bottleneck Diagnostic & Tailored 3-Book Track (\`${stratOut.fiftyBooksInsights.detectedBottleneck}\`)
- **Recommended 3-Book Priority Order:** ${fiftyBookTrack.join(" -> ")}
` : ""}
${generatePitchOutlineMarkdown(meta, res, stratOut, regionalData)}
`;

  const lint = lintReportForBlindSpots(draft, res);
  const auditFooter = `\n## Second-Pass Clean-Reader Blind-Spot Audit (\`doc-coauthoring\` Gate)\n- **Reader Readiness Score:** ${lint.readerQualityScore}/100\n${lint.blindSpots.length ? lint.blindSpots.map((b) => `- **Flag:** ${b}`).join("\n") : "- **Status:** All required proof, loan, tax, and safety checks passed."}\n`;
  return `${draft}${auditFooter}`;
}

export function generateInteractiveInvestorHtml({ meta = {}, input = {}, res = {}, stratOut = null, regionalData = null } = {}) {
  const safeIdea = escapeHtml(
    `${meta.brandName ? `${meta.brandName} · ` : ""}${meta.idea || `${(input.archetype || "Venture").toUpperCase()} Investor Report`}`
  );
  const safeLoc = escapeHtml(meta.location || input.region || "Global");
  const safeBuyer = escapeHtml(meta.buyer || "Target Customer Wedge");
  const sym = escapeHtml(meta?.currencySymbol || res?.currencyInfo?.symbol || "$");
  const badge = resolveEvidenceBadge(res, meta);
  const verdict = escapeHtml(res?.guardrails?.recommendedDirectiveCap || "PIVOT");
  const confidence = Number(res?.evidenceReport?.evidenceConfidencePct ?? 25);
  const reality = res?.founderRealityCheck || null;
  const council = computeCouncilMatrix(res, stratOut, regionalData, meta);
  const fix = res?.recommendations?.fixMyBusiness || {};
  const benchRows = buildBenchmarkComparisonRows(res, regionalData);

  const safeJson = (obj) => JSON.stringify(obj ?? {}).replace(/</g, "\\u003c");
  const tornadoDrivers = (res?.sensitivityTornado?.drivers ?? []).slice(0, 6);
  const maxAbsTornado = Math.max(1, ...tornadoDrivers.map((d) => Math.abs(d.deltaMonthlyImpact || 0)));
  const tornadoSvgRows = tornadoDrivers
    .map((d, idx) => {
      const y = idx * 34 + 10;
      const pct = Math.min(100, Math.round((Math.abs(d.deltaMonthlyImpact) / maxAbsTornado) * 180));
      const color = d.deltaMonthlyImpact >= 0 ? "#22c55e" : "#ef4444";
      return `<text x="4" y="${y + 16}" fill="#cbd5e1" font-size="11">${escapeHtml(String(d.variable).slice(0, 28))}</text><rect x="210" y="${y + 4}" width="${pct}" height="16" rx="4" fill="${color}" /><text x="${216 + pct}" y="${y + 16}" fill="#f1f5f9" font-size="11">${d.deltaMonthlyImpact >= 0 ? "+" : ""}${Math.round(d.deltaMonthlyImpact)}/mo</text>`;
    })
    .join("");

  const cohortRows = (res?.cohortRetentionGrid ?? [])
    .map(
      (c) =>
        `<tr><td>Month ${c.month}</td><td>${c.survivingPct}%</td><td>${c.cohortRevenuePer100Signups}</td></tr>`
    )
    .join("");
  const councilRowsHtml = council.members
    .map(
      (m) =>
        `<tr><td>${escapeHtml(m.role)}</td><td>${m.score}/100</td><td><strong>${escapeHtml(m.vote)}</strong></td><td>${escapeHtml(m.findings[0] || "")}</td></tr>`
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
    targetPriceForGo: Number(fix.targetPriceForGo || input.price || 50),
    maxBlendedCacForGo: Number(fix.maxBlendedCacForGo ?? input.cac ?? 0),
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
      .wrap { max-width: 1140px; margin: 0 auto; display: grid; gap: 1.25rem; }
      .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem; }
      .hero { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; }
      .badge { padding: 0.35rem 0.85rem; border-radius: 999px; font-weight: 700; font-size: 0.9rem; border: 1px solid currentColor; }
      .toolbar { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem; }
      .btn { background: #1e293b; color: var(--text); border: 1px solid var(--border); padding: 0.45rem 0.85rem; border-radius: 8px; cursor: pointer; font-size: 0.84rem; font-weight: 600; }
      .btn:hover { border-color: var(--accent); color: var(--accent); }
      .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(165px, 1fr)); gap: 0.85rem; }
      .kpi { background: #0f172a; border: 1px solid var(--border); border-radius: 10px; padding: 0.85rem; }
      .kpi small { color: var(--muted); display: block; font-size: 0.76rem; }
      .kpi strong { font-size: 1.2rem; color: var(--accent); }
      .sliders { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 1rem; }
      .slider-item label { display: flex; justify-content: space-between; font-size: 0.86rem; margin-bottom: 0.3rem; }
      input[type="range"] { width: 100%; accent-color: var(--accent); }
      .two-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.25rem; }
      table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
      th, td { text-align: left; padding: 0.45rem 0.6rem; border-bottom: 1px solid var(--border); }
      svg { width: 100%; height: auto; background: #0f172a; border: 1px solid var(--border); border-radius: 8px; }
      .simple-box { background: #0f172a; border-left: 4px solid var(--accent); padding: 0.9rem 1rem; border-radius: 8px; font-size: 0.92rem; }
      @media print {
        body { background: #fff; color: #0f172a; padding: 0.4rem; }
        .card, .kpi, .simple-box, svg { background: #fff !important; color: #0f172a !important; border-color: #cbd5e1 !important; }
        .toolbar, .sliders { display: none !important; }
        .card { break-inside: avoid; }
      }
    </style>
  </head>
  <body>
    <main class="wrap">
      <section class="card hero">
        <div>
          <h1 style="margin:0 0 0.25rem;">${safeIdea} — Interactive Investor Due-Diligence Dashboard</h1>
          <div style="color:var(--muted);font-size:0.9rem;">Location: ${safeLoc} · Target Buyer: ${safeBuyer} · Proof: ${escapeHtml(badge)} (${confidence}%) · Playbook: ${topStrategy}</div>
        </div>
        <span id="liveBadge" class="badge" style="color:var(--accent)">${verdict}</span>
      </section>

      <section class="card simple-box">
        <strong>In Simple Words:</strong> (${sym})
        ${buildInSimpleWordsLines(res, meta).map((l) => escapeHtml(l.replace(/\*\*/g, ""))).join(" · ")}
        ${reality ? `<div style="margin-top:0.5rem;color:var(--muted);font-size:0.86rem;"><strong>Tuesday Grind Reality:</strong> ${escapeHtml(reality.dailyTuesdayReality)} · <strong>Street Watch-Outs:</strong> ${escapeHtml((reality.unwrittenStreetCatches || []).join(" | "))} · <strong>Human Pilot Ask:</strong> ${escapeHtml(buildHumanLocalizedScripts({ reportTone: meta?.reportTone || "simple", priceLabel: fmtCurrency(res?.inputs?.price ?? 0, res, meta) }).pilotScript)}</div>` : ""}
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
          <h2 style="margin:0;">Live Sensitivity Sandbox (Zero Backend)</h2>
          <div class="toolbar">
            <button id="presetBaseBtn" class="btn" type="button">Reset Base</button>
            <button id="presetRecessionBtn" class="btn" type="button">Recession (-30% Vol)</button>
            <button id="presetAdsBtn" class="btn" type="button">Paid Ads Spike (+50% CAC)</button>
            <button id="presetAprBtn" class="btn" type="button">+3% Rate Hike</button>
            <button id="presetFixBtn" class="btn" type="button">Fix-My-Business Target</button>
            <button id="copyJsonBtn" class="btn" type="button">Copy Adjusted JSON</button>
            <button onclick="window.print()" class="btn" type="button">Print Boardroom PDF</button>
          </div>
        </div>
        <div class="sliders" style="margin-top:1rem;">
          <div class="slider-item"><label>Price per Unit <strong id="valPrice"></strong></label><input id="slPrice" type="range" /></div>
          <div class="slider-item"><label>Monthly Sales Volume <strong id="valUnits"></strong></label><input id="slUnits" type="range" /></div>
          <div class="slider-item"><label>Paid CAC <strong id="valCac"></strong></label><input id="slCac" type="range" /></div>
          <div class="slider-item"><label>Fixed Monthly Burn <strong id="valFixed"></strong></label><input id="slFixed" type="range" /></div>
          <div class="slider-item"><label>Loan APR % <strong id="valApr"></strong></label><input id="slApr" type="range" /></div>
        </div>
        <div class="kpi-grid" style="margin-top:1rem;">
          <div class="kpi"><small>Profit Kept / Sale</small><strong id="kpiMargin">-</strong></div>
          <div class="kpi"><small>Sales Needed / Mo</small><strong id="kpiBreakEven">-</strong></div>
          <div class="kpi"><small>Base Monthly Net</small><strong id="kpiNet">-</strong></div>
          <div class="kpi"><small>Stress Net (CAC+50%, Cost+15%)</small><strong id="kpiStress">-</strong></div>
          <div class="kpi"><small>Stress Debt Cushion (DSCR)</small><strong id="kpiDscr">-</strong></div>
          <div class="kpi"><small>Council Score</small><strong style="color:var(--accent)">${council.councilScore}/100 (${escapeHtml(council.consensusVerdict)})</strong></div>
        </div>
      </section>

      <section class="two-col">
        <div class="card">
          <h3 style="margin-top:0;">Live 36-Month Cash Curve (Base vs. Stress)</h3>
          <svg id="cashCurveSvg" viewBox="0 0 520 190"></svg>
        </div>
        <div class="card">
          <h3 style="margin-top:0;">Live Unit-Economics Waterfall</h3>
          <svg id="waterfallSvg" viewBox="0 0 520 190"></svg>
        </div>
      </section>

      <section class="two-col">
        <div class="card">
          <h3 style="margin-top:0;">Deterministic Tornado Sensitivity</h3>
          <svg id="tornadoSvg" viewBox="0 0 520 ${Math.max(120, tornadoDrivers.length * 36 + 12)}">${tornadoSvgRows || '<text x="16" y="40" fill="#94a3b8">No drivers available</text>'}</svg>
        </div>
        <div class="card">
          <h3 style="margin-top:0;">4-Persona Multi-Agent Council Vote</h3>
          <table><thead><tr><th>Persona</th><th>Score</th><th>Vote</th><th>Finding</th></tr></thead><tbody>${councilRowsHtml}</tbody></table>
        </div>
      </section>

      <section class="two-col">
        <div class="card">
          <h3 style="margin-top:0;">Turn KILL/PIVOT Into GO (Before vs. After)</h3>
          <table>
            <thead><tr><th>Lever</th><th>Current</th><th>Target for GO</th></tr></thead>
            <tbody>
              <tr><td>Selling Price</td><td>${res.inputs?.price ?? 0}</td><td><strong>${fix.targetPriceForGo ?? res.inputs?.price ?? 0}</strong></td></tr>
              <tr><td>Blended CAC</td><td>${res.metrics?.blendedCac ?? 0}</td><td><strong>&lt;= ${fix.maxBlendedCacForGo ?? 0}</strong></td></tr>
              <tr><td>Organic Share %</td><td>${Math.round((res.inputs?.organicShare ?? 0) * 100)}%</td><td><strong>${fix.organicShareNeededPct ?? 0}%</strong></td></tr>
              <tr><td>Minimum Capital</td><td>${res.capitalAllocation?.totalStartingFunds ?? 0}</td><td><strong>${res.capitalAllocation?.recommendedMinimumCapital ?? 0}</strong></td></tr>
            </tbody>
          </table>
        </div>
        <div class="card">
          <h3 style="margin-top:0;">12-Month Vintage, Channel Split & Benchmarks</h3>
          <table><thead><tr><th>Horizon</th><th>Organic %</th><th>Paid-Ad %</th></tr></thead><tbody>${(res?.channelSplitCohorts ?? []).map((c) => `<tr><td>Month ${c.month}</td><td>${c.organicSurvivingPct}%</td><td>${c.paidAdSurvivingPct}%</td></tr>`).join("") || cohortRows}</tbody></table>
          <table style="margin-top:0.75rem;"><thead><tr><th>VC / EV Metric</th><th>Value</th><th>Signal</th></tr></thead><tbody>
            <tr><td>Burn Multiple / Rule of 40</td><td>${res?.vcEfficiencyMetrics?.burnMultiple ?? 0}x / ${res?.vcEfficiencyMetrics?.ruleOf40Score ?? 0}%</td><td>${escapeHtml(res?.vcEfficiencyMetrics?.burnMultipleStatus ?? "N/A")}</td></tr>
            <tr><td>Magic Number / Paid Payback</td><td>${res?.vcEfficiencyMetrics?.magicNumber ?? 0}x / ${res?.vcEfficiencyMetrics?.paidOnlyPaybackPeriods ?? 0}p</td><td>${escapeHtml(res?.vcEfficiencyMetrics?.magicNumberVerdict ?? "N/A")}</td></tr>
            <tr><td>EV Decision Tree (Year-5 Cash)</td><td>${res?.referenceClassAndEv?.expectedValueYear5Cash ?? "N/A"}</td><td>${res?.referenceClassAndEv?.combinedSuccessProbPct ?? 0}% combined prob</td></tr>
          </tbody></table>
          ${benchRows.length ? `<table style="margin-top:0.75rem;"><thead><tr><th>Metric</th><th>Yours</th><th>Regional Baseline</th></tr></thead><tbody>${benchRows.map((b) => `<tr><td>${escapeHtml(b.metric)}</td><td>${escapeHtml(b.yours)}</td><td>${escapeHtml(b.benchmark)}</td></tr>`).join("")}</tbody></table>` : ""}
        </div>
      </section>

      <section class="two-col">
        <div class="card">
          <h3 style="margin-top:0;">Profit First, Cash Cycle & Pre-Mortem</h3>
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

      function renderCashSvg(baseNet, stressNet) {
        const startCash = Math.max(0, BASE.capital - BASE.upfrontCapex);
        const ptsBase = [];
        const ptsStress = [];
        let cb = startCash;
        let cs = startCash;
        for (let m = 0; m <= 36; m += 3) {
          ptsBase.push(cb);
          ptsStress.push(cs);
          cb += baseNet * 3;
          cs += stressNet * 3;
        }
        const all = [...ptsBase, ...ptsStress, 0];
        const minV = Math.min(...all);
        const maxV = Math.max(...all, 1);
        const yMap = (v) => 165 - ((v - minV) / Math.max(1, maxV - minV)) * 140;
        const toPath = (arr) => arr.map((v, i) => (i === 0 ? "M" : "L") + (20 + i * 38) + "," + yMap(v).toFixed(1)).join(" ");
        const y0 = yMap(0).toFixed(1);
        document.getElementById("cashCurveSvg").innerHTML =
          '<line x1="20" y1="' + y0 + '" x2="495" y2="' + y0 + '" stroke="#475569" stroke-dasharray="4 4" />' +
          '<path d="' + toPath(ptsBase) + '" fill="none" stroke="#38bdf8" stroke-width="2.5" />' +
          '<path d="' + toPath(ptsStress) + '" fill="none" stroke="#f59e0b" stroke-width="2" />' +
          '<text x="24" y="18" fill="#38bdf8" font-size="11">Base M36: ' + fmt(ptsBase[ptsBase.length - 1]) + '</text>' +
          '<text x="230" y="18" fill="#f59e0b" font-size="11">Stress M36: ' + fmt(ptsStress[ptsStress.length - 1]) + '</text>' +
          '<text x="455" y="' + (Number(y0) - 4) + '" fill="#94a3b8" font-size="10">$0 Line</text>';
      }

      function renderWaterfallSvg(price, realized, directCost, blendedCac, margin) {
        const netKept = margin - blendedCac;
        const rows = [
          { label: "Selling Price", val: price, col: "#38bdf8" },
          { label: "Realized After Fees", val: realized, col: "#0ea5e9" },
          { label: "Direct Cost (COGS)", val: directCost, col: "#f59e0b" },
          { label: "Blended CAC", val: blendedCac, col: "#fb7185" },
          { label: "Net Kept 1st Order", val: netKept, col: netKept >= 0 ? "#22c55e" : "#ef4444" },
        ];
        const maxV = Math.max(1, price, Math.abs(netKept));
        document.getElementById("waterfallSvg").innerHTML = rows
          .map((r, i) => {
            const y = 16 + i * 33;
            const w = Math.max(4, Math.min(240, (Math.abs(r.val) / maxV) * 240));
            return '<text x="10" y="' + (y + 15) + '" fill="#cbd5e1" font-size="11">' + r.label + '</text>' +
              '<rect x="175" y="' + (y + 3) + '" width="' + w.toFixed(1) + '" height="16" rx="4" fill="' + r.col + '" />' +
              '<text x="' + (182 + w).toFixed(1) + '" y="' + (y + 15) + '" fill="#f1f5f9" font-size="11">' + fmt(r.val) + '</text>';
          })
          .join("");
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

        renderCashSvg(baseNet, stressNet);
        renderWaterfallSvg(price, realized, BASE.directCost, blendedCac, margin);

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

      document.getElementById("presetBaseBtn").addEventListener("click", () => { sPrice.value = BASE.price; sUnits.value = BASE.targetMonthlyUnits; sCac.value = BASE.cac; sFixed.value = BASE.fixedMonthly; sApr.value = BASE.loanApr; recalc(); });
      document.getElementById("presetRecessionBtn").addEventListener("click", () => { sUnits.value = Math.max(1, Math.round(BASE.targetMonthlyUnits * 0.7)); recalc(); });
      document.getElementById("presetAdsBtn").addEventListener("click", () => { sCac.value = Math.round(BASE.cac * 1.5); recalc(); });
      document.getElementById("presetAprBtn").addEventListener("click", () => { sApr.value = Math.min(36, BASE.loanApr + 3); recalc(); });
      document.getElementById("presetFixBtn").addEventListener("click", () => { sPrice.value = BASE.targetPriceForGo; sCac.value = Math.round(BASE.maxBlendedCacForGo); recalc(); });
      document.getElementById("copyJsonBtn").addEventListener("click", async () => {
        const out = JSON.stringify({ price: Number(sPrice.value), targetMonthlyUnits: Number(sUnits.value), cac: Number(sCac.value), fixedMonthly: Number(sFixed.value), loanApr: Number(sApr.value) }, null, 2);
        try { await navigator.clipboard.writeText(out); document.getElementById("copyJsonBtn").textContent = "Copied!"; } catch { document.getElementById("copyJsonBtn").textContent = "Selected Above"; }
      });

      [sPrice, sUnits, sCac, sFixed, sApr].forEach((el) => el.addEventListener("input", recalc));
      recalc();
    </script>
  </body>
</html>
`;
}

export function generateVerdictCardSvg({ meta = {}, res = {}, baselineRes = null, stratOut = null } = {}) {
  const verdict = String(res?.guardrails?.recommendedDirectiveCap || "PIVOT");
  const color = verdict === "GO_ELIGIBLE" ? "#22c55e" : verdict === "PIVOT" ? "#f59e0b" : "#ef4444";
  const ideaPrefix = meta?.brandName ? `${meta.brandName} · ` : "";
  const idea = escapeHtml(`${ideaPrefix}${String(meta.idea || `${(res?.inputs?.archetype || "Venture").toUpperCase()} Stress Test`)}`.slice(0, 52));
  const loc = escapeHtml(String(meta.location || res?.inputs?.region || "Global").slice(0, 40));
  const m = res?.metrics || {};
  const baseYrs = res?.sustainability5Years?.baseCase?.yearsSurvived ?? "N/A";
  const stressYrs = res?.sustainability5Years?.stressCase?.yearsSurvived ?? "N/A";
  const council = computeCouncilMatrix(res, stratOut, null, meta);
  const burnMult = res?.vcEfficiencyMetrics?.burnMultiple ?? 0;
  const evCash = fmtCurrency(res?.referenceClassAndEv?.expectedValueYear5Cash, res, meta);
  const keptFmt = fmtCurrency(m.contributionMargin ?? 0, res, meta);

  if (baselineRes?.metrics && baselineRes?.guardrails) {
    const aVerdict = String(baselineRes.guardrails.recommendedDirectiveCap || "PIVOT");
    const aMargin = baselineRes.metrics.contributionMarginPct ?? 0;
    const bMargin = m.contributionMarginPct ?? 0;
    const aNet = baselineRes.metrics.monthlyNetAtTarget ?? 0;
    const bNet = m.monthlyNetAtTarget ?? 0;
    const aStressYrs = baselineRes.sustainability5Years?.stressCase?.yearsSurvived ?? 0;
    const bStressYrs = res?.sustainability5Years?.stressCase?.yearsSurvived ?? 0;
    const netDelta = Math.round((bNet - aNet) * 100) / 100;
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1120"/>
      <stop offset="100%" stop-color="#131c31"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" rx="24" fill="url(#bg)"/>
  <rect x="28" y="28" width="1144" height="574" rx="18" fill="none" stroke="#24324d" stroke-width="2"/>
  <text x="64" y="88" fill="#38bdf8" font-family="system-ui, sans-serif" font-size="22" font-weight="700">SCENARIO A vs. SCENARIO B · BEFORE / AFTER TURNAROUND CARD</text>
  <text x="64" y="144" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="40" font-weight="800">${idea}</text>
  <text x="64" y="186" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="22">Market: ${loc} · Verdict Shift: ${escapeHtml(aVerdict)} &#x2192; ${escapeHtml(verdict)}</text>

  <g font-family="system-ui, sans-serif">
    <rect x="64" y="224" width="516" height="286" rx="16" fill="#0f172a" stroke="#475569"/>
    <text x="92" y="268" fill="#94a3b8" font-size="20" font-weight="700">SCENARIO A (PINNED BASELINE)</text>
    <text x="92" y="318" fill="#f8fafc" font-size="30" font-weight="800">Directive: ${escapeHtml(aVerdict)}</text>
    <text x="92" y="366" fill="#cbd5e1" font-size="22">Contribution Margin: ${escapeHtml(String(aMargin))}%</text>
    <text x="92" y="410" fill="#cbd5e1" font-size="22">Monthly Net: ${escapeHtml(fmtCurrency(aNet, res, meta))}</text>
    <text x="92" y="454" fill="#cbd5e1" font-size="22">Stress 5-Yr Survival: ${escapeHtml(String(aStressYrs))} yrs</text>

    <rect x="620" y="224" width="516" height="286" rx="16" fill="#0f172a" stroke="${color}" stroke-width="2.5"/>
    <text x="648" y="268" fill="${color}" font-size="20" font-weight="700">SCENARIO B (CURRENT / TURNAROUND)</text>
    <text x="648" y="318" fill="${color}" font-size="30" font-weight="800">Directive: ${escapeHtml(verdict)}</text>
    <text x="648" y="366" fill="#f8fafc" font-size="22">Contribution Margin: ${escapeHtml(String(bMargin))}%</text>
    <text x="648" y="410" fill="#f8fafc" font-size="22">Monthly Net: ${escapeHtml(fmtCurrency(bNet, res, meta))} (${netDelta >= 0 ? "+" : ""}${escapeHtml(fmtCurrency(netDelta, res, meta))})</text>
    <text x="648" y="454" fill="#f8fafc" font-size="22">Stress 5-Yr Survival: ${escapeHtml(String(bStressYrs))} yrs</text>
  </g>

  <text x="64" y="566" fill="#64748b" font-family="system-ui, sans-serif" font-size="18">github.com/agravattanishkumar-sys/tanishkumars-business-skill · Open MIT Agent Skill &amp; MCP Server</text>
</svg>
`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1120"/>
      <stop offset="100%" stop-color="#131c31"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" rx="24" fill="url(#bg)"/>
  <rect x="28" y="28" width="1144" height="574" rx="18" fill="none" stroke="#24324d" stroke-width="2"/>
  <text x="64" y="92" fill="#38bdf8" font-family="system-ui, sans-serif" font-size="22" font-weight="700">BUSINESS VALIDATOR · 50-BOOK DUE DILIGENCE SCORECARD</text>
  <text x="64" y="152" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="44" font-weight="800">${idea}</text>
  <text x="64" y="196" fill="#94a3b8" font-family="system-ui, sans-serif" font-size="24">Target Market: ${loc} · Evidence Confidence: ${Number(res?.evidenceReport?.evidenceConfidencePct ?? 25)}%</text>
  <rect x="860" y="64" width="276" height="72" rx="36" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-width="2.5"/>
  <text x="998" y="110" text-anchor="middle" fill="${color}" font-family="system-ui, sans-serif" font-size="28" font-weight="800">${escapeHtml(verdict)}</text>

  <g font-family="system-ui, sans-serif">
    <rect x="64" y="248" width="250" height="150" rx="14" fill="#0f172a" stroke="#24324d"/>
    <text x="86" y="288" fill="#94a3b8" font-size="18">Contribution Margin</text>
    <text x="86" y="346" fill="#38bdf8" font-size="38" font-weight="800">${escapeHtml(String(m.contributionMarginPct ?? 0))}%</text>
    <text x="86" y="378" fill="#cbd5e1" font-size="16">Kept / sale: ${escapeHtml(keptFmt)}</text>

    <rect x="336" y="248" width="250" height="150" rx="14" fill="#0f172a" stroke="#24324d"/>
    <text x="358" y="288" fill="#94a3b8" font-size="18">5-Yr Survival (Base / Stress)</text>
    <text x="358" y="346" fill="${color}" font-size="36" font-weight="800">${escapeHtml(String(baseYrs))}y / ${escapeHtml(String(stressYrs))}y</text>
    <text x="358" y="378" fill="#cbd5e1" font-size="16">Break-even: ${escapeHtml(String(m.breakEvenUnitsPerMonth ?? "N/A"))} / mo</text>

    <rect x="608" y="248" width="250" height="150" rx="14" fill="#0f172a" stroke="#24324d"/>
    <text x="630" y="288" fill="#94a3b8" font-size="18">Council Vote &amp; Burn Multiple</text>
    <text x="630" y="346" fill="#f8fafc" font-size="36" font-weight="800">${council.councilScore}/100 · ${escapeHtml(String(burnMult))}x</text>
    <text x="630" y="378" fill="#cbd5e1" font-size="16">Consensus: ${escapeHtml(council.consensusVerdict)}</text>

    <rect x="880" y="248" width="256" height="150" rx="14" fill="#0f172a" stroke="#24324d"/>
    <text x="902" y="288" fill="#94a3b8" font-size="18">EV Year-5 Cash</text>
    <text x="902" y="346" fill="#22c55e" font-size="34" font-weight="800">${escapeHtml(evCash)}</text>
    <text x="902" y="378" fill="#cbd5e1" font-size="16">Success odds: ${escapeHtml(String(res?.referenceClassAndEv?.combinedSuccessProbPct ?? 0))}%</text>
  </g>

  <rect x="64" y="432" width="1072" height="106" rx="14" fill="#0f172a" stroke="#24324d"/>
  <text x="88" y="472" fill="#f59e0b" font-family="system-ui, sans-serif" font-size="19" font-weight="700">STOP-LOSS &amp; TOP FIX:</text>
  <text x="88" y="508" fill="#cbd5e1" font-family="system-ui, sans-serif" font-size="19">${escapeHtml(String(res?.recommendations?.stopLossRule?.summary || "Validate paying demand in 7-14 days before signing leases.").slice(0, 96))}</text>
  <text x="64" y="576" fill="#64748b" font-family="system-ui, sans-serif" font-size="18">github.com/agravattanishkumar-sys/tanishkumars-business-skill · Open MIT Agent Skill &amp; MCP Server</text>
</svg>
`;
}

export function generateBundleStartHereHtml({ meta = {}, res = {} } = {}) {
  const safeIdea = escapeHtml(meta.idea || "Business Validation Bundle");
  const verdict = escapeHtml(res?.guardrails?.recommendedDirectiveCap || "PIVOT");
  const conf = Number(res?.evidenceReport?.evidenceConfidencePct ?? 25);
  const files = [
    ["investor-dashboard.html", "Interactive Investor Dashboard", "Live sliders, 3 SVG charts, 4-persona council vote, turnaround bridge, and Print-to-PDF boardroom view."],
    ["verdict-card.svg", "Shareable Verdict Scorecard (SVG)", "Social/boardroom 1200x630 verdict card showing margin, 5-year survival, burn multiple & EV cash."],
    ["validation-report.md", "Executive Due-Diligence Report", "Full Markdown report with In Simple Words box, Council votes, benchmarks, Tornado matrix, and Clean-Reader audit."],
    ["financial-model-5tabs.xlsx", "5-Tab Live-Formula Excel Workbook", "Assumptions, 60-month cashflow, Profit First 10th/25th transfers, Tornado shocks, and DCF/SAFE/Actuals tracker."],
    ["cashflow-60mo.csv", "60-Month Cashflow CSV", "Month-by-month revenue, costs, tax, EMI, and ending cash ready for Google Sheets or accounting import."],
    ["pitch-memo-10slides.md", "10-Slide Investor & Bank Memo", "Structured pitch deck outline with stress DSCR, capital allocation, tax cliffs, and 14-day pilot milestones."],
    ["smoke-test-pilot.html", "7-Day Demand Smoke-Test Page", "Standalone landing page template ready to deploy for real pre-order validation before spending capex."],
    ["founder-state.json", "Machine-Readable Baseline State", "Saved baseline inputs and confidence score for post-launch Month-N calibration (--review)."],
  ];

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Start Here — ${safeIdea}</title>
    <style>
      body { font-family: system-ui, sans-serif; margin: 0; background: #0f172a; color: #f1f5f9; padding: 2rem; line-height: 1.5; }
      .wrap { max-width: 900px; margin: 0 auto; }
      .header { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; }
      .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
      .item { background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 1.1rem; display: block; text-decoration: none; color: inherit; }
      .item:hover { border-color: #38bdf8; }
      .item strong { color: #38bdf8; display: block; margin-bottom: 0.3rem; }
      .meta { color: #94a3b8; font-size: 0.88rem; }
    </style>
  </head>
  <body>
    <main class="wrap">
      <section class="header">
        <h1 style="margin:0 0 0.4rem;">${safeIdea} — Turnkey Diligence Bundle</h1>
        <p class="meta" style="margin:0;">Verdict Guardrail: <strong>${verdict}</strong> · Evidence Confidence: <strong>${conf}%</strong> · Recommended First Stop: Open <strong>investor-dashboard.html</strong> or <strong>financial-model-5tabs.xlsx</strong>.</p>
      </section>
      <section class="grid">
        ${files.map(([href, label, desc]) => `<a class="item" href="./${href}"><strong>${escapeHtml(label)}</strong><div class="meta">${escapeHtml(desc)}</div></a>`).join("\n        ")}
      </section>
    </main>
  </body>
</html>
`;
}

export function buildFullBundlePayloads({ meta, input, res, stratOut, regionalData }) {
  return {
    "00-START-HERE.html": generateBundleStartHereHtml({ meta, res }),
    "verdict-card.svg": generateVerdictCardSvg({ meta, res, stratOut }),
    "validation-report.md": generateExecutiveReportMarkdown(meta, res, stratOut, regionalData),
    "investor-dashboard.html": generateInteractiveInvestorHtml({ meta, input, res, stratOut, regionalData }),
    "cashflow-60mo.csv": generate60MonthCsv(input),
    "financial-model-5tabs.xlsx": generateFinancialWorkbookXlsx(input),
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
