#!/usr/bin/env node
/**
 * Iconic business-leader strategy backtester & advertising tactic matcher.
 * Tests whether famous operator playbooks (Tata, Ambani, Adani, Zoho, Costco, Bezos, Spanx)
 * survive or fail on a given business's unit economics over 5 years, builds a custom
 * profitable turnaround strategy, and recommends CAC-matched ad tactics.
 *
 * Usage:
 *   node scripts/strategy_backtest.mjs --archetype local --price 180 --direct-cost 65 --fixed-monthly 140000 --cac 90 --organic-share 0.4 --repeat 4 --capital 600000 --upfront-capex 750000 --target-monthly-units 1600
 *   node scripts/strategy_backtest.mjs --json
 */
import { evaluateViability } from "./viability_math.mjs";

const clamp01 = (n) => Math.min(0.95, Math.max(0, n));

export const TYCOON_PLAYBOOKS = [
  {
    id: "tata-trust-ecosystem",
    leader: "Ratan Tata (Tata Group)",
    name: "Trust-First Brand + Bundle Cross-Sell",
    transform: (inp) => ({
      ...inp,
      discountRate: 0,
      price: (inp.price ?? 50) * 1.15,
      repeat: inp.monthlyChurn > 0 ? inp.repeat : Math.max(1, (inp.repeat ?? 1) * 1.3),
      monthlyChurn: inp.monthlyChurn > 0 ? clamp01(inp.monthlyChurn * 0.8) : 0,
      organicShare: Math.min(0.65, (inp.organicShare ?? 0) + 0.2),
    }),
  },
  {
    id: "ambani-blitz",
    leader: "Mukesh Ambani (Reliance / Jio)",
    name: "Aggressive Discount + Ad Scale Blitz",
    transform: (inp) => ({
      ...inp,
      discountRate: Math.min(0.5, (inp.discountRate ?? 0) + 0.25),
      cac: (inp.cac ?? 0) * 1.4,
      targetMonthlyUnits: Math.max(10, Math.round((inp.targetMonthlyUnits ?? 100) * 1.6)),
    }),
  },
  {
    id: "adani-infra-debt",
    leader: "Gautam Adani (Adani Group)",
    name: "Debt-Leveraged Capacity Expansion",
    transform: (inp) => ({
      ...inp,
      loanAmount: (inp.loanAmount ?? 0) + Math.max(inp.upfrontCapex ?? 0, (inp.fixedMonthly ?? 1000) * 6),
      loanApr: inp.loanApr > 0 ? inp.loanApr : 12,
      loanTermMonths: inp.loanTermMonths ?? 36,
      fixedMonthly: (inp.fixedMonthly ?? 0) * 1.2,
      targetMonthlyUnits: Math.max(10, Math.round((inp.targetMonthlyUnits ?? 100) * 1.35)),
    }),
  },
  {
    id: "zoho-lean-bootstrap",
    leader: "Sridhar Vembu (Zoho)",
    name: "Zero-Debt Lean Overhead Bootstrapping",
    transform: (inp) => ({
      ...inp,
      loanAmount: 0,
      fixedMonthly: (inp.fixedMonthly ?? 0) * 0.7,
      upfrontCapex: (inp.upfrontCapex ?? 0) * 0.65,
      organicShare: Math.min(0.75, (inp.organicShare ?? 0) + 0.25),
    }),
  },
  {
    id: "costco-membership",
    leader: "Jim Sinegal (Costco)",
    name: "Membership / Retainer Retention Loop",
    transform: (inp) => ({
      ...inp,
      price: (inp.price ?? 50) * 0.92,
      repeat: inp.monthlyChurn > 0 ? inp.repeat : Math.max(1, (inp.repeat ?? 1) * 1.6),
      monthlyChurn: inp.monthlyChurn > 0 ? clamp01(inp.monthlyChurn * 0.7) : 0,
      organicShare: Math.min(0.7, (inp.organicShare ?? 0) + 0.25),
    }),
  },
  {
    id: "bezos-reinvest-flywheel",
    leader: "Jeff Bezos (Amazon)",
    name: "Delivery & Retention Reinvestment Flywheel",
    transform: (inp) => ({
      ...inp,
      directCost: (inp.directCost ?? 0) * 1.05,
      repeat: inp.monthlyChurn > 0 ? inp.repeat : Math.max(1, (inp.repeat ?? 1) * 1.5),
      monthlyChurn: inp.monthlyChurn > 0 ? clamp01(inp.monthlyChurn * 0.75) : 0,
      cac: (inp.cac ?? 0) * 1.1,
      targetMonthlyUnits: Math.max(10, Math.round((inp.targetMonthlyUnits ?? 100) * 1.25)),
    }),
  },
  {
    id: "spanx-guerilla-pr",
    leader: "Sara Blakely (Spanx)",
    name: "Zero-Ad Direct Demo & Full-Margin Launch",
    transform: (inp) => ({
      ...inp,
      price: (inp.price ?? 50) * 1.05,
      cac: (inp.cac ?? 0) * 0.35,
      organicShare: Math.min(0.85, (inp.organicShare ?? 0) + 0.35),
      upfrontCapex: (inp.upfrontCapex ?? 0) * 0.6,
      targetMonthlyUnits: Math.max(5, Math.round((inp.targetMonthlyUnits ?? 100) * 0.85)),
    }),
  },
  {
    id: "blue-ocean-errc",
    leader: "Blue Ocean (ERRC Value Innovation)",
    name: "Eliminate App/Middleman Bloat & Raise Unique Offer Value",
    transform: (inp) => ({
      ...inp,
      price: (inp.price ?? 50) * 1.18,
      directCost: (inp.directCost ?? 0) * 0.88,
      platformFee: (inp.platformFee ?? 0) * 0.4,
      discountRate: 0,
      organicShare: Math.min(0.7, (inp.organicShare ?? 0) + 0.25),
      repeat: inp.monthlyChurn > 0 ? inp.repeat : Math.max(1, (inp.repeat ?? 1) * 1.35),
      monthlyChurn: inp.monthlyChurn > 0 ? clamp01(inp.monthlyChurn * 0.78) : 0,
    }),
  },
  {
    id: "counter-positioning-moat",
    leader: "7 Powers (Counter-Positioning)",
    name: "Asset-Light Direct Model Big Rivals Won't Copy",
    transform: (inp) => ({
      ...inp,
      loanAmount: 0,
      fixedMonthly: (inp.fixedMonthly ?? 0) * 0.65,
      upfrontCapex: (inp.upfrontCapex ?? 0) * 0.5,
      platformFee: (inp.platformFee ?? 0) * 0.5,
      organicShare: Math.min(0.75, (inp.organicShare ?? 0) + 0.2),
      repeat: inp.monthlyChurn > 0 ? inp.repeat : Math.max(1, (inp.repeat ?? 1) * 1.25),
      monthlyChurn: inp.monthlyChurn > 0 ? clamp01(inp.monthlyChurn * 0.82) : 0,
    }),
  },
];

