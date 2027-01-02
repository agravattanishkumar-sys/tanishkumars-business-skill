#!/usr/bin/env node
/**
 * Zero-dependency unit economics, debt/loan, stress-testing & survival math helper for business-validator.
 *
 * Usage:
 *   node scripts/viability_math.mjs --price 49 --direct-cost 15 --fixed-monthly 2000 --cac 30 --repeat 3 --capital 10000
 *   node scripts/viability_math.mjs --price 29 --direct-cost 4 --fixed-monthly 1500 --cac 60 --monthly-churn 0.08 --capital 12000
 *   node scripts/viability_math.mjs --price 16 --platform-fee 0.25 --refund-rate 0.03 --direct-cost 5.6 --fixed-monthly 4200 --cac 8 --organic-share 0.25 --repeat 3 --capital 10000 --loan-amount 5000 --loan-apr 12 --loan-term-months 36 --upfront-capex 5000 --target-monthly-units 900
 *   node scripts/viability_math.mjs --self-test
 */

const VALID_FLAGS = new Set([
  "price",
  "discount-rate",
  "take-rate",
  "platform-fee",
  "refund-rate",
  "direct-cost",
  "fixed-monthly",
  "cac",
  "organic-share",
  "repeat",
  "monthly-churn",
  "capital",
  "loan-amount",
  "loan-apr",
  "loan-term-months",
  "upfront-capex",
  "target-monthly-units",
  "owner-draw",
  "inventory-months",
  "proof-level",
  "archetype",
  "receivable-days",
  "seasonality",
  "annual-fixed-inflation",
  "prelaunch-months",
  "tax-rate",
  "max-monthly-capacity",
  "staff-step-units",
  "staff-step-cost",
  "gateway-fee",
  "bad-debt-rate",
  "founder-hours-per-week",
  "monthly-labor",
  "region",
  "household-expenses",
  "other-monthly-income",
  "personal-emi",
  "emergency-savings",
  "credit-score",
  "pledging-property",
  "cofounders",
  "cofounder-equal-split",
  "cofounder-vesting",
  "raise-amount",
  "valuation-cap",
  "option-pool-pct",
  "wacc",
  "exit-multiple",
  "weather-sensitivity",
  "viral-k",
  "price-elasticity",
  "habit-frequency",
  "payable-days",
  "top-customer-pct",
  "single-supplier-risk",
  "use-inflation-year3-stress",
  "strategy-pitch",
  "currency",
  "tiers",
  "self-test",
  "help",
]);

const REGION_USD_SCALE = {
  us_canada: 1,
  india: 85,
  uk_eu: 0.9,
  sea: 1,
  latam: 1,
  mena: 1,
};

const REGION_TAX_CLIFFS = {
  india: {
    indirectCliffAnnual: 2000000,
    goodsCliffAnnual: 4000000,
    indirectTaxName: "GST Registration (₹20L services / ₹40L goods / immediate for interstate e-commerce)",
    suggestedCorpTaxRate: 0.25,
    note: "Cross ₹20L (services) or ₹40L (goods) triggers mandatory GST filings; SMEs pay ~22%-25% corporate tax on net profit.",
  },
  us_canada: {
    indirectCliffAnnual: 100000,
    goodsCliffAnnual: 100000,
    indirectTaxName: "State Sales-Tax Economic Nexus (~$100k/state) & Quarterly Estimated Tax",
    suggestedCorpTaxRate: 0.21,
    note: "Expect ~21% federal corporate tax + state/self-employment taxes and ~$100k economic nexus rules.",
  },
  uk_eu: {
    indirectCliffAnnual: 90000,
    goodsCliffAnnual: 90000,
    indirectTaxName: "UK VAT Registration (£90k threshold) / EU VAT OSS",
    suggestedCorpTaxRate: 0.25,
    note: "Crossing £90k UK VAT threshold immediately reduces consumer net pricing margin unless prices rise 20%.",
  },
  sea: {
    indirectCliffAnnual: 1000000,
    goodsCliffAnnual: 1000000,
    indirectTaxName: "Singapore GST (S$1M) / Regional VAT-SST registration",
    suggestedCorpTaxRate: 0.17,
    note: "Track GST/SST registration thresholds early alongside ~17% corporate rate baseline.",
  },
  latam: {
    indirectCliffAnnual: 80000,
    goodsCliffAnnual: 80000,
    indirectTaxName: "Mandatory IVA / Simples Nacional bracket jumps",
    suggestedCorpTaxRate: 0.25,
    note: "Revenue bracket jumps in LATAM (IVA/ICMS/Simples) sharply change net take-home margin.",
  },
  mena: {
    indirectCliffAnnual: 375000,
    goodsCliffAnnual: 375000,
    indirectTaxName: "UAE VAT (AED 375k) & 9% Corporate Tax (>AED 375k profit)",
    suggestedCorpTaxRate: 0.09,
    note: "UAE 5% VAT starts at AED 375k turnover; 9% Corporate Tax applies on taxable profits above AED 375k.",
  },
};

const REGION_CURRENCIES = {
  india: { symbol: "₹", code: "INR" },
  us_canada: { symbol: "$", code: "USD" },
  uk_eu: { symbol: "€", code: "EUR" },
  sea: { symbol: "$", code: "SGD" },
  latam: { symbol: "$", code: "USD" },
  mena: { symbol: "AED ", code: "AED" },
};

const ARCHETYPE_HUMAN_REALITY = {
  saas: {
    tuesdayReality: "Answering bug/support tickets, fixing onboarding drop-offs, and running live 1-on-1 sales demos until organic trust builds.",
    streetCatches: [
      "B2B buyers stall 30-90 days for internal approvals even when they verbally say 'we love it'.",
      "A single silent onboarding friction point causes Month-2 churn to double.",
    ],
  },
  d2c: {
    tuesdayReality: "Dealing with courier delays, WhatsApp return requests, ad creatives burning out every 4-6 weeks, and packaging stock checks.",
    streetCatches: [
      "Cash-on-Delivery (COD) fake addresses and return-to-origin (RTO) charge two-way shipping for zero sales.",
      "Rising Meta/Instagram CPMs punish single-item orders unless 2-pack bundles or refills exist.",
    ],
  },
  local: {
    tuesdayReality: "Opening on time 6-7 days/week, handling staff no-shows, checking fresh spoilage, and watching walk-in cash vs. aggregator payouts.",
    streetCatches: [
      "Landlords often hike rent 20-35% at lease renewal once they see steady crowds outside your door.",
      "Regular neighborhood buyers frequently ask for 7-to-15-day credit ('udhaar'), draining your daily drawer.",
    ],
  },
  agency: {
    tuesdayReality: "Juggling client scope creep, rewriting deliverables late at night, and politely chasing overdue invoices while payroll is fixed.",
    streetCatches: [
      "Clients delay Net-30 invoices to Net-60 without warning, turning a profitable month cash-negative.",
      "Custom one-off requests kill margins unless scope caps and paid change orders are signed upfront.",
    ],
  },
  marketplace: {
    tuesdayReality: "Manually recruiting supply vendors by phone, mediating buyer-seller disputes, and policing off-platform WhatsApp bypass.",
    streetCatches: [
      "Buyers and local providers trade phone numbers after booking #1 to skip your marketplace fee.",
      "Subsidizing both sides burns cash fast if you launch city-wide instead of 1 dense neighborhood.",
    ],
  },
  content: {
    tuesdayReality: "Writing/recording consistently through zero-growth weeks, chasing sponsors, and avoiding algorithm single-platform dependency.",
    streetCatches: [
      "One social algorithm tweak can cut reach 50%+ overnight unless you move readers onto owned email/WhatsApp lists.",
      "Pure ad/CPM revenue stays tiny until paired with paid templates, cohorts, or B2B sponsorships.",
    ],
  },
  general: {
    tuesdayReality: "Balancing daily fulfillment, customer follow-ups, cash collection, and cutting unessential bills before growth.",
    streetCatches: [
      "Verbal compliments from friends and family rarely turn into repeat paying customers.",
      "Suppliers rarely give credit to brand-new businesses—expect 100% upfront cash outlay early.",
    ],
  },
};

function buildFounderRealityCheck({
  archetype,
  metrics,
  ownerDraw,
  founderHoursPerWeek,
  householdExpenses,
  loanAmount,
  currencySymbol,
}) {
  const profile = ARCHETYPE_HUMAN_REALITY[archetype] || ARCHETYPE_HUMAN_REALITY.general;
  const hrs = founderHoursPerWeek > 0 ? founderHoursPerWeek : 45;
  const monthlyHours = hrs * 4.33;
  const monthlyNetPlusDraw = (metrics.monthlyNetAtTarget ?? 0) + ownerDraw;
  const realHourlyWage = round(monthlyNetPlusDraw / Math.max(1, monthlyHours), 2);
  const alerts = [];
  if (hrs > 55) {
    alerts.push(`Founder burnout warning: ${hrs} hrs/week leaves zero margin for family health or strategic thinking.`);
  }
  if (ownerDraw === 0 && householdExpenses > 0) {
    alerts.push(`Zero founder salary modeled while family bills are ${currencySymbol}${householdExpenses}/mo — creates personal resentment by Month 3.`);
  }
  if (loanAmount > 0 && metrics.dscrAtTarget !== null && metrics.dscrAtTarget < 1.35) {
    alerts.push("Debt stress: monthly loan EMI leaves tiny room if 1-2 bad weeks happen back-to-back.");
  }
  if (alerts.length === 0) {
    alerts.push("Founder workload and monthly draw balance reasonably at steady target volume.");
  }
  return {
    dailyTuesdayReality: profile.tuesdayReality,
    hoursPerWeekAssumed: hrs,
    realHourlyWage,
    lifestyleFrictionAlerts: alerts,
    unwrittenStreetCatches: profile.streetCatches,
    humanNegotiationScript:
      "Hey [Name], quick honest check — I'm testing a small batch before locking a full lease/contract. Would you try a 14-day pilot with full money-back guarantee if it misses the goal?",
  };
}

const REGION_MACRO_YEAR3 = {
  india: { annualCpiPct: 5.5, annualAdCpmPct: 12 },
  us_canada: { annualCpiPct: 3.1, annualAdCpmPct: 10 },
  uk_eu: { annualCpiPct: 2.9, annualAdCpmPct: 9 },
  sea: { annualCpiPct: 3.8, annualAdCpmPct: 11 },
  latam: { annualCpiPct: 5.2, annualAdCpmPct: 13 },
  mena: { annualCpiPct: 2.6, annualAdCpmPct: 10 },
};

const WEATHER_SENSITIVITY_DROP = {
  none: 0,
  low: 0.1,
  moderate: 0.22,
  high: 0.35,
};

const OMTM_BY_ARCHETYPE = {
  saas: { omtm: "Net Revenue Retention & Monthly Churn (<5%)", targetNote: "Churn <= 5%/mo & CAC payback <= 6 mo" },
  d2c: { omtm: "Repeat Purchase Rate (>=2.5x) & COD RTO (<=12%)", targetNote: "First-order contribution margin > CAC or 2.5x+ repeat" },
  local: { omtm: "Peak vs. Off-Peak Capacity Utilization (>=65%) & Direct Repeat %", targetNote: "Keep direct orders >=40% and rent <=15% of sales" },
  agency: { omtm: "Labor Efficiency Ratio (LER >=2.5x) & Retainer Renewal %", targetNote: "Track billable utilization weekly" },
  marketplace: { omtm: "Supply Liquidity / Match Rate & Buyer Repeat (>=4x)", targetNote: "Seed 1 neighborhood/category before expanding" },
  content: { omtm: "Owned List Conversion % (Email/WhatsApp -> Paid Offer)", targetNote: "Track subscriber-to-buyer % above social views" },
  general: { omtm: "Contribution Margin % & 90-Day Cash Payback", targetNote: "Verify 15+ paying buyers before fixed commitments" },
};

function buildPricingElasticityAndMechanics({
  targetMonthlyUnits,
  realizedRevenuePerUnit,
  directCost,
  contributionMargin,
  blendedCac,
  expectedPeriods,
  priceElasticity,
  viralK,
  organicShare,
  effectiveOrganicShare,
}) {
  const safeUnits = Math.max(0, targetMonthlyUnits);
  const deltaQtyUp15 = -priceElasticity * 0.15;
  const unitsAtPlus15 = Math.max(0, Math.round(safeUnits * (1 + deltaQtyUp15)));
  const marginAtPlus15 = realizedRevenuePerUnit * 1.15 - directCost;
  const baseContrib =
    safeUnits * contributionMargin - (safeUnits / expectedPeriods) * blendedCac;
  const netAtPlus15 =
    unitsAtPlus15 * marginAtPlus15 - (unitsAtPlus15 / expectedPeriods) * blendedCac;

  const deltaQtyMinus15 = priceElasticity * 0.15;
  const unitsAtMinus15 = Math.max(0, Math.round(safeUnits * (1 + deltaQtyMinus15)));
  const marginAtMinus15 = realizedRevenuePerUnit * 0.85 - directCost;
  const netAtMinus15 =
    unitsAtMinus15 * marginAtMinus15 - (unitsAtMinus15 / expectedPeriods) * blendedCac;

  return {
    viralKFactor: viralK,
    baseOrganicSharePct: round(organicShare * 100, 1),
    viralEffectiveOrganicSharePct: round(effectiveOrganicShare * 100, 1),
    priceElasticity,
    safeToRaisePrice15Pct:
      safeUnits === 0 ? priceElasticity < 1.5 : netAtPlus15 > baseContrib,
    monthlyContributionAtCurrent: safeUnits > 0 ? round(baseContrib, 2) : null,
    monthlyContributionAtPlus15Elastic: safeUnits > 0 ? round(netAtPlus15, 2) : null,
    monthlyContributionAtMinus15Elastic: safeUnits > 0 ? round(netAtMinus15, 2) : null,
    pricingVerdict:
      priceElasticity >= 1.8
        ? "HIGH_ELASTICITY: Buyers switch fast on price hikes — add Value Stack bonuses ($100M Offers) before raising price."
        : "PRICING_HEADROOM: Raising price +15% with bundled value grows total profit faster than discounting.",
  };
}

function buildOperationsAndRetention({
  archetype,
  habitFrequency,
  monthlyChurn,
  founderHoursPerWeek,
  monthlyLabor,
  contributionMargin,
  targetMonthlyUnits,
  breakEvenUnitsPerMonth,
  maxMonthlyCapacity,
  week13LowestCash,
  workingCapital,
  receivableDays,
  inventoryMonths,
}) {
  const omtmInfo = OMTM_BY_ARCHETYPE[archetype] ?? OMTM_BY_ARCHETYPE.general;
  const lowHabitRisk =
    (archetype === "saas" || archetype === "content") &&
    (habitFrequency === "one_off" || monthlyChurn >= 0.1);
  const eMythTechnicianTrap = founderHoursPerWeek > 55 && monthlyLabor === 0;

  let goldrattPrimaryBottleneck = "DEMAND_GENERATION (Hit monthly break-even sales first)";
  if (contributionMargin <= 0) {
    goldrattPrimaryBottleneck = "UNIT_MARGIN_LEAK (Negative profit per sale — fix price/COGS before selling more)";
  } else if (
    week13LowestCash < workingCapital * 0.25 ||
    receivableDays >= 45 ||
    inventoryMonths >= 2
  ) {
    goldrattPrimaryBottleneck = "WORKING_CAPITAL_CASH_LAG (Receivables/stock lockup chokes cashflow)";
  } else if (maxMonthlyCapacity > 0 && targetMonthlyUnits >= maxMonthlyCapacity) {
    goldrattPrimaryBottleneck = "FULFILLMENT_CAPACITY (Physically capped — automate, outsource, or raise prices)";
  } else if (breakEvenUnitsPerMonth !== null && targetMonthlyUnits >= breakEvenUnitsPerMonth) {
    goldrattPrimaryBottleneck = "REPEAT_RETENTION_&_DELEGATION (Systemize delivery SOPs & upsells to scale past founder)";
  }

  return {
    omtmAndStage: omtmInfo,
    habitFrequency,
    lowHabitRetentionRisk: lowHabitRisk,
    hookedNote: lowHabitRisk
      ? "Hooked Warning: One-off usage or >=10% churn breaks subscription retention — add weekly Trigger -> Variable Reward -> Stored Data Investment loop."
      : "Habit cadence matches offer frequency.",
    eMythTechnicianTrap,
    eMythNote: eMythTechnicianTrap
      ? "E-Myth Technician Trap: Model relies on 55+ hrs/wk solo labor with $0 staff budget — document SOPs and price in future delegation."
      : "Delegation/systemization headroom acceptable.",
    goldrattPrimaryBottleneck,
  };
}

function buildSensitivityTornado({
  computeCaseFn,
  baseParams,
  baseMetrics,
  loanAmount,
  loanApr,
  loanTermMonths,
  monthlyEmi,
}) {
  const units = baseParams.targetMonthlyUnits;
  const baseValue =
    units > 0 && baseMetrics.monthlyNetAtTarget !== null
      ? baseMetrics.monthlyNetAtTarget
      : baseMetrics.contributionMargin;

  const plus3AprEmi =
    loanAmount > 0 ? computeMonthlyEmi(loanAmount, loanApr + 3, loanTermMonths) : monthlyEmi;

  const rawDrivers = [
    {
      variable: "Price -15% (Competitive Discounting)",
      shocked: computeCaseFn({ ...baseParams, price: baseParams.price * 0.85 }),
    },
    {
      variable: "Paid CAC +50% (Ad Auction Inflation)",
      shocked: computeCaseFn({ ...baseParams, cac: baseParams.cac * 1.5 }),
    },
    {
      variable: "Direct Cost / COGS +20% (Supplier Hike)",
      shocked: computeCaseFn({ ...baseParams, directCost: baseParams.directCost * 1.2 }),
    },
    {
      variable: "Demand Volume -30% (Slow Sales)",
      shocked: computeCaseFn({
        ...baseParams,
        targetMonthlyUnits: units > 0 ? Math.round(units * 0.7) : 0,
      }),
    },
    {
      variable: "Churn / Refunds +30% (Higher Leakage)",
      shocked: computeCaseFn({
        ...baseParams,
        refundRate: Math.min(0.95, baseParams.refundRate * 1.3 + (baseParams.refundRate === 0 ? 0.05 : 0)),
        monthlyChurn:
          baseParams.monthlyChurn > 0 ? Math.min(0.95, baseParams.monthlyChurn * 1.3) : 0,
        repeatPurchases:
          baseParams.monthlyChurn > 0 ? baseParams.repeatPurchases : Math.max(1, baseParams.repeatPurchases * 0.8),
      }),
    },
    loanAmount > 0
      ? {
          variable: "Loan Interest +3% APR (Floating Rate Shock)",
          shocked: computeCaseFn({ ...baseParams, monthlyEmi: plus3AprEmi }),
        }
      : {
          variable: "Fixed Overhead +20% (Rent / Wage Creep)",
          shocked: computeCaseFn({ ...baseParams, fixedMonthly: baseParams.fixedMonthly * 1.2 }),
        },
  ];

  const ranked = rawDrivers
    .map((d) => {
      const val =
        units > 0 && d.shocked.monthlyNetAtTarget !== null
          ? d.shocked.monthlyNetAtTarget
          : d.shocked.contributionMargin;
      const delta = round(val - baseValue, 2);
      return {
        variable: d.variable,
        shockedMonthlyValue: round(val, 2),
        deltaMonthlyImpact: delta,
        absImpact: Math.abs(delta),
      };
    })
    .sort((a, b) => b.absImpact - a.absImpact);

  return {
    metricMeasured: units > 0 ? "Monthly Net Cashflow" : "Contribution Margin / Unit",
    baselineValue: round(baseValue, 2),
    topFragilityDriver: ranked[0].variable,
    drivers: ranked.map(({ absImpact: _drop, ...rest }) => rest),
  };
}

