import { evaluateViability } from "../scripts/viability_math.mjs";
import { ARCHETYPE_BENCHMARKS } from "../scripts/backtest_archetypes.mjs";

const FIELDS = [
  "archetype",
  "price",
  "discountRate",
  "takeRate",
  "platformFee",
  "refundRate",
  "directCost",
  "fixedMonthly",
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
];

const BAR_COLORS = ["#38bdf8", "#22c55e", "#f59e0b", "#a855f7", "#ec4899"];

let benchmarksDb = null;
let lastResult = null;
let pinnedPlanA = null;

function el(id) {
  return document.getElementById(id);
}

function fmt(n) {
  if (n === null || n === undefined) return "N/A";
  return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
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
  };
  const merged = { ...defaults, ...input };
  for (const field of FIELDS) {
    el(field).value = merged[field];
  }
  if (merged.price >= 150 && merged.archetype === "local") {
    el("region").value = "india";
  }
  recalculate();
}

function readInput() {
  return {
    archetype: el("archetype").value,
    price: Number(el("price").value),
    discountRate: Number(el("discountRate").value),
    takeRate: Number(el("takeRate").value),
    platformFee: Number(el("platformFee").value),
    refundRate: Number(el("refundRate").value),
    directCost: Number(el("directCost").value),
    fixedMonthly: Number(el("fixedMonthly").value),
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
  };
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

function renderInsights(archetype, region) {
  const container = el("regionalInsights");
  if (!benchmarksDb) {
    container.innerHTML = "";
    return;
  }
  const regionInfo = benchmarksDb.regions[region];
  const archInfo = regionInfo?.archetypes?.[archetype];
  const wedges = benchmarksDb.buyerWedgePlaybook[archetype] ?? [];

  container.innerHTML = `
    <div class="insight-box">
      <h4>Recommended Buyer Wedges (${archetype})</h4>
      <ul>${wedges.map((w) => `<li>${w}</li>`).join("") || "<li>Focus on highest-urgency repeat buyers first.</li>"}</ul>
    </div>
    <div class="insight-box">
      <h4>Day-1 Government Permits (${region})</h4>
      <ul>${(archInfo?.mandatoryDay1Permits ?? ["Check entity registration, local tax, and sector licensing."]).map((p) => `<li>${p}</li>`).join("")}</ul>
    </div>
    <div class="insight-box">
      <h4>Regional Silent Catches (${region})</h4>
      <ul>${(archInfo?.silentCatches ?? ["Check competitor pricing, platform take-rates, and 90-day retaliation."]).map((c) => `<li>${c}</li>`).join("")}</ul>
    </div>
  `;
}

function buildSimpleSummary(input, res) {
  const m = res.metrics;
  const s5 = res.sustainability5Years;
  const cap = res.guardrails.recommendedDirectiveCap;
  const verdictPlain =
    cap === "GO_ELIGIBLE"
      ? "Looks healthy — your numbers survive both normal and tough months."
      : cap === "PIVOT"
        ? "Needs fixes first — the core idea can work, but margins, ad cost, or cash buffer is tight."
        : "Too risky right now — as set up, you lose money or run out of cash before breaking even.";

  const profitLine =
    m.contributionMargin > 0
      ? `You keep <strong>${fmt(m.contributionMargin)}</strong> profit per sale (${m.contributionMarginPct}%), and need <strong>${fmt(m.breakEvenUnitsPerMonth)}</strong> sales/month just to pay fixed bills${m.monthlyLoanEmi > 0 ? " + loan EMI" : ""}.`
      : `Right now you <strong>lose ${fmt(Math.abs(m.contributionMargin))}</strong> on every single sale before even paying rent or ads.`;

  const horizonLine = s5
    ? `At ${fmt(input.targetMonthlyUnits)} sales/month, cash lasts <strong>${s5.baseCase.yearsSurvived} years</strong> on normal days (<strong>${s5.stressCase.yearsSurvived} years</strong> if ads cost 50% more and costs rise 15%).`
    : `Set <em>Target Monthly Units &gt; 0</em> to see how many years your cash lasts.`;

  const loanLine =
    m.monthlyLoanEmi > 0
      ? ` Loan EMI is <strong>${fmt(m.monthlyLoanEmi)}/mo</strong> (${m.dscrAtTarget !== null ? `profit covers it ${m.dscrAtTarget}x` : "set monthly units to check safety"}).`
      : "";

  return `<strong>In Simple Words:</strong> ${verdictPlain} ${profitLine} ${horizonLine}${loanLine}`;
}

function renderComparison(current) {
  const panel = el("comparePanel");
  const clearBtn = el("clearPlanABtn");
  if (!pinnedPlanA) {
    panel.hidden = true;
    clearBtn.hidden = true;
    return;
  }
  panel.hidden = false;
  clearBtn.hidden = false;

  const a = pinnedPlanA.res;
  const b = current.res;
  const rows = [
    ["Directive", a.guardrails.recommendedDirectiveCap, b.guardrails.recommendedDirectiveCap],
    [
      "5-Yr Survival (Base / Stress)",
      `${a.sustainability5Years?.baseCase.yearsSurvived ?? "N/A"}y / ${a.sustainability5Years?.stressCase.yearsSurvived ?? "N/A"}y`,
      `${b.sustainability5Years?.baseCase.yearsSurvived ?? "N/A"}y / ${b.sustainability5Years?.stressCase.yearsSurvived ?? "N/A"}y`,
    ],
    ["Profit Kept Per Sale", `${fmt(a.metrics.contributionMargin)} (${a.metrics.contributionMarginPct}%)`, `${fmt(b.metrics.contributionMargin)} (${b.metrics.contributionMarginPct}%)`],
    ["Sales Needed / Month", fmt(a.metrics.breakEvenUnitsPerMonth), fmt(b.metrics.breakEvenUnitsPerMonth)],
    ["Monthly Net at Target", fmt(a.metrics.monthlyNetAtTarget), fmt(b.metrics.monthlyNetAtTarget)],
    ["Monthly Loan EMI", fmt(a.metrics.monthlyLoanEmi), fmt(b.metrics.monthlyLoanEmi)],
    ["Recommended Min Capital", fmt(a.capitalAllocation.recommendedMinimumCapital), fmt(b.capitalAllocation.recommendedMinimumCapital)],
  ];

  el("compareBody").innerHTML = rows
    .map(([label, valA, valB]) => `<tr><td>${label}</td><td>${valA}</td><td><strong>${valB}</strong></td></tr>`)
    .join("");
}

function recalculate() {
  const errBanner = el("errorBanner");
  try {
    const input = readInput();
    const res = evaluateViability(input);
    lastResult = { input, res };
    errBanner.hidden = true;

    const cap = res.guardrails.recommendedDirectiveCap;
    const badge = el("directiveBadge");
    badge.textContent = cap;
    badge.className = `badge ${cap === "GO_ELIGIBLE" ? "badge-go" : cap === "PIVOT" ? "badge-pivot" : "badge-kill"}`;

    const s5 = res.sustainability5Years;
    el("baseYears").textContent = s5 ? `${s5.baseCase.yearsSurvived} yrs` : "Set units";
    el("stressYears").textContent = s5 ? `${s5.stressCase.yearsSurvived} yrs` : "Set units";
    el("year1Roi").textContent = s5 && s5.annualizedYear1RoiPct !== null ? `${s5.annualizedYear1RoiPct}%` : "N/A";
    el("simpleSummary").innerHTML = buildSimpleSummary(input, res);
    renderComparison({ input, res });

    const alerts = el("alertsList");
    alerts.innerHTML = [
      ...res.guardrails.fatalDealBreakers.map(
        (d) => `<div class="alert-item alert-fatal"><strong>FATAL:</strong> ${d}</div>`
      ),
      ...res.warnings.map(
        (w) => `<div class="alert-item alert-warn"><strong>WARN:</strong> ${w}</div>`
      ),
    ].join("");

    const m = res.metrics;
    const s = res.scenarios.stressCase;
    const kpis = [
      ["Contribution Margin", `${fmt(m.contributionMargin)} (${m.contributionMarginPct}%)`],
      ["Blended CAC / LTV", `${fmt(m.blendedCac)} / ${fmt(m.ltv)}`],
      ["LTV : CAC (Base / Stress)", `${m.ltvToCac ?? "N/A"}x / ${s.ltvToCac ?? "N/A"}x`],
      ["Break-Even Units / Mo", fmt(m.breakEvenUnitsPerMonth)],
      ["Working Capital", fmt(res.inputs.workingCapital)],
      ["Monthly Net (Target)", fmt(m.monthlyNetAtTarget)],
      ["Monthly Loan EMI", fmt(m.monthlyLoanEmi)],
      ["DSCR (Base / Stress)", `${m.dscrAtTarget ?? "N/A"}x / ${s.dscrAtTarget ?? "N/A"}x`],
    ];
    el("kpiGrid").innerHTML = kpis
      .map(([k, v]) => `<div class="kpi-card"><div class="k">${k}</div><div class="v">${v}</div></div>`)
      .join("");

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

    renderInsights(input.archetype, el("region").value);
  } catch (err) {
    errBanner.textContent = err.message;
    errBanner.hidden = false;
  }
}

el("pinPlanABtn").addEventListener("click", () => {
  if (!lastResult) return;
  pinnedPlanA = {
    input: { ...lastResult.input },
    res: lastResult.res,
  };
  renderComparison(lastResult);
});

el("clearPlanABtn").addEventListener("click", () => {
  pinnedPlanA = null;
  renderComparison(lastResult);
});

el("exportBtn").addEventListener("click", () => {
  if (!lastResult) return;
  const { input, res } = lastResult;
  const compareBlock = pinnedPlanA
    ? `\n## Plan A (Pinned) vs. Plan B (Current)\n- **Plan A Directive:** \`${pinnedPlanA.res.guardrails.recommendedDirectiveCap}\` (Base ${pinnedPlanA.res.sustainability5Years?.baseCase.yearsSurvived ?? "N/A"} yrs, Margin ${pinnedPlanA.res.metrics.contributionMargin})\n- **Plan B Directive:** \`${res.guardrails.recommendedDirectiveCap}\` (Base ${res.sustainability5Years?.baseCase.yearsSurvived ?? "N/A"} yrs, Margin ${res.metrics.contributionMargin})\n`
    : "";
  const md = `# Business Validator Simulation Report

- **Archetype:** ${input.archetype}
- **Directive Guardrail:** \`${res.guardrails.recommendedDirectiveCap}\`
- **Base Survival:** ${res.sustainability5Years?.baseCase.yearsSurvived ?? "N/A"} years
- **Stress Survival:** ${res.sustainability5Years?.stressCase.yearsSurvived ?? "N/A"} years
- **Contribution Margin:** ${res.metrics.contributionMargin} (${res.metrics.contributionMarginPct}%)
- **LTV:CAC:** ${res.metrics.ltvToCac ?? "N/A"}x | **Monthly Loan EMI:** ${res.metrics.monthlyLoanEmi} | **DSCR:** ${res.metrics.dscrAtTarget ?? "N/A"}x
- **Recommended Minimum Capital:** ${res.capitalAllocation.recommendedMinimumCapital}
- **Safe Monthly Ad Budget Cap:** ${res.capitalAllocation.recommendedMonthlyAdBudgetCap}
${compareBlock}`;
  const blob = new Blob([md], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `business-validation-${input.archetype}.md`;
  a.click();
  URL.revokeObjectURL(url);
});

for (const field of [...FIELDS, "region"]) {
  el(field).addEventListener("input", recalculate);
  el(field).addEventListener("change", recalculate);
}

renderPresets();
fetch("../data/benchmarks.json")
  .then((r) => r.json())
  .then((data) => {
    benchmarksDb = data;
    recalculate();
  })
  .catch(() => recalculate());
recalculate();