const BAD_STRATEGY_FLUFF = [
  "synergy",
  "world-class",
  "best quality",
  "best service",
  "best customer service",
  "disrupt",
  "revolutionize",
  "10x",
  "market leader",
  "be #1",
  "go viral",
  "everyone will buy",
];

const ERRC_BY_ARCHETYPE = {
  local: {
    eliminate: ["High-rent main-road showrooms", "Dependency on 25-30% commission delivery apps for repeat buyers"],
    reduce: ["Bloated 40-item menus / idle slow-hour staffing", "Upfront interior decor over-spending"],
    raise: ["Hygiene/quality photo proof & fast <15-min turnaround", "B2B office/apartment recurring bulk orders"],
    create: ["Weekly/monthly direct WhatsApp VIP subscription or neighborhood combo pass"],
  },
  d2c: {
    eliminate: ["Discount-hunting single-unit promo ads", "Unverified Cash-on-Delivery orders in high-RTO corridors"],
    reduce: ["Heavy parcel shipping weight (use concentrates/bundles)", "Fragile SKU sprawl"],
    raise: ["Bundle AOV ($40+ / ₹1,500+ equivalent) & unboxing/before-after proof", "Prepaid order perks"],
    create: ["Consumable auto-replenishment club + bonus starter ritual guide (Grand Slam Offer)"],
  },
  saas: {
    eliminate: ["Unbounded free AI token tiers", "Manual enterprise sales reps for low-ticket <$49/mo plans"],
    reduce: ["Time-to-first-value (deliver Day-1 win in <10 minutes)", "Complex setup friction"],
    raise: ["Compliance/ROI proof & workflow lock-in integrations", "Annual/quarterly upfront billing"],
    create: ["AI-automated done-for-you agentic workflow + audit trail rivals lack"],
  },
  agency: {
    eliminate: ["One-off custom projects with unpaid revisions", "30-60 day post-delivery invoicing"],
    reduce: ["Founder manual delivery hours via SOPs & AI automation", "Unfocused broad client targeting"],
    raise: ["Upfront 50-100% retainer billing & measurable ROI reporting", "Conditional outcome guarantee"],
    create: ["Productized monthly compliance/growth AMC retainer with proprietary templates"],
  },
  marketplace: {
    eliminate: ["Multi-city Day-1 blitzscaling & paid subsidies before liquidity", "Manual off-platform phone leaks"],
    reduce: ["Onboarding friction for the supply side", "Dispute/payout lag"],
    raise: ["Escrow trust, verified provider ratings & scheduling convenience", "Repeat buyer lock-in"],
    create: ["Bundled insurance/guarantee + SaaS workflow tools so suppliers stay on-platform"],
  },
  content: {
    eliminate: ["Chasing low-CPM vanity views without a buyer funnel", "Single-platform algorithm reliance"],
    reduce: ["Production cost per episode via repeatable formats"],
    raise: ["Owned email/WhatsApp subscriber capture & B2B sponsor ROI proof", "High-ticket cohort/template offers"],
    create: ["Paid practitioner community + AI/template toolkit solving an urgent career/business pain"],
  },
  general: {
    eliminate: ["Competing purely on lowest price without a structural cost edge"],
    reduce: ["Fixed rent/overhead commitments before validating 15+ paying buyers"],
    raise: ["Guarantee confidence, speed to first result & repeat purchase frequency"],
    create: ["Bundled value stack + direct customer list so no middleman owns your buyers"],
  },
};