function buildCohortRetentionGrid(expectedPeriods, realizedRevenuePerUnit) {
  const retentionRate = Math.max(0, 1 - 1 / Math.max(1, expectedPeriods));
  const checkpoints = [1, 2, 3, 6, 9, 12];
  return checkpoints.map((month) => {
    const survivingPct = round(Math.pow(retentionRate, month - 1) * 100, 1);
    return {
      month,
      survivingPct,
      cohortRevenuePer100Signups: round(survivingPct * realizedRevenuePerUnit, 2),
    };
  });
}

function buildConcentrationAndDebtStress({
  computeCaseFn,
  baseParams,
  baseMetrics,
  topCustomerPct,
  singleSupplierRisk,
  receivableDays,
  inventoryMonths,
  payableDays,
  workingCapital,
  loanAmount,
  loanApr,
  loanTermMonths,
  monthlyEmi,
}) {
  const units = baseParams.targetMonthlyUnits;
  const remainingShare = Math.max(0, 1 - topCustomerPct / 100);
  const lostTopClient =
    topCustomerPct > 0 && units > 0
      ? computeCaseFn({ ...baseParams, targetMonthlyUnits: Math.round(units * remainingShare) })
      : null;

  const floatingAprPlus3 = loanAmount > 0 ? round(loanApr + 3, 2) : null;
  const emiAtPlus3Apr =
    loanAmount > 0 ? computeMonthlyEmi(loanAmount, loanApr + 3, loanTermMonths) : 0;
  const dscrAtPlus3Apr =
    loanAmount > 0 && emiAtPlus3Apr > 0 && baseMetrics.operatingMonthlyNetAtTarget !== null
      ? round((baseMetrics.operatingMonthlyNetAtTarget + monthlyEmi) / emiAtPlus3Apr, 2)
      : null;

  const dioDays = round(inventoryMonths * 30, 1);
  const cashConversionCycleDays = round(receivableDays + dioDays - payableDays, 1);
  const surgeExtraUnits = units > 0 ? units * 0.5 : 0;
  const surgeWorkingCapitalNeeded =
    cashConversionCycleDays > 0 && surgeExtraUnits > 0
      ? round(
          surgeExtraUnits *
            baseParams.directCost *
            Math.max(0.25, cashConversionCycleDays / 30),
          2
        )
      : 0;

  return {
    topCustomerSharePct: topCustomerPct,
    singleSupplierDependency: singleSupplierRisk,
    netAfterLosingTopCustomer: lostTopClient ? lostTopClient.monthlyNetAtTarget : null,
    floatingRateAprPlus3: floatingAprPlus3,
    emiAtPlus3Apr: loanAmount > 0 ? emiAtPlus3Apr : null,
    dscrAtPlus3Apr,
    dsoDays: receivableDays,
    dioDays,
    dpoDays: payableDays,
    cashConversionCycleDays,
    orderSurge50PctWorkingCapitalNeeded: surgeWorkingCapitalNeeded,
    orderSurgeCrunchRisk:
      workingCapital > 0 && surgeWorkingCapitalNeeded > workingCapital * 0.5,
  };
}

function buildEvidenceAndPreMortem({
  proofLevel,
  creditScore,
  householdExpenses,
  monthlyLabor,
  targetMonthlyUnits,
  fatalDealBreakers,
  sensitivityTornado,
  operationsAndRetention,
  personalSurvival,
  loanAmount,
  concentration,
}) {
  let score = proofLevel === "paying" ? 45 : proofLevel === "preorders" ? 35 : proofLevel === "interviewed" ? 22 : 10;
  if (targetMonthlyUnits > 0) score += 15;
  if (householdExpenses > 0) score += 15;
  if (creditScore !== null) score += 10;
  if (monthlyLabor > 0) score += 15;
  const evidenceConfidencePct = Math.min(100, score);

  const rootCause =
    fatalDealBreakers[0] ||
    (concentration.topCustomerSharePct >= 40
      ? `Anchor client representing ${concentration.topCustomerSharePct}% of revenue churned in Year 2.`
      : personalSurvival.collateralDanger
        ? "Business downturn triggered forced sale of pledged property."
        : `Cash ran out after ${sensitivityTornado.topFragilityDriver} hit while ${operationsAndRetention.goldrattPrimaryBottleneck}.`);

  const year3FailureObituary = `Fast-forward 36 months: If this venture goes to zero, the post-mortem is clear — "${rootCause}" (Modeled confidence: ${evidenceConfidencePct}%; verify weak [Founder Guess] numbers with a 7-day real cash pilot before committing fixed overhead).`;

  return {
    evidenceConfidencePct,
    provenanceTags: ["[Exact Math]", "[2026 Preset]", "[Founder Estimate]", "[Live URL]"],
    year3FailureObituary,
  };
}

const PROOF_LEVELS = {
  guessed: { isValidated: false, confidenceLabel: "Low (unvalidated guesses — run 7-day customer tests first)" },
  interviewed: { isValidated: false, confidenceLabel: "Medium-Low (talked to buyers, but no paid proof yet)" },
  preorders: { isValidated: true, confidenceLabel: "Medium-High (backed by real pre-orders or signed deposits)" },
  paying: { isValidated: true, confidenceLabel: "High (backed by live paying customer data)" },
};

const SEASONALITY_PROFILES = {
  flat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  "q4-peak": [0.75, 0.75, 0.85, 0.9, 0.9, 0.95, 0.95, 1.0, 1.05, 1.15, 1.35, 1.45],
  "monsoon-dip": [1.05, 1.05, 1.1, 1.1, 1.05, 0.85, 0.75, 0.75, 0.9, 1.15, 1.15, 1.15],
  "summer-peak": [0.75, 0.8, 0.95, 1.1, 1.25, 1.35, 1.35, 1.2, 0.95, 0.8, 0.75, 0.75],
};

const ALLOCATION_PROFILES = {
  saas: {
    setupAndInfraPct: 20,
    advertisingAndGrowthPct: 35,
    operatingRunwayReservePct: 30,
    permitsAndLegalPct: 5,
    emergencyBufferPct: 10,
  },
  d2c: {
    setupInventoryAndCapexPct: 35,
    advertisingAndGrowthPct: 25,
    operatingRunwayReservePct: 20,
    permitsAndLegalPct: 5,
    emergencyBufferPct: 15,
  },
  local: {
    fitoutEquipmentAndDepositsPct: 35,
    advertisingAndGrowthPct: 10,
    operatingRunwayReservePct: 35,
    permitsAndLegalPct: 5,
    emergencyBufferPct: 15,
  },
  agency: {
    toolsAndSetupPct: 15,
    advertisingAndOutboundPct: 30,
    operatingRunwayReservePct: 35,
    permitsAndLegalPct: 5,
    emergencyBufferPct: 15,
  },
  marketplace: {
    platformBuildAndOpsPct: 25,
    supplyDemandAcquisitionPct: 35,
    operatingRunwayReservePct: 25,
    permitsAndLegalPct: 5,
    emergencyBufferPct: 10,
  },
  content: {
    gearAndProductionPct: 20,
    advertisingAndDistributionPct: 25,
    operatingRunwayReservePct: 35,
    permitsAndLegalPct: 5,
    emergencyBufferPct: 15,
  },
  general: {
    setupInventoryAndCapexPct: 25,
    advertisingAndGrowthPct: 25,
    operatingRunwayReservePct: 30,
    permitsAndLegalPct: 5,
    emergencyBufferPct: 15,
  },
};

function parseArgs(argv) {
  if (!Array.isArray(argv) || argv.length > 80) {
    throw new Error("Invalid or excessive CLI arguments");
  }
  const args = Object.create(null);
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (typeof token !== "string" || !token.startsWith("--")) {
      throw new Error(`Unexpected positional argument: ${token}`);
    }
    const eqIndex = token.indexOf("=");
    if (eqIndex !== -1) {
      const key = token.slice(2, eqIndex);
      if (!VALID_FLAGS.has(key)) {
        throw new Error(`Unknown option: --${key}`);
      }
      args[key] = token.slice(eqIndex + 1);
      continue;
    }
    const key = token.slice(2);
    if (!VALID_FLAGS.has(key)) {
      throw new Error(`Unknown option: --${key}`);
    }
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      args[key] = true;
    } else {
      args[key] = next;
      i += 1;
    }
  }
  return args;
}

function toNum(val, fallback = 0) {
  if (val === undefined || val === null) return fallback;
  if (typeof val === "boolean" || (typeof val === "string" && val.trim() === "")) {
    throw new Error(`Missing or invalid numeric value: ${val}`);
  }
  const n = Number(val);
  if (Number.isNaN(n) || !Number.isFinite(n)) {
    throw new Error(`Invalid numeric value: ${val}`);
  }
  if (Math.abs(n) > 1e12) {
    throw new Error(`Numeric value out of supported bounds: ${val}`);
  }
  return n;
}

function round(n, decimals = 2) {
  if (n === null || n === undefined) return null;
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

function computeMonthlyEmi(loanAmount, loanApr, loanTermMonths) {
  if (loanAmount <= 0) return 0;
  const monthlyRate = loanApr / 100 / 12;
  if (monthlyRate === 0) {
    return loanAmount / loanTermMonths;
  }
  const factor = (1 + monthlyRate) ** loanTermMonths;
  return (loanAmount * monthlyRate * factor) / (factor - 1);
}

function computeCase({
  price,
  discountRate,
  takeRate,
  platformFee,
  refundRate,
  gatewayFee = 0,
  badDebtRate = 0,
  directCost,
  fixedMonthly,
  monthlyEmi,
  cac,
  organicShare,
  monthlyChurn,
  repeatPurchases,
  workingCapital,
  targetMonthlyUnits,
  maxMonthlyCapacity = 0,
  staffStepUnits = 0,
  staffStepCost = 0,
}) {
  const realizedRevenue =
    price *
    (1 - discountRate) *
    takeRate *
    (1 - platformFee) *
    (1 - refundRate) *
    (1 - gatewayFee) *
    (1 - badDebtRate);
  const contributionMargin = realizedRevenue - directCost;
  const contributionMarginPct =
    realizedRevenue > 0 ? (contributionMargin / realizedRevenue) * 100 : 0;

  const blendedCac = cac * (1 - organicShare);
  const firstOrderNet = contributionMargin - blendedCac;

  const totalFixedWithDebt = fixedMonthly + monthlyEmi;
  const breakEvenUnitsPerMonth =
    contributionMargin > 0 && totalFixedWithDebt > 0
      ? Math.ceil(totalFixedWithDebt / contributionMargin)
      : totalFixedWithDebt === 0 && contributionMargin > 0
        ? 0
        : null;

  const expectedPeriods =
    monthlyChurn > 0 ? 1 / monthlyChurn : repeatPurchases;

  const ltv = contributionMargin * expectedPeriods;
  const ltvToCac = blendedCac > 0 ? ltv / blendedCac : null;
  const cacPaybackPeriods =
    blendedCac > 0 && contributionMargin > 0
      ? blendedCac / contributionMargin
      : null;

  const maxAllowableCacFor3xLtv = ltv > 0 ? ltv / 3 : 0;
  const maxAllowableCacFirstOrder = Math.max(0, contributionMargin);

  const zeroRevenueRunwayMonths =
    totalFixedWithDebt > 0 ? workingCapital / totalFixedWithDebt : null;

  const effectiveTargetUnits =
    targetMonthlyUnits > 0 && maxMonthlyCapacity > 0
      ? Math.min(targetMonthlyUnits, maxMonthlyCapacity)
      : targetMonthlyUnits;

  let operatingMonthlyNetAtTarget = null;
  let monthlyNetAtTarget = null;
  let runwayMonthsAtTarget = null;
  let dscrAtTarget = null;
  let emiToRevenuePctAtTarget = null;

  if (effectiveTargetUnits > 0) {
    const newCustomersPerMonth = effectiveTargetUnits / expectedPeriods;
    const stepStaffExtra =
      staffStepUnits > 0 && staffStepCost > 0 && effectiveTargetUnits > staffStepUnits
        ? staffStepCost
        : 0;
    operatingMonthlyNetAtTarget =
      effectiveTargetUnits * contributionMargin -
      newCustomersPerMonth * blendedCac -
      (fixedMonthly + stepStaffExtra);
    monthlyNetAtTarget = operatingMonthlyNetAtTarget - monthlyEmi;

    if (monthlyNetAtTarget < 0) {
      runwayMonthsAtTarget =
        workingCapital > 0 ? workingCapital / Math.abs(monthlyNetAtTarget) : 0;
    }

    if (monthlyEmi > 0) {
      dscrAtTarget = operatingMonthlyNetAtTarget / monthlyEmi;
      const monthlyRevenue = effectiveTargetUnits * realizedRevenue;
      emiToRevenuePctAtTarget =
        monthlyRevenue > 0 ? (monthlyEmi / monthlyRevenue) * 100 : null;
    }
  }

  return {
    realizedRevenuePerUnit: round(realizedRevenue, 2),
    contributionMargin: round(contributionMargin, 2),
    contributionMarginPct: round(contributionMarginPct, 1),
    blendedCac: round(blendedCac, 2),
    firstOrderNetAfterCac: round(firstOrderNet, 2),
    monthlyLoanEmi: round(monthlyEmi, 2),
    breakEvenUnitsPerMonth,
    expectedCustomerPeriods: round(expectedPeriods, 2),
    ltv: round(ltv, 2),
    ltvToCac: round(ltvToCac, 2),
    cacPaybackPeriods: round(cacPaybackPeriods, 2),
    maxAllowableCacFor3xLtv: round(maxAllowableCacFor3xLtv, 2),
    maxAllowableCacFirstOrder: round(maxAllowableCacFirstOrder, 2),
    zeroRevenueRunwayMonths: round(zeroRevenueRunwayMonths, 1),
    operatingMonthlyNetAtTarget: round(operatingMonthlyNetAtTarget, 2),
    monthlyNetAtTarget: round(monthlyNetAtTarget, 2),
    runwayMonthsAtTarget: round(runwayMonthsAtTarget, 1),
    dscrAtTarget: round(dscrAtTarget, 2),
    emiToRevenuePctAtTarget: round(emiToRevenuePctAtTarget, 1),
  };
}

function resolveTiers(rawTiers, fallbackPrice, fallbackDirectCost) {
  if (rawTiers === undefined || rawTiers === null || rawTiers === "") {
    return { price: fallbackPrice, directCost: fallbackDirectCost, tiersSummary: null };
  }
  const parsed =
    typeof rawTiers === "string" ? (() => {
      if (rawTiers.length > 10000) throw new Error("--tiers payload too large");
      try {
        return JSON.parse(rawTiers);
      } catch {
        throw new Error("--tiers must be a valid JSON array of {price, directCost, share}");
      }
    })() : rawTiers;
  if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 20) {
    throw new Error("--tiers must be a non-empty array of at most 20 tiers");
  }
  let shareSum = 0;
  let weightedPrice = 0;
  let weightedCost = 0;
  const normalizedTiers = parsed.map((t, idx) => {
    const p = toNum(t?.price);
    const c = toNum(t?.directCost, 0);
    const s = toNum(t?.share);
    if (p <= 0 || c < 0 || s <= 0) {
      throw new Error(`Invalid tier at index ${idx}: price > 0, directCost >= 0, share > 0 required`);
    }
    shareSum += s;
    weightedPrice += p * s;
    weightedCost += c * s;
    return {
      name: t?.name ? String(t.name) : `Tier ${idx + 1}`,
      price: round(p, 2),
      directCost: round(c, 2),
      share: round(s, 4),
    };
  });
  if (Math.abs(shareSum - 1) > 0.02) {
    throw new Error(`--tiers shares must sum to 1.0 (got ${round(shareSum, 4)})`);
  }
  return {
    price: weightedPrice / shareSum,
    directCost: weightedCost / shareSum,
    tiersSummary: {
      weightedPrice: round(weightedPrice / shareSum, 2),
      weightedDirectCost: round(weightedCost / shareSum, 2),
      tiers: normalizedTiers,
    },
  };
}

