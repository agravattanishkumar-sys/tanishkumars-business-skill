#!/usr/bin/env node
/**
 * Offline Real-Ledger CSV Importer with Local PII Redaction.
 * Parses Stripe, Shopify, Razorpay/UPI, Tally, or generic bank-statement CSVs
 * locally (zero network transmission) and derives hard unit-economics inputs
 * ready for viability_math.mjs.
 *
 * Usage:
 *   node scripts/import_ledger.mjs --sample stripe --evaluate
 *   node scripts/import_ledger.mjs --csv my-transactions.csv --evaluate
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { evaluateViability } from "./viability_math.mjs";

const SAMPLE_LEDGERS = {
  stripe: [
    "date,type,amount,fee,customer_id,description",
    "2026-01-05,charge,79.00,2.59,cust_001@acme.com,Monthly Pro Plan",
    "2026-01-08,charge,79.00,2.59,cust_002@beta.io,Monthly Pro Plan",
    "2026-01-12,ad_spend,-260.00,0,meta_ads,Meta Acquisition",
    "2026-01-15,fixed_cost,-1400.00,0,aws_payroll,Hosting & Contractors",
    "2026-02-05,charge,79.00,2.59,cust_001@acme.com,Monthly Pro Plan",
    "2026-02-07,charge,79.00,2.59,cust_003@gamma.co,Monthly Pro Plan",
    "2026-02-11,refund,-79.00,0,cust_002@beta.io,Plan refund",
    "2026-02-15,fixed_cost,-1450.00,0,aws_payroll,Hosting & Contractors",
    "2026-03-05,charge,79.00,2.59,cust_001@acme.com,Monthly Pro Plan",
    "2026-03-06,charge,79.00,2.59,cust_004@delta.org,Monthly Pro Plan",
    "2026-03-10,ad_spend,-310.00,0,google_ads,Search Ads",
    "2026-03-15,fixed_cost,-1450.00,0,aws_payroll,Hosting & Contractors",
  ].join("\n"),
  razorpay_upi: [
    "date,category,gross_inr,gateway_fee,customer_phone,notes",
    "2026-01-04,sale,1200,24,+919876543210,Starter Coffee Box",
    "2026-01-09,sale,1200,24,+919811112222,Starter Coffee Box",
    "2026-01-10,cogs,-480,0,roaster_vendor,Coffee + packaging",
    "2026-01-14,marketing,-600,0,insta_ads,Instagram Reels boost",
    "2026-01-25,rent,-22000,0,landlord_upi,Kitchen rent",
    "2026-02-04,sale,1200,24,+919876543210,Repeat Order",
    "2026-02-12,rto_refund,-1200,0,+919811112222,COD RTO Return",
    "2026-02-15,cogs,-480,0,roaster_vendor,Coffee + packaging",
    "2026-02-25,rent,-22000,0,landlord_upi,Kitchen rent",
  ].join("\n"),
};

function splitCsvLine(line) {
  const cells = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function hashCustomerToken(raw, stats) {
  const s = String(raw || "").trim();
  if (!s) return null;
  if (/@/.test(s)) stats.emailsRedacted += 1;
  if (/\+?\d[\d\-\s]{7,}\d/.test(s)) stats.phonesRedacted += 1;
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `cust_${(h >>> 0).toString(16)}`;
}

function classifyRowType(typeRaw, descRaw, amount) {
  const t = `${typeRaw} ${descRaw}`.toLowerCase();
  if (/refund|rto|chargeback|reversal|return/.test(t)) return "refund";
  if (/ad_spend|ads|marketing|meta_ads|google_ads|promo|cac/.test(t)) return "marketing";
  if (/cogs|inventory|supplier|packaging|shipping|direct/.test(t)) return "cogs";
  if (/rent|payroll|salary|fixed|hosting|aws|saas|utility|emi/.test(t)) return "fixed";
  if (amount > 0) return "sale";
  return "fixed";
}

/**
 * Parse raw CSV ledger text locally and strip customer PII before emitting metrics.
 */