export function evaluateStrategyArchitecture(input, baselineRes) {
  const archetype = String(input.archetype ?? "general").toLowerCase();
  const pitch = String(input.strategyPitch ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, 500);
  const m = baselineRes.metrics;
  const s = baselineRes.scenarios.stressCase;

  // 1. Rumelt: Good Strategy / Bad Strategy (Fluff Detector + 3-Part Kernel)
  const lowerPitch = pitch.toLowerCase();
  const fluffHits = BAD_STRATEGY_FLUFF.filter((kw) => lowerPitch.includes(kw));
  const badStrategyFlags = [];
  if (fluffHits.length > 0) {
    badStrategyFlags.push(`FLUFF_OR_GOAL_AS_STRATEGY: Contains vague phrases (${fluffHits.join(", ")}) instead of concrete how-to mechanics.`);
  }
  if (m.contributionMargin <= 0) {
    badStrategyFlags.push("IGNORES_ECONOMIC_OBSTACLE: Strategy ignores negative unit contribution margin.");
  }
  if (m.ltvToCac !== null && m.ltvToCac < 2 && (input.cac ?? 0) > 0) {
    badStrategyFlags.push("INCOHERENT_CHANNEL_ECONOMICS: Paid acquisition cost breaks unit LTV:CAC (<2.0x).");
  }

  let primaryObstacle = "Proving consistent repeat demand under real-world cost & rival pressure";
  if (m.contributionMargin <= 0) primaryObstacle = "Negative profit per sale (price too low or direct cost/fees too high)";
  else if (m.ltvToCac !== null && m.ltvToCac < 3) primaryObstacle = `Paid CAC (${m.blendedCac}) is too expensive relative to lifetime profit (${m.ltv})`;
  else if ((input.loanAmount ?? 0) > 0 && s.dscrAtTarget !== null && s.dscrAtTarget < 1.25) primaryObstacle = "Debt EMI burden breaks safety under stress";
  else if (baselineRes.guardrails.fatalDealBreakers.length > 0) primaryObstacle = baselineRes.guardrails.fatalDealBreakers[0];

  const rumeltKernel = {
    badStrategyFlags,
    passesKernel: badStrategyFlags.length === 0,
    diagnosis: primaryObstacle,
    guidingPolicy:
      m.contributionMarginPct >= 60
        ? "Protect high gross margin via narrow high-urgency buyer focus + organic/low-CAC trust loops."
        : "Escape commodity price wars by bundling/raising AOV, cutting middleman fees, and keeping fixed overhead lean.",
    coherentActions: [
      baselineRes.recommendations.fixMyBusiness.actions[0],
      baselineRes.recommendations.stopLossRule.summary,
    ],
  };

  // 2. Playing to Win (Lafley & Martin 5-Question Cascade)
  const stuckInMiddle =
    m.contributionMarginPct < 35 &&
    (input.organicShare ?? 0) < 0.3 &&
    (m.ltvToCac === null || m.ltvToCac < 3);
  const playingToWin = {
    winningAspiration: "Achieve >=15% pre-tax profit (Crabtree Great tier) and 5-year cash survival under stress.",
    whereToPlay: `${archetype.toUpperCase()} micro-niche in one dense city/segment first—avoid serving 'everyone everywhere'.`,
    howToWin:
      m.contributionMarginPct >= 50
        ? "Differentiation / High-Value Offer (strong margin + trust/speed/guarantee)"
        : (input.organicShare ?? 0) >= 0.45 && (input.fixedMonthly ?? 0) > 0
          ? "Structural Low-Cost Advantage (lean overhead + high organic share)"
          : "STUCK_IN_THE_MIDDLE (neither true low-cost leader nor high-margin differentiated offer)",
    stuckInMiddle,
    requiredCapabilities:
      archetype === "saas"
        ? "Fast onboarding, low-churn workflow retention, and SEO/AEO + direct distribution"
        : archetype === "local"
          ? "Tight neighborhood route/footfall density, consistent daily ops, and Day-1 permit compliance"
          : "Bundle offer engineering, repeatable low-CAC acquisition, and strict cash/working-capital discipline",
    managementSystems: "Profit First 10th/25th 5-account split + weekly LER & LTV:CAC tracking.",
  };

  // 3. Hamilton Helmer: 7 Powers (Moat & Copycat Resistance)
  const rawMoats = Array.isArray(input.moats) ? input.moats.slice(0, 20) : [];
  const explicitMoats = new Set(rawMoats.map((x) => String(x).toLowerCase()));
  const powers = {
    scaleEconomies: explicitMoats.has("scale") || ((input.targetMonthlyUnits ?? 0) >= 1000 && m.contributionMarginPct >= 55),
    networkEconomies: explicitMoats.has("network") || (archetype === "marketplace" && (input.repeat ?? 1) >= 4),
    counterPositioning: explicitMoats.has("counter_positioning") || (archetype !== "local" && (input.fixedMonthly ?? 0) <= (input.capital ?? 0) * 0.15 && m.contributionMarginPct >= 60),
    switchingCosts: explicitMoats.has("switching_costs") || (input.monthlyChurn > 0 && input.monthlyChurn <= 0.06),
    branding: explicitMoats.has("branding") || ((input.organicShare ?? 0) >= 0.45 && (input.discountRate ?? 0) === 0),
    corneredResource: explicitMoats.has("cornered_resource"),
    processPower: explicitMoats.has("process_power") || ((baselineRes.simpleNumbers?.laborEfficiencyRatio ?? 0) >= 3.0),
  };
  const activePowers = Object.entries(powers).filter(([, v]) => v).map(([k]) => k);
  const missingPowers = Object.entries(powers).filter(([, v]) => !v).map(([k]) => k);
  const sevenPowers = {
    powersCount: activePowers.length,
    activePowers,
    missingPowers,
    copycatRisk:
      activePowers.length >= 2
        ? "DEFENSIBLE (2+ Powers protect margins over 3-5 years)"
        : activePowers.length === 1
          ? "MODERATE (1 Power — build a 2nd power like Switching Costs or Branding)"
          : "HIGH_COPYCAT_RISK (0 of 7 Powers — neighbors/rivals can copy and squeeze profits by Year 2)",
  };

  // 4. Blue Ocean Strategy (Kim & Mauborgne ERRC Grid)
  const errc = ERRC_BY_ARCHETYPE[archetype] ?? ERRC_BY_ARCHETYPE.general;
  const blueOceanErrc = {
    oceanState:
      activePowers.length === 0 || (input.discountRate ?? 0) > 0.1 || stuckInMiddle
        ? "RED_OCEAN_RISK (Competing head-on on price/same features — apply ERRC pivot below)"
        : "BLUE_OCEAN_ALIGNED (Differentiated value + margin headroom)",
    ...errc,
  };

  // 5. Future-Proof 2029+ Readiness (AI Commoditization, AEO Discovery & Automation LER)
  const futureProof2029 = {
    aiCommoditizationRisk:
      archetype === "saas" || archetype === "content"
        ? "HIGH if thin wrapper/generic info — must own proprietary workflow data, compliance integrations, or real-world community."
        : "LOW-TO-MEDIUM — physical delivery, local trust, and regulated execution stay defensible if paired with AI automation.",
    discoveryShift2029:
      "Optimize for BOTH AI Answer Engines (AEO: structured pricing, verified local reviews, schema/comparisons) AND owned lists (WhatsApp/email) so zero-click AI search never cuts you off.",
    aiAutomationLeverage:
      "Use AI agents/automation for support, bookkeeping, content, and SOP QA to keep Labor Efficiency Ratio (LER) >= 2.5x without bloated payroll.",
  };

  return {
    rumeltKernel,
    playingToWin,
    sevenPowers,
    blueOceanErrc,
    futureProof2029,
  };
}

