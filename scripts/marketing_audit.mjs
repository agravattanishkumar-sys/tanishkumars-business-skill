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

export function calibrateBrandVoice(samples = []) {
  const clean = (Array.isArray(samples) ? samples : String(samples ?? "").split("|"))
    .map((s) => String(s ?? "").replace(/\s+/g, " ").trim())
    .filter(Boolean);

  if (clean.length === 0) {
    return {
      calibrated: false,
      styleProfile: "Direct, plain-spoken founder voice (provide 2-3 sample messages to customize)",
      avgWordsPerSentence: 12,
      punctuationEnergy: "calm",
      usesNumbersOrProof: true,
      bannedAiClichés: ["delve", "synergy", "revolutionize", "game-changer", "elevate", "unlock potential", "tapestry"],
    };
  }

  const joined = clean.join(" ");
  const sentences = joined.split(/[.!?]+/).map((x) => x.trim()).filter(Boolean);
  const words = joined.split(/\s+/).filter(Boolean);
  const avgWords = sentences.length > 0 ? Math.round(words.length / sentences.length) : words.length;
  const exclaims = (joined.match(/!/g) || []).length;
  const hasCasual = /\b(hey|hi|quick|honest|look|fyi|no fluff|straight)\b/i.test(joined);

  return {
    calibrated: true,
    sampleCount: clean.length,
    styleProfile: `${avgWords <= 14 ? "Short punchy sentences" : "Detailed explanatory sentences"} (${avgWords} words/sentence), ${hasCasual ? "conversational directness" : "structured professional"}, ${exclaims > 1 ? "high-energy" : "calm grounded tone"}`,
    avgWordsPerSentence: avgWords,
    punctuationEnergy: exclaims > 1 ? "energetic" : "calm",
    usesNumbersOrProof: /\d+|%|₹|\$/.test(joined),
    bannedAiClichés: ["delve", "synergy", "revolutionize", "game-changer", "elevate", "unlock potential", "tapestry"],
  };
}