function buildFixMyBusinessRecommendations({
  price,
  discountRate,
  takeRate,
  platformFee,
  refundRate,
  gatewayFee = 0,
  badDebtRate = 0,
  directCost,
  fixedMonthly,
  monthlyEmi,
  cac,
  organicShare,
  blendedCac,
  expectedPeriods,
  stressPeriods,
  targetMonthlyUnits,
  loanAmount,
  capitalAllocation,
  recommendedDirectiveCap,
}) {
  const netFactor =
    (1 - discountRate) *
    takeRate *
    (1 - platformFee) *
    (1 - refundRate) *
    (1 - gatewayFee) *
    (1 - badDebtRate);
  const requiredMarginTargets = [];

  if (blendedCac > 0) {
    requiredMarginTargets.push(
      directCost + (3 * blendedCac) / expectedPeriods
    );
    requiredMarginTargets.push(
      directCost * 1.15 + (2 * blendedCac * 1.5) / stressPeriods
    );
  }
  if (targetMonthlyUnits > 0) {
    requiredMarginTargets.push(
      directCost +
        (fixedMonthly + monthlyEmi + (targetMonthlyUnits / expectedPeriods) * blendedCac) /
          targetMonthlyUnits
    );
    if (loanAmount > 0) {
      requiredMarginTargets.push(
        directCost * 1.15 +
          (fixedMonthly + 1.25 * monthlyEmi + (targetMonthlyUnits / stressPeriods) * (blendedCac * 1.5)) /
            targetMonthlyUnits
      );
    }
  }

  const minRequiredRealizedRev = requiredMarginTargets.length
    ? Math.max(...requiredMarginTargets)
    : price * netFactor;
  const targetPriceForGo = round(
    Math.max(price, minRequiredRealizedRev / netFactor),
    2
  );
  const priceIncreasePct =
    price > 0 && targetPriceForGo > price
      ? round(((targetPriceForGo - price) / price) * 100, 1)
      : 0;

  const baseMargin = price * netFactor - directCost;
  const stressMargin = price * netFactor - directCost * 1.15;
  const maxBlendedCac = Math.max(
    0,
    Math.min(
      (baseMargin * expectedPeriods) / 3,
      (stressMargin * stressPeriods) / 3
    )
  );
  const organicShareNeededPct =
    cac > 0
      ? round(Math.min(100, Math.max(0, (1 - maxBlendedCac / cac) * 100)), 1)
      : round(organicShare * 100, 1);

  const actions = [];
  if (recommendedDirectiveCap === "GO_ELIGIBLE") {
    actions.push("Current unit economics and stress reserves clear GO_ELIGIBLE thresholds.");
  } else {
    if (priceIncreasePct > 0) {
      actions.push(
        `Raise price/AOV by +${priceIncreasePct}% (to ${targetPriceForGo}) via bundles or higher-value tiers.`
      );
    }
    if (cac > 0 && blendedCac > maxBlendedCac) {
      actions.push(
        `Cut blended CAC from ${round(blendedCac, 2)} to <= ${round(maxBlendedCac, 2)} (or grow organic share to ${organicShareNeededPct}%).`
      );
    }
    if (capitalAllocation.capitalGap > 0) {
      actions.push(
        `Add ${capitalAllocation.capitalGap} in equity/runway or trim upfront capex to hit recommended minimum capital (${capitalAllocation.recommendedMinimumCapital}).`
      );
    }
    if (loanAmount > 0 && actions.length === 0) {
      actions.push("Reduce loan principal or extend loan term so Stress Case DSCR stays >= 1.25x.");
    }
  }

  return {
    targetPriceForGo,
    priceIncreasePct,
    maxBlendedCacForGo: round(maxBlendedCac, 2),
    organicShareNeededPct,
    actions,
  };
}

function simulateCashflow({
  months,
  targetMonthlyUnits,
  realizedRevenuePerUnit,
  directCost,
  blendedCac,
  expectedPeriods,
  fixedMonthly,
  monthlyEmi,
  loanTermMonths,
  workingCapital,
  receivableDays = 0,
  inventoryMonths = 0,
  prelaunchMonths = 0,
  taxRate = 0,
  maxMonthlyCapacity = 0,
  staffStepUnits = 0,
  staffStepCost = 0,
  seasonality = "flat",
  annualFixedInflation = 0,
  includeMonthlySeries = true,
}) {
  if (targetMonthlyUnits <= 0) return null;

  const rampWeights = [0.4, 0.7];
  const seasonalCurve = SEASONALITY_PROFILES[seasonality] ?? SEASONALITY_PROFILES.flat;
  const retentionRate = Math.max(0, 1 - 1 / expectedPeriods);

  const lagMonths = receivableDays / 30;
  const wholeLag = Math.floor(lagMonths);
  const fracLag = lagMonths - wholeLag;
  const arQueue = new Array(months + wholeLag + 3).fill(0);

  let cash = workingCapital;
  let prevUnits = 0;
  let peakStockUnits = 0;
  let lowestCashBalance = workingCapital;
  let lowestCashMonth = 0;
  let firstPositiveNetMonth = null;
  let runsOutOfCashMonth = cash < 0 ? 0 : null;
  const monthly = [];
  const yearSnapshots = [];

  for (let month = 1; month <= months; month += 1) {
    const activeMonth = month - prelaunchMonths;
    const yearIdx = Math.floor((month - 1) / 12);
    const inflationMult = (1 + annualFixedInflation) ** yearIdx;

    let units = 0;
    if (activeMonth >= 1) {
      const ramp = rampWeights[activeMonth - 1] ?? 1;
      const seasonFactor = seasonalCurve[(month - 1) % 12];
      const rawUnits = targetMonthlyUnits * ramp * seasonFactor;
      units = maxMonthlyCapacity > 0 ? Math.min(maxMonthlyCapacity, rawUnits) : rawUnits;
    }

    const retainedUnits = prevUnits * retentionRate;
    const newCustomers = Math.max(0, units - retainedUnits);
    const stepExtra =
      staffStepUnits > 0 && staffStepCost > 0 && units > staffStepUnits
        ? staffStepCost * inflationMult
        : 0;
    const fixedThisMonth = fixedMonthly * inflationMult + stepExtra;
    const emiThisMonth = month <= loanTermMonths ? monthlyEmi : 0;

    const neededStockUnits = units * inventoryMonths;
    const extraStockCost = Math.max(0, neededStockUnits - peakStockUnits) * directCost;
    if (neededStockUnits > peakStockUnits) {
      peakStockUnits = neededStockUnits;
    }

    const billedRevenue = units * realizedRevenuePerUnit;
    arQueue[month + wholeLag] += billedRevenue * (1 - fracLag);
    if (fracLag > 0) {
      arQueue[month + wholeLag + 1] += billedRevenue * fracLag;
    }
    const collectedRevenue = arQueue[month];

    const operatingBeforeTax =
      collectedRevenue -
      units * directCost -
      extraStockCost -
      newCustomers * blendedCac -
      fixedThisMonth;
    const profitTax = taxRate > 0 && operatingBeforeTax > 0 ? operatingBeforeTax * taxRate : 0;
    const netCashflow = operatingBeforeTax - profitTax - emiThisMonth;
    cash += netCashflow;

    if (netCashflow > 0 && firstPositiveNetMonth === null) {
      firstPositiveNetMonth = month;
    }
    if (cash < lowestCashBalance) {
      lowestCashBalance = cash;
      lowestCashMonth = month;
    }
    if (cash < 0 && runsOutOfCashMonth === null) {
      runsOutOfCashMonth = month;
    }

    if (includeMonthlySeries) {
      monthly.push({
        month,
        year: yearIdx + 1,
        units: round(units, 1),
        newCustomers: round(newCustomers, 1),
        collectedRevenue: round(collectedRevenue, 2),
        directCosts: round(units * directCost, 2),
        extraStockCost: round(extraStockCost, 2),
        adSpend: round(newCustomers * blendedCac, 2),
        fixedCosts: round(fixedThisMonth, 2),
        profitTax: round(profitTax, 2),
        loanEmi: round(emiThisMonth, 2),
        netCashflow: round(netCashflow, 2),
        endingCash: round(cash, 2),
      });
    }
    if (month % 12 === 0) {
      yearSnapshots.push({
        year: month / 12,
        endingCash: round(cash, 2),
        cumulativeNetProfit: round(cash - workingCapital, 2),
      });
    }
    prevUnits = units;
  }

  return {
    assumptions: "3-month launch ramp (40% -> 70% -> 100% of targetMonthlyUnits)",
    startingWorkingCapital: round(workingCapital, 2),
    lowestCashBalance: round(lowestCashBalance, 2),
    lowestCashMonth,
    endingCash: round(cash, 2),
    firstPositiveNetMonth,
    runsOutOfCashMonth,
    yearsSurvived:
      runsOutOfCashMonth !== null
        ? round(runsOutOfCashMonth / 12, 2)
        : round(months / 12, 1),
    survivedFullHorizon: runsOutOfCashMonth === null,
    yearSnapshots,
    monthly: includeMonthlySeries ? monthly : undefined,
  };
}

function buildCapitalAllocation({
  archetype,
  totalStartingFunds,
  upfrontCapex,
  fixedMonthly,
  monthlyEmi,
  targetMonthlyUnits,
  expectedPeriods,
  blendedCac,
}) {
  const profile = ALLOCATION_PROFILES[archetype] ?? ALLOCATION_PROFILES.general;
  const buckets = {};
  let advertisingTotalBudget = 0;

  for (const [key, pct] of Object.entries(profile)) {
    const label = key.replace(/Pct$/, "");
    const amount = round((totalStartingFunds * pct) / 100, 2);
    buckets[label] = { pct, amount };
    if (key.includes("advertising") || key.includes("supplyDemand")) {
      advertisingTotalBudget = amount;
    }
  }

  const initialCacBuffer =
    targetMonthlyUnits > 0
      ? Math.min(3, expectedPeriods) * (targetMonthlyUnits / expectedPeriods) * blendedCac
      : 0;
  const recommendedMinimumCapital = round(
    upfrontCapex + (fixedMonthly + monthlyEmi) * 6 + initialCacBuffer,
    2
  );

  const actualCapexPct =
    totalStartingFunds > 0 ? round((upfrontCapex / totalStartingFunds) * 100, 1) : 0;

  return {
    archetype,
    totalStartingFunds: round(totalStartingFunds, 2),
    recommendedMinimumCapital,
    capitalGap: round(Math.max(0, recommendedMinimumCapital - totalStartingFunds), 2),
    actualUpfrontCapexPct: actualCapexPct,
    recommendedMonthlyAdBudgetCap: round(advertisingTotalBudget / 6, 2),
    buckets,
  };
}

function createSeededRng(seed = 20261214) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function computeSurvivalProbability({
  targetMonthlyUnits,
  realizedRevenuePerUnit,
  directCost,
  blendedCac,
  expectedPeriods,
  effectiveFixedMonthly,
  monthlyEmi,
  loanTermMonths,
  workingCapital,
  receivableDays,
  inventoryMonths,
  prelaunchMonths,
  taxRate,
  maxMonthlyCapacity,
  staffStepUnits,
  staffStepCost,
  seasonality,
  annualFixedInflation,
}) {
  if (targetMonthlyUnits <= 0) return null;

  const simulations = 300;
  const rand = createSeededRng(20261214);
  let survived24 = 0;
  let survived60 = 0;
  const failStats = { count: 0, demandSum: 0, costSum: 0, cacSum: 0, retentionSum: 0 };

  for (let i = 0; i < simulations; i += 1) {
    const demandMult = 0.65 + rand() * 0.5;
    const costMult = 0.95 + rand() * 0.3;
    const cacMult = 0.8 + rand() * 1.0;
    const retentionMult = 0.7 + rand() * 0.55;

    const sim = simulateCashflow({
      months: 60,
      targetMonthlyUnits: targetMonthlyUnits * demandMult,
      realizedRevenuePerUnit,
      directCost: directCost * costMult,
      blendedCac: blendedCac * cacMult,
      expectedPeriods: Math.max(1, expectedPeriods * retentionMult),
      fixedMonthly: effectiveFixedMonthly,
      monthlyEmi,
      loanTermMonths,
      workingCapital,
      receivableDays,
      inventoryMonths,
      prelaunchMonths,
      taxRate,
      maxMonthlyCapacity,
      staffStepUnits,
      staffStepCost,
      seasonality,
      annualFixedInflation,
      includeMonthlySeries: false,
    });

    const outMonth = sim.runsOutOfCashMonth;
    if (outMonth === null || outMonth > 24) survived24 += 1;
    if (outMonth === null) {
      survived60 += 1;
    } else {
      failStats.count += 1;
      failStats.demandSum += demandMult;
      failStats.costSum += costMult;
      failStats.cacSum += cacMult;
      failStats.retentionSum += retentionMult;
    }
  }

  let biggestRiskDriver = "None (resilient across simulated swings)";
  if (failStats.count > 0) {
    const drivers = [
      { label: "Sales volume dropping below target", score: 0.9 - failStats.demandSum / failStats.count },
      { label: "Ad / customer acquisition cost spikes", score: failStats.cacSum / failStats.count - 1.3 },
      { label: "Direct product / delivery cost creep", score: failStats.costSum / failStats.count - 1.1 },
      { label: "Customers leaving earlier than expected", score: 0.975 - failStats.retentionSum / failStats.count },
    ];
    drivers.sort((a, b) => b.score - a.score);
    biggestRiskDriver = drivers[0].label;
  }

  return {
    simulations,
    survive2YearsPct: round((survived24 / simulations) * 100, 1),
    survive5YearsPct: round((survived60 / simulations) * 100, 1),
    biggestRiskDriver,
  };
}

const PROFIT_FIRST_TAPS = [
  { maxAnnualRealRev: 250000, tierLabel: "$0 - $250k Real Revenue", profitPct: 5, ownerPayPct: 50, taxPct: 15, opexPct: 30 },
  { maxAnnualRealRev: 500000, tierLabel: "$250k - $500k Real Revenue", profitPct: 10, ownerPayPct: 35, taxPct: 15, opexPct: 40 },
  { maxAnnualRealRev: 1000000, tierLabel: "$500k - $1M Real Revenue", profitPct: 15, ownerPayPct: 20, taxPct: 15, opexPct: 50 },
  { maxAnnualRealRev: 5000000, tierLabel: "$1M - $5M Real Revenue", profitPct: 10, ownerPayPct: 10, taxPct: 15, opexPct: 65 },
  { maxAnnualRealRev: 10000000, tierLabel: "$5M - $10M Real Revenue", profitPct: 15, ownerPayPct: 5, taxPct: 15, opexPct: 65 },
  { maxAnnualRealRev: Infinity, tierLabel: "$10M+ Real Revenue", profitPct: 20, ownerPayPct: 0, taxPct: 15, opexPct: 65 },
];

function toBool(val, fallback = false) {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val === "boolean") return val;
  if (typeof val === "string") {
    const low = val.trim().toLowerCase();
    if (low === "true" || low === "1" || low === "yes") return true;
    if (low === "false" || low === "0" || low === "no") return false;
  }
  throw new Error(`Invalid boolean value: ${val}`);
}

function buildPersonalSurvivalCheck({
  householdExpenses,
  otherMonthlyIncome,
  personalEmi,
  emergencySavings,
  creditScore,
  pledgingProperty,
  ownerDraw,
  isValidatedProof,
  hasBusinessWarningsOrFatal,
}) {
  const totalMonthlyPersonalNeed = householdExpenses + personalEmi;
  const coveredByOtherIncome =
    totalMonthlyPersonalNeed > 0 && otherMonthlyIncome >= totalMonthlyPersonalNeed;
  const netPersonalBurnIfBusinessFails = Math.max(
    0,
    totalMonthlyPersonalNeed - otherMonthlyIncome
  );
  const monthlyPersonalGapWhileRunning = Math.max(
    0,
    totalMonthlyPersonalNeed - otherMonthlyIncome - ownerDraw
  );
  const personalRunwayIfBusinessFailsMonths =
    netPersonalBurnIfBusinessFails > 0
      ? round(emergencySavings / netPersonalBurnIfBusinessFails, 1)
      : null;

  let creditEligibilityTier = "NOT_PROVIDED";
  if (creditScore !== null) {
    if (creditScore < 650) {
      creditEligibilityTier =
        "HIGH_RISK (<650) — Unlikely to qualify for low-APR bank loans; high risk of 24%-48% predatory debt.";
    } else if (creditScore < 720) {
      creditEligibilityTier =
        "SUBPRIME_TO_FAIR (650-719) — Expect higher interest rates (15%-22% APR) or collateral demands.";
    } else if (creditScore < 750) {
      creditEligibilityTier =
        "GOOD (720-749) — Eligible for standard bank/SBA/Mudra loans if business Stress DSCR passes.";
    } else {
      creditEligibilityTier =
        "PRIME (750+) — Qualifies for lowest bank APRs, subject to business Stress DSCR >= 1.25x.";
    }
  }

  const anyProvided =
    totalMonthlyPersonalNeed > 0 ||
    emergencySavings > 0 ||
    creditScore !== null ||
    pledgingProperty;

  const collateralDanger =
    pledgingProperty && (hasBusinessWarningsOrFatal || !isValidatedProof);

  let lossAbsorptionVerdict = "NOT_PROVIDED";
  if (anyProvided) {
    if (
      collateralDanger ||
      (netPersonalBurnIfBusinessFails > 0 &&
        emergencySavings / netPersonalBurnIfBusinessFails < 3)
    ) {
      lossAbsorptionVerdict = "PERSONAL_CRISIS_RISK";
    } else if (
      (netPersonalBurnIfBusinessFails > 0 &&
        emergencySavings / netPersonalBurnIfBusinessFails < 6) ||
      (creditScore !== null && creditScore < 680)
    ) {
      lossAbsorptionVerdict = "STRAINED_IF_LOSS";
    } else {
      lossAbsorptionVerdict = "SAFE_TO_SURVIVE_LOSS";
    }
  }

  return {
    totalMonthlyPersonalNeed: round(totalMonthlyPersonalNeed, 2),
    otherMonthlyIncome: round(otherMonthlyIncome, 2),
    monthlyPersonalGapWhileRunning: round(monthlyPersonalGapWhileRunning, 2),
    netPersonalBurnIfBusinessFails: round(netPersonalBurnIfBusinessFails, 2),
    coveredByOtherIncome,
    emergencySavings: round(emergencySavings, 2),
    personalRunwayIfBusinessFailsMonths,
    creditScore,
    creditEligibilityTier,
    pledgingProperty,
    collateralDanger,
    lossAbsorptionVerdict,
  };
}