export function matchAdvertisingTactics(res) {
  const maxCac = res.metrics.maxAllowableCacFor3xLtv ?? 0;
  const archetype = res.inputs.archetype ?? "general";
  const adCap = res.capitalAllocation?.recommendedMonthlyAdBudgetCap ?? 0;
  const platformFee = res.inputs.platformFee ?? 0;

  let tier;
  let primaryAdTactics;
  let avoidChannels;

  if (maxCac < 10) {
    tier = "MICRO (<10)";
    primaryAdTactics = [
      "QR/WhatsApp Direct Re-Order Flyers in every bag/package (shifts repeat buyers to 0% fee)",
      "Google Business Profile + local review SEO + hyper-local community/office tasting drops",
      "Post-purchase referral reward (credit unlocked only after friend's paid order)",
    ];
    avoidChannels = [
      "Cold Meta/TikTok/Google broad paid ads (CPCs/CPMs will destroy contribution margin)",
      "Flat-fee influencer sponsorships without guaranteed sales tracking",
    ];
  } else if (maxCac < 40) {
    tier = "LOW_MID (10-40)";
    primaryAdTactics = [
      "Short-form Reels/TikTok UGC ads (3s pain hook -> demo -> multi-unit bundle offer)",
      "Micro-creator affiliate seeding (free product + 15%-20% commission per tracked sale)",
      "Warm retargeting (cart-abandoners + video viewers) paired with WhatsApp/email capture",
    ];
    avoidChannels = [
      "Cold outbound SDR sales teams (human cost exceeds LTV)",
      "Advertising single low-ticket items without an upsell bundle",
    ];
  } else if (maxCac < 150) {
    tier = "MEDIUM (40-150)";
    primaryAdTactics = [
      "High-intent Google Search exact-match ads with strict negative-keyword pruning",
      "Free calculator/audit lead magnet -> automated email/WhatsApp conversion sequence",
      "2-5 km geo-fenced Meta ads (for local/service) or niche community sponsorships",
    ];
    avoidChannels = [
      "Broad awareness display/brand ads with no direct attribution",
    ];
  } else {
    tier = "HIGH_TICKET (150+)";
    primaryAdTactics = [
      "Targeted LinkedIn + cold email outbound (3-line trigger-based pitch + free 10-min audit)",
      "Bottom-of-funnel competitor-alternative SEO & G2/Capterra category capture",
      "B2B channel partnerships / co-marketing with complementary agencies or software",
    ];
    avoidChannels = [
      "Untargeted consumer viral ads that attract non-buying traffic",
    ];
  }

  const profitOptimizationLevers = [...res.recommendations.fixMyBusiness.actions];
  if (platformFee >= 0.15) {
    profitOptimizationLevers.push(
      `Shift >=25% of repeat customers from third-party apps (${Math.round(platformFee * 100)}% fee) to owned WhatsApp/web ordering.`
    );
  }
  if (archetype === "local") {
    profitOptimizationLevers.push(
      "Lock in 2-3 recurring B2B/office bulk orders to smooth weekday off-peak capacity."
    );
  }

  return {
    cacTier: tier,
    maxAllowableCacFor3xLtv: maxCac,
    recommendedMonthlyAdBudgetCap: adCap,
    stopLossRule: `Pause any campaign that spends ${Math.round(maxCac * 1.5 * 100) / 100} without 1 converting customer.`,
    primaryAdTactics,
    avoidChannels,
    profitOptimizationLevers,
  };
}