export function auditMarketingAndCopy({
  archetype = "general",
  maxAllowableCac = 0,
  targetMonthlyUnits = 0,
  leadToSaleRate = 0.05,
  marketSophistication = 2,
  mechanismText = "",
  hasTracking = false,
  voiceSamples = [],
  headline = "",
  subheadline = "",
  cta = "",
  guarantee = "",
  proofText = "",
  hasSchema = false,
  targetBuyer = "target customers",
  dreamOutcome = "measurable result fast",
  reportTone = "simple",
} = {}) {
  const fullText = `${headline} ${subheadline} ${cta} ${guarantee} ${proofText} ${mechanismText}`.trim();
  const hasNumberOrTimeframe = /\d+|%|day|week|hour|min|₹|\$/i.test(fullText);
  const hasSpecificOutcome = headline.trim().length >= 18;
  const hasUrgentCta = /start|book|reserve|get|claim|audit|order|try/i.test(cta);
  const hasRiskReversal = /refund|guarantee|free|cancel|no risk|money back/i.test(guarantee);
  const hasProof = /\d+|review|client|case|verified|pre-order|rating/i.test(proofText);
  const noAiFluff = !/synergy|revolutionize|world-class|game-changer|unlock potential|delve/i.test(fullText);
  const hasMechanism = mechanismText.trim().length >= 8;
  const sophisticationPenalty = Number(marketSophistication) >= 4 && !hasMechanism ? 15 : 0;

  const breakdown = {
    headlineSpecificity: hasSpecificOutcome ? 20 : 8,
    quantifiedDreamOutcome: hasNumberOrTimeframe ? 20 : 6,
    riskReversalGuarantee: hasRiskReversal ? 15 : 3,
    actionableCta: hasUrgentCta ? 15 : 5,
    socialProof: hasProof ? 15 : 4,
    seoAeoGeoReadiness: hasSchema ? 10 : 3,
    antiSlopHumanVoice: noAiFluff ? 5 : 0,
    sophisticationMechanismPenalty: -sophisticationPenalty,
  };

  const score = Math.max(0, Object.values(breakdown).reduce((a, b) => a + b, 0));
  const grade = score >= 80 ? "STRONG" : score >= 60 ? "NEEDS_POLISH" : "WEAK_REWRITE";

  const pathGuide = CHANNEL_PATHS[archetype] ?? CHANNEL_PATHS.general;
  const paidAdsViable = maxAllowableCac >= 25;

  // $100M Leads: Lead Velocity & Rule of 100
  const safeConv = Math.min(0.8, Math.max(0.005, leadToSaleRate));
  const requiredDailyLeads =
    targetMonthlyUnits > 0 ? Math.ceil(targetMonthlyUnits / (30 * safeConv)) : null;

  const leadEngine100MLeads = {
    targetMonthlyUnits: targetMonthlyUnits || null,
    assumedLeadToSalePct: Math.round(safeConv * 1000) / 10,
    requiredDailyLeads,
    coreFourMethods: [
      "1) Warm Outreach (first 20-50 contacts via Rule of 100 — zero cash risk)",
      "2) Cold Outreach (personalized problem audit / direct voice or Loom)",
      "3) Free Content (problem-solving posts + Search/YouTube/Reels SEO)",
      paidAdsViable
        ? `4) Paid Ads (safe ONLY under maxAllowableCac=${maxAllowableCac})`
        : "4) Paid Ads BLOCKED (margin too thin — master Core 1-3 first)",
    ],
    ruleOf100Target:
      "Commit daily to 100 reachouts OR 100 mins content creation OR capped paid spend every day for 30 days before judging a channel.",
  };

  // Traction: 19-Channel Bullseye Shootout
  const tractionBullseye = {
    innerRingTop3: [...pathGuide.bestPrimary, pathGuide.bestSocial[0]],
    shootoutProtocol:
      "Run 3 cheap $50-$200 parallel micro-tests across those 3 Inner Ring channels for 7-14 days, keep ONLY the #1 cheapest CAC winner, and kill the other 2.",
  };

  // Breakthrough Advertising: Market Sophistication 1-5
  const sophLevel = Math.min(5, Math.max(1, Math.round(Number(marketSophistication) || 2)));
  const breakthroughAdvertising = {
    marketSophisticationStage: sophLevel,
    hasUniqueMechanism: hasMechanism,
    verdict:
      sophLevel >= 4 && !hasMechanism
        ? "STAGE_4_5_CLAIM_FATIGUE: Buyers have heard every promise — stop saying 'best quality' and name your Unique Mechanism + proof!"
        : sophLevel >= 4
          ? "Differentiated Unique Mechanism aligns well with a crowded Stage 4-5 market."
          : "Stage 1-3 market: clear, specific outcome + fast timeframe converts well.",
  };

  // Influence (Cialdini) & Scientific Advertising (Hopkins)
  const hasReciprocity = /free|audit|guide|bonus|sample|checklist|trial/i.test(fullText);
  const hasScarcity = /limit|slot|batch|weekly|first \d+|before/i.test(fullText);
  const cialdiniAndScientific = {
    cialdiniTriggers: {
      reciprocityFreeLeadMagnet: hasReciprocity,
      socialProofNumbers: hasProof,
      scarcityOrCapacityLimit: hasScarcity,
      authorityOrGuarantee: hasRiskReversal,
    },
    scientificAttributionPassed: Boolean(hasTracking),
    scientificAdvertisingRule: hasTracking
      ? "Tracked attribution active (UTM / coupon / call code) — evaluate campaigns weekly on ROI."
      : "WARNING (Scientific Advertising): Add unique coupon code, QR, or UTM tracking to every channel before spending money.",
  };

  // Hacking Growth: ICE Experiment Ranking (Impact * Confidence * Ease)
  const hackingGrowthIceQueue = [
    { experiment: "Rewrite headline + Named Unique Mechanism + Conditional Guarantee", impact: 9, confidence: 8, ease: 9 },
    { experiment: "Run 3-Channel Bullseye $50-$200 micro-shootout + QR direct coupon", impact: 8, confidence: 7, ease: 8 },
    { experiment: "Add Day-1 post-purchase referral incentive (raise viral K-factor)", impact: 8, confidence: 6, ease: 7 },
  ]
    .map((e) => ({ ...e, iceScore: e.impact * e.confidence * e.ease }))
    .sort((a, b) => b.iceScore - a.iceScore);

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

  const brandVoiceProfile = calibrateBrandVoice(voiceSamples);
  const tone = String(reportTone || "simple").toLowerCase();
  const calibratedOutreachTemplates =
    tone === "hinglish"
      ? {
          coldEmailOrLinkedInDm: `${targetBuyer} ke liye ek seedha sawaal: kya aap abhi bhi [purana jhanjhat] manually sambhal rahe hain?\n\nHumne ${mechanismText || "7-day quick setup"} banaya hai taaki aapko mile ${dreamOutcome}${guarantee ? ` (${guarantee})` : ""}. 5 minute ka trial dekhoge?`,
          whatsappFollowUp: `Hey! ${headline || "hamare pilot"} ke baare mein follow-up — seedha matlab: ${dreamOutcome}${proofText ? ` (${proofText})` : ""}. Kya main aapke liye ek slot hold karoon?`,
        }
      : tone === "spanish"
        ? {
            coldEmailOrLinkedInDm: `Pregunta rápida para ${targetBuyer}: ¿sigues resolviendo [dolor actual] a mano?\n\nCreamos ${mechanismText || "un piloto de 7 días"} para darte ${dreamOutcome}${guarantee ? ` (${guarantee})` : ""}. ¿Probamos 5 minutos esta semana?`,
            whatsappFollowUp: `Hola! Seguimiento corto sobre ${headline || "nuestro piloto"} — directo al grano: ${dreamOutcome}${proofText ? ` (${proofText})` : ""}. ¿Te reservo 1 lugar?`,
          }
        : {
            coldEmailOrLinkedInDm:
              brandVoiceProfile.avgWordsPerSentence <= 14
                ? `Quick question for ${targetBuyer}: are you still handling [old pain] manually?\n\nWe built ${mechanismText || "a faster 7-day setup"} so you get ${dreamOutcome}${guarantee ? ` (${guarantee})` : ""}. Worth a 5-min test?`
                : `Hi — reaching out because many ${targetBuyer} lose hours every week on [old pain]. We put together ${mechanismText || "a repeatable workflow"} focused on ${dreamOutcome}, backed by ${guarantee || "a clear satisfaction policy"}. Happy to share a quick sample if helpful.`,
            whatsappFollowUp: `Hey! Following up on ${headline || "our pilot"} — keeping it simple: ${dreamOutcome}${proofText ? ` (${proofText})` : ""}. Want me to hold 1 slot for you this week?`,
          };

  return {
    copyAuditScore: score,
    grade,
    breakdown,
    brandVoiceProfile,
    calibratedOutreachTemplates,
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
    leadEngine100MLeads,
    tractionBullseye,
    breakthroughAdvertising,
    cialdiniAndScientific,
    hackingGrowthIceQueue,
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
      "Usage: node scripts/marketing_audit.mjs [--archetype saas] [--max-cac 120] [--target-monthly-units 100] [--sophistication 1..5] [--mechanism <text>] [--voice-samples \"s1|s2\"] [--headline <text>] [--guarantee <text>] [--cta <text>] [--has-tracking] [--has-schema]"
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
    targetMonthlyUnits: Number(get("--target-monthly-units", "0")) || 0,
    leadToSaleRate: Number(get("--lead-conv", "0.05")) || 0.05,
    marketSophistication: Number(get("--sophistication", "2")) || 2,
    mechanismText: get("--mechanism", ""),
    hasTracking: args.includes("--has-tracking"),
    voiceSamples: get("--voice-samples", ""),
    headline: get("--headline", ""),
    subheadline: get("--subheadline", ""),
    cta: get("--cta", ""),
    guarantee: get("--guarantee", ""),
    proofText: get("--proof", ""),
    hasSchema: args.includes("--has-schema"),
    targetBuyer: get("--buyer", "target customers"),
    dreamOutcome: get("--outcome", "save time and protect cashflow"),
    reportTone: get("--tone", "simple"),
  });
  console.log(JSON.stringify(out, null, 2));
}