function buildProfitFirstPlan({
  targetMonthlyUnits,
  realizedRevenuePerUnit,
  contributionMargin,
  blendedCac,
  expectedPeriods,
  fixedMonthly,
  ownerDraw,
  monthlyEmi,
  loanAmount,
  taxRate,
  staffStepUnits,
  staffStepCost,
  region = "us_canada",
  archetype = "general",
}) {
  if (targetMonthlyUnits <= 0) return null;

  const regionScale = REGION_USD_SCALE[region] ?? 1;
  const monthlyTopLineRevenue = targetMonthlyUnits * realizedRevenuePerUnit;
  const monthlyMaterialsAndDirect = Math.max(0, monthlyTopLineRevenue - targetMonthlyUnits * contributionMargin);
  const monthlyRealRevenue = Math.max(0, targetMonthlyUnits * contributionMargin);
  const annualRealRevenue = monthlyRealRevenue * 12;
  const annualRealRevenueUsd = annualRealRevenue / regionScale;

  const tap =
    PROFIT_FIRST_TAPS.find((t) => annualRealRevenueUsd <= t.maxAnnualRealRev) ??
    PROFIT_FIRST_TAPS[PROFIT_FIRST_TAPS.length - 1];

  const stepStaffExtra =
    staffStepUnits > 0 && staffStepCost > 0 && targetMonthlyUnits > staffStepUnits
      ? staffStepCost
      : 0;
  const monthlyCacSpend = (targetMonthlyUnits / expectedPeriods) * blendedCac;
  const actualMonthlyOpEx = fixedMonthly + stepStaffExtra + monthlyCacSpend + monthlyEmi;
  const actualPreTaxProfit = Math.max(0, monthlyRealRevenue - actualMonthlyOpEx - ownerDraw);
  const actualTaxAmt = taxRate > 0 ? actualPreTaxProfit * taxRate : 0;
  const actualProfitAmt = monthlyRealRevenue - actualMonthlyOpEx - ownerDraw - actualTaxAmt;

  const pctOfReal = (val) => (monthlyRealRevenue > 0 ? round((val / monthlyRealRevenue) * 100, 1) : null);

  const targetAccounts = {
    profit: {
      tapPct: tap.profitPct,
      monthlyAmount: round((monthlyRealRevenue * tap.profitPct) / 100, 2),
      perTransfer10thAnd25th: round(((monthlyRealRevenue * tap.profitPct) / 100) / 2, 2),
    },
    ownerPay: {
      tapPct: tap.ownerPayPct,
      monthlyAmount: round((monthlyRealRevenue * tap.ownerPayPct) / 100, 2),
      perTransfer10thAnd25th: round(((monthlyRealRevenue * tap.ownerPayPct) / 100) / 2, 2),
    },
    tax: {
      tapPct: tap.taxPct,
      monthlyAmount: round((monthlyRealRevenue * tap.taxPct) / 100, 2),
      perTransfer10thAnd25th: round(((monthlyRealRevenue * tap.taxPct) / 100) / 2, 2),
    },
    opex: {
      tapPct: tap.opexPct,
      monthlyAmount: round((monthlyRealRevenue * tap.opexPct) / 100, 2),
      perTransfer10thAnd25th: round(((monthlyRealRevenue * tap.opexPct) / 100) / 2, 2),
    },
  };

  const maxHealthyMonthlyOpEx = targetAccounts.opex.monthlyAmount;
  const opExOverBudgetMonthly = round(Math.max(0, actualMonthlyOpEx - maxHealthyMonthlyOpEx), 2);
  const actualOpExPct = pctOfReal(actualMonthlyOpEx) ?? 0;
  const actualOwnerPayPct = pctOfReal(ownerDraw) ?? 0;
  const actualTaxPct = pctOfReal(actualTaxAmt) ?? 0;
  const actualProfitPct = pctOfReal(actualProfitAmt) ?? 0;

  const starterProfitPct =
    actualProfitAmt > 0 && actualOpExPct <= tap.opexPct
      ? tap.profitPct
      : 1;

  const needsMaterialsAccount =
    ["d2c", "local", "agency"].includes(archetype) || monthlyMaterialsAndDirect > 0;
  const materialsAccount = {
    recommended: needsMaterialsAccount,
    monthlyTransfer: round(monthlyMaterialsAndDirect, 2),
    perTransfer10thAnd25th: round(monthlyMaterialsAndDirect / 2, 2),
    rule: needsMaterialsAccount
      ? "Set aside Materials/Stock/Subcontractors into a 6th holding account FIRST before splitting Real Revenue."
      : "Direct delivery costs are minimal; still subtract any API/contractor costs before splitting Real Revenue.",
  };

  const quarterlyRollout = [1, 2, 3, 4].map((q) => {
    const progress = q / 4;
    const baseProfit = Math.max(1, Math.min(tap.profitPct, actualProfitPct));
    const pPct = round(baseProfit + (tap.profitPct - baseProfit) * progress, 1);
    const tPct = round(Math.max(1, actualTaxPct) + (tap.taxPct - Math.max(1, actualTaxPct)) * progress, 1);
    const oPct = round(actualOwnerPayPct + (tap.ownerPayPct - actualOwnerPayPct) * progress, 1);
    const opexPct = round(Math.max(1, 100 - pPct - tPct - oPct), 1);
    return {
      quarter: `Q${q}`,
      profitPct: pPct,
      ownerPayPct: oPct,
      taxPct: tPct,
      opexPct,
    };
  });

  const debtFreezeActive = loanAmount > 0;
  const quarterlyProfitPool = round(targetAccounts.profit.monthlyAmount * 3, 2);
  const quarterlyDistributionRule = debtFreezeActive
    ? {
        debtFreezeActive: true,
        distributionSplit: "99% Debt Paydown / 1% Small Owner Celebration",
        quarterlyDebtPaydownTarget: round(quarterlyProfitPool * 0.99, 2),
        quarterlyOwnerReward: round(quarterlyProfitPool * 0.01, 2),
        note: "DEBT FREEZE ACTIVE: Take ZERO new loans or credit lines. Every 90 days, send 99% of Profit to loan principal and keep 1% as a small win until debt hits zero.",
      }
    : {
        debtFreezeActive: false,
        distributionSplit: "50% Owner Bonus / 50% Permanent Profit Vault",
        quarterlyOwnerBonus: round(quarterlyProfitPool * 0.5, 2),
        quarterlyVaultReserve: round(quarterlyProfitPool * 0.5, 2),
        note: "Every 90 days, take 50% of the Profit account as your personal owner reward and leave 50% untouched as a permanent safety vault.",
      };

  const secondBankVaultRule =
    "Keep Profit and Tax accounts at a separate Second Bank (no debit card, no instant online transfers) so you are never tempted to raid them on slow days.";

  const opexCutChecklist =
    opExOverBudgetMonthly > 0
      ? [
          `Trim ${opExOverBudgetMonthly}/mo in recurring bills: cancel unused software, lower prime-street rent, and ask vendors for a 10% reduction.`,
          "Apply the 80/20 rule: list your products/clients and drop the bottom low-margin busy-work offerings that eat time without real profit.",
          "Pause unprofitable paid ads until contribution margin and Real Revenue comfortably fit the OpEx cap.",
        ]
      : [
          "Keep recurring expenses strictly inside the OpEx account ceiling—never expand rent or payroll just because cash sits in Income.",
        ];

  const diagnosis =
    monthlyRealRevenue <= 0
      ? "NEGATIVE_REAL_REVENUE: Direct costs eat 100% of sales—Profit First cannot run until prices rise or COGS drops."
      : opExOverBudgetMonthly > 0
        ? `OPEX_BLOATED: Rent, ads, staff & loan EMI (${round(actualMonthlyOpEx, 2)}/mo = ${actualOpExPct}% of Real Revenue) exceed the Profit First limit (${maxHealthyMonthlyOpEx}/mo = ${tap.opexPct}%). Trim ${opExOverBudgetMonthly}/mo or raise prices before scaling.`
        : `PROFIT_FIRST_FIT: Your overhead fits cleanly inside the ${tap.opexPct}% OpEx cap—transferring ${tap.profitPct}% to Profit on the 10th & 25th works from Day 1.`;

  return {
    rhythm: "Twice monthly (10th & 25th): deposit into Income -> subtract Materials -> split Real Revenue across Profit, Owner's Pay, Tax & OpEx",
    region,
    tierLabel: tap.tierLabel,
    monthlyTopLineRevenue: round(monthlyTopLineRevenue, 2),
    monthlyMaterialsAndDirect: round(monthlyMaterialsAndDirect, 2),
    monthlyRealRevenue: round(monthlyRealRevenue, 2),
    annualRealRevenue: round(annualRealRevenue, 2),
    annualRealRevenueUsd: round(annualRealRevenueUsd, 2),
    maxHealthyMonthlyOpEx,
    actualMonthlyOpEx: round(actualMonthlyOpEx, 2),
    opExOverBudgetMonthly,
    starterProfitPct,
    currentCaps: {
      profitPct: pctOfReal(actualProfitAmt),
      ownerPayPct: pctOfReal(ownerDraw),
      taxPct: pctOfReal(actualTaxAmt),
      opexPct: pctOfReal(actualMonthlyOpEx),
    },
    targetAccounts,
    materialsAccount,
    quarterlyRollout,
    quarterlyDistributionRule,
    secondBankVaultRule,
    opexCutChecklist,
    diagnosis,
  };
}

function buildSimpleNumbersHealth({
  targetMonthlyUnits,
  realizedRevenuePerUnit,
  contributionMargin,
  blendedCac,
  expectedPeriods,
  fixedMonthly,
  ownerDraw,
  monthlyLabor,
  monthlyEmi,
  loanAmount,
  workingCapital,
  staffStepUnits,
  staffStepCost,
}) {
  const stepStaffExtra =
    staffStepUnits > 0 && staffStepCost > 0 && targetMonthlyUnits > staffStepUnits
      ? staffStepCost
      : 0;
  const totalLaborMonthly = monthlyLabor + ownerDraw + stepStaffExtra;
  const coreCapitalTarget = round((fixedMonthly + ownerDraw + monthlyEmi) * 2, 2);
  const coreCapitalReady = workingCapital >= coreCapitalTarget && loanAmount === 0;

  if (targetMonthlyUnits <= 0) {
    return {
      totalLaborMonthly: round(totalLaborMonthly, 2),
      laborEfficiencyRatio: null,
      lerStatus: "Set target units to compute LER",
      preTaxProfitPct: null,
      crabtreeProfitTier: "Set target units",
      coreCapitalTarget,
      coreCapitalReady,
      coreCapitalNote: "Greg Crabtree rule: keep 2 months of full operating bills saved in cash with zero credit-line debt before taking extra profit dividends.",
    };
  }

  const monthlyTopLineRevenue = targetMonthlyUnits * realizedRevenuePerUnit;
  const monthlyRealRevenue = Math.max(0, targetMonthlyUnits * contributionMargin);
  const monthlyCacSpend = (targetMonthlyUnits / expectedPeriods) * blendedCac;
  const preTaxProfit =
    monthlyRealRevenue - (fixedMonthly + ownerDraw + stepStaffExtra + monthlyCacSpend + monthlyEmi);
  const preTaxProfitPct =
    monthlyTopLineRevenue > 0 ? round((preTaxProfit / monthlyTopLineRevenue) * 100, 1) : null;

  const laborEfficiencyRatio =
    totalLaborMonthly > 0 ? round(monthlyRealRevenue / totalLaborMonthly, 2) : null;
  const lerStatus =
    laborEfficiencyRatio === null
      ? "No labor entered"
      : laborEfficiencyRatio >= 2.5
        ? "STRONG (2.5x+ Real Revenue per $1 Labor)"
        : laborEfficiencyRatio >= 2.0
          ? "HEALTHY (2.0x-2.49x baseline)"
          : "LABOR_CREEP_RISK (<2.0x — team costs eat too much margin)";

  const crabtreeProfitTier =
    preTaxProfitPct === null
      ? "N/A"
      : preTaxProfitPct >= 15
        ? "GREAT (15%+ — Safe to hire next person)"
        : preTaxProfitPct >= 10
          ? "GOOD (10%-14.9% — Healthy baseline)"
          : preTaxProfitPct >= 5
            ? "TIGHT (5%-9.9% — Thin buffer)"
            : "LIFE_SUPPORT (<5% — One bad month risks collapse)";

  return {
    totalLaborMonthly: round(totalLaborMonthly, 2),
    laborEfficiencyRatio,
    lerStatus,
    preTaxProfitPct,
    crabtreeProfitTier,
    coreCapitalTarget,
    coreCapitalReady,
    coreCapitalNote: "Greg Crabtree rule: keep 2 months of full operating bills saved in cash with zero credit-line debt before taking extra profit dividends.",
  };
}

function buildGrowthLevers({
  targetMonthlyUnits,
  realizedRevenuePerUnit,
  directCost,
  contributionMargin,
  blendedCac,
  expectedPeriods,
}) {
  if (targetMonthlyUnits <= 0) return null;

  const baseGrossProfit = targetMonthlyUnits * contributionMargin;
  const baseCacSpend = (targetMonthlyUnits / expectedPeriods) * blendedCac;
  const baseOperatingContribution = baseGrossProfit - baseCacSpend;

  // 1. +15% Price (Hormozi Value Stacking / Grand Slam Offer)
  const priceUp15Net =
    targetMonthlyUnits * (realizedRevenuePerUnit * 1.15 - directCost) - baseCacSpend;
  // 2. +20% Order Size / Upsell (same CAC, +20% revenue & direct cost)
  const upsell20Net = targetMonthlyUnits * 1.2 * contributionMargin - baseCacSpend;
  // 3. +20% Repeat Frequency (20% longer retention reduces replacement CAC)
  const repeatUp20Net =
    baseGrossProfit - (targetMonthlyUnits / (expectedPeriods * 1.2)) * blendedCac;
  // 4. +20% More Customers (pays 20% more CAC too)
  const moreCustomers20Net =
    targetMonthlyUnits * 1.2 * contributionMargin - baseCacSpend * 1.2;

  const levers = [
    {
      lever: "Raise Price +15% (Stack Bonuses + Smart Guarantee instead of discounting)",
      monthlyProfitGain: round(priceUp15Net - baseOperatingContribution, 2),
    },
    {
      lever: "Add +20% Upsell / Bigger Order Bundle",
      monthlyProfitGain: round(upsell20Net - baseOperatingContribution, 2),
    },
    {
      lever: "Increase Repeat Frequency +20% (Retention / Follow-on Offer)",
      monthlyProfitGain: round(repeatUp20Net - baseOperatingContribution, 2),
    },
    {
      lever: "Get +20% More Customers (at current paid CAC)",
      monthlyProfitGain: round(moreCustomers20Net - baseOperatingContribution, 2),
    },
  ].sort((a, b) => b.monthlyProfitGain - a.monthlyProfitGain);

  return {
    bestGrowthLever: levers[0].lever,
    levers,
  };
}

function buildCofounderGovernance({
  cofounders,
  cofounderEqualSplit,
  cofounderVesting,
  ownerDraw,
  region,
}) {
  if (cofounders <= 1) {
    return {
      cofounders: 1,
      equalSplitDeadlockRisk: false,
      unvestedWalkawayRisk: false,
      perFounderOwnerDraw: round(ownerDraw, 2),
      lowDrawPerPartnerRisk: false,
      summary: "Solo founder setup — zero partner deadlock or split-equity risk.",
    };
  }
  const perFounderOwnerDraw = round(ownerDraw / cofounders, 2);
  const minHealthyPartnerDraw = region === "india" ? 15000 : 1000;
  const lowDrawPerPartnerRisk = ownerDraw > 0 && perFounderOwnerDraw < minHealthyPartnerDraw;
  const equalSplitDeadlockRisk = cofounders === 2 && cofounderEqualSplit;
  const unvestedWalkawayRisk = !cofounderVesting;

  return {
    cofounders,
    equalSplitDeadlockRisk,
    unvestedWalkawayRisk,
    perFounderOwnerDraw,
    lowDrawPerPartnerRisk,
    summary:
      `${cofounders} co-founders (${perFounderOwnerDraw}/mo avg draw each). ` +
      (equalSplitDeadlockRisk ? "50/50 deadlock risk! " : "") +
      (unvestedWalkawayRisk
        ? "Add a 4-year vesting + 1-year cliff agreement before issuing full equity."
        : "4-year vesting protects equity against early departures."),
  };
}

function buildTaxAndComplianceCheck({
  region,
  archetype,
  annualizedRevenue,
  taxRate,
}) {
  const info = REGION_TAX_CLIFFS[region] ?? REGION_TAX_CLIFFS.us_canada;
  const cliff = archetype === "d2c" ? info.goodsCliffAnnual : info.indirectCliffAnnual;
  const crossesTaxCliff = annualizedRevenue > 0 && annualizedRevenue >= cliff;
  const underBudgetedTax = crossesTaxCliff && taxRate === 0;
  return {
    region,
    annualizedRevenue: round(annualizedRevenue, 2),
    taxCliffThreshold: cliff,
    indirectTaxRule: info.indirectTaxName,
    suggestedCorpTaxRate: info.suggestedCorpTaxRate,
    crossesTaxCliff,
    underBudgetedTax,
    note: info.note,
  };
}

function buildEquityAndDcf({
  base60,
  sim12,
  workingCapital,
  capital,
  raiseAmount,
  valuationCap,
  optionPoolPct,
  wacc,
  exitMultiple,
}) {
  let week13LowestCash = workingCapital;
  let week13LowestMonth = 0;
  if (sim12?.monthly) {
    for (const m of sim12.monthly.slice(0, 3)) {
      if (m.endingCash < week13LowestCash) {
        week13LowestCash = m.endingCash;
        week13LowestMonth = m.month;
      }
    }
  }

  let enterpriseValueDcf = null;
  let terminalExitValue = null;
  if (base60?.yearSnapshots?.length === 5) {
    let pvCashflows = 0;
    const annualCashflows = [];
    let prevCash = workingCapital;
    for (const snap of base60.yearSnapshots) {
      const fcf = snap.endingCash - prevCash;
      annualCashflows.push(fcf);
      pvCashflows += fcf / Math.pow(1 + wacc, snap.year);
      prevCash = snap.endingCash;
    }
    const year5Fcf = annualCashflows[4];
    terminalExitValue = Math.max(0, round(year5Fcf * exitMultiple, 2));
    const pvTerminal = terminalExitValue / Math.pow(1 + wacc, 5);
    enterpriseValueDcf = round(pvCashflows + pvTerminal, 2);
  }

  const safeDilutionPct =
    raiseAmount > 0 && valuationCap > 0
      ? round((raiseAmount / valuationCap) * 100, 1)
      : 0;
  const totalDilutionPct = round(Math.min(95, safeDilutionPct + optionPoolPct * 100), 1);
  const founderOwnershipPct = round(Math.max(0, 100 - totalDilutionPct), 1);

  const yr5Cash = base60?.year5EndingCash ?? workingCapital;
  const bootstrapValue = round(yr5Cash + (terminalExitValue ?? 0), 2);
  const founderEquityValueWithRaise = round((bootstrapValue * founderOwnershipPct) / 100, 2);

  return {
    week13LowestCash: round(week13LowestCash, 2),
    week13LowestMonth,
    waccPct: round(wacc * 100, 1),
    exitMultiple,
    terminalExitValue,
    enterpriseValueDcf,
    raiseAmount,
    valuationCap: valuationCap || null,
    safeDilutionPct,
    optionPoolPct: round(optionPoolPct * 100, 1),
    founderOwnershipAfterRoundPct: founderOwnershipPct,
    bootstrapYear5TotalValue: bootstrapValue,
    founderValueWithSafeRaise: founderEquityValueWithRaise,
    termSheetRedFlags:
      raiseAmount > 0
        ? [
            "Reject >1x liquidation preference or participating preferred terms on early checks.",
            "Keep option-pool expansion post-money so investors share dilution fairly.",
            safeDilutionPct > 25 ? "WARNING: >25% single-round SAFE dilution crushes founder control." : "Dilution stays inside standard <=20-25% seed band.",
          ]
        : ["100% Founder-Owned (Zero external dilution)."],
  };
}

