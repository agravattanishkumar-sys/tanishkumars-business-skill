import { evaluateViability } from "../scripts/viability_math.mjs";
import { ARCHETYPE_BENCHMARKS } from "../scripts/backtest_archetypes.mjs";
import { backtestStrategies } from "../scripts/strategy_backtest.mjs";
import {
  buildHumanLocalizedScripts,
  buildInSimpleWordsLines,
  buildRunComparisonRows,
  generate60MonthCsv,
  generateExecutiveReportMarkdown,
  generateInteractiveInvestorHtml,
  generatePitchOutlineMarkdown,
  generateSmokeTestLandingHtml,
  generateVerdictCardSvg,
  summarizeRunForComparison,
} from "../scripts/export_deliverables.mjs";
import { generateFinancialWorkbookXlsx } from "../scripts/xlsx_builder.mjs";

const FIELDS = [
  "archetype",
  "price",
  "discountRate",
  "takeRate",
  "platformFee",
  "refundRate",
  "directCost",
  "fixedMonthly",
  "ownerDraw",
  "annualFixedInflation",
  "cac",
  "organicShare",
  "monthlyChurn",
  "repeat",
  "capital",
  "loanAmount",
  "loanApr",
  "loanTermMonths",
  "upfrontCapex",
  "targetMonthlyUnits",
  "receivableDays",
  "inventoryMonths",
  "proofLevel",
  "prelaunchMonths",
  "taxRate",
  "maxMonthlyCapacity",
  "founderHoursPerWeek",
  "monthlyLabor",
  "gatewayFee",
  "badDebtRate",
  "staffStepUnits",
  "staffStepCost",
  "householdExpenses",
  "personalEmi",
  "otherMonthlyIncome",
  "emergencySavings",
  "creditScore",
  "cofounders",
  "weatherSensitivity",
  "raiseAmount",
  "valuationCap",
  "wacc",
  "viralK",
  "priceElasticity",
  "habitFrequency",
  "payableDays",
  "topCustomerPct",
  "strategyPitch",
  "seasonality",
];

const CURRENCY_SYMBOLS = {
  india: "₹",
  us_canada: "$",
  uk_eu: "€",
  sea: "$",
  latam: "$",
  mena: "$",
};

function currencySymbol() {
  const override = el("currencyOverride")?.value;
  if (override && override !== "auto") return override;
  return CURRENCY_SYMBOLS[el("region")?.value] ?? "$";
}

function fmtMoney(n) {
  if (n === null || n === undefined) return "N/A";
  const num = Number(n);
  const abs = Math.abs(num).toLocaleString(undefined, { maximumFractionDigits: 2 });
  return `${num < 0 ? "-" : ""}${currencySymbol()}${abs}`;
}

const BAR_COLORS = ["#38bdf8", "#22c55e", "#f59e0b", "#a855f7", "#ec4899"];

let benchmarksDb = null;
let lastResult = null;
let pinnedScenarioA = null;
let comparedSavedRun = null;