export function backtestStrategies(baseInput) {
  const baseline = evaluateViability(baseInput);
  const solver = baseline.recommendations.fixMyBusiness;

  // Custom AI-engineered strategy tuned to the business's exact constraints
  const customInput = {
    ...baseInput,
    price: solver.targetPriceForGo > (baseInput.price ?? 0)
      ? solver.targetPriceForGo
      : baseInput.price,
    discountRate: 0,
    platformFee: (baseInput.platformFee ?? 0) * 0.65,
    organicShare: Math.min(0.65, (baseInput.organicShare ?? 0) + 0.2),
    upfrontCapex: (baseInput.upfrontCapex ?? 0) * 0.75,
    repeat: baseInput.monthlyChurn > 0 ? baseInput.repeat : Math.max(1, (baseInput.repeat ?? 1) * 1.2),
  };

  // Test if existing loan breaks Stress DSCR; if so, custom strategy drops debt & starts leaner on capex
  let customRes = evaluateViability(customInput);
  if (
    (customInput.loanAmount ?? 0) > 0 &&
    customRes.scenarios.stressCase.dscrAtTarget !== null &&
    customRes.scenarios.stressCase.dscrAtTarget < 1.25
  ) {
    const leanCapex =
      (customInput.capital ?? 0) > 0
        ? Math.min(customInput.upfrontCapex ?? 0, customInput.capital * 0.35)
        : 0;
    customRes = evaluateViability({
      ...customInput,
      loanAmount: 0,
      upfrontCapex: leanCapex,
    });
  }

  const strategies = [
    {
      id: "baseline",
      leader: "Current Plan",
      name: "User's Proposed Strategy (As-Is)",
      res: baseline,
    },
    ...TYCOON_PLAYBOOKS.map((pb) => ({
      id: pb.id,
      leader: pb.leader,
      name: pb.name,
      res: evaluateViability(pb.transform(baseInput)),
    })),
    {
      id: "custom-turnaround",
      leader: "Custom Profitable Blueprint",
      name: "Unit-Economics-Tuned Turnaround Strategy",
      res: customRes,
    },
  ];

  const ranked = strategies.map(({ id, leader, name, res }) => {
    const s5 = res.sustainability5Years;
    const baseYears = s5 ? s5.baseCase.yearsSurvived : null;
    const stressYears = s5 ? s5.stressCase.yearsSurvived : null;
    const yr5Cash = s5 ? s5.baseCase.yearSnapshots[4].endingCash : null;
    const verdict = res.guardrails.recommendedDirectiveCap;
    const works = verdict === "GO_ELIGIBLE" && (stressYears === null || stressYears >= 5);

    return {
      id,
      leader,
      name,
      directiveCap: verdict,
      works,
      ltvToCac: res.metrics.ltvToCac,
      dscrBase: res.metrics.dscrAtTarget,
      baseYearsSurvived: baseYears,
      stressYearsSurvived: stressYears,
      year5EndingCash: yr5Cash,
      fatalDealBreakers: res.guardrails.fatalDealBreakers,
    };
  });

  // Sort best-performing profitable strategies first
  ranked.sort((a, b) => {
    const score = (x) =>
      (x.directiveCap === "GO_ELIGIBLE" ? 2000 : x.directiveCap === "PIVOT" ? 1000 : 0) +
      (x.stressYearsSurvived ?? 0) * 100;
    const diff = score(b) - score(a);
    if (diff !== 0) return diff;
    return (b.year5EndingCash ?? -Infinity) - (a.year5EndingCash ?? -Infinity);
  });

  const strategyArchitecture = evaluateStrategyArchitecture(baseInput, baseline);
  const fiftyBooksInsights = evaluateFiftyBooksInsights(baseInput, baseline, baseInput.focusCategory || "auto");

  return {
    baselineDirective: baseline.guardrails.recommendedDirectiveCap,
    bestStrategy: ranked[0],
    rankedStrategies: ranked,
    strategyArchitecture,
    fiftyBooksInsights,
    advertisingPlan: matchAdvertisingTactics(
      customRes.guardrails.recommendedDirectiveCap === "GO_ELIGIBLE" ? customRes : baseline
    ),
  };
}