function buildScenarioConditions({
  computeCaseFn,
  baseParams,
  targetMonthlyUnits,
  weatherSensitivity,
}) {
  const effectiveUnits = targetMonthlyUnits > 0 ? targetMonthlyUnits : 0;
  const marketUp = computeCaseFn({
    ...baseParams,
    cac: baseParams.cac * 0.9,
    targetMonthlyUnits: Math.round(effectiveUnits * 1.25),
  });
  const marketDown = computeCaseFn({
    ...baseParams,
    cac: baseParams.cac * 1.35,
    repeatPurchases: baseParams.monthlyChurn > 0 ? baseParams.repeatPurchases : Math.max(1, baseParams.repeatPurchases * 0.85),
    monthlyChurn: baseParams.monthlyChurn > 0 ? Math.min(0.99, baseParams.monthlyChurn * 1.2) : 0,
    targetMonthlyUnits: Math.round(effectiveUnits * 0.7),
  });
  const weatherDrop = WEATHER_SENSITIVITY_DROP[weatherSensitivity] ?? 0;
  const weatherShock = computeCaseFn({
    ...baseParams,
    targetMonthlyUnits: Math.round(effectiveUnits * (1 - weatherDrop)),
  });
  const marketingFails = computeCaseFn({
    ...baseParams,
    cac: baseParams.cac * 2,
    organicShare: baseParams.organicShare * 0.5,
    targetMonthlyUnits: Math.round(effectiveUnits * 0.65),
  });

  const summarize = (c, condLabel, passMsg, failMsg) => ({
    condition: condLabel,
    monthlyNet: c.monthlyNetAtTarget,
    ltvToCac: c.ltvToCac,
    survives: c.monthlyNetAtTarget === null ? (c.ltvToCac ?? 0) >= 3 : c.monthlyNetAtTarget >= 0,
    verdict:
      c.monthlyNetAtTarget === null
        ? ((c.ltvToCac ?? 0) >= 3 ? passMsg : failMsg)
        : (c.monthlyNetAtTarget >= 0 ? passMsg : failMsg),
  });

  return {
    weatherSensitivity,
    marketUpCase: summarize(
      marketUp,
      "Market Boom (+25% demand, -10% CAC)",
      "THRIVES in up-market demand",
      "Still loses money even when demand jumps +25% — core pricing/cost is broken"
    ),
    marketDownRecession: summarize(
      marketDown,
      "Market Recession (-30% demand, +35% CAC)",
      "SURVIVES downturns profitably",
      "FAILS in a recession — trim fixed burn/EMI or build 6-month buffer"
    ),
    adverseWeatherShock: summarize(
      weatherShock,
      `Adverse Weather / Off-Season (-${Math.round(weatherDrop * 100)}% footfall/demand)`,
      weatherDrop === 0 ? "Low weather dependency" : "Clears fixed costs even during bad weather",
      "FAILS in bad weather/off-season — only works when favorable season holds unless paired with delivery/B2B retainers"
    ),
    ifNoGoodMarketing: summarize(
      marketingFails,
      "Marketing Fails (2x CAC, -50% organic, -35% volume)",
      "SURVIVES weak marketing via organic/repeat strength",
      "COLLAPSES without strong marketing — lock SEO/GEO/WhatsApp/referral engine before spending on ads"
    ),
  };
}

const REFERENCE_CLASS_BASE_RATES = {
  saas: { fiveYrSurvivalPct: 42, baselineGrossMarginPct: 78, baselineMonthlyChurnPct: 6, label: "B2B/SMB SaaS Reference Class" },
  d2c: { fiveYrSurvivalPct: 28, baselineGrossMarginPct: 58, baselineMonthlyChurnPct: 12, label: "D2C E-Commerce Reference Class" },
  local: { fiveYrSurvivalPct: 32, baselineGrossMarginPct: 60, baselineMonthlyChurnPct: 10, label: "Local Brick/Kitchen Reference Class" },
  agency: { fiveYrSurvivalPct: 48, baselineGrossMarginPct: 55, baselineMonthlyChurnPct: 9, label: "Service Agency Reference Class" },
  marketplace: { fiveYrSurvivalPct: 22, baselineGrossMarginPct: 72, baselineMonthlyChurnPct: 8, label: "Two-Sided Marketplace Reference Class" },
  content: { fiveYrSurvivalPct: 30, baselineGrossMarginPct: 80, baselineMonthlyChurnPct: 11, label: "Media / Creator Product Reference Class" },
  general: { fiveYrSurvivalPct: 35, baselineGrossMarginPct: 55, baselineMonthlyChurnPct: 10, label: "Small Business General Reference Class" },
};

function buildVcEfficiencyMetrics({
  metrics,
  cac,
  organicShare,
  targetMonthlyUnits,
  sim12,
  base60,
}) {
  const paidOnlyPaybackPeriods =
    metrics.contributionMargin > 0 && cac > 0
      ? round(cac / metrics.contributionMargin, 2)
      : 0;
  const blendedPaybackPeriods = metrics.cacPaybackPeriods ?? 0;
  const organicMaskingPaidRisk = paidOnlyPaybackPeriods > 18 && organicShare >= 0.35;

  const monthlyRev =
    targetMonthlyUnits > 0 ? metrics.realizedRevenuePerUnit * targetMonthlyUnits : 0;
  const annualizedNewRev = monthlyRev * 12;
  const monthlyNet = metrics.monthlyNetAtTarget ?? 0;
  const annualBurn = monthlyNet < 0 ? Math.abs(monthlyNet) * 12 : 0;

  let burnMultiple = 0;
  if (annualBurn > 0) {
    burnMultiple = annualizedNewRev > 0 ? round(annualBurn / annualizedNewRev, 2) : 99;
  }
  const burnMultipleStatus =
    burnMultiple === 0
      ? "ELITE_SELF_FUNDED (Cash-Generating)"
      : burnMultiple <= 1.0
        ? `ELITE (${burnMultiple}x < 1.0x)`
        : burnMultiple <= 1.5
          ? `HEALTHY (${burnMultiple}x)`
          : burnMultiple <= 2.5
            ? `WARNING (${burnMultiple}x — Trim Burn)`
            : `CRITICAL (${burnMultiple}x Cash Sink)`;

  const annualSAndM =
    targetMonthlyUnits > 0 && metrics.blendedCac > 0
      ? (targetMonthlyUnits / Math.max(1, metrics.expectedCustomerPeriods)) *
        metrics.blendedCac *
        12
      : 0;
  const magicNumber =
    annualSAndM > 0
      ? round(annualizedNewRev / annualSAndM, 2)
      : annualizedNewRev > 0
        ? 9.9
        : 0;
  const magicNumberVerdict =
    magicNumber >= 1.0
      ? `SCALABLE (${magicNumber}x >= 1.0x)`
      : magicNumber >= 0.75
        ? `HEALTHY (${magicNumber}x)`
        : `INEFFICIENT_GTM (${magicNumber}x < 0.75x)`;

  const profitMarginPct = monthlyRev > 0 ? round((monthlyNet / monthlyRev) * 100, 1) : 0;
  const yr1Rev = sim12?.year1Revenue ?? annualizedNewRev;
  const yr2Rev = base60?.yearSnapshots?.[1]?.cumulativeNetProfit !== undefined && yr1Rev > 0
    ? Math.max(yr1Rev, annualizedNewRev)
    : annualizedNewRev;
  const growthPct = yr1Rev > 0 ? round(Math.max(0, ((yr2Rev - yr1Rev) / yr1Rev) * 100), 1) : 0;
  const ruleOf40Score = round(growthPct + profitMarginPct, 1);
  const zeroSumTrap = growthPct >= 40 && profitMarginPct < -20;

  return {
    paidOnlyPaybackPeriods,
    blendedPaybackPeriods,
    organicMaskingPaidRisk,
    burnMultiple,
    burnMultipleStatus,
    magicNumber,
    magicNumberVerdict,
    ruleOf40Score,
    profitMarginPct,
    zeroSumTrap,
  };
}

function buildReferenceClassAndEv({
  archetype,
  metrics,
  proofLevel,
  organicShare,
  survivalProbability,
  base60,
  stopLossRule,
  workingCapital,
}) {
  const ref = REFERENCE_CLASS_BASE_RATES[archetype] || REFERENCE_CLASS_BASE_RATES.general;
  const modeled5Yr = survivalProbability?.survive5YearsPct ?? 35;
  const insideViewOptimismGap =
    proofLevel === "guessed" &&
    (modeled5Yr > ref.fiveYrSurvivalPct * 1.6 ||
      metrics.contributionMarginPct > ref.baselineGrossMarginPct + 18);

  const pilotProbMap = { paying: 0.85, preorders: 0.7, interviewed: 0.45, guessed: 0.25 };
  const pilotPassProb = pilotProbMap[proofLevel] ?? 0.25;
  const cacStabilityProb =
    metrics.ltvToCac === null
      ? 0.65
      : metrics.ltvToCac >= 4
        ? 0.75 + organicShare * 0.15
        : metrics.ltvToCac >= 2.5
          ? 0.55
          : 0.3;
  const macroSurviveProb = Math.min(0.95, Math.max(0.1, modeled5Yr / 100));
  const combinedSuccessProb = round(pilotPassProb * cacStabilityProb * macroSurviveProb, 3);
  const partialPivotProb = round(Math.max(0, (1 - combinedSuccessProb) * 0.4), 3);
  const earlyExitProb = round(Math.max(0, 1 - combinedSuccessProb - partialPivotProb), 3);

  const yr5SuccessCash = base60?.year5EndingCash ?? workingCapital;
  const yr5PivotCash = round(Math.max(workingCapital * 0.4, yr5SuccessCash * 0.25), 2);
  const yr5StopLossCash = round(Math.max(0, workingCapital - (stopLossRule?.maxCashLossBeforeStop ?? workingCapital * 0.4)), 2);

  const expectedValueYear5Cash = round(
    yr5SuccessCash * combinedSuccessProb +
      yr5PivotCash * partialPivotProb +
      yr5StopLossCash * earlyExitProb,
    2
  );

  return {
    referenceClassLabel: ref.label,
    archetypeBaseRateSurvivalPct: ref.fiveYrSurvivalPct,
    archetypeBaseMarginPct: ref.baselineGrossMarginPct,
    archetypeBaseMonthlyChurnPct: ref.baselineMonthlyChurnPct,
    insideViewOptimismGap,
    decisionTreeNodes: [
      { node: "1. Pilot / Paying Proof Conversion", probabilityPct: round(pilotPassProb * 100, 1) },
      { node: "2. Paid + Organic CAC Stability", probabilityPct: round(cacStabilityProb * 100, 1) },
      { node: "3. 5-Year Macro & Cost Survival", probabilityPct: round(macroSurviveProb * 100, 1) },
    ],
    combinedSuccessProbPct: round(combinedSuccessProb * 100, 1),
    expectedValueYear5Cash,
  };
}

function buildLeakyBucketAndChannelCohorts({
  targetMonthlyUnits,
  monthlyChurn,
  repeatPurchases,
  organicShare,
  realizedRevenuePerUnit,
}) {
  const effectiveChurn =
    monthlyChurn > 0 ? monthlyChurn : Math.min(0.65, 1 / Math.max(1.2, repeatPurchases * 1.5));
  const monthlyAcq = Math.max(0, Math.round(targetMonthlyUnits || 0));

  const waterfall = [];
  let active = monthlyAcq;
  let leakyMonths = 0;
  for (let m = 1; m <= 12; m += 1) {
    const startCust = m === 1 ? 0 : active;
    const added = monthlyAcq;
    const churned = Math.round(startCust * effectiveChurn);
    const ending = Math.max(0, startCust + added - churned);
    const netChurnRatio = added > 0 ? round(churned / added, 2) : 0;
    const isLeaky = m > 1 && churned >= added * 0.85;
    if (isLeaky) leakyMonths += 1;
    waterfall.push({
      month: m,
      startingCustomers: startCust,
      newCustomers: added,
      churnedCustomers: churned,
      endingCustomers: ending,
      netGrowthRatePct: startCust > 0 ? round(((ending - startCust) / startCust) * 100, 1) : 100,
      netChurnToNewRatio: netChurnRatio,
      leakyBucketFlag: isLeaky,
    });
    active = ending;
  }

  const paidChurn = Math.min(0.95, effectiveChurn * 1.35);
  const organicChurn = Math.max(0.01, effectiveChurn * 0.7);
  const horizons = [1, 3, 6, 12];
  const channelSplitCohorts = horizons.map((mo) => {
    const orgSurv = round(Math.pow(1 - organicChurn, mo - 1) * 100, 1);
    const paidSurv = round(Math.pow(1 - paidChurn, mo - 1) * 100, 1);
    return {
      month: mo,
      organicSurvivingPct: orgSurv,
      paidAdSurvivingPct: paidSurv,
      organicSharePct: round(organicShare * 100, 1),
      channelGapPct: round(orgSurv - paidSurv, 1),
      organicRevPer100: round(orgSurv * realizedRevenuePerUnit, 0),
      paidRevPer100: round(paidSurv * realizedRevenuePerUnit, 0),
    };
  });

  return {
    leakyBucketWaterfall: waterfall,
    leakyBucketWarning: leakyMonths >= 4 || (waterfall[11]?.netChurnToNewRatio ?? 0) >= 0.85,
    channelSplitCohorts,
  };
}

function detectNarrativeContradictions({
  strategyPitch = "",
  inputs,
  metrics,
  vcEfficiencyMetrics,
  debtAndWorkingCapital,
}) {
  const pitch = String(strategyPitch || "").toLowerCase();
  const contradictions = [];

  if (/viral|organic|word[- ]of[- ]mouth|zero ad/i.test(pitch) && inputs.organicShare < 0.25 && inputs.cac > 0) {
    contradictions.push(
      `STORY_VS_CAC: Pitch claims viral/organic growth, but organicShare is only ${Math.round(inputs.organicShare * 100)}% with CAC=${inputs.cac}.`
    );
  }
  if (/saas|software|high[- ]margin/i.test(pitch) && metrics.contributionMarginPct < 55) {
    contradictions.push(
      `MARGIN_MISMATCH: Pitch claims software/high-margin economics, but contribution margin is ${metrics.contributionMarginPct}% (<55%).`
    );
  }
  if (/bootstrap|lean|low[- ]risk/i.test(pitch) && inputs.loanAmount > inputs.capital) {
    contradictions.push(
      `LEVERAGE_CONTRADICTION: Pitch claims lean/low-risk launch while loanAmount (${inputs.loanAmount}) exceeds founder cash (${inputs.capital}).`
    );
  }
  if ((metrics.monthlyNetAtTarget ?? 0) > 0 && (debtAndWorkingCapital?.cashConversionCycleDays ?? 0) >= 45) {
    contradictions.push(
      `PROFITABLE_YET_CASH_TRAPPED: Income statement shows +${metrics.monthlyNetAtTarget}/mo profit, but a ${debtAndWorkingCapital.cashConversionCycleDays}-day Cash Conversion Cycle starves bank cash on growth.`
    );
  }
  if (vcEfficiencyMetrics.organicMaskingPaidRisk) {
    contradictions.push(
      `PAID_CAC_MASKED_BY_ORGANIC: Blended payback looks fine (${vcEfficiencyMetrics.blendedPaybackPeriods}p), but Paid-Only payback is ${vcEfficiencyMetrics.paidOnlyPaybackPeriods}p (>18 periods).`
    );
  }

  return {
    contradictionCount: contradictions.length,
    passed: contradictions.length === 0,
    contradictions,
  };
}

export function buildSimulatorHash(input, pageUrl = "./web/index.html") {
  const params = new URLSearchParams();
  const keys = [
    "archetype",
    "region",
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
    "repeat",
    "monthlyChurn",
    "capital",
    "loanAmount",
    "loanApr",
    "loanTermMonths",
    "upfrontCapex",
    "inventoryMonths",
    "receivableDays",
    "prelaunchMonths",
    "taxRate",
    "maxMonthlyCapacity",
    "founderHoursPerWeek",
    "monthlyLabor",
    "gatewayFee",
    "badDebtRate",
    "staffStepUnits",
    "staffStepCost",
    "targetMonthlyUnits",
    "proofLevel",
    "householdExpenses",
    "personalEmi",
    "otherMonthlyIncome",
    "emergencySavings",
    "creditScore",
    "cofounders",
    "seasonality",
    "strategyPitch",
  ];
  for (const k of keys) {
    const val = input[k];
    if (val !== undefined && val !== null && val !== "") {
      params.set(k, String(val));
    }
  }
  for (const cb of ["pledgingProperty", "cofounderEqualSplit", "cofounderVesting"]) {
    if (input[cb] === true) {
      params.set(cb, "true");
    }
  }
  return `${pageUrl}#${params.toString()}`;
}

