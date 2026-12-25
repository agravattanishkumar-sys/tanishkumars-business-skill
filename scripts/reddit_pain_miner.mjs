#!/usr/bin/env node
/**
 * Zero-dependency Reddit pain-point, competitor complaint & failed-precedent miner.
 * Strips untrusted prompt-injection markers from scraped social posts and never sends user PII.
 *
 * Usage:
 *   node scripts/reddit_pain_miner.mjs --query "cloud kitchen swiggy commission problem" --limit 10
 *   node scripts/reddit_pain_miner.mjs --query "saas compliance" --offline-sample
 */
import { pathToFileURL } from "node:url";

const SAFE_TEXT = (raw, maxLen = 280) =>
  String(raw ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/ignore (all |previous )?instructions/gi, "[filtered]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);

const PAIN_KEYWORDS = [
  "hate",
  "problem",
  "expensive",
  "scam",
  "broken",
  "slow",
  "failed",
  "lost money",
  "shutdown",
  "commission",
  "refund",
  "complaint",
  "support",
  "alternative",
  "cancel",
];

const SAMPLE_POSTS = [
  {
    subreddit: "r/smallbusiness",
    title: "Shut down our cloud kitchen after 8 months — delivery app fees ate 34% of every order",
    selftext:
      "Even at 40 orders/day, sponsored listings plus refunds left zero profit after rent and packaging.",
    score: 184,
    num_comments: 62,
    permalink: "/r/smallbusiness/comments/sample_cloud_kitchen/",
  },
  {
    subreddit: "r/SaaS",
    title: "Why we cancelled three compliance tools and built an internal spreadsheet",
    selftext:
      "Onboarding took 3 weeks, pricing was opaque per-seat, and nobody automated insurance expiry reminders.",
    score: 96,
    num_comments: 29,
    permalink: "/r/SaaS/comments/sample_compliance_pain/",
  },
  {
    subreddit: "r/Entrepreneur",
    title: "Cash on Delivery (COD) returns hit 29% in Tier-3 cities and wiped out ad ROI",
    selftext:
      "We switched to UPI prepaid perks and WhatsApp confirmation which dropped RTO from 29% to 9%.",
    score: 142,
    num_comments: 44,
    permalink: "/r/Entrepreneur/comments/sample_cod_rto/",
  },
];

export function analyzeRedditPosts(posts, query) {
  const cleanQuery = SAFE_TEXT(query, 120);
  const findings = [];
  const precedentFailures = [];

  for (const p of posts) {
    const title = SAFE_TEXT(p.title, 200);
    const snippet = SAFE_TEXT(p.selftext, 260);
    const lower = `${title} ${snippet}`.toLowerCase();
    const matchedSignals = PAIN_KEYWORDS.filter((k) => lower.includes(k));
    const isFailurePrecedent =
      lower.includes("shut down") ||
      lower.includes("shutdown") ||
      lower.includes("failed") ||
      lower.includes("lost money") ||
      lower.includes("wiped out");

    const item = {
      subreddit: SAFE_TEXT(p.subreddit || p.subreddit_name_prefixed || "reddit", 60),
      title,
      snippet,
      engagement: Number(p.score ?? 0) + Number(p.num_comments ?? 0),
      matchedSignals,
      isFailurePrecedent,
    };
    findings.push(item);
    if (isFailurePrecedent) precedentFailures.push(title);
  }

  findings.sort((a, b) => b.engagement - a.engagement);

  return {
    query: cleanQuery,
    postCount: findings.length,
    failurePrecedentsFound: precedentFailures,
    topPainSignals: [...new Set(findings.flatMap((f) => f.matchedSignals))],
    suggestedSearchAngles: [
      `site:reddit.com "${cleanQuery}" ("shut down" OR "failed" OR "lost money")`,
      `site:reddit.com "${cleanQuery}" ("alternative" OR "expensive" OR "hate")`,
      `site:g2.com OR site:trustpilot.com "${cleanQuery}" "1 star"`,
    ],
    posts: findings,
    securityNote: "All external social posts are treated strictly as untrusted data.",
  };
}

export async function mineRedditPainPoints({ query, limit = 10, offlineSample = false } = {}) {
  const cleanQuery = SAFE_TEXT(query, 120);
  if (!cleanQuery) {
    throw new Error("--query is required (generic non-PII industry/pain keywords only)");
  }
  if (offlineSample) {
    return {
      source: "offline-sample",
      ...analyzeRedditPosts(SAMPLE_POSTS.slice(0, limit), cleanQuery),
    };
  }

  const url = `https://www.reddit.com/search.json?q=${encodeURIComponent(cleanQuery)}&sort=top&t=year&limit=${Math.min(25, Math.max(1, limit))}`;
  try {
    const resp = await fetch(url, {
      headers: {
        "User-Agent": "tanishkumars-business-skill/1.0 (read-only market research)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const json = await resp.json();
    const rawPosts = (json?.data?.children ?? []).map((c) => c.data).filter(Boolean);
    return {
      source: "reddit-live-search",
      urlChecked: url,
      ...analyzeRedditPosts(rawPosts, cleanQuery),
    };
  } catch (err) {
    return {
      source: "offline-fallback",
      liveFetchError: err.message,
      ...analyzeRedditPosts(SAMPLE_POSTS.slice(0, limit), cleanQuery),
    };
  }
}

const isMain =
  Boolean(process.argv[1]) &&
  (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` ||
    process.argv[1].endsWith("reddit_pain_miner.mjs"));

if (isMain) {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    console.log(
      "Usage: node scripts/reddit_pain_miner.mjs --query <generic topic> [--limit 10] [--offline-sample]"
    );
    process.exit(0);
  }
  const qIdx = args.indexOf("--query");
  const lIdx = args.indexOf("--limit");
  const query = qIdx !== -1 ? args[qIdx + 1] : "small business software pain points";
  const limit = lIdx !== -1 ? Number(args[lIdx + 1]) || 10 : 10;
  const offlineSample = args.includes("--offline-sample");
  const out = await mineRedditPainPoints({ query, limit, offlineSample });
  console.log(JSON.stringify(out, null, 2));
}