function el(id) {
  return document.getElementById(id);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmt(n) {
  if (n === null || n === undefined) return "N/A";
  return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function fmtDelta(curr, prev, suffix = "") {
  if (curr === null || curr === undefined || prev === null || prev === undefined) {
    return "N/A";
  }
  const diff = Number(curr) - Number(prev);
  const sign = diff > 0 ? "+" : "";
  return `${fmt(curr)}${suffix} (${sign}${fmt(diff)}${suffix})`;
}

function renderPresets() {
  const container = el("presetButtons");
  ARCHETYPE_BENCHMARKS.forEach((preset) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.textContent = preset.label;
    btn.addEventListener("click", () => applyPreset(preset.input));
    container.appendChild(btn);
  });
}

function applyPreset(input) {
  const defaults = {
    archetype: "general",
    discountRate: 0,
    takeRate: 1,
    platformFee: 0,
    refundRate: 0,
    directCost: 0,
    fixedMonthly: 0,
    ownerDraw: 0,
    monthlyLabor: 0,
    annualFixedInflation: 0,
    cac: 0,
    organicShare: 0,
    monthlyChurn: 0,
    repeat: 1,
    capital: 0,
    loanAmount: 0,
    loanApr: 12,
    loanTermMonths: 36,
    upfrontCapex: 0,
    targetMonthlyUnits: 0,
    receivableDays: 0,
    inventoryMonths: 0,
    proofLevel: "guessed",
    prelaunchMonths: 0,
    taxRate: 0,
    maxMonthlyCapacity: 0,
    founderHoursPerWeek: 45,
    gatewayFee: 0,
    badDebtRate: 0,
    staffStepUnits: 0,
    staffStepCost: 0,
    householdExpenses: 0,
    personalEmi: 0,
    otherMonthlyIncome: 0,
    emergencySavings: 0,
    creditScore: "",
    weatherSensitivity: "none",
    raiseAmount: 0,
    valuationCap: 0,
    wacc: 0.15,
    viralK: 0,
    priceElasticity: 0.8,
    habitFrequency: "monthly",
    payableDays: 0,
    topCustomerPct: 0,
    strategyPitch: "",
    seasonality: "flat",
  };
  el("pledgingProperty").checked = false;
  el("cofounderEqualSplit").checked = false;
  el("cofounderVesting").checked = false;
  el("singleSupplierRisk").checked = false;
  el("useTiers").checked = false;
  el("tiersBox").hidden = true;
  const merged = { cofounders: 1, ...defaults, ...input };
  for (const field of FIELDS) {
    el(field).value = merged[field];
  }
  if (merged.price >= 150 && merged.archetype === "local") {
    el("region").value = "india";
  }
  recalculate();
}

function readInput() {
  const useTiers = el("useTiers").checked;
  let tiers = null;
  if (useTiers) {
    tiers = [
      {
        name: "Base Tier",
        price: Number(el("t1Price").value),
        directCost: Number(el("t1Cost").value),
        share: Number(el("t1Share").value),
      },
      {
        name: "Premium Combo",
        price: Number(el("t2Price").value),
        directCost: Number(el("t2Cost").value),
        share: Number(el("t2Share").value),
      },
    ];
  }

  return {
    archetype: el("archetype").value,
    region: el("region").value,
    price: Number(el("price").value),
    discountRate: Number(el("discountRate").value),
    takeRate: Number(el("takeRate").value),
    platformFee: Number(el("platformFee").value),
    refundRate: Number(el("refundRate").value),
    directCost: Number(el("directCost").value),
    fixedMonthly: Number(el("fixedMonthly").value),
    ownerDraw: Number(el("ownerDraw").value),
    annualFixedInflation: Number(el("annualFixedInflation").value),
    cac: Number(el("cac").value),
    organicShare: Number(el("organicShare").value),
    monthlyChurn: Number(el("monthlyChurn").value),
    repeat: Number(el("repeat").value),
    capital: Number(el("capital").value),
    loanAmount: Number(el("loanAmount").value),
    loanApr: Number(el("loanApr").value),
    loanTermMonths: Number(el("loanTermMonths").value),
    upfrontCapex: Number(el("upfrontCapex").value),
    targetMonthlyUnits: Number(el("targetMonthlyUnits").value),
    receivableDays: Number(el("receivableDays").value),
    inventoryMonths: Number(el("inventoryMonths").value),
    proofLevel: el("proofLevel").value,
    prelaunchMonths: Number(el("prelaunchMonths").value),
    taxRate: Number(el("taxRate").value),
    maxMonthlyCapacity: Number(el("maxMonthlyCapacity").value),
    founderHoursPerWeek: Number(el("founderHoursPerWeek").value),
    monthlyLabor: Number(el("monthlyLabor").value),
    gatewayFee: Number(el("gatewayFee").value),
    badDebtRate: Number(el("badDebtRate").value),
    staffStepUnits: Number(el("staffStepUnits").value),
    staffStepCost: Number(el("staffStepCost").value),
    householdExpenses: Number(el("householdExpenses").value),
    personalEmi: Number(el("personalEmi").value),
    otherMonthlyIncome: Number(el("otherMonthlyIncome").value),
    emergencySavings: Number(el("emergencySavings").value),
    creditScore: el("creditScore").value === "" ? null : Number(el("creditScore").value),
    pledgingProperty: el("pledgingProperty").checked,
    cofounders: Number(el("cofounders").value) || 1,
    cofounderEqualSplit: el("cofounderEqualSplit").checked,
    cofounderVesting: el("cofounderVesting").checked,
    weatherSensitivity: el("weatherSensitivity").value,
    raiseAmount: Number(el("raiseAmount").value),
    valuationCap: Number(el("valuationCap").value),
    wacc: Number(el("wacc").value) || 0.15,
    viralK: Number(el("viralK").value),
    priceElasticity: Number(el("priceElasticity").value),
    habitFrequency: el("habitFrequency").value,
    payableDays: Number(el("payableDays").value),
    topCustomerPct: Number(el("topCustomerPct").value),
    singleSupplierRisk: el("singleSupplierRisk").checked,
    useInflationYear3Stress: el("useInflationYear3Stress").checked,
    currency: el("currencyOverride")?.value !== "auto" ? el("currencyOverride").value : undefined,
    strategyPitch: el("strategyPitch").value,
    seasonality: el("seasonality").value,
    tiers,
  };
}

function syncUrlHash() {
  const params = new URLSearchParams();
  for (const field of [...FIELDS, "region", "currencyOverride", "brandName", "reportTone"]) {
    params.set(field, el(field).value);
  }
  for (const cb of ["pledgingProperty", "cofounderEqualSplit", "cofounderVesting", "useInflationYear3Stress"]) {
    if (el(cb).checked) params.set(cb, "true");
  }
  history.replaceState(null, "", `#${params.toString()}`);
}

function hydrateFromHash() {
  if (!window.location.hash || window.location.hash.length <= 1) return;
  const params = new URLSearchParams(window.location.hash.slice(1));
  for (const field of [...FIELDS, "region", "currencyOverride", "brandName", "reportTone"]) {
    if (params.has(field)) {
      el(field).value = params.get(field);
    }
  }
  for (const cb of ["pledgingProperty", "cofounderEqualSplit", "cofounderVesting", "useInflationYear3Stress"]) {
    if (params.has(cb)) {
      el(cb).checked = params.get(cb) === "true";
    }
  }
}

function renderCashChart(res) {
  const container = el("chartContainer");
  const s5 = res.sustainability5Years;
  if (!s5) {
    container.innerHTML =
      '<p class="subtitle">Set Target Monthly Units &gt; 0 to visualize the 5-year cash curve.</p>';
    return;
  }

  const basePts = [
    { x: 0, y: res.inputs.workingCapital },
    ...s5.baseCase.yearSnapshots.map((s) => ({ x: s.year, y: s.endingCash })),
  ];
  const stressPts = [
    { x: 0, y: res.inputs.workingCapital },
    ...s5.stressCase.yearSnapshots.map((s) => ({ x: s.year, y: s.endingCash })),
  ];

  const allY = [...basePts, ...stressPts, { y: 0 }].map((p) => p.y);
  const minY = Math.min(...allY);
  const maxY = Math.max(...allY);
  const spanY = maxY - minY || 1;

  const w = 720;
  const h = 230;
  const padL = 75;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const mapX = (yr) => padL + (yr / 5) * plotW;
  const mapY = (val) => padT + ((maxY - val) / spanY) * plotH;

  const pathFor = (pts) =>
    pts
      .map((p, idx) => `${idx === 0 ? "M" : "L"}${mapX(p.x).toFixed(1)},${mapY(p.y).toFixed(1)}`)
      .join(" ");

  const zeroY = mapY(0);

  container.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="5-Year Cash Curve">
      <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${w - padR}" y2="${zeroY.toFixed(1)}"
        stroke="#64748b" stroke-dasharray="4 4" stroke-width="1" />
      <text x="8" y="${(zeroY + 4).toFixed(1)}" fill="#94a3b8" font-size="11">0</text>
      <text x="8" y="${padT + 10}" fill="#94a3b8" font-size="11">${fmt(maxY)}</text>
      <text x="8" y="${h - padB}" fill="#94a3b8" font-size="11">${fmt(minY)}</text>

      <path d="${pathFor(basePts)}" fill="none" stroke="#22c55e" stroke-width="2.5" />
      <path d="${pathFor(stressPts)}" fill="none" stroke="#f59e0b" stroke-width="2.5" />

      ${[0, 1, 2, 3, 4, 5]
        .map(
          (yr) =>
            `<text x="${mapX(yr).toFixed(1)}" y="${h - 10}" text-anchor="middle" fill="#94a3b8" font-size="11">Yr ${yr}</text>`
        )
        .join("")}

      <rect x="${w - 220}" y="8" width="10" height="10" fill="#22c55e" />
      <text x="${w - 205}" y="17" fill="#f8fafc" font-size="11">Base Case</text>
      <rect x="${w - 125}" y="8" width="10" height="10" fill="#f59e0b" />
      <text x="${w - 110}" y="17" fill="#f8fafc" font-size="11">Stress Case</text>
    </svg>
  `;
}

function renderStrategyBacktest(input) {
  const focusCategory = el("bookTrackFocus")?.value || "auto";
  const strat = backtestStrategies({ ...input, focusCategory });
  const arch = strat.strategyArchitecture;
  const ad = strat.advertisingPlan;
  const fb = strat.fiftyBooksInsights;

  if (el("fiftyBooksTrackBox") && fb) {
    el("fiftyBooksTrackBox").innerHTML = `<strong>50-Book Canon (${escapeHtml(fb.selectedCategory.toUpperCase())} Track${focusCategory === "auto" ? " — Auto-Detected Bottleneck" : ""}):</strong> ${fb.recommended3BookTrack.map((b) => escapeHtml(b)).join(" &rarr; ")} | <em>Margin of Safety: ${escapeHtml(fb.diagnosticHighlights.marginOfSafetyGraham)}</em> | <em>Outside View: ${escapeHtml(fb.diagnosticHighlights.outsideViewKahneman)}</em>`;
  }

  el("strategyArchBox").innerHTML = `
    <div class="insight-box">
      <h4>Rumelt Kernel &amp; Playing to Win</h4>
      <ul>
        <li><strong>Kernel Status:</strong> ${arch.rumeltKernel.passesKernel ? "GOOD STRATEGY (Passes Kernel)" : escapeHtml(arch.rumeltKernel.badStrategyFlags.join(" | "))}</li>
        <li><strong>#1 Diagnosis:</strong> ${escapeHtml(arch.rumeltKernel.diagnosis)}</li>
        <li><strong>How to Win:</strong> ${escapeHtml(arch.playingToWin.howToWin)}</li>
      </ul>
    </div>
    <div class="insight-box">
      <h4>7 Powers Moat (${escapeHtml(arch.sevenPowers.powersCount)}/7 Active)</h4>
      <ul>
        <li><strong>Copycat Risk:</strong> ${escapeHtml(arch.sevenPowers.copycatRisk)}</li>
        <li><strong>Active Moats:</strong> ${escapeHtml(arch.sevenPowers.activePowers.join(", ") || "None yet")}</li>
        <li><strong>Build Next:</strong> ${escapeHtml(arch.sevenPowers.missingPowers.slice(0, 3).join(", "))}</li>
      </ul>
    </div>
    <div class="insight-box">
      <h4>Blue Ocean ERRC Grid</h4>
      <ul>
        <li><strong>State:</strong> ${escapeHtml(arch.blueOceanErrc.oceanState)}</li>
        <li><strong>Eliminate:</strong> ${escapeHtml(arch.blueOceanErrc.eliminate[0])}</li>
        <li><strong>Reduce:</strong> ${escapeHtml(arch.blueOceanErrc.reduce[0])}</li>
        <li><strong>Raise:</strong> ${escapeHtml(arch.blueOceanErrc.raise[0])}</li>
        <li><strong>Create:</strong> ${escapeHtml(arch.blueOceanErrc.create[0])}</li>
      </ul>
    </div>
    <div class="insight-box">
      <h4>2029+ Future-Proof Readiness</h4>
      <ul>
        <li><strong>AI Risk:</strong> ${escapeHtml(arch.futureProof2029.aiCommoditizationRisk)}</li>
        <li><strong>Discovery (AEO):</strong> ${escapeHtml(arch.futureProof2029.discoveryShift2029)}</li>
      </ul>
    </div>
  `;

  el("adPlanBox").innerHTML = `
    <div class="insight-box">
      <h4>Best Ad Tactics (${escapeHtml(ad.cacTier)})</h4>
      <ul>${ad.primaryAdTactics.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
    </div>
    <div class="insight-box">
      <h4>Avoid &amp; Stop-Loss</h4>
      <ul>
        <li><strong>Stop-Loss:</strong> ${escapeHtml(ad.stopLossRule)}</li>
        ${ad.avoidChannels.map((a) => `<li><strong>Avoid:</strong> ${escapeHtml(a)}</li>`).join("")}
      </ul>
    </div>
    <div class="insight-box">
      <h4>Top Profit Optimization Levers</h4>
      <ul>${ad.profitOptimizationLevers.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>
    </div>
  `;
  el("strategyBacktestBody").innerHTML = strat.rankedStrategies
    .map(
      (r) =>
        `<tr>
          <td><strong>${escapeHtml(r.leader)}</strong><br/><span class="subtitle">${escapeHtml(r.name)}</span></td>
          <td><code>${escapeHtml(r.directiveCap)}</code></td>
          <td>${escapeHtml(r.baseYearsSurvived ?? "N/A")}</td>
          <td>${escapeHtml(r.stressYearsSurvived ?? "N/A")}</td>
          <td>${escapeHtml(fmt(r.year5EndingCash))}</td>
        </tr>`
    )
    .join("");
}

function renderInsights(archetype, region) {
  const container = el("regionalInsights");
  if (!benchmarksDb) {
    container.innerHTML = "";
    return;
  }
  const regionInfo = Object.hasOwn(benchmarksDb.regions, region) ? benchmarksDb.regions[region] : null;
  const archInfo = regionInfo && Object.hasOwn(regionInfo.archetypes, archetype) ? regionInfo.archetypes[archetype] : null;
  const wedges = Object.hasOwn(benchmarksDb.buyerWedgePlaybook, archetype) ? benchmarksDb.buyerWedgePlaybook[archetype] : [];
  const locations = benchmarksDb.bestLocationZones && Object.hasOwn(benchmarksDb.bestLocationZones, archetype) ? benchmarksDb.bestLocationZones[archetype] : [];

  container.innerHTML = `
    <div class="insight-box">
      <h4>Best Places to Run This (${escapeHtml(archetype)})</h4>
      <ul>${locations.map((loc) => `<li>${escapeHtml(loc)}</li>`).join("") || "<li>Pick lower-rent side streets near high-intent daily buyers.</li>"}</ul>
    </div>
    <div class="insight-box">
      <h4>Recommended Buyer Wedges (${escapeHtml(archetype)})</h4>
      <ul>${wedges.map((w) => `<li>${escapeHtml(w)}</li>`).join("") || "<li>Focus on highest-urgency repeat buyers first.</li>"}</ul>
    </div>
    <div class="insight-box">
      <h4>Day-1 Government Permits (${escapeHtml(region)})</h4>
      <ul>${(archInfo?.mandatoryDay1Permits ?? ["Check entity registration, local tax, and sector licensing."]).map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>
    </div>
    <div class="insight-box">
      <h4>Regional Silent Catches (${escapeHtml(region)})</h4>
      <ul>${(archInfo?.silentCatches ?? ["Check competitor pricing, platform take-rates, and 90-day retaliation."]).map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>
    </div>
  `;
}

function renderComparisonGrid(gridEl, currentRes, baselineSummaryOrRes) {
  if (!gridEl || !currentRes || !baselineSummaryOrRes) return;
  const rows = buildRunComparisonRows(currentRes, baselineSummaryOrRes, {
    formatNumber: fmt,
    formatMoney: fmtMoney,
  });
  gridEl.innerHTML = rows
    .map(
      (r) =>
        `<div class="kpi-card ${r.direction === "better" ? "delta-better" : r.direction === "worse" ? "delta-worse" : ""}">
          <div class="k">${escapeHtml(r.label)}</div>
          <div class="v">${escapeHtml(r.value)}</div>
        </div>`
    )
    .join("");
}

function renderComparison(res) {
  const panel = el("scenarioComparePanel");
  const clearBtn = el("clearScenarioBtn");
  if (!pinnedScenarioA) {
    panel.hidden = true;
    clearBtn.hidden = true;
    return;
  }
  panel.hidden = false;
  clearBtn.hidden = false;
  renderComparisonGrid(el("scenarioCompareGrid"), res, pinnedScenarioA);
}

function renderSavedRunComparison(res) {
  const panel = el("savedRunsComparePanel");
  const clearBtn = el("clearSavedCompareBtn");
  const titleEl = el("savedRunsCompareTitle");
  if (!panel || !comparedSavedRun) {
    if (panel) panel.hidden = true;
    if (clearBtn) clearBtn.hidden = true;
    return;
  }
  panel.hidden = false;
  if (clearBtn) clearBtn.hidden = false;
  if (titleEl) titleEl.textContent = `Saved Run Comparison (Current vs. ${comparedSavedRun.label})`;
  renderComparisonGrid(el("savedRunsCompareGrid"), res, comparedSavedRun.summary);
}

function buildSimpleSummary(input, res) {
  const m = res.metrics;
  const prob = res.survivalProbability;
  const cap = res.guardrails.recommendedDirectiveCap;
  const verdictPlain =
    cap === "GO_ELIGIBLE"
      ? "Looks healthy — your plan holds up in both normal and tough months."
      : cap === "PIVOT"
        ? "Needs fixes first — the core idea can work, but cash, ad cost, or bills are tight."
        : "Too risky right now — as set up, you lose money or run out of cash before breaking even.";

  const profitLine =
    m.contributionMargin > 0
      ? `You keep <strong>${fmtMoney(m.contributionMargin)}</strong> profit per sale (${m.contributionMarginPct}%), and need <strong>${fmt(m.breakEvenUnitsPerMonth)}</strong> sales/month to cover bills${input.ownerDraw > 0 ? " + your salary" : ""}${m.monthlyLoanEmi > 0 ? " + loan EMI" : ""}.`
      : `You currently <strong>lose ${fmtMoney(Math.abs(m.contributionMargin))}</strong> on every sale before paying bills or ads.`;

  const probLine = prob
    ? ` In 300 random real-world tests, your cash has a <strong>${escapeHtml(prob.survive2YearsPct)}% chance</strong> of surviving 2 years and <strong>${escapeHtml(prob.survive5YearsPct)}%</strong> for 5 years (biggest risk: <em>${escapeHtml(prob.biggestRiskDriver)}</em>).`
    : ` Set <em>Target Monthly Units &gt; 0</em> to run the 300-case survival probability check.`;

  const stopRule = res.recommendations.stopLossRule?.summary
    ? ` <strong>Safety Stop Rule:</strong> ${escapeHtml(res.recommendations.stopLossRule.summary)}`
    : "";
  const proofLine = ` <strong>Proof check:</strong> ${escapeHtml(res.evidence.confidenceNote)}.`;
  const ps = res.personalSurvival;
  const personalLine =
    ps && ps.lossAbsorptionVerdict !== "NOT_PROVIDED"
      ? ` <strong>Personal survival if it fails:</strong> ${escapeHtml(ps.lossAbsorptionVerdict)}${ps.personalRunwayIfBusinessFailsMonths !== null ? ` (${escapeHtml(ps.personalRunwayIfBusinessFailsMonths)} mo family buffer)` : ""}.`
      : "";
  const cg = res.cofounderGovernance;
  const partnerLine =
    cg && cg.cofounders > 1
      ? ` <strong>Co-Founders (${escapeHtml(cg.cofounders)}):</strong> ${escapeHtml(cg.summary)}`
      : "";
  const tone = el("reportTone")?.value || "simple";
  const localizedLines = buildInSimpleWordsLines(res, {
    currencySymbol: currencySymbol(),
    reportTone: tone,
  }).map((l) => l.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"));
  return `<strong>In Simple Words (${escapeHtml(tone)}):</strong> ${verdictPlain} ${localizedLines.join(" ")} ${probLine}${stopRule}${proofLine}${personalLine}${partnerLine}`;
}

function renderProfitFirst(res) {
  const pf = res.profitFirst;
  const sum = el("profitFirstSummary");
  const alertBox = el("profitFirstAlert");
  const body = el("profitFirstBody");
  const extras = el("profitFirstExtras");
  if (!pf) {
    sum.innerHTML = '<span class="subtitle">Set Target Monthly Units &gt; 0 to calculate your Profit First 5-account split.</span>';
    alertBox.hidden = true;
    body.innerHTML = "";
    extras.innerHTML = "";
    return;
  }
  alertBox.hidden = false;
  sum.innerHTML = `
    <span><strong>Tier (${pf.region}):</strong> ${pf.tierLabel}</span>
    <span><strong>Monthly Real Revenue:</strong> ${fmtMoney(pf.monthlyRealRevenue)}</span>
    <span><strong>Max Safe Monthly OpEx:</strong> ${fmtMoney(pf.maxHealthyMonthlyOpEx)}</span>
    <span><strong>Actual Monthly OpEx:</strong> ${fmtMoney(pf.actualMonthlyOpEx)}</span>
  `;
  alertBox.innerHTML = `<strong>Profit First Check:</strong> ${pf.diagnosis} <em>(Starter rhythm: move at least ${pf.starterProfitPct}% to Profit on the 10th &amp; 25th of every month.)</em>`;

  const rows = [
    ["Profit (Second Bank Vault)", pf.currentCaps.profitPct, pf.targetAccounts.profit],
    ["Owner's Pay (Your Salary)", pf.currentCaps.ownerPayPct, pf.targetAccounts.ownerPay],
    ["Tax Reserve (Second Bank)", pf.currentCaps.taxPct, pf.targetAccounts.tax],
    ["Operating Expenses (OpEx Cap)", pf.currentCaps.opexPct, pf.targetAccounts.opex],
  ];
  const matRow = pf.materialsAccount.recommended
    ? `<tr>
        <td><em>Materials / Stock (6th Acct — First!)</em></td>
        <td>—</td>
        <td><em>First Out</em></td>
        <td>${fmtMoney(pf.materialsAccount.monthlyTransfer)}</td>
        <td>${fmtMoney(pf.materialsAccount.perTransfer10thAnd25th)}</td>
      </tr>`
    : "";
  body.innerHTML =
    matRow +
    rows
      .map(
        ([label, capPct, t]) =>
          `<tr>
            <td>${label}</td>
            <td>${capPct !== null ? `${capPct}%` : "N/A"}</td>
            <td><strong>${t.tapPct}%</strong></td>
            <td>${fmtMoney(t.monthlyAmount)}</td>
            <td>${fmtMoney(t.perTransfer10thAnd25th)}</td>
          </tr>`
      )
      .join("");

  const dist = pf.quarterlyDistributionRule;
  extras.innerHTML = `
    <div class="insight-box">
      <h4>Second Bank &amp; 90-Day Payout (${dist.debtFreezeActive ? "DEBT FREEZE" : "50/50 BONUS"})</h4>
      <ul>
        <li><strong>Second Bank Rule:</strong> ${pf.secondBankVaultRule}</li>
        <li><strong>90-Day Split:</strong> ${dist.distributionSplit} — ${dist.note}</li>
      </ul>
    </div>
    <div class="insight-box">
      <h4>4-Quarter Step-Up Plan (Q1 &rarr; Q4)</h4>
      <ul>
        ${pf.quarterlyRollout
          .map(
            (q) =>
              `<li><strong>${q.quarter}:</strong> Profit ${q.profitPct}% | Owner ${q.ownerPayPct}% | Tax ${q.taxPct}% | OpEx ${q.opexPct}%</li>`
          )
          .join("")}
      </ul>
    </div>
    <div class="insight-box">
      <h4>80/20 OpEx Cut Checklist</h4>
      <ul>
        ${pf.opexCutChecklist.map((item) => `<li>${item}</li>`).join("")}
      </ul>
    </div>
  `;
}

function renderSimpleNumbersAndLevers(res) {
  const sn = res.simpleNumbers;
  const gl = res.recommendations.growthLevers;
  el("simpleNumbersSummary").innerHTML = `
    <span><strong>Total Monthly Labor:</strong> ${fmtMoney(sn.totalLaborMonthly)}</span>
    <span><strong>Labor Efficiency (LER):</strong> ${sn.laborEfficiencyRatio ?? "N/A"}x (${sn.lerStatus})</span>
    <span><strong>Pre-Tax Profit Tier:</strong> ${sn.preTaxProfitPct ?? "N/A"}% — ${sn.crabtreeProfitTier}</span>
    <span><strong>2-Mo Core Capital Target:</strong> ${fmtMoney(sn.coreCapitalTarget)} (${sn.coreCapitalReady ? "Ready" : "Not Yet"})</span>
  `;
  if (!gl) {
    el("growthLeversGrid").innerHTML =
      '<p class="subtitle">Set Target Monthly Units &gt; 0 to rank the 4 revenue levers.</p>';
    return;
  }
  el("growthLeversGrid").innerHTML = gl.levers
    .map(
      (item, idx) =>
        `<div class="kpi-card">
          <div class="k">${idx === 0 ? "★ BEST LEVER: " : ""}${escapeHtml(item.lever)}</div>
          <div class="v">${item.monthlyProfitGain >= 0 ? "+" : ""}${escapeHtml(fmtMoney(item.monthlyProfitGain))} / mo</div>
        </div>`
    )
    .join("");
}

function renderScenarioConditions(res) {
  const sc = res.scenarioConditions;
  const tc = res.taxAndCompliance;
  const eq = res.equityAndDcf;
  const pe = res.pricingElasticity;
  const op = res.operationsAndRetention;
  el("scenarioConditionsBox").innerHTML = `
    <div class="insight-box">
      <h4>Market Boom vs. Recession</h4>
      <ul>
        <li><strong>Market Up:</strong> ${escapeHtml(sc.marketUpCase.verdict)} (${escapeHtml(fmtMoney(sc.marketUpCase.monthlyNet))}/mo)</li>
        <li><strong>Market Down:</strong> ${escapeHtml(sc.marketDownRecession.verdict)} (${escapeHtml(fmtMoney(sc.marketDownRecession.monthlyNet))}/mo)</li>
      </ul>
    </div>
    <div class="insight-box">
      <h4>Weather &amp; No-Marketing Check</h4>
      <ul>
        <li><strong>Weather Shock:</strong> ${escapeHtml(sc.adverseWeatherShock.verdict)} (${escapeHtml(fmtMoney(sc.adverseWeatherShock.monthlyNet))}/mo)</li>
        <li><strong>If Marketing Fails (2x CAC):</strong> ${escapeHtml(sc.ifNoGoodMarketing.verdict)} (${escapeHtml(fmtMoney(sc.ifNoGoodMarketing.monthlyNet))}/mo)</li>
      </ul>
    </div>
    <div class="insight-box">
      <h4>Statutory Tax Cliff, 13-Wk Trough &amp; DCF</h4>
      <ul>
        <li><strong>Tax Cliff:</strong> ${escapeHtml(tc.indirectTaxRule)} (${tc.crossesTaxCliff ? "CROSSED" : "Under Cliff"})</li>
        <li><strong>13-Week Trough / DCF:</strong> ${escapeHtml(fmtMoney(eq.week13LowestCash))} / ${escapeHtml(fmtMoney(eq.enterpriseValueDcf))} (${escapeHtml(eq.founderOwnershipAfterRoundPct)}% owned)</li>
      </ul>
    </div>
    <div class="insight-box">
      <h4>Viral K, Pricing Elasticity, OMTM &amp; Bottleneck</h4>
      <ul>
        <li><strong>Viral K &amp; Elasticity:</strong> K=${escapeHtml(pe.viralKFactor)} (${escapeHtml(pe.viralEffectiveOrganicSharePct)}% organic) | ${escapeHtml(pe.pricingVerdict)}</li>
        <li><strong>OMTM &amp; Goldratt Constraint:</strong> ${escapeHtml(op.omtmAndStage.omtm)} | Bottleneck: ${escapeHtml(op.goldrattPrimaryBottleneck)}</li>
      </ul>
    </div>
  `;

  const tcBox = el("tornadoCohortBox");
  const td = res.sensitivityTornado;
  const dw = res.debtAndWorkingCapital;
  const ev = res.evidenceReport;
  const cohortPreview = res.cohortRetentionGrid
    .map((c) => `M${c.month}: ${c.survivingPct}%`)
    .join(" → ");
  tcBox.innerHTML = `
    <div class="insight-box">
      <h4>Top Tornado Sensitivity Shocks</h4>
      <ul>
        <li><strong>#1 Fragile Variable:</strong> ${escapeHtml(td.topFragilityDriver)}</li>
        ${td.drivers
          .slice(0, 3)
          .map(
            (d) =>
              `<li>${escapeHtml(d.variable)}: <strong>${d.deltaMonthlyImpact >= 0 ? "+" : ""}${escapeHtml(fmtMoney(d.deltaMonthlyImpact))}</strong></li>`
          )
          .join("")}
      </ul>
    </div>
    <div class="insight-box">
      <h4>Cash Cycle, +3% APR &amp; Concentration</h4>
      <ul>
        <li><strong>Cash Conversion Cycle:</strong> ${escapeHtml(dw.cashConversionCycleDays)}d (Surge Cash: ${escapeHtml(fmtMoney(dw.orderSurge50PctWorkingCapitalNeeded))})</li>
        <li><strong>+3% Floating APR DSCR:</strong> ${escapeHtml(dw.dscrAtPlus3Apr ?? "N/A")}x | <strong>Top Client Share:</strong> ${escapeHtml(dw.topCustomerSharePct)}%</li>
      </ul>
    </div>
    <div class="insight-box">
      <h4>12-Mo Vintage Cohort Retention</h4>
      <p>${escapeHtml(cohortPreview)}</p>
      <p><strong>Evidence Confidence:</strong> ${escapeHtml(ev.evidenceConfidencePct)}%</p>
    </div>
    <div class="insight-box">
      <h4>Year-3 Failure Obituary (Pre-Mortem)</h4>
      <p>${escapeHtml(ev.year3FailureObituary)}</p>
    </div>
    <div class="insight-box">
      <h4>VC Efficiency Triad &amp; Expected-Value (EV)</h4>
      <ul>
        <li><strong>Burn Multiple / Rule of 40:</strong> ${escapeHtml(res.vcEfficiencyMetrics?.burnMultiple ?? 0)}x / ${escapeHtml(res.vcEfficiencyMetrics?.ruleOf40Score ?? 0)}%</li>
        <li><strong>Magic Number / Paid Payback:</strong> ${escapeHtml(res.vcEfficiencyMetrics?.magicNumber ?? 0)}x / ${escapeHtml(res.vcEfficiencyMetrics?.paidOnlyPaybackPeriods ?? 0)}p</li>
        <li><strong>Ref-Class EV Year-5 Cash:</strong> ${escapeHtml(fmtMoney(res.referenceClassAndEv?.expectedValueYear5Cash ?? 0))} (${escapeHtml(res.referenceClassAndEv?.combinedSuccessProbPct ?? 0)}% odds)</li>
      </ul>
    </div>
  `;
}

function renderHumanReality(res) {
  const box = el("humanRealityBox");
  if (!box) return;
  const rc = res.founderRealityCheck;
  if (!rc) {
    box.innerHTML = "";
    return;
  }
  const tone = el("reportTone")?.value || "simple";
  const scripts = buildHumanLocalizedScripts({
    reportTone: tone,
    priceLabel: fmtMoney(res.inputs?.price ?? 0),
  });
  box.innerHTML = `
    <div class="insight-box">
      <h4>A Real Rainy Tuesday (Daily Grind Check)</h4>
      <p>${escapeHtml(rc.dailyTuesdayReality)}</p>
      <p><strong>Real Hourly Yield:</strong> ${escapeHtml(fmtMoney(rc.realHourlyWage))}/hr across ~${escapeHtml(rc.hoursPerWeekAssumed)} hrs/wk</p>
    </div>
    <div class="insight-box">
      <h4>Founder Stamina &amp; Family Salary Alerts</h4>
      <ul>${(rc.lifestyleFrictionAlerts || []).map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ul>
    </div>
    <div class="insight-box">
      <h4>Unwritten Street Rules (Off-Portal Catches)</h4>
      <ul>${(rc.unwrittenStreetCatches || []).map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
    </div>
    <div class="insight-box">
      <h4>Human 3-Line Scripts (${escapeHtml(tone)})</h4>
      <ul>
        <li><strong>Customer Pilot:</strong> ${escapeHtml(scripts.pilotScript)}</li>
        <li><strong>Landlord Cap:</strong> ${escapeHtml(scripts.landlordScript)}</li>
      </ul>
    </div>
  `;
}

function recalculate() {
  const errBanner = el("errorBanner");
  try {
    const input = readInput();
    const res = evaluateViability(input);
    lastResult = { input, res };
    errBanner.hidden = true;
    syncUrlHash();

    const cap = res.guardrails.recommendedDirectiveCap;
    const badge = el("directiveBadge");
    badge.textContent = cap;
    badge.className = `badge ${cap === "GO_ELIGIBLE" ? "badge-go" : cap === "PIVOT" ? "badge-pivot" : "badge-kill"}`;

    const s5 = res.sustainability5Years;
    const prob = res.survivalProbability;
    el("baseYears").textContent = s5 ? `${s5.baseCase.yearsSurvived} yrs` : "Set units";
    el("stressYears").textContent = s5 ? `${s5.stressCase.yearsSurvived} yrs` : "Set units";
    el("year1Roi").textContent = s5 && s5.annualizedYear1RoiPct !== null ? `${s5.annualizedYear1RoiPct}%` : "N/A";
    el("survivalProb").textContent = prob ? `${prob.survive2YearsPct}% / ${prob.survive5YearsPct}%` : "Set units";
    el("simpleSummary").innerHTML = buildSimpleSummary(input, res);
    renderHumanReality(res);

    const alerts = el("alertsList");
    alerts.innerHTML = [
      ...res.guardrails.fatalDealBreakers.map(
        (d) => `<div class="alert-item alert-fatal"><strong>FATAL:</strong> ${escapeHtml(d)}</div>`
      ),
      ...res.warnings.map(
        (w) => `<div class="alert-item alert-warn"><strong>WARN:</strong> ${escapeHtml(w)}</div>`
      ),
    ].join("");

    const solver = res.recommendations.fixMyBusiness;
    el("solverSummary").innerHTML = `
      <span><strong>Target Price for GO:</strong> ${escapeHtml(fmt(solver.targetPriceForGo))} (+${escapeHtml(solver.priceIncreasePct)}%)</span>
      <span><strong>Max Blended CAC:</strong> ${escapeHtml(fmt(solver.maxBlendedCacForGo))}</span>
      <span><strong>Organic Share Needed:</strong> ${escapeHtml(solver.organicShareNeededPct)}%</span>
    `;
    el("solverActions").innerHTML = solver.actions.map((a) => `<li>${escapeHtml(a)}</li>`).join("");
    const applyBtn = el("applyFixPriceBtn");
    if (solver.priceIncreasePct > 0 && !el("useTiers").checked) {
      applyBtn.hidden = false;
      applyBtn.textContent = `Apply GO Price (${fmt(solver.targetPriceForGo)})`;
    } else {
      applyBtn.hidden = true;
    }

    const m = res.metrics;
    const s = res.scenarios.stressCase;
    const kpis = [
      ["Weighted Price / Cost", `${fmtMoney(res.inputs.price)} / ${fmtMoney(res.inputs.directCost)}`],
      ["Contribution Margin", `${fmtMoney(m.contributionMargin)} (${m.contributionMarginPct}%)`],
      ["Blended CAC / LTV", `${fmtMoney(m.blendedCac)} / ${fmtMoney(m.ltv)}`],
      ["LTV : CAC (Base / Stress)", `${m.ltvToCac ?? "N/A"}x / ${s.ltvToCac ?? "N/A"}x`],
      ["Break-Even Units / Mo", fmt(m.breakEvenUnitsPerMonth)],
      ["Working Capital", fmtMoney(res.inputs.workingCapital)],
      ["Monthly Net (Target)", fmtMoney(m.monthlyNetAtTarget)],
      ["DSCR (Base / Stress)", `${m.dscrAtTarget ?? "N/A"}x / ${s.dscrAtTarget ?? "N/A"}x`],
    ];
    el("kpiGrid").innerHTML = kpis
      .map(([k, v]) => `<div class="kpi-card"><div class="k">${k}</div><div class="v">${v}</div></div>`)
      .join("");

    renderComparison(res);
    renderSavedRunComparison(res);
    renderSimpleNumbersAndLevers(res);
    renderScenarioConditions(res);
    renderCashChart(res);

    const alloc = res.capitalAllocation;
    el("allocationSummary").innerHTML = `
      <span><strong>Total Funds:</strong> ${fmt(alloc.totalStartingFunds)}</span>
      <span><strong>Recommended Min Capital:</strong> ${fmt(alloc.recommendedMinimumCapital)}</span>
      <span><strong>Capital Gap:</strong> ${fmt(alloc.capitalGap)}</span>
      <span><strong>Safe Monthly Ad Cap:</strong> ${fmt(alloc.recommendedMonthlyAdBudgetCap)}</span>
    `;

    const entries = Object.entries(alloc.buckets);
    el("allocationBar").innerHTML = entries
      .map(
        ([k, v], i) =>
          `<div title="${k}: ${v.pct}%" style="width:${v.pct}%;background:${BAR_COLORS[i % BAR_COLORS.length]}"></div>`
      )
      .join("");
    el("allocationBody").innerHTML = entries
      .map(([k, v]) => `<tr><td>${k}</td><td>${v.pct}%</td><td>${fmt(v.amount)}</td></tr>`)
      .join("");

    renderProfitFirst(res);
    renderInsights(input.archetype, el("region").value);
    renderStrategyBacktest(input);
  } catch (err) {
    errBanner.textContent = err.message;
    errBanner.hidden = false;
  }
}

el("useTiers").addEventListener("change", () => {
  el("tiersBox").hidden = !el("useTiers").checked;
  recalculate();
});

el("applyFixPriceBtn").addEventListener("click", () => {
  if (!lastResult) return;
  el("price").value = lastResult.res.recommendations.fixMyBusiness.targetPriceForGo;
  recalculate();
});

el("pinScenarioBtn").addEventListener("click", () => {
  if (!lastResult) return;
  pinnedScenarioA = lastResult.res;
  recalculate();
});

el("clearScenarioBtn").addEventListener("click", () => {
  pinnedScenarioA = null;
  recalculate();
});

el("applyWeekMixBtn").addEventListener("click", () => {
  const wd = Number(el("weekdayUnits").value) || 0;
  const we = Number(el("weekendUnits").value) || 0;
  el("targetMonthlyUnits").value = Math.round(wd * 22 + we * 8);
  recalculate();
});

el("printBtn").addEventListener("click", () => {
  window.print();
});

el("copyLinkBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    el("copyLinkBtn").textContent = "Copied!";
    setTimeout(() => {
      el("copyLinkBtn").textContent = "Copy Shareable Link";
    }, 1500);
  } catch {
    el("copyLinkBtn").textContent = "Copy URL from Address Bar";
  }
});

function downloadTextFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

el("exportCsvBtn").addEventListener("click", () => {
  if (!lastResult) return;
  try {
    const csv = generate60MonthCsv(lastResult.input);
    downloadTextFile(csv, `cashflow-60mo-${lastResult.input.archetype}.csv`, "text/csv");
  } catch (err) {
    el("errorBanner").textContent = err.message;
    el("errorBanner").hidden = false;
  }
});

el("exportXlsxBtn").addEventListener("click", () => {
  if (!lastResult) return;
  try {
    const xlsxBytes = generateFinancialWorkbookXlsx(lastResult.input);
    downloadTextFile(
      xlsxBytes,
      `financial-model-5tabs-${lastResult.input.archetype}.xlsx`,
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
  } catch (err) {
    el("errorBanner").textContent = err.message;
    el("errorBanner").hidden = false;
  }
});

el("exportInvestorHtmlBtn").addEventListener("click", () => {
  if (!lastResult) return;
  const { input, res } = lastResult;
  const region = el("region").value;
  const stratOut = backtestStrategies(input);
  const regionalData = benchmarksDb?.regions?.[region]?.archetypes?.[input.archetype] ?? null;
  const html = generateInteractiveInvestorHtml({
    meta: {
      idea: `${input.archetype.toUpperCase()} Venture`,
      brandName: el("brandName")?.value?.trim() || undefined,
      currencySymbol: currencySymbol(),
      reportTone: el("reportTone")?.value || "simple",
      location: region,
      region,
      archetype: input.archetype,
      buyerWedges: benchmarksDb?.buyerWedgePlaybook?.[input.archetype] ?? [],
      bestLocationZones: benchmarksDb?.bestLocationZones?.[input.archetype] ?? [],
    },
    input,
    res,
    stratOut,
    regionalData,
  });
  downloadTextFile(html, `investor-dashboard-${input.archetype}.html`, "text/html");
});

el("exportVerdictCardBtn").addEventListener("click", () => {
  if (!lastResult) return;
  const { input, res } = lastResult;
  const region = el("region").value;
  const stratOut = backtestStrategies({ ...input, focusCategory: el("bookTrackFocus")?.value || "auto" });
  const svg = generateVerdictCardSvg({
    meta: {
      idea: `${input.archetype.toUpperCase()} Venture`,
      brandName: el("brandName")?.value?.trim() || undefined,
      currencySymbol: currencySymbol(),
      location: region,
    },
    res,
    baselineRes: pinnedScenarioA,
    stratOut,
  });
  downloadTextFile(svg, `verdict-card-${input.archetype}.svg`, "image/svg+xml");
});

el("exportVerdictPngBtn").addEventListener("click", () => {
  if (!lastResult) return;
  const { input, res } = lastResult;
  const region = el("region").value;
  const stratOut = backtestStrategies({ ...input, focusCategory: el("bookTrackFocus")?.value || "auto" });
  const svg = generateVerdictCardSvg({
    meta: {
      idea: `${input.archetype.toUpperCase()} Venture`,
      brandName: el("brandName")?.value?.trim() || undefined,
      currencySymbol: currencySymbol(),
      location: region,
    },
    res,
    baselineRes: pinnedScenarioA,
    stratOut,
  });
  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const svgUrl = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, 1200, 630);
    URL.revokeObjectURL(svgUrl);
    canvas.toBlob((pngBlob) => {
      if (!pngBlob) return;
      const pngUrl = URL.createObjectURL(pngBlob);
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = `verdict-card-${input.archetype}.png`;
      a.click();
      URL.revokeObjectURL(pngUrl);
    }, "image/png");
  };
  img.src = svgUrl;
});

el("exportPitchBtn").addEventListener("click", () => {
  if (!lastResult) return;
  const { input, res } = lastResult;
  const region = el("region").value;
  const stratOut = backtestStrategies(input);
  const regionalData = benchmarksDb?.regions?.[region]?.archetypes?.[input.archetype] ?? null;
  const md = generatePitchOutlineMarkdown(
    { idea: `${input.archetype.toUpperCase()} Venture`, location: region, region, archetype: input.archetype },
    res,
    stratOut,
    regionalData
  );
  downloadTextFile(md, `pitch-outline-${input.archetype}.md`, "text/markdown");
});

el("exportSmokeBtn").addEventListener("click", () => {
  if (!lastResult) return;
  const { input } = lastResult;
  const html = generateSmokeTestLandingHtml({
    title: `Early Access: ${input.archetype.toUpperCase()} Pilot`,
    subtitle: "Reserve your pilot spot before public launch.",
    priceLabel: fmtMoney(input.price),
  });
  downloadTextFile(html, `smoke-test-${input.archetype}.html`, "text/html");
});

el("exportBtn").addEventListener("click", () => {
  if (!lastResult) return;
  const { input, res } = lastResult;
  const region = el("region").value;
  const stratOut = backtestStrategies(input);
  const regionalData = benchmarksDb?.regions?.[region]?.archetypes?.[input.archetype] ?? null;
  const md = generateExecutiveReportMarkdown(
    {
      idea: `${input.archetype.toUpperCase()} Venture`,
      brandName: el("brandName")?.value?.trim() || undefined,
      currencySymbol: currencySymbol(),
      reportTone: el("reportTone")?.value || "simple",
      location: region,
      region,
      archetype: input.archetype,
      buyerWedges: benchmarksDb?.buyerWedgePlaybook?.[input.archetype] ?? [],
      bestLocationZones: benchmarksDb?.bestLocationZones?.[input.archetype] ?? [],
    },
    res,
    stratOut,
    regionalData
  );
  downloadTextFile(md, `business-validation-${input.archetype}.md`, "text/markdown");
});

for (const field of [
  ...FIELDS,
  "region",
  "currencyOverride",
  "brandName",
  "reportTone",
  "pledgingProperty",
  "cofounderEqualSplit",
  "cofounderVesting",
  "singleSupplierRisk",
  "useInflationYear3Stress",
  "t1Price",
  "t1Cost",
  "t1Share",
  "t2Price",
  "t2Cost",
  "t2Share",
  "bookTrackFocus",
]) {
  el(field).addEventListener("input", recalculate);
  el(field).addEventListener("change", recalculate);
}

function findPresetInput(archetype, labelRegex = null) {
  const match = ARCHETYPE_BENCHMARKS.find(
    (p) => p.input?.archetype === archetype && (!labelRegex || labelRegex.test(p.label))
  );
  return match?.input ?? ARCHETYPE_BENCHMARKS.find((p) => p.input?.archetype === archetype)?.input ?? null;
}

function initOnboardingWizard() {
  const wizardEl = el("onboardingWizard");
  if (!wizardEl) return;
  try {
    if (localStorage.getItem("bv_hide_wizard") === "1") {
      wizardEl.hidden = true;
    }
  } catch {}

  el("dismissWizardBtn")?.addEventListener("click", () => {
    wizardEl.hidden = true;
    try {
      localStorage.setItem("bv_hide_wizard", "1");
    } catch {}
  });

  el("wizRunBtn")?.addEventListener("click", () => {
    const arch = el("wizArchetype").value;
    const presetInput = findPresetInput(arch);
    if (presetInput) applyPreset(presetInput);
    el("archetype").value = arch;
    el("region").value = el("wizRegion").value;
    el("price").value = el("wizPrice").value;
    el("targetMonthlyUnits").value = el("wizUnits").value;
    recalculate();
    el("directiveBadge")?.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  el("wizFailDemoBtn")?.addEventListener("click", () => {
    const d2c = findPresetInput("d2c", /Fragile/i);
    if (d2c) applyPreset(d2c);
    el("region").value = "us_canada";
    el("proofLevel").value = "guessed";
    recalculate();
    el("directiveBadge")?.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  el("wizGoDemoBtn")?.addEventListener("click", () => {
    const saas = findPresetInput("saas", /Healthy/i);
    if (saas) applyPreset(saas);
    el("region").value = "us_canada";
    el("proofLevel").value = "paying";
    el("price").value = 79;
    el("directCost").value = 6;
    el("fixedMonthly").value = 1800;
    el("cac").value = 150;
    el("capital").value = 25000;
    el("targetMonthlyUnits").value = 60;
    recalculate();
    el("directiveBadge")?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function initSavedRunsHistory() {
  const saveBtn = el("saveRunBtn");
  const selectEl = el("savedRunsSelect");
  const loadBtn = el("loadSavedRunBtn");
  const compareBtn = el("compareSavedRunBtn");
  const clearCompareBtn = el("clearSavedCompareBtn");
  if (!saveBtn || !selectEl || !loadBtn) return;

  const loadList = () => {
    try {
      return JSON.parse(localStorage.getItem("bv_saved_runs") || "[]");
    } catch {
      return [];
    }
  };
  const renderSelect = () => {
    const runs = loadList();
    selectEl.innerHTML =
      `<option value="">Saved Runs (${runs.length})</option>` +
      runs
        .map((r, idx) => `<option value="${idx}">${escapeHtml(r.label)}</option>`)
        .join("");
  };

  saveBtn.addEventListener("click", () => {
    if (!lastResult) return;
    const runs = loadList();
    const label = `${lastResult.input.archetype.toUpperCase()} · ${currencySymbol()}${lastResult.input.price} · ${lastResult.res.guardrails.recommendedDirectiveCap}`;
    const snap = {};
    for (const field of [...FIELDS, "region", "currencyOverride", "brandName", "reportTone"]) {
      snap[field] = el(field)?.value ?? "";
    }
    const summary = summarizeRunForComparison(lastResult.res);
    runs.unshift({ label, savedAt: new Date().toISOString(), fields: snap, summary });
    try {
      localStorage.setItem("bv_saved_runs", JSON.stringify(runs.slice(0, 15)));
    } catch {}
    renderSelect();
  });

  loadBtn.addEventListener("click", () => {
    const idx = Number(selectEl.value);
    const runs = loadList();
    const chosen = Number.isInteger(idx) ? runs[idx] : null;
    if (!chosen?.fields) return;
    for (const [k, v] of Object.entries(chosen.fields)) {
      if (el(k)) el(k).value = v;
    }
    recalculate();
  });

  if (compareBtn) {
    compareBtn.addEventListener("click", () => {
      if (!lastResult) return;
      const idx = Number(selectEl.value);
      const runs = loadList();
      const chosen = Number.isInteger(idx) ? runs[idx] : null;
      if (!chosen) return;
      let summary = chosen.summary;
      if (!summary && chosen.fields) {
        const numericKeys = new Set([
          "price", "discountRate", "takeRate", "platformFee", "refundRate", "directCost",
          "fixedMonthly", "ownerDraw", "monthlyLabor", "annualFixedInflation", "cac",
          "organicShare", "monthlyChurn", "repeat", "capital", "loanAmount", "loanApr",
          "loanTermMonths", "upfrontCapex", "targetMonthlyUnits", "receivableDays",
          "inventoryMonths", "prelaunchMonths", "taxRate", "maxMonthlyCapacity",
          "founderHoursPerWeek", "gatewayFee", "badDebtRate", "staffStepUnits", "staffStepCost",
          "householdExpenses", "personalEmi", "otherMonthlyIncome", "emergencySavings",
          "cofounders", "raiseAmount", "valuationCap", "wacc", "viralK", "priceElasticity",
          "payableDays", "topCustomerPct",
        ]);
        const normalized = {};
        for (const [k, v] of Object.entries(chosen.fields)) {
          normalized[k] = numericKeys.has(k) ? (v === "" ? 0 : Number(v)) : v;
        }
        summary = summarizeRunForComparison(evaluateViability(normalized));
      }
      if (!summary) return;
      comparedSavedRun = { label: chosen.label, summary };
      renderSavedRunComparison(lastResult.res);
      el("savedRunsComparePanel")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  if (clearCompareBtn) {
    clearCompareBtn.addEventListener("click", () => {
      comparedSavedRun = null;
      if (lastResult) renderSavedRunComparison(lastResult.res);
    });
  }

  renderSelect();
}

renderPresets();
initOnboardingWizard();
initSavedRunsHistory();
hydrateFromHash();
fetch("../data/benchmarks.json")
  .then((r) => r.json())
  .then((data) => {
    benchmarksDb = data;
    recalculate();
  })
  .catch(() => recalculate());
recalculate();