export function evaluateViability(input) {
  const tierResolved = resolveTiers(
    input.tiers,
    toNum(input.price),
    toNum(input.directCost, 0)
  );
  const price = tierResolved.price;
  const discountRate = toNum(input.discountRate, 0);
  const takeRate = toNum(input.takeRate, 1);
  const platformFee = toNum(input.platformFee, 0);
  const refundRate = toNum(input.refundRate, 0);
  const directCost = tierResolved.directCost;
  const fixedMonthly = toNum(input.fixedMonthly, 0);
  const cac = toNum(input.cac, 0);
  const organicShare = toNum(input.organicShare, 0);
  const monthlyChurn = toNum(input.monthlyChurn, 0);
  const repeatPurchases = toNum(input.repeat, 1);
  const capital = toNum(input.capital, 0);
  const loanAmount = toNum(input.loanAmount, 0);
  const loanApr = toNum(input.loanApr, 0);
  const loanTermMonths = toNum(input.loanTermMonths, 36);
  const upfrontCapex = toNum(input.upfrontCapex, 0);
  const targetMonthlyUnits = toNum(input.targetMonthlyUnits, 0);
  const ownerDraw = toNum(input.ownerDraw, 0);
  const inventoryMonths = toNum(input.inventoryMonths, 0);
  const proofLevel = String(input.proofLevel ?? "guessed").toLowerCase();
  const archetype = String(input.archetype ?? "general").toLowerCase();
  const receivableDays = toNum(input.receivableDays, 0);
  const seasonality = String(input.seasonality ?? "flat").toLowerCase();
  const annualFixedInflation = toNum(input.annualFixedInflation, 0);
  const prelaunchMonths = toNum(input.prelaunchMonths, 0);
  const taxRate = toNum(input.taxRate, 0);
  const maxMonthlyCapacity = toNum(input.maxMonthlyCapacity, 0);
  const staffStepUnits = toNum(input.staffStepUnits, 0);
  const staffStepCost = toNum(input.staffStepCost, 0);
  const gatewayFee = toNum(input.gatewayFee, 0);
  const badDebtRate = toNum(input.badDebtRate, 0);
  const founderHoursPerWeek = toNum(input.founderHoursPerWeek, 0);
  const monthlyLabor = toNum(input.monthlyLabor, 0);
  const region = String(input.region ?? "us_canada").toLowerCase();
  const householdExpenses = toNum(input.householdExpenses, 0);
  const otherMonthlyIncome = toNum(input.otherMonthlyIncome, 0);
  const personalEmi = toNum(input.personalEmi, 0);
  const emergencySavings = toNum(input.emergencySavings, 0);
  const creditScore =
    input.creditScore === undefined || input.creditScore === null || input.creditScore === ""
      ? null
      : toNum(input.creditScore);
  const pledgingProperty = toBool(input.pledgingProperty, false);
  const cofounders = Math.round(toNum(input.cofounders, 1));
  const cofounderEqualSplit = toBool(input.cofounderEqualSplit, false);
  const cofounderVesting = toBool(input.cofounderVesting, false);
  const raiseAmount = toNum(input.raiseAmount, 0);
  const valuationCap = toNum(input.valuationCap, 0);
  const optionPoolPct = toNum(input.optionPoolPct, 0);
  const wacc = toNum(input.wacc, 0.15);
  const exitMultiple = toNum(input.exitMultiple, 4);
  const weatherSensitivity = String(input.weatherSensitivity ?? "none").toLowerCase();
  const viralK = toNum(input.viralK, 0);
  const priceElasticity = toNum(input.priceElasticity, 0.8);
  const habitFrequency = String(input.habitFrequency ?? "monthly").toLowerCase();
  const payableDays = toNum(input.payableDays, 0);
  const topCustomerPct = toNum(input.topCustomerPct, 0);
  const singleSupplierRisk = toBool(input.singleSupplierRisk, false);
  const regionCurrency = REGION_CURRENCIES[region] || { symbol: "$", code: "USD" };
  const currencySymbol = input.currency ? String(input.currency) : regionCurrency.symbol;
  const currencyInfo = {
    symbol: currencySymbol,
    code: regionCurrency.code,
  };
  const useInflationYear3Stress = toBool(input.useInflationYear3Stress, false);
  const macroRegion = REGION_MACRO_YEAR3[region] || { annualCpiPct: 4.0, annualAdCpmPct: 10.0 };
  const year3CpiMultiplier = useInflationYear3Stress
    ? round(Math.pow(1 + macroRegion.annualCpiPct / 100, 3), 3)
    : 1;
  const year3AdCpmMultiplier = useInflationYear3Stress
    ? round(Math.pow(1 + macroRegion.annualAdCpmPct / 100, 3), 3)
    : 1;
  const effectiveStressInflation =
    useInflationYear3Stress && annualFixedInflation === 0
      ? round(macroRegion.annualCpiPct / 100, 4)
      : annualFixedInflation;

  if (payableDays < 0 || payableDays > 180) {
    throw new Error("--payable-days must be between 0 and 180");
  }
  if (topCustomerPct < 0 || topCustomerPct > 100) {
    throw new Error("--top-customer-pct must be between 0 and 100");
  }

  if (viralK < 0 || viralK > 0.95) {
    throw new Error("--viral-k must be between 0 and 0.95");
  }
  if (priceElasticity < 0 || priceElasticity > 5) {
    throw new Error("--price-elasticity must be between 0 and 5");
  }
  if (!["daily", "weekly", "monthly", "one_off"].includes(habitFrequency)) {
    throw new Error("--habit-frequency must be one of: daily, weekly, monthly, one_off");
  }

  if (raiseAmount < 0 || valuationCap < 0) {
    throw new Error("SAFE raise amount and valuation cap cannot be negative");
  }
  if (optionPoolPct < 0 || optionPoolPct > 0.4) {
    throw new Error("--option-pool-pct must be between 0 and 0.4");
  }
  if (wacc <= 0 || wacc > 0.6) {
    throw new Error("--wacc must be between 0.01 and 0.6");
  }
  if (exitMultiple < 0 || exitMultiple > 50) {
    throw new Error("--exit-multiple must be between 0 and 50");
  }
  if (!Object.prototype.hasOwnProperty.call(WEATHER_SENSITIVITY_DROP, weatherSensitivity)) {
    throw new Error("--weather-sensitivity must be one of: none, low, moderate, high");
  }

  if (cofounders < 1 || cofounders > 10) {
    throw new Error("--cofounders must be between 1 and 10");
  }

  if (
    householdExpenses < 0 ||
    otherMonthlyIncome < 0 ||
    personalEmi < 0 ||
    emergencySavings < 0
  ) {
    throw new Error("Personal household, income, EMI, and emergency savings cannot be negative");
  }
  if (creditScore !== null && (creditScore < 300 || creditScore > 900)) {
    throw new Error("--credit-score must be between 300 and 900");
  }

  if (!Object.prototype.hasOwnProperty.call(REGION_USD_SCALE, region)) {
    throw new Error(`--region must be one of: ${Object.keys(REGION_USD_SCALE).join(", ")}`);
  }

  if (prelaunchMonths < 0 || prelaunchMonths > 12) {
    throw new Error("--prelaunch-months must be between 0 and 12");
  }
  if (taxRate < 0 || taxRate > 0.6) {
    throw new Error("--tax-rate must be between 0 and 0.6");
  }
  if (maxMonthlyCapacity < 0 || staffStepUnits < 0 || staffStepCost < 0) {
    throw new Error("Capacity and staff step values cannot be negative");
  }
  if (gatewayFee < 0 || gatewayFee > 0.2) {
    throw new Error("--gateway-fee must be between 0 and 0.2");
  }
  if (badDebtRate < 0 || badDebtRate > 0.5) {
    throw new Error("--bad-debt-rate must be between 0 and 0.5");
  }
  if (founderHoursPerWeek < 0 || founderHoursPerWeek > 168) {
    throw new Error("--founder-hours-per-week must be between 0 and 168");
  }
  if (monthlyLabor < 0) {
    throw new Error("Monthly labor cost cannot be negative");
  }

  if (!Object.prototype.hasOwnProperty.call(PROOF_LEVELS, proofLevel)) {
    throw new Error(`--proof-level must be one of: ${Object.keys(PROOF_LEVELS).join(", ")}`);
  }
  if (ownerDraw < 0 || inventoryMonths < 0) {
    throw new Error("Owner draw and inventory months cannot be negative");
  }
  if (inventoryMonths > 12) {
    throw new Error("--inventory-months must be between 0 and 12");
  }

  if (!Object.prototype.hasOwnProperty.call(ALLOCATION_PROFILES, archetype)) {
    throw new Error(
      `--archetype must be one of: ${Object.keys(ALLOCATION_PROFILES).join(", ")}`
    );
  }
  if (!Object.prototype.hasOwnProperty.call(SEASONALITY_PROFILES, seasonality)) {
    throw new Error(
      `--seasonality must be one of: ${Object.keys(SEASONALITY_PROFILES).join(", ")}`
    );
  }
  if (receivableDays < 0 || receivableDays > 180) {
    throw new Error("--receivable-days must be between 0 and 180");
  }
  if (annualFixedInflation < 0 || annualFixedInflation > 1) {
    throw new Error("--annual-fixed-inflation must be between 0 and 1 (e.g. 0.08 for 8%)");
  }

  if (price <= 0) {
    throw new Error("--price must be greater than 0");
  }
  if (discountRate < 0 || discountRate >= 1) {
    throw new Error("--discount-rate must be between 0 (inclusive) and 1 (exclusive)");
  }
  if (takeRate <= 0 || takeRate > 1) {
    throw new Error("--take-rate must be between 0 (exclusive) and 1 (inclusive)");
  }
  if (platformFee < 0 || platformFee >= 1) {
    throw new Error("--platform-fee must be between 0 (inclusive) and 1 (exclusive)");
  }
  if (refundRate < 0 || refundRate >= 1) {
    throw new Error("--refund-rate must be between 0 (inclusive) and 1 (exclusive)");
  }
  if (organicShare < 0 || organicShare > 1) {
    throw new Error("--organic-share must be between 0 and 1");
  }
  if (
    directCost < 0 ||
    fixedMonthly < 0 ||
    cac < 0 ||
    capital < 0 ||
    loanAmount < 0 ||
    upfrontCapex < 0 ||
    targetMonthlyUnits < 0
  ) {
    throw new Error("Costs, CAC, capital, loan amount, capex, and target volume cannot be negative");
  }
  if (loanApr < 0 || loanApr > 200) {
    throw new Error("--loan-apr must be between 0 and 200");
  }
  if (loanTermMonths <= 0) {
    throw new Error("--loan-term-months must be greater than 0");
  }
  if (monthlyChurn < 0 || monthlyChurn > 1) {
    throw new Error("--monthly-churn must be between 0 and 1 (e.g. 0.08 for 8%)");
  }
  if (repeatPurchases <= 0) {
    throw new Error("--repeat must be greater than 0");
  }

  const totalStartingFunds = capital + loanAmount;
  const workingCapital = Math.max(0, totalStartingFunds - upfrontCapex);
  const effectiveFixedMonthly = fixedMonthly + ownerDraw;
  const debtSharePct =
    totalStartingFunds > 0 ? (loanAmount / totalStartingFunds) * 100 : 0;
  const monthlyEmi = computeMonthlyEmi(loanAmount, loanApr, loanTermMonths);
  const effectiveOrganicShare =
    viralK > 0 ? Math.min(0.95, organicShare + (1 - organicShare) * viralK) : organicShare;

  const metrics = computeCase({
    price,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    gatewayFee,
    badDebtRate,
    directCost,
    fixedMonthly: effectiveFixedMonthly,
    monthlyEmi,
    cac,
    organicShare: effectiveOrganicShare,
    monthlyChurn,
    repeatPurchases,
    workingCapital,
    targetMonthlyUnits,
    maxMonthlyCapacity,
    staffStepUnits,
    staffStepCost,
  });

  const stressChurn =
    monthlyChurn > 0 ? Math.min(1, monthlyChurn * 1.33) : 0;
  const stressRepeat =
    monthlyChurn > 0 ? repeatPurchases : Math.max(1, repeatPurchases * 0.75);

  const stressFixedMonthly = useInflationYear3Stress
    ? round(effectiveFixedMonthly * year3CpiMultiplier, 2)
    : effectiveFixedMonthly;
  const stressCacInput = useInflationYear3Stress
    ? round(cac * 1.5 * year3AdCpmMultiplier, 2)
    : cac * 1.5;

  const stressCase = computeCase({
    price,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    gatewayFee,
    badDebtRate,
    directCost: directCost * 1.15,
    fixedMonthly: stressFixedMonthly,
    monthlyEmi,
    cac: stressCacInput,
    organicShare,
    monthlyChurn: stressChurn,
    repeatPurchases: stressRepeat,
    workingCapital,
    targetMonthlyUnits,
    maxMonthlyCapacity,
    staffStepUnits,
    staffStepCost,
  });

  const severeChurn =
    monthlyChurn > 0 ? Math.min(1, monthlyChurn * 1.5) : 0;
  const severeRepeat =
    monthlyChurn > 0 ? repeatPurchases : Math.max(1, repeatPurchases * 0.65);

  const severeCase = computeCase({
    price: price * 0.9,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    gatewayFee,
    badDebtRate,
    directCost: directCost * 1.2,
    fixedMonthly: effectiveFixedMonthly,
    monthlyEmi,
    cac: cac * 2,
    organicShare,
    monthlyChurn: severeChurn,
    repeatPurchases: severeRepeat,
    workingCapital,
    targetMonthlyUnits,
    maxMonthlyCapacity,
    staffStepUnits,
    staffStepCost,
  });

  const pricePlus20Pct = computeCase({
    price: price * 1.2,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    gatewayFee,
    badDebtRate,
    directCost,
    fixedMonthly: effectiveFixedMonthly,
    monthlyEmi,
    cac,
    organicShare,
    monthlyChurn,
    repeatPurchases,
    workingCapital,
    targetMonthlyUnits,
    maxMonthlyCapacity,
    staffStepUnits,
    staffStepCost,
  });

  const priceMinus15Pct = computeCase({
    price: price * 0.85,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    gatewayFee,
    badDebtRate,
    directCost,
    fixedMonthly: effectiveFixedMonthly,
    monthlyEmi,
    cac,
    organicShare,
    monthlyChurn,
    repeatPurchases,
    workingCapital,
    targetMonthlyUnits,
    maxMonthlyCapacity,
    staffStepUnits,
    staffStepCost,
  });

  const cacMinus30Pct = computeCase({
    price,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    gatewayFee,
    badDebtRate,
    directCost,
    fixedMonthly: effectiveFixedMonthly,
    monthlyEmi,
    cac: cac * 0.7,
    organicShare,
    monthlyChurn,
    repeatPurchases,
    workingCapital,
    targetMonthlyUnits,
    maxMonthlyCapacity,
    staffStepUnits,
    staffStepCost,
  });

  const sim12 = simulateCashflow({
    months: 12,
    targetMonthlyUnits,
    realizedRevenuePerUnit: metrics.realizedRevenuePerUnit,
    directCost,
    blendedCac: metrics.blendedCac,
    expectedPeriods: metrics.expectedCustomerPeriods,
    fixedMonthly: effectiveFixedMonthly,
    monthlyEmi,
    loanTermMonths,
    workingCapital,
    receivableDays,
    inventoryMonths,
    prelaunchMonths,
    taxRate,
    maxMonthlyCapacity,
    staffStepUnits,
    staffStepCost,
    seasonality,
    annualFixedInflation,
    includeMonthlySeries: true,
  });

  const cashflow12Months = sim12
    ? {
        assumptions: sim12.assumptions,
        startingWorkingCapital: sim12.startingWorkingCapital,
        lowestCashBalance: sim12.lowestCashBalance,
        lowestCashMonth: sim12.lowestCashMonth,
        endingCashMonth12: sim12.endingCash,
        firstPositiveNetMonth: sim12.firstPositiveNetMonth,
        runsOutOfCashMonth: sim12.runsOutOfCashMonth,
        monthly: sim12.monthly,
      }
    : null;

  const base60 = simulateCashflow({
    months: 60,
    targetMonthlyUnits,
    realizedRevenuePerUnit: metrics.realizedRevenuePerUnit,
    directCost,
    blendedCac: metrics.blendedCac,
    expectedPeriods: metrics.expectedCustomerPeriods,
    fixedMonthly: effectiveFixedMonthly,
    monthlyEmi,
    loanTermMonths,
    workingCapital,
    receivableDays,
    inventoryMonths,
    prelaunchMonths,
    taxRate,
    maxMonthlyCapacity,
    staffStepUnits,
    staffStepCost,
    seasonality,
    annualFixedInflation,
    includeMonthlySeries: Boolean(input.include60MonthSeries),
  });

  const stress60 = simulateCashflow({
    months: 60,
    targetMonthlyUnits,
    realizedRevenuePerUnit: stressCase.realizedRevenuePerUnit,
    directCost: directCost * 1.15,
    blendedCac: stressCase.blendedCac,
    expectedPeriods: stressCase.expectedCustomerPeriods,
    fixedMonthly: stressFixedMonthly,
    monthlyEmi,
    loanTermMonths,
    workingCapital,
    receivableDays,
    inventoryMonths,
    prelaunchMonths,
    taxRate,
    maxMonthlyCapacity,
    staffStepUnits,
    staffStepCost,
    seasonality,
    annualFixedInflation: effectiveStressInflation,
    includeMonthlySeries: Boolean(input.include60MonthSeries),
  });

  const survivalProbability = computeSurvivalProbability({
    targetMonthlyUnits,
    realizedRevenuePerUnit: metrics.realizedRevenuePerUnit,
    directCost,
    blendedCac: metrics.blendedCac,
    expectedPeriods: metrics.expectedCustomerPeriods,
    effectiveFixedMonthly,
    monthlyEmi,
    loanTermMonths,
    workingCapital,
    receivableDays,
    inventoryMonths,
    prelaunchMonths,
    taxRate,
    maxMonthlyCapacity,
    staffStepUnits,
    staffStepCost,
    seasonality,
    annualFixedInflation,
  });

  const sustainability5Years =
    base60 && stress60
      ? {
          baseCase: {
            yearsSurvived: base60.yearsSurvived,
            survived5Years: base60.survivedFullHorizon,
            runsOutOfCashMonth: base60.runsOutOfCashMonth,
            yearSnapshots: base60.yearSnapshots,
            ...(input.include60MonthSeries ? { monthly: base60.monthly } : {}),
          },
          stressCase: {
            yearsSurvived: stress60.yearsSurvived,
            survived5Years: stress60.survivedFullHorizon,
            runsOutOfCashMonth: stress60.runsOutOfCashMonth,
            yearSnapshots: stress60.yearSnapshots,
          },
          annualizedYear1RoiPct:
            totalStartingFunds > 0
              ? round(
                  ((base60.yearSnapshots[0].cumulativeNetProfit) /
                    totalStartingFunds) *
                    100,
                  1
                )
              : null,
        }
      : null;

  const capitalAllocation = buildCapitalAllocation({
    archetype,
    totalStartingFunds,
    upfrontCapex,
    fixedMonthly: effectiveFixedMonthly,
    monthlyEmi,
    targetMonthlyUnits,
    expectedPeriods: metrics.expectedCustomerPeriods,
    blendedCac: metrics.blendedCac,
  });

  const warnings = [];
  const fatalDealBreakers = [];

  if (upfrontCapex > totalStartingFunds) {
    fatalDealBreakers.push(
      "INSUFFICIENT_CAPITAL_FOR_CAPEX: Upfront capex/inventory exceeds total starting funds (cash + loan) before Day 1."
    );
  }
  if (metrics.contributionMargin <= 0) {
    fatalDealBreakers.push(
      "NON_POSITIVE_CONTRIBUTION_MARGIN: Every sale loses or makes $0 before fixed costs and CAC."
    );
    warnings.push(
      "NEGATIVE_OR_ZERO_CONTRIBUTION_MARGIN: Every sale loses or makes $0 before fixed costs and CAC."
    );
  }
  if (
    metrics.blendedCac > 0 &&
    metrics.ltvToCac !== null &&
    metrics.ltvToCac < 1
  ) {
    fatalDealBreakers.push(
      "LTV_BELOW_CAC: Lifetime gross profit is lower than blended customer acquisition cost."
    );
  }
  if (
    metrics.runwayMonthsAtTarget !== null &&
    metrics.runwayMonthsAtTarget < 2
  ) {
    fatalDealBreakers.push(
      "IMMEDIATE_RUNWAY_COLLAPSE: Working capital burns out in under 2 months at target volume."
    );
  }
  if (
    loanAmount > 0 &&
    stressCase.dscrAtTarget !== null &&
    stressCase.dscrAtTarget < 1
  ) {
    fatalDealBreakers.push(
      "DEBT_DEFAULT_RISK_UNDER_STRESS: Stress Case operating cashflow cannot cover monthly loan EMI (DSCR < 1.0x)."
    );
  }

  if (
    maxMonthlyCapacity > 0 &&
    metrics.breakEvenUnitsPerMonth !== null &&
    metrics.breakEvenUnitsPerMonth > maxMonthlyCapacity
  ) {
    fatalDealBreakers.push(
      `EXCEEDS_MAX_CAPACITY: Break-even requires ${metrics.breakEvenUnitsPerMonth} sales/mo, exceeding max capacity (${maxMonthlyCapacity}).`
    );
  }

  if (
    metrics.blendedCac > 0 &&
    metrics.firstOrderNetAfterCac < 0 &&
    monthlyChurn === 0 &&
    repeatPurchases <= 1
  ) {
    warnings.push(
      "FIRST_ORDER_LOSS_NO_REPEAT: Blended CAC exceeds margin on a one-time purchase."
    );
  }
  if (metrics.ltvToCac !== null && metrics.ltvToCac < 3) {
    warnings.push(
      "LTV_CAC_BELOW_3: LTV:CAC is below 3.0x, leaving thin buffer for overhead and ad volatility."
    );
  }
  if (metrics.cacPaybackPeriods !== null && metrics.cacPaybackPeriods > 6) {
    warnings.push(
      "SLOW_CAC_PAYBACK: CAC payback exceeds 6 periods/months, creating working-capital strain."
    );
  }
  if (
    metrics.zeroRevenueRunwayMonths !== null &&
    metrics.zeroRevenueRunwayMonths < 6
  ) {
    warnings.push(
      "SHORT_RUNWAY: Working capital covers fewer than 6 months of fixed burn + EMI at zero revenue."
    );
  }
  if (
    stressCase.contributionMargin <= 0 ||
    (stressCase.ltvToCac !== null && stressCase.ltvToCac < 2)
  ) {
    warnings.push(
      "FRAGILE_UNDER_STRESS: Unit economics break when CAC rises 50%, costs rise 15%, and retention drops 25%."
    );
  }
  if (loanAmount > 0 && debtSharePct > 60) {
    warnings.push(
      "HIGH_DEBT_RATIO: Loan exceeds 60% of total starting funds, creating heavy solvency pressure before traction."
    );
  }
  if (loanAmount > 0 && loanApr > 18) {
    warnings.push(
      "HIGH_INTEREST_APR: Borrowing APR exceeds 18%, risking predatory debt drain on operating margins."
    );
  }
  if (
    loanAmount > 0 &&
    metrics.dscrAtTarget !== null &&
    metrics.dscrAtTarget < 1.25
  ) {
    warnings.push(
      "LOW_DSCR: Base Case Debt Service Coverage Ratio is below 1.25x safety threshold."
    );
  } else if (
    loanAmount > 0 &&
    stressCase.dscrAtTarget !== null &&
    stressCase.dscrAtTarget >= 1 &&
    stressCase.dscrAtTarget < 1.25
  ) {
    warnings.push(
      "THIN_DSCR_UNDER_STRESS: Stress Case DSCR drops below 1.25x, leaving thin loan-repayment margin."
    );
  }
  if (
    loanAmount > 0 &&
    metrics.emiToRevenuePctAtTarget !== null &&
    metrics.emiToRevenuePctAtTarget > 15
  ) {
    warnings.push(
      "HIGH_EMI_TO_REVENUE: Monthly loan EMI exceeds 15% of target monthly realized revenue."
    );
  }
  if (founderHoursPerWeek > 65) {
    warnings.push(
      `BURNOUT_RISK: ${founderHoursPerWeek} hrs/week solo workload is unsustainable without hiring help.`
    );
  }
  if (
    prelaunchMonths >= 2 &&
    metrics.zeroRevenueRunwayMonths !== null &&
    metrics.zeroRevenueRunwayMonths <= prelaunchMonths + 1
  ) {
    warnings.push(
      `PERMIT_WAIT_CASH_DRAIN: ${prelaunchMonths} pre-launch wait months consume almost all working capital before Opening Day.`
    );
  }
  if (maxMonthlyCapacity > 0 && targetMonthlyUnits > maxMonthlyCapacity) {
    warnings.push(
      `CAPACITY_CAPPED: Target sales (${targetMonthlyUnits}) exceed physical max capacity (${maxMonthlyCapacity}); math capped at ${maxMonthlyCapacity}.`
    );
  }

  const proofInfo = PROOF_LEVELS[proofLevel];
  const personalSurvival = buildPersonalSurvivalCheck({
    householdExpenses,
    otherMonthlyIncome,
    personalEmi,
    emergencySavings,
    creditScore,
    pledgingProperty,
    ownerDraw,
    isValidatedProof: proofInfo.isValidated,
    hasBusinessWarningsOrFatal: fatalDealBreakers.length > 0 || warnings.length > 0,
  });

  if (personalSurvival.collateralDanger) {
    fatalDealBreakers.push(
      "COLLATERAL_HOME_RISK: Never pledge home or family property for an unvalidated or fragile business."
    );
  }
  if (loanAmount > 0 && creditScore !== null && creditScore < 680) {
    warnings.push(
      `LOW_CREDIT_SCORE_LOAN_TRAP: Credit score (${creditScore}) is under 680—expect loan rejection or high-APR predatory rates.`
    );
  }
  if (
    personalSurvival.netPersonalBurnIfBusinessFails > 0 &&
    personalSurvival.personalRunwayIfBusinessFailsMonths !== null &&
    personalSurvival.personalRunwayIfBusinessFailsMonths < 4
  ) {
    warnings.push(
      `LOW_PERSONAL_EMERGENCY_BUFFER: Untouched family emergency cash covers only ${personalSurvival.personalRunwayIfBusinessFailsMonths} months of household bills + personal EMIs if the business fails.`
    );
  }

  const cofounderGovernance = buildCofounderGovernance({
    cofounders,
    cofounderEqualSplit,
    cofounderVesting,
    ownerDraw,
    region,
  });
  if (cofounderGovernance.equalSplitDeadlockRisk) {
    warnings.push(
      "COFOUNDER_50_50_DEADLOCK: 50/50 split with no tie-breaker risks partner deadlock—use weighted equity (e.g. 51/49), vesting, or a shot-gun buyout clause."
    );
  }
  if (cofounderGovernance.unvestedWalkawayRisk) {
    warnings.push(
      `COFOUNDER_NO_VESTING: ${cofounders} co-founders without 4-year vesting/1-year cliff risks a partner leaving early with permanent unearned equity.`
    );
  }
  if (cofounderGovernance.lowDrawPerPartnerRisk) {
    warnings.push(
      `MULTI_FOUNDER_LOW_DRAW: Total owner draw (${round(ownerDraw, 2)}/mo across ${cofounders} partners = ${cofounderGovernance.perFounderOwnerDraw}/partner) risks personal burnout unless partners hold outside income.`
    );
  }

  const cappedTarget =
    maxMonthlyCapacity > 0 ? Math.min(targetMonthlyUnits, maxMonthlyCapacity) : targetMonthlyUnits;

  const preTaxTaxCheck = buildTaxAndComplianceCheck({
    region,
    archetype,
    annualizedRevenue: cappedTarget * metrics.realizedRevenuePerUnit * 12,
    taxRate,
  });
  if (preTaxTaxCheck.underBudgetedTax) {
    warnings.push(
      `TAX_CLIFF_JUMP: Annualized revenue (${preTaxTaxCheck.annualizedRevenue}) crosses ${preTaxTaxCheck.indirectTaxRule} (${preTaxTaxCheck.taxCliffThreshold})—set --tax-rate ~${preTaxTaxCheck.suggestedCorpTaxRate} before scaling.`
    );
  }
  if (raiseAmount > 0 && valuationCap > 0 && (raiseAmount / valuationCap) > 0.25) {
    warnings.push(
      `EXCESSIVE_EARLY_DILUTION: Raising ${raiseAmount} at ${valuationCap} cap gives away ${round((raiseAmount / valuationCap) * 100, 1)}% in one round.`
    );
  }
  if (weatherSensitivity === "high" && cappedTarget > 0) {
    const wDrop = WEATHER_SENSITIVITY_DROP[weatherSensitivity];
    const wCase = computeCase({
      price,
      discountRate,
      takeRate,
      platformFee,
      refundRate,
      gatewayFee,
      badDebtRate,
      directCost,
      fixedMonthly: effectiveFixedMonthly,
      monthlyEmi,
      cac,
      organicShare,
      monthlyChurn,
      repeatPurchases,
      workingCapital,
      targetMonthlyUnits: Math.round(cappedTarget * (1 - wDrop)),
      maxMonthlyCapacity,
      staffStepUnits,
      staffStepCost,
    });
    if (wCase.monthlyNetAtTarget !== null && wCase.monthlyNetAtTarget < 0) {
      warnings.push(
        `HIGH_WEATHER_SENSITIVITY_RISK: Business turns unprofitable (${wCase.monthlyNetAtTarget}/mo) during adverse weather/off-season (-35% volume).`
      );
    }
  }

  const simpleNumbers = buildSimpleNumbersHealth({
    targetMonthlyUnits: cappedTarget,
    realizedRevenuePerUnit: metrics.realizedRevenuePerUnit,
    contributionMargin: metrics.contributionMargin,
    blendedCac: metrics.blendedCac,
    expectedPeriods: metrics.expectedCustomerPeriods,
    fixedMonthly,
    ownerDraw,
    monthlyLabor,
    monthlyEmi,
    loanAmount,
    workingCapital,
    staffStepUnits,
    staffStepCost,
  });

  if (
    monthlyLabor > 0 &&
    simpleNumbers.laborEfficiencyRatio !== null &&
    simpleNumbers.laborEfficiencyRatio < 2.0
  ) {
    warnings.push(
      `LOW_LABOR_EFFICIENCY: LER is ${simpleNumbers.laborEfficiencyRatio}x (<2.0x)—staff payroll is too high for current Real Revenue.`
    );
  }

  const pricingElasticity = buildPricingElasticityAndMechanics({
    targetMonthlyUnits: cappedTarget,
    realizedRevenuePerUnit: metrics.realizedRevenuePerUnit,
    directCost,
    contributionMargin: metrics.contributionMargin,
    blendedCac: metrics.blendedCac,
    expectedPeriods: metrics.expectedCustomerPeriods,
    priceElasticity,
    viralK,
    organicShare,
    effectiveOrganicShare,
  });
  if (priceElasticity >= 1.8 && cappedTarget > 0 && !pricingElasticity.safeToRaisePrice15Pct) {
    warnings.push(
      `HIGH_PRICE_ELASTICITY_TRAP: At elasticity ${priceElasticity}, a +15% price hike cuts net contribution—stack bonuses ($100M Offers) before raising price.`
    );
  }

  let week13CashLow = workingCapital;
  if (sim12?.monthly) {
    for (const m of sim12.monthly.slice(0, 3)) {
      if (m.endingCash < week13CashLow) week13CashLow = m.endingCash;
    }
  }
  const operationsAndRetention = buildOperationsAndRetention({
    archetype,
    habitFrequency,
    monthlyChurn,
    founderHoursPerWeek,
    monthlyLabor,
    contributionMargin: metrics.contributionMargin,
    targetMonthlyUnits: cappedTarget,
    breakEvenUnitsPerMonth: metrics.breakEvenUnitsPerMonth,
    maxMonthlyCapacity,
    week13LowestCash: week13CashLow,
    workingCapital,
    receivableDays,
    inventoryMonths,
  });
  if (operationsAndRetention.lowHabitRetentionRisk) {
    warnings.push(
      "LOW_HABIT_RETENTION_RISK: One-off usage or >=10% churn hurts compounding—engineer a Hooked Trigger -> Reward -> Investment loop."
    );
  }
  if (operationsAndRetention.eMythTechnicianTrap) {
    warnings.push(
      `E_MYTH_TECHNICIAN_TRAP: Working ${founderHoursPerWeek} hrs/wk solo with 0 staff budget builds a stressful job, not a scalable system—document SOPs early.`
    );
  }

  const tornadoBaseParams = {
    price,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    gatewayFee,
    badDebtRate,
    directCost,
    fixedMonthly: effectiveFixedMonthly,
    monthlyEmi,
    cac,
    organicShare: effectiveOrganicShare,
    monthlyChurn,
    repeatPurchases,
    workingCapital,
    targetMonthlyUnits: cappedTarget,
    maxMonthlyCapacity,
    staffStepUnits,
    staffStepCost,
  };
  const sensitivityTornado = buildSensitivityTornado({
    computeCaseFn: computeCase,
    baseParams: tornadoBaseParams,
    baseMetrics: metrics,
    loanAmount,
    loanApr,
    loanTermMonths,
    monthlyEmi,
  });
  const cohortRetentionGrid = buildCohortRetentionGrid(
    metrics.expectedCustomerPeriods,
    metrics.realizedRevenuePerUnit
  );
  const debtAndWorkingCapital = buildConcentrationAndDebtStress({
    computeCaseFn: computeCase,
    baseParams: tornadoBaseParams,
    baseMetrics: metrics,
    topCustomerPct,
    singleSupplierRisk,
    receivableDays,
    inventoryMonths,
    payableDays,
    workingCapital,
    loanAmount,
    loanApr,
    loanTermMonths,
    monthlyEmi,
  });

  if (
    topCustomerPct >= 40 ||
    (debtAndWorkingCapital.netAfterLosingTopCustomer !== null &&
      debtAndWorkingCapital.netAfterLosingTopCustomer < 0 &&
      (metrics.monthlyNetAtTarget ?? 0) >= 0)
  ) {
    warnings.push(
      `CUSTOMER_CONCENTRATION_RISK: Top customer is ${topCustomerPct}% of sales—losing them drops net to ${debtAndWorkingCapital.netAfterLosingTopCustomer}/mo.`
    );
  }
  if (singleSupplierRisk) {
    warnings.push(
      "SINGLE_SUPPLIER_DEPENDENCY: Verify a backup supplier/API before launching so 1 outage cannot halt delivery."
    );
  }
  if (
    loanAmount > 0 &&
    debtAndWorkingCapital.dscrAtPlus3Apr !== null &&
    debtAndWorkingCapital.dscrAtPlus3Apr < 1.15
  ) {
    warnings.push(
      `FLOATING_RATE_DSCR_RISK: A +3% APR hike drops DSCR to ${debtAndWorkingCapital.dscrAtPlus3Apr}x (<1.15x lender covenant danger).`
    );
  }
  if (debtAndWorkingCapital.orderSurgeCrunchRisk) {
    warnings.push(
      `ORDER_SURGE_CASH_CRUNCH: Cash conversion cycle (${debtAndWorkingCapital.cashConversionCycleDays}d) requires ${debtAndWorkingCapital.orderSurge50PctWorkingCapitalNeeded} extra cash on a +50% order spike.`
    );
  }

  const evidenceReport = buildEvidenceAndPreMortem({
    proofLevel,
    creditScore,
    householdExpenses,
    monthlyLabor,
    targetMonthlyUnits: cappedTarget,
    fatalDealBreakers,
    sensitivityTornado,
    operationsAndRetention,
    personalSurvival,
    loanAmount,
    concentration: debtAndWorkingCapital,
  });

  const founderRealityCheck = buildFounderRealityCheck({
    archetype,
    metrics,
    ownerDraw,
    founderHoursPerWeek,
    householdExpenses,
    loanAmount,
    currencySymbol,
  });

  const vcEfficiencyMetrics = buildVcEfficiencyMetrics({
    metrics,
    cac,
    organicShare,
    targetMonthlyUnits: cappedTarget,
    sim12: cashflow12Months,
    base60: sustainability5Years?.baseCase,
  });

  if (vcEfficiencyMetrics.organicMaskingPaidRisk) {
    warnings.push(
      `PAID_CAC_MASKED_BY_ORGANIC: Paid-only payback takes ${vcEfficiencyMetrics.paidOnlyPaybackPeriods} periods (>18) and is currently hidden by organic traffic.`
    );
  }

  const { leakyBucketWaterfall, leakyBucketWarning, channelSplitCohorts } =
    buildLeakyBucketAndChannelCohorts({
      targetMonthlyUnits: cappedTarget,
      monthlyChurn,
      repeatPurchases,
      organicShare,
      realizedRevenuePerUnit: metrics.realizedRevenuePerUnit,
    });

  const narrativeContradictions = detectNarrativeContradictions({
    strategyPitch: input.strategyPitch,
    inputs: { organicShare, cac, loanAmount, capital },
    metrics,
    vcEfficiencyMetrics,
    debtAndWorkingCapital,
  });
  if (narrativeContradictions.contradictionCount > 0 && input.strategyPitch) {
    warnings.push(...narrativeContradictions.contradictions.slice(0, 2));
  }

  const recommendedDirectiveCap =
    fatalDealBreakers.length > 0
      ? "KILL"
      : warnings.length > 0
        ? "PIVOT"
        : "GO_ELIGIBLE";

  const fixMyBusiness = buildFixMyBusinessRecommendations({
    price,
    discountRate,
    takeRate,
    platformFee,
    refundRate,
    gatewayFee,
    badDebtRate,
    directCost,
    fixedMonthly: effectiveFixedMonthly,
    monthlyEmi,
    cac,
    organicShare,
    blendedCac: metrics.blendedCac,
    expectedPeriods: metrics.expectedCustomerPeriods,
    stressPeriods: stressCase.expectedCustomerPeriods,
    targetMonthlyUnits: cappedTarget,
    loanAmount,
    capitalAllocation,
    recommendedDirectiveCap,
  });

  const reviewByDays = (prelaunchMonths + 2) * 30;
  const maxCashLossBeforeStop = round(workingCapital * 0.4, 2);
  const minMonthlyUnitsByReview =
    metrics.breakEvenUnitsPerMonth !== null && metrics.breakEvenUnitsPerMonth > 0
      ? Math.ceil(metrics.breakEvenUnitsPerMonth * 0.65)
      : cappedTarget > 0
        ? Math.ceil(cappedTarget * 0.5)
        : null;
  const stopLossRule = {
    reviewByDays,
    maxCashLossBeforeStop,
    minMonthlyUnitsByReview,
    summary: `If by Day ${reviewByDays} (or after losing ${maxCashLossBeforeStop} of your ${round(workingCapital, 2)} working capital) you have not reached ${minMonthlyUnitsByReview ?? "steady"} sales/month, pause and exit early to preserve ~60% of remaining cash.`,
  };

  const referenceClassAndEv = buildReferenceClassAndEv({
    archetype,
    metrics,
    proofLevel,
    organicShare,
    survivalProbability,
    base60: sustainability5Years?.baseCase,
    stopLossRule,
    workingCapital,
  });

  const profitFirst = buildProfitFirstPlan({
    targetMonthlyUnits: cappedTarget,
    realizedRevenuePerUnit: metrics.realizedRevenuePerUnit,
    contributionMargin: metrics.contributionMargin,
    blendedCac: metrics.blendedCac,
    expectedPeriods: metrics.expectedCustomerPeriods,
    fixedMonthly,
    ownerDraw,
    monthlyEmi,
    loanAmount,
    taxRate,
    staffStepUnits,
    staffStepCost,
    region,
    archetype,
  });

  const growthLevers = buildGrowthLevers({
    targetMonthlyUnits: cappedTarget,
    realizedRevenuePerUnit: metrics.realizedRevenuePerUnit,
    directCost,
    contributionMargin: metrics.contributionMargin,
    blendedCac: metrics.blendedCac,
    expectedPeriods: metrics.expectedCustomerPeriods,
  });

  return {
    inputs: {
      price: round(price, 2),
      discountRate,
      takeRate,
      platformFee,
      refundRate,
      directCost: round(directCost, 2),
      fixedMonthly,
      ownerDraw,
      effectiveFixedMonthly,
      cac,
      organicShare,
      monthlyChurn: monthlyChurn || null,
      repeatPurchases: monthlyChurn > 0 ? null : repeatPurchases,
      capital,
      loanAmount,
      loanApr: loanAmount > 0 ? loanApr : 0,
      loanTermMonths: loanAmount > 0 ? loanTermMonths : null,
      debtSharePct: round(debtSharePct, 1),
      upfrontCapex,
      workingCapital: round(workingCapital, 2),
      targetMonthlyUnits: targetMonthlyUnits || null,
      archetype,
      receivableDays,
      inventoryMonths,
      prelaunchMonths,
      taxRate,
      maxMonthlyCapacity: maxMonthlyCapacity || null,
      staffStepUnits: staffStepUnits || null,
      staffStepCost,
      gatewayFee,
      badDebtRate,
      founderHoursPerWeek: founderHoursPerWeek || null,
      monthlyLabor,
      region,
      seasonality,
      annualFixedInflation,
      proofLevel,
      tiersSummary: tierResolved.tiersSummary,
    },
    evidence: {
      proofLevel,
      isValidated: proofInfo.isValidated,
      confidenceNote: proofInfo.confidenceLabel,
    },
    metrics,
    scenarios: {
      stressCase: {
        assumptions: "CAC +50%, directCost +15%, retention/repeat -25%",
        ...stressCase,
      },
      severeCase: {
        assumptions: "CAC x2, price -10%, directCost +20%, retention/repeat -35%",
        ...severeCase,
      },
    },
    sensitivity: {
      pricePlus20Pct: {
        assumptions: "Price +20%, all else equal",
        ...pricePlus20Pct,
      },
      priceMinus15Pct: {
        assumptions: "Price -15%, all else equal",
        ...priceMinus15Pct,
      },
      cacMinus30Pct: {
        assumptions: "CAC -30% (higher organic/referral efficiency)",
        ...cacMinus30Pct,
      },
    },
    cashflow12Months,
    sustainability5Years,
    survivalProbability,
    capitalAllocation,
    profitFirst,
    simpleNumbers,
    personalSurvival,
    cofounderGovernance,
    taxAndCompliance: buildTaxAndComplianceCheck({
      region,
      archetype,
      annualizedRevenue: cappedTarget * metrics.realizedRevenuePerUnit * 12,
      taxRate,
    }),
    equityAndDcf: buildEquityAndDcf({
      base60,
      sim12,
      workingCapital,
      capital,
      raiseAmount,
      valuationCap,
      optionPoolPct,
      wacc,
      exitMultiple,
    }),
    scenarioConditions: buildScenarioConditions({
      computeCaseFn: computeCase,
      baseParams: {
        price,
        discountRate,
        takeRate,
        platformFee,
        refundRate,
        gatewayFee,
        badDebtRate,
        directCost,
        fixedMonthly: effectiveFixedMonthly,
        monthlyEmi,
        cac,
        organicShare,
        monthlyChurn,
        repeatPurchases,
        workingCapital,
        maxMonthlyCapacity,
        staffStepUnits,
        staffStepCost,
      },
      targetMonthlyUnits: cappedTarget,
      weatherSensitivity,
    }),
    pricingElasticity,
    operationsAndRetention,
    sensitivityTornado,
    cohortRetentionGrid,
    debtAndWorkingCapital,
    evidenceReport,
    currencyInfo,
    founderRealityCheck,
    macroInflationStress: {
      enabled: useInflationYear3Stress,
      region,
      annualCpiPct: macroRegion.annualCpiPct,
      annualAdCpmPct: macroRegion.annualAdCpmPct,
      year3CpiMultiplier,
      year3AdCpmMultiplier,
      appliedStressFixedMonthly: stressFixedMonthly,
      appliedStressCac: stressCacInput,
      effectiveAnnualFixedInflation: effectiveStressInflation,
    },
    vcEfficiencyMetrics,
    referenceClassAndEv,
    leakyBucketWaterfall,
    leakyBucketWarning,
    channelSplitCohorts,
    narrativeContradictions,
    simulatorShareUrl: buildSimulatorHash({
      archetype,
      region,
      price: round(price, 2),
      discountRate,
      takeRate,
      platformFee,
      refundRate,
      directCost: round(directCost, 2),
      fixedMonthly: round(fixedMonthly, 2),
      ownerDraw: round(ownerDraw, 2),
      annualFixedInflation,
      cac,
      organicShare,
      repeat: repeatPurchases,
      monthlyChurn,
      capital,
      loanAmount,
      loanApr,
      loanTermMonths,
      upfrontCapex,
      inventoryMonths,
      receivableDays,
      prelaunchMonths,
      taxRate,
      maxMonthlyCapacity,
      founderHoursPerWeek,
      monthlyLabor,
      gatewayFee,
      badDebtRate,
      staffStepUnits,
      staffStepCost,
      targetMonthlyUnits,
      proofLevel,
      householdExpenses,
      personalEmi,
      otherMonthlyIncome,
      emergencySavings,
      creditScore,
      pledgingProperty,
      cofounders,
      cofounderEqualSplit,
      cofounderVesting,
      seasonality,
      strategyPitch: String(input.strategyPitch ?? "").replace(/[\u0000-\u001F\u007F]/g, " ").slice(0, 500),
    }),
    recommendations: {
      fixMyBusiness,
      stopLossRule,
      growthLevers,
    },
    guardrails: {
      recommendedDirectiveCap,
      fatalDealBreakers,
    },
    warnings,
  };
}

