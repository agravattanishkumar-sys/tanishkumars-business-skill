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
];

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

  return {
    baselineDirective: baseline.guardrails.recommendedDirectiveCap,
    bestStrategy: ranked[0],
    rankedStrategies: ranked,
    advertisingPlan: matchAdvertisingTactics(
      customRes.guardrails.recommendedDirectiveCap === "GO_ELIGIBLE" ? customRes : baseline
    ),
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
  const hasBusinessFlags = args.some((a) => a.startsWith("--") && a !== "--json");
  const input = hasBusinessFlags ? { archetype: "general" } : { ...DEFAULT_DEMO };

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
  };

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
      input[key] = key === "archetype" || key === "proofLevel" ? val : Number(val);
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