export function evaluateFiftyBooksInsights(baseInput, baseline, focusCategory = "auto") {
  const m = baseline?.metrics || {};
  const vc = baseline?.vcEfficiencyMetrics || {};
  const ref = baseline?.referenceClassAndEv || {};
  const hoursPerMonth = Math.max(1, (baseInput.founderHoursPerWeek || 45) * 4.33);
  const netForFounder = (m.monthlyNetAtTarget ?? 0) + (baseInput.ownerDraw ?? 0);
  const hourlyLifeEnergyRate = Math.round((netForFounder / hoursPerMonth) * 100) / 100;

  let bottleneck = "strategy";
  if ((m.contributionMargin ?? 0) <= 0 || (vc.burnMultiple ?? 0) > 2 || (baseline?.scenarios?.stressCase?.monthlyNetAtTarget ?? 0) < 0) {
    bottleneck = "profit";
  } else if ((baseInput.proofLevel || "guessed") === "guessed" || (m.ltvToCac ?? 99) < 3) {
    bottleneck = "sales";
  } else if ((baseline?.warnings?.length ?? 0) > 0 || (baseInput.founderHoursPerWeek ?? 0) > 55) {
    bottleneck = "startups";
  }

  const tracks = {
    profit: ["Profit First (Michalowicz)", "Simple Numbers (Crabtree)", "Financial Intelligence (Berman & Knight)"],
    sales: ["The Mom Test (Fitzpatrick)", "$100M Offers (Hormozi)", "Building a StoryBrand (Miller)"],
    strategy: ["Good Strategy Bad Strategy (Rumelt)", "7 Powers (Helmer)", "Blue Ocean Strategy (Kim & Mauborgne)"],
    startups: ["The Lean Startup (Ries)", "The E-Myth Revisited (Gerber)", "Thinking, Fast and Slow (Kahneman)"],
  };

  const selectedTrackKey =
    focusCategory && focusCategory !== "auto" && Object.hasOwn(tracks, focusCategory)
      ? focusCategory
      : bottleneck;

  return {
    totalCanonicalBooksApplied: 50,
    detectedBottleneck: bottleneck,
    selectedCategory: selectedTrackKey,
    recommended3BookTrack: tracks[selectedTrackKey],
    diagnosticHighlights: {
      marginOfSafetyGraham: (baseline?.scenarios?.stressCase?.monthlyNetAtTarget ?? 0) >= 0 ? "PASS" : "THIN_SAFETY_MARGIN",
      outsideViewKahneman: ref.insideViewOptimismGap ? "INSIDE_VIEW_BIAS_FLAGGED" : "ALIGNED_WITH_BASE_RATE",
      realHourlyLifeEnergyRobin: hourlyLifeEnergyRate,
      leverageAndMoatThielHelmer: (baseInput.moats?.length ?? 0) > 0 ? "DIFFERENTIATED" : "COMMODITY_RISK",
      profitVsCashBermanKnight: (baseline?.debtAndWorkingCapital?.cashConversionCycleDays ?? 0) >= 45 ? "WORKING_CAPITAL_TRAP" : "CLEAN_CASH_CYCLE",
    },
  };
}