function runSelfTest() {
  const res = evaluateViability({
    price: 50,
    directCost: 20,
    fixedMonthly: 3000,
    cac: 25,
    repeat: 4,
    capital: 12000,
  });
  if (res.metrics.contributionMargin !== 30) throw new Error("Expected margin 30");
  if (res.metrics.breakEvenUnitsPerMonth !== 100) throw new Error("Expected 100 break-even units");
  if (res.metrics.ltv !== 120) throw new Error("Expected LTV 120");
  if (res.metrics.maxAllowableCacFor3xLtv !== 40) throw new Error("Expected maxAllowableCacFor3xLtv 40");
  if (res.metrics.zeroRevenueRunwayMonths !== 4) throw new Error("Expected 4 months runway");
  if (res.guardrails.recommendedDirectiveCap !== "PIVOT") throw new Error("Expected PIVOT cap on 4mo runway");
  if (!res.scenarios.stressCase) throw new Error("Expected stressCase scenario");

  let threwOnBoolean = false;
  try {
    evaluateViability({ price: true });
  } catch {
    threwOnBoolean = true;
  }
  if (!threwOnBoolean) throw new Error("Expected boolean price to throw");

  console.log("Self-test passed:", JSON.stringify(res.metrics));
}

function printHelp() {
  console.log(`Usage: node scripts/viability_math.mjs [options]

Options:
  --price <num>                 Selling price or GMV per order/month (required)
  --discount-rate <0..1>        Average promotional discount rate (default 0)
  --take-rate <0..1>            Marketplace take-rate kept by platform (default 1)
  --platform-fee <0..1>         Third-party platform commission paid by seller (default 0)
  --refund-rate <0..1>          Expected refund/return rate (default 0)
  --direct-cost <num>           Direct cost per unit / month (COGS, shipping, fees, API)
  --fixed-monthly <num>         Monthly fixed overhead (rent, tools, salaries)
  --cac <num>                   Paid customer acquisition cost per customer
  --organic-share <0..1>        Share of customers acquired at $0 CAC (default 0)
  --repeat <num>                Expected total purchases per customer (non-subscription, default 1)
  --monthly-churn <0..1>        Monthly churn rate as decimal, e.g. 0.08 for 8%
  --capital <num>               Founder equity / own starting cash budget
  --loan-amount <num>           Optional business loan principal (default 0)
  --loan-apr <0..200>           Annual loan interest rate in % (e.g. 12 for 12% APR)
  --loan-term-months <num>      Loan repayment term in months (default 36)
  --upfront-capex <num>         Upfront fit-out, equipment, permits, or initial MOQ inventory (default 0)
  --target-monthly-units <num>    Optional monthly sales volume target to model burn/profit, DSCR & 5-yr horizon
  --owner-draw <num>              Founder monthly personal salary / living expenses (default 0)
  --inventory-months <0..12>      Months of stock/COGS tied up in inventory working capital (default 0)
  --proof-level <level>           guessed | interviewed | preorders | paying (default guessed)
  --archetype <type>              saas | d2c | local | agency | marketplace | content | general
  --receivable-days <0..180>      Average invoice collection delay in days (e.g. 45 for Net-45)
  --seasonality <curve>           flat | q4-peak | monsoon-dip | summer-peak (default flat)
  --annual-fixed-inflation <0..1> Annual rent/wage inflation rate (e.g. 0.08 for 8%/yr)
  --prelaunch-months <0..12>      Zero-sale wait months for permits/fit-out while paying bills (default 0)
  --tax-rate <0..0.6>             Effective profit tax rate in profitable months (default 0)
  --max-monthly-capacity <num>    Physical max sales/orders possible per month (0 = unlimited)
  --staff-step-units <num>        Sales threshold where you must hire extra staff (default 0)
  --staff-step-cost <num>         Extra monthly fixed cost added above staff-step-units (default 0)
  --gateway-fee <0..0.2>          Payment gateway fee rate (e.g. 0.025 for 2.5%)
  --bad-debt-rate <0..0.5>        Unpaid invoice / B2B bad-debt rate (default 0)
  --founder-hours-per-week <num>  Expected founder weekly hours (flags burnout > 65 hrs/wk)
  --monthly-labor <num>           Monthly staff/team payroll included in fixed costs (for LER check)
  --region <code>                 us_canada | india | uk_eu | sea | latam | mena (for Profit First tiers)
  --household-expenses <num>      Monthly family living bills outside business (non-PII)
  --other-monthly-income <num>    Spouse/job/rental monthly income supporting family (default 0)
  --personal-emi <num>            Existing personal home/car/education loan EMIs per month (default 0)
  --emergency-savings <num>       Untouched family emergency savings kept outside business capital
  --credit-score <300..900>       Approximate CIBIL/FICO credit score band (for loan rate realism)
  --pledging-property [bool]      true if mortgaging home/family property for business (triggers safety check)
  --cofounders <1..10>            Number of co-founders (default 1; flags partner draw & equity risks)
  --cofounder-equal-split [bool]  true if 2 founders split 50/50 (flags deadlock risk)
  --cofounder-vesting [bool]      true if 4-year vesting / 1-year cliff agreement is in place
  --raise-amount <num>            Optional SAFE / seed funding raise amount (default 0)
  --valuation-cap <num>           Optional SAFE post-money valuation cap (default 0)
  --option-pool-pct <0..0.4>      Optional employee option pool % (e.g. 0.1 for 10%)
  --wacc <0.01..0.6>              Discount rate (WACC) for 5-yr DCF valuation (default 0.15)
  --exit-multiple <0..50>         Year-5 cashflow exit multiple for terminal value (default 4)
  --weather-sensitivity <level>   none | low | moderate | high (weather downturn check)
  --viral-k <0..0.95>             Viral coefficient K-factor lowering blended CAC via referrals (default 0)
  --price-elasticity <0..5>       Demand sensitivity to price hikes (default 0.8; flags >=1.8)
  --habit-frequency <freq>        daily | weekly | monthly | one_off (Hooked retention check)
  --payable-days <0..180>         Supplier credit DPO days reducing cash-conversion cycle (default 0)
  --top-customer-pct <0..100>     % of revenue tied to #1 buyer (flags concentration >=40%)
  --single-supplier-risk [bool]   true if reliant on 1 vendor/API with no backup
  --tiers <json>                  JSON array of {price, directCost, share} bundles summing to 1.0
  --self-test                     Run built-in verification test
  --help                        Show this help`);
}

