#!/usr/bin/env node
/**
 * 0-100 Copy/Offer Grader, SEO/AEO/GEO Readiness, Marketing Path Recommender,
 * 18-Hook Generator & Product Marketing Context Builder.
 * Inspired by coreyhaines31/marketingskills, Yuzzyuk/marketing-os, and dgtldept/claude-marketing.
 *
 * Usage:
 *   node scripts/marketing_audit.mjs --archetype saas --max-cac 120 --headline "Cut COI Compliance Admin 80% in 7 Days" --guarantee "Free for 60 days if not compliant" --has-schema
 */
import { pathToFileURL } from "node:url";

const CHANNEL_PATHS = {
  saas: {
    bestPrimary: ["High-Intent Google Search + Comparison Pages (SEO/AEO)", "LinkedIn/Cold Outbound with Free Audit Lead Magnet"],
    bestSocial: ["LinkedIn (B2B pain demos + Loom teardown)", "YouTube tutorials ranking for buyer problem queries"],
    avoidIfLowCac: "Generic Instagram/Meta awareness ads if maxAllowableCac < $40",
  },
  d2c: {
    bestPrimary: ["Short-form Video (Instagram Reels / TikTok / YouTube Shorts) showing before/after proof", "Prepaid bundle perks + WhatsApp/Email replenishment"],
    bestSocial: ["Instagram Reels & Creator UGC whitelisting", "Pinterest / YouTube product reviews (for AEO discovery)"],
    avoidIfLowCac: "Single-unit cold Meta ads if AOV is under $25 / ₹1,000",
  },
  local: {
    bestPrimary: ["Google Business Profile + Maps SEO (4.5+ stars, real photos) + Local WhatsApp B2B Tie-ups", "QR-based direct re-order card inside every parcel (0% aggregator cut)"],
    bestSocial: ["Local hyper-targeted Reels (2–5 km geo radius)", "Google Maps Q&A + WhatsApp neighborhood broadcast"],
    avoidIfLowCac: "Paying 25–35% aggregator sponsored listings on single low-margin items",
  },
  agency: {
    bestPrimary: ["Warm B2B Referrals + Case Study Cold Outreach", "LinkedIn Founder Content + Free 10-Min Audit"],
    bestSocial: ["LinkedIn daily proof posts", "X / YouTube case-study breakdowns"],
    avoidIfLowCac: "Broad Meta/Google display ads with zero niche targeting",
  },
  marketplace: {
    bestPrimary: ["Supply-side direct onboarding first in 1 neighborhood/category", "Transactional SEO/AEO pages ('Best [provider] in [city]')"],
    bestSocial: ["Local Facebook/WhatsApp/Reddit practitioner communities", "Short-form supply spotlight videos"],
    avoidIfLowCac: "City-wide demand ads before 20+ verified suppliers are active",
  },
  content: {
    bestPrimary: ["Owned Email/WhatsApp Newsletter Lead Magnet", "SEO/AEO Pillar Guides + YouTube Search"],
    bestSocial: ["YouTube + X / LinkedIn repurposed threads"],
    avoidIfLowCac: "Paid ads directly to low-CPM sponsorship pages",
  },
  general: {
    bestPrimary: ["Direct Customer Outreach + Google Business/Search", "Referral Bonus Loop"],
    bestSocial: ["Short-form proof demos + niche communities"],
    avoidIfLowCac: "Unattributed brand awareness ads",
  },
};