export function deriveValidatorInputsFromLedger(csvText, options = {}) {
  const lines = String(csvText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    throw new Error("CSV ledger must include a header row and at least 1 transaction row");
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const col = (aliases) => headers.findIndex((h) => aliases.some((a) => h.includes(a)));

  const dateIdx = col(["date", "created", "timestamp", "time"]);
  const typeIdx = col(["type", "category", "txn", "mode"]);
  const amtIdx = col(["amount", "gross", "total", "value", "inr", "usd"]);
  const feeIdx = col(["fee", "charge", "commission"]);
  const custIdx = col(["customer", "email", "phone", "payer", "client"]);
  const descIdx = col(["desc", "note", "memo", "item"]);

  if (amtIdx === -1) {
    throw new Error("CSV header must contain an amount/gross/total column");
  }

  const piiAudit = { emailsRedacted: 0, phonesRedacted: 0, rawIdentifiersRemoved: true };
  const months = new Set();
  const customerOrders = new Map();
  const customerSpend = new Map();

  let grossRevenue = 0;
  let saleCount = 0;
  let refundAmount = 0;
  let gatewayFees = 0;
  let cogsTotal = 0;
  let marketingTotal = 0;
  let fixedTotal = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const row = splitCsvLine(lines[i]);
    const rawAmt = Number(String(row[amtIdx] ?? "").replace(/[^0-9.\-]/g, ""));
    if (!Number.isFinite(rawAmt)) continue;

    const rawDate = dateIdx !== -1 ? row[dateIdx] : "";
    const monthKey = /^\d{4}-\d{2}/.test(rawDate) ? rawDate.slice(0, 7) : "unknown";
    if (monthKey !== "unknown") months.add(monthKey);

    const rawType = typeIdx !== -1 ? row[typeIdx] : "";
    const rawDesc = descIdx !== -1 ? row[descIdx] : "";
    const feeVal = feeIdx !== -1 ? Math.abs(Number(String(row[feeIdx] ?? "0").replace(/[^0-9.]/g, "")) || 0) : 0;
    if (rawDesc) {
      if (/@/.test(rawDesc)) piiAudit.emailsRedacted += 1;
      if (/\+?\d[\d\-\s]{7,}\d/.test(rawDesc)) piiAudit.phonesRedacted += 1;
    }
    const custToken = custIdx !== -1 ? hashCustomerToken(row[custIdx], piiAudit) : null;

    const kind = classifyRowType(rawType, rawDesc, rawAmt);
    gatewayFees += feeVal;

    if (kind === "sale" && rawAmt > 0) {
      grossRevenue += rawAmt;
      saleCount += 1;
      if (custToken) {
        customerOrders.set(custToken, (customerOrders.get(custToken) ?? 0) + 1);
        customerSpend.set(custToken, (customerSpend.get(custToken) ?? 0) + rawAmt);
      }
    } else if (kind === "refund") {
      refundAmount += Math.abs(rawAmt);
    } else if (kind === "cogs") {
      cogsTotal += Math.abs(rawAmt);
    } else if (kind === "marketing") {
      marketingTotal += Math.abs(rawAmt);
    } else if (kind === "fixed" && rawAmt < 0) {
      fixedTotal += Math.abs(rawAmt);
    }
  }

  if (saleCount === 0) {
    throw new Error("No positive revenue/sale rows detected in ledger CSV");
  }

  const monthsCovered = Math.max(1, months.size || 1);
  const uniqueCustomers = Math.max(1, customerOrders.size || saleCount);
  const avgPrice = Number((grossRevenue / saleCount).toFixed(2));
  const avgDirectCost = Number((cogsTotal / saleCount).toFixed(2));
  const avgFixedMonthly = Number((fixedTotal / monthsCovered).toFixed(2));
  const refundRate = Number(Math.min(0.95, refundAmount / Math.max(1, grossRevenue)).toFixed(4));
  const gatewayFee = Number(Math.min(0.5, gatewayFees / Math.max(1, grossRevenue)).toFixed(4));
  const estimatedCac = Number((marketingTotal / uniqueCustomers).toFixed(2));
  const avgRepeat = Number((saleCount / uniqueCustomers).toFixed(2));
  const targetMonthlyUnits = Math.max(1, Math.round(saleCount / monthsCovered));

  let topCustomerPct = 0;
  if (customerSpend.size > 0 && grossRevenue > 0) {
    const maxCustRev = Math.max(...customerSpend.values());
    topCustomerPct = Number(((maxCustRev / grossRevenue) * 100).toFixed(1));
  }

  const derivedInput = {
    archetype: options.archetype || "general",
    region: options.region || "us_canada",
    price: avgPrice,
    directCost: avgDirectCost,
    fixedMonthly: avgFixedMonthly,
    refundRate,
    gatewayFee,
    cac: estimatedCac,
    repeat: avgRepeat,
    targetMonthlyUnits,
    topCustomerPct,
    capital: options.capital ?? Math.max(avgFixedMonthly * 4, 10000),
    proofLevel: "paying",
  };

  return {
    piiAudit,
    summary: {
      rowsParsed: lines.length - 1,
      monthsCovered,
      saleCount,
      uniqueCustomers,
      grossRevenue: Number(grossRevenue.toFixed(2)),
      refundAmount: Number(refundAmount.toFixed(2)),
      cogsTotal: Number(cogsTotal.toFixed(2)),
      marketingTotal: Number(marketingTotal.toFixed(2)),
      fixedTotal: Number(fixedTotal.toFixed(2)),
    },
    derivedInput,
  };
}

const isMain =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log(
      "Usage: node scripts/import_ledger.mjs [--csv file.csv | --sample stripe|razorpay_upi] [--archetype saas] [--region us_canada] [--capital 20000] [--evaluate]"
    );
    process.exit(0);
  }
  const get = (f) => {
    const idx = argv.indexOf(f);
    return idx !== -1 ? argv[idx + 1] : null;
  };
  const csvFile = get("--csv");
  const sampleKey = get("--sample");
  let rawCsv = "";
  if (csvFile) {
    rawCsv = fs.readFileSync(path.resolve(process.cwd(), csvFile), "utf8");
  } else {
    const key = sampleKey && SAMPLE_LEDGERS[sampleKey] ? sampleKey : "stripe";
    rawCsv = SAMPLE_LEDGERS[key];
  }

  const parsed = deriveValidatorInputsFromLedger(rawCsv, {
    archetype: get("--archetype") || (sampleKey === "razorpay_upi" ? "d2c" : "saas"),
    region: get("--region") || (sampleKey === "razorpay_upi" ? "india" : "us_canada"),
    capital: get("--capital") ? Number(get("--capital")) : undefined,
  });

  const payload = argv.includes("--evaluate")
    ? { ...parsed, viabilityEvaluation: evaluateViability(parsed.derivedInput) }
    : parsed;
  console.log(JSON.stringify(payload, null, 2));
}