const entryPath = typeof process !== "undefined" ? process.argv?.[1] : undefined;
const isMain =
  Boolean(entryPath) &&
  (import.meta.url === `file:///${entryPath.replace(/\\/g, "/")}` ||
    entryPath.endsWith("viability_math.mjs"));

if (isMain) {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}\n`);
    printHelp();
    process.exit(1);
  }
  if (args.help) {
    printHelp();
    process.exit(0);
  }
  if (args["self-test"]) {
    runSelfTest();
    process.exit(0);
  }
  try {
    const result = evaluateViability({
      price: args.price,
      discountRate: args["discount-rate"] ?? 0,
      takeRate: args["take-rate"] ?? 1,
      platformFee: args["platform-fee"] ?? 0,
      refundRate: args["refund-rate"] ?? 0,
      directCost: args["direct-cost"] ?? 0,
      fixedMonthly: args["fixed-monthly"] ?? 0,
      cac: args.cac ?? 0,
      organicShare: args["organic-share"] ?? 0,
      monthlyChurn: args["monthly-churn"] ?? 0,
      repeat: args.repeat ?? 1,
      capital: args.capital ?? 0,
      loanAmount: args["loan-amount"] ?? 0,
      loanApr: args["loan-apr"] ?? 0,
      loanTermMonths: args["loan-term-months"] ?? 36,
      upfrontCapex: args["upfront-capex"] ?? 0,
      targetMonthlyUnits: args["target-monthly-units"] ?? 0,
      ownerDraw: args["owner-draw"] ?? 0,
      inventoryMonths: args["inventory-months"] ?? 0,
      proofLevel: args["proof-level"] ?? "guessed",
      archetype: args.archetype ?? "general",
      receivableDays: args["receivable-days"] ?? 0,
      seasonality: args.seasonality ?? "flat",
      annualFixedInflation: args["annual-fixed-inflation"] ?? 0,
      prelaunchMonths: args["prelaunch-months"] ?? 0,
      taxRate: args["tax-rate"] ?? 0,
      maxMonthlyCapacity: args["max-monthly-capacity"] ?? 0,
      staffStepUnits: args["staff-step-units"] ?? 0,
      staffStepCost: args["staff-step-cost"] ?? 0,
      gatewayFee: args["gateway-fee"] ?? 0,
      badDebtRate: args["bad-debt-rate"] ?? 0,
      founderHoursPerWeek: args["founder-hours-per-week"] ?? 0,
      monthlyLabor: args["monthly-labor"] ?? 0,
      region: args.region ?? "us_canada",
      householdExpenses: args["household-expenses"] ?? 0,
      otherMonthlyIncome: args["other-monthly-income"] ?? 0,
      personalEmi: args["personal-emi"] ?? 0,
      emergencySavings: args["emergency-savings"] ?? 0,
      creditScore: args["credit-score"] ?? null,
      pledgingProperty: args["pledging-property"] ?? false,
      cofounders: args.cofounders ?? 1,
      cofounderEqualSplit: args["cofounder-equal-split"] ?? false,
      cofounderVesting: args["cofounder-vesting"] ?? false,
      raiseAmount: args["raise-amount"] ?? 0,
      valuationCap: args["valuation-cap"] ?? 0,
      optionPoolPct: args["option-pool-pct"] ?? 0,
      wacc: args.wacc ?? 0.15,
      exitMultiple: args["exit-multiple"] ?? 4,
      weatherSensitivity: args["weather-sensitivity"] ?? "none",
      viralK: args["viral-k"] ?? 0,
      priceElasticity: args["price-elasticity"] ?? 0.8,
      habitFrequency: args["habit-frequency"] ?? "monthly",
      payableDays: args["payable-days"] ?? 0,
      topCustomerPct: args["top-customer-pct"] ?? 0,
      singleSupplierRisk: args["single-supplier-risk"] ?? false,
      useInflationYear3Stress: args["year3-macro-stress"] ?? args["use-inflation-year3-stress"] ?? false,
      currency: args.currency || undefined,
      strategyPitch: args["strategy-pitch"] ?? "",
      tiers: args.tiers ?? null,
    });
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error(`Error: ${err.message}\n`);
    printHelp();
    process.exit(1);
  }
}
