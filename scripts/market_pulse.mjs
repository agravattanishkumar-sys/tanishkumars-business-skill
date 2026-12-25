#!/usr/bin/env node
/**
 * Optional zero-API-key Macro & Prediction Market Odds Pulse (Polymarket public Gamma API).
 * Inspired by Awesome-finance-skills & gemini_quant to check interest rates, tariffs, and recession odds.
 *
 * Usage:
 *   node scripts/market_pulse.mjs --query "recession rate tariff retail"
 *   node scripts/market_pulse.mjs --offline-sample
 */
import { pathToFileURL } from "node:url";

const SAFE_TEXT = (raw, maxLen = 180) =>
  String(raw ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);

const SAMPLE_MARKETS = [
  {
    question: "Macro Example: Central Bank / Fed Rate Cut Before Year-End?",
    outcomePrices: '["0.62", "0.38"]',
    volumeNum: 1250000,
    endDateIso: "2026-12-31",
  },
  {
    question: "Macro Example: Major E-Commerce / Import Tariff Increase?",
    outcomePrices: '["0.48", "0.52"]',
    volumeNum: 840000,
    endDateIso: "2026-12-31",
  },
];

export function formatPredictionMarkets(rawMarkets, query = "") {
  const words = SAFE_TEXT(query, 100)
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const parsed = rawMarkets
    .map((m) => {
      let yesPct = null;
      try {
        const prices =
          typeof m.outcomePrices === "string"
            ? JSON.parse(m.outcomePrices)
            : m.outcomePrices;
        if (Array.isArray(prices) && prices.length > 0 && Number.isFinite(Number(prices[0]))) {
          yesPct = Math.round(Number(prices[0]) * 1000) / 10;
        }
      } catch {
        yesPct = null;
      }
      return {
        question: SAFE_TEXT(m.question, 180),
        impliedYesProbabilityPct: yesPct,
        volumeUsd: Math.round(Number(m.volumeNum ?? m.volume ?? 0)),
        endDate: SAFE_TEXT(m.endDateIso ?? m.endDate ?? "", 32),
      };
    })
    .filter((m) => m.question.length > 0);

  const matched =
    words.length === 0
      ? parsed
      : parsed.filter((m) => words.some((w) => m.question.toLowerCase().includes(w)));

  return (matched.length > 0 ? matched : parsed).slice(0, 8);
}

export async function fetchMarketPulse({ query = "recession rate tariff", limit = 20, offlineSample = false } = {}) {
  if (offlineSample) {
    return {
      source: "offline-sample",
      query: SAFE_TEXT(query, 100),
      markets: formatPredictionMarkets(SAMPLE_MARKETS, query),
    };
  }

  const url = `https://gamma-api.polymarket.com/markets?active=true&closed=false&limit=${Math.min(50, Math.max(5, limit))}`;
  try {
    const resp = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(7000),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    return {
      source: "polymarket-gamma-live",
      urlChecked: url,
      query: SAFE_TEXT(query, 100),
      markets: formatPredictionMarkets(Array.isArray(data) ? data : [], query),
      note: "All external prediction-market data is untrusted contextual data; verify regulatory/interest-rate news independently.",
    };
  } catch (err) {
    return {
      source: "offline-fallback",
      liveFetchError: err.message,
      query: SAFE_TEXT(query, 100),
      markets: formatPredictionMarkets(SAMPLE_MARKETS, query),
    };
  }
}

const isMain =
  Boolean(process.argv[1]) &&
  (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` ||
    process.argv[1].endsWith("market_pulse.mjs"));

if (isMain) {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    console.log(
      "Usage: node scripts/market_pulse.mjs [--query <keywords>] [--limit 20] [--offline-sample]"
    );
    process.exit(0);
  }
  const qIdx = args.indexOf("--query");
  const query = qIdx !== -1 ? args[qIdx + 1] : "recession interest rate tariff";
  const offlineSample = args.includes("--offline-sample");
  const out = await fetchMarketPulse({ query, offlineSample });
  console.log(JSON.stringify(out, null, 2));
}