const DEFAULT_DEMO = {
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
};

const entryPath = typeof process !== "undefined" ? process.argv?.[1] : undefined;
const isMain =
  Boolean(entryPath) &&
  (import.meta.url === `file:///${entryPath.replace(/\\/g, "/")}` ||
    entryPath.endsWith("strategy_backtest.mjs"));

if (isMain) {
  const args = process.argv.slice(2);
  const map = {
    "--archetype": "archetype",
    "--price": "price",
    "--direct-cost": "directCost",
    "--fixed-monthly": "fixedMonthly",
    "--owner-draw": "ownerDraw",
    "--cac": "cac",
    "--organic-share": "organicShare",
    "--repeat": "repeat",
    "--monthly-churn": "monthlyChurn",
    "--capital": "capital",
    "--loan-amount": "loanAmount",
    "--loan-apr": "loanApr",
    "--loan-term-months": "loanTermMonths",
    "--upfront-capex": "upfrontCapex",
    "--target-monthly-units": "targetMonthlyUnits",
    "--platform-fee": "platformFee",
    "--refund-rate": "refundRate",
    "--gateway-fee": "gatewayFee",
    "--tax-rate": "taxRate",
    "--prelaunch-months": "prelaunchMonths",
    "--max-monthly-capacity": "maxMonthlyCapacity",
    "--inventory-months": "inventoryMonths",
    "--receivable-days": "receivableDays",
    "--proof-level": "proofLevel",
    "--strategy-pitch": "strategyPitch",
    "--focus-category": "focusCategory",
  };

  if (args.includes("--help") || args.includes("-h")) {
    console.log(`strategy_backtest CLI — 5-year strategy & moat simulator

Usage:
  node scripts/strategy_backtest.mjs [options]
  node scripts/strategy_backtest.mjs              # runs built-in sample scenario

Options:
  --help, -h                  Show this help message
  --json                      Output full JSON report instead of summary table
  ${Object.keys(map).join(", ")}
`);
    process.exit(0);
  }

  const hasBusinessFlags = args.some((a) => a.startsWith("--") && a !== "--json");
  const input = hasBusinessFlags ? { archetype: "general" } : { ...DEFAULT_DEMO };

  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i];
    if (flag === "--json") {
      i -= 1;
      continue;
    }
    const val = args[i + 1];
    if (!val) continue;
    const key = map[flag];
    if (key) {
      input[key] =
        key === "archetype" || key === "proofLevel" || key === "strategyPitch" || key === "focusCategory"
          ? val
          : Number(val);
    }
  }

  const out = backtestStrategies(input);
  if (args.includes("--json")) {
    console.log(JSON.stringify(out, null, 2));
  } else {
    console.table(
      out.rankedStrategies.map((r) => ({
        leader: r.leader,
        strategy: r.name,
        verdict: r.directiveCap,
        works: r.works,
        baseYrs: r.baseYearsSurvived,
        stressYrs: r.stressYearsSurvived,
        yr5Cash: r.year5EndingCash,
      }))
    );
    console.log("\nAdvertising & Profit Plan:", JSON.stringify(out.advertisingPlan, null, 2));
  }
}