export function auditMarketingAndCopy({
  archetype = "general",
  maxAllowableCac = 0,
  headline = "",
  subheadline = "",
  cta = "",
  guarantee = "",
  proofText = "",
  hasSchema = false,
  targetBuyer = "target customers",
  dreamOutcome = "measurable result fast",
} = {}) {
  const fullText = `${headline} ${subheadline} ${cta} ${guarantee} ${proofText}`.trim();
  const hasNumberOrTimeframe = /\d+|%|day|week|hour|min|₹|\$/i.test(fullText);
  const hasSpecificOutcome = headline.trim().length >= 18;
  const hasUrgentCta = /start|book|reserve|get|claim|audit|order|try/i.test(cta);
  const hasRiskReversal = /refund|guarantee|free|cancel|no risk|money back/i.test(guarantee);
  const hasProof = /\d+|review|client|case|verified|pre-order|rating/i.test(proofText);
  const noAiFluff = !/synergy|revolutionize|world-class|game-changer|unlock potential|delve/i.test(fullText);

  const breakdown = {
    headlineSpecificity: hasSpecificOutcome ? 20 : 8,
    quantifiedDreamOutcome: hasNumberOrTimeframe ? 20 : 6,
    riskReversalGuarantee: hasRiskReversal ? 15 : 3,
    actionableCta: hasUrgentCta ? 15 : 5,
    socialProof: hasProof ? 15 : 4,
    seoAeoGeoReadiness: hasSchema ? 10 : 3,
    antiSlopHumanVoice: noAiFluff ? 5 : 0,
  };

  const score = Object.values(breakdown).reduce((a, b) => a + b, 0);
  const grade = score >= 80 ? "STRONG" : score >= 60 ? "NEEDS_POLISH" : "WEAK_REWRITE";

  const pathGuide = CHANNEL_PATHS[archetype] ?? CHANNEL_PATHS.general;
  const paidAdsViable = maxAllowableCac >= 25;

  const hooks18Sample = [
    `Stop losing money on [old workaround] — ${dreamOutcome} in 7 days`,
    `Why most ${targetBuyer} overpay 30%+ (and how to fix it before this Friday)`,
    `Built for ${targetBuyer}: ${dreamOutcome} — or you pay zero`,
    `Case breakdown: How 1 change cut waste and boosted margin cleanly`,
    `Before you buy [competitor], check these 3 hidden catches`,
    `Get our Day-1 checklist + starter template free before booking`,
  ];

  const jsonLdSchemaSnippet = {
    "@context": "https://schema.org",
    "@type": archetype === "local" ? "LocalBusiness" : "SoftwareApplication",
    name: headline || "Validated Offer",
    description: subheadline || dreamOutcome,
    offers: {
      "@type": "Offer",
      description: guarantee || "Clear pricing & satisfaction policy",
    },
  };

  return {
    copyAuditScore: score,
    grade,
    breakdown,
    marketingPathPlan: {
      archetype,
      maxAllowableCacFor3xLtv: maxAllowableCac,
      paidAdsSafeRightNow: paidAdsViable,
      ifNoGoodMarketingNote: paidAdsViable
        ? "Paid ads are affordable up to maxAllowableCac, but pair with SEO/AEO + direct retention so rising CPMs cannot kill profit."
        : "Paid ads are UNSAFE at your current margin — rely strictly on SEO/AEO, WhatsApp referrals, partnerships & organic proof first.",
      recommendedPaths: pathGuide.bestPrimary,
      bestSocialChannels: pathGuide.bestSocial,
      channelToAvoid: pathGuide.avoidIfLowCac,
    },
    seoAeoGeoChecklist: [
      "Include exact pricing, city/region & FAQs in visible HTML (never trapped in images/PDFs) so ChatGPT/Perplexity/Gemini answer engines cite you.",
      "Embed valid JSON-LD Schema markup (LocalBusiness / Product / SoftwareApplication + FAQPage).",
      "Put verified customer proof numbers & guarantee terms in the top hero fold.",
    ],
    productMarketingContext: {
      archetype,
      targetBuyer,
      dreamOutcome,
      primaryHookAngles: hooks18Sample,
      recommendedJsonLd: jsonLdSchemaSnippet,
    },
  };
}

const isMain =
  Boolean(process.argv[1]) &&
  (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` ||
    process.argv[1].endsWith("marketing_audit.mjs"));

if (isMain) {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    console.log(
      "Usage: node scripts/marketing_audit.mjs [--archetype saas] [--max-cac 120] [--headline <text>] [--guarantee <text>] [--cta <text>] [--has-schema]"
    );
    process.exit(0);
  }
  const get = (flag, fallback = "") => {
    const i = args.indexOf(flag);
    return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
  };
  const out = auditMarketingAndCopy({
    archetype: get("--archetype", "general"),
    maxAllowableCac: Number(get("--max-cac", "0")) || 0,
    headline: get("--headline", ""),
    subheadline: get("--subheadline", ""),
    cta: get("--cta", ""),
    guarantee: get("--guarantee", ""),
    proofText: get("--proof", ""),
    hasSchema: args.includes("--has-schema"),
    targetBuyer: get("--buyer", "target customers"),
    dreamOutcome: get("--outcome", "save time and protect cashflow"),
  });
  console.log(JSON.stringify(out, null, 2));
}
