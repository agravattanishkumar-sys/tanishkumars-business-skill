/**
 * Zero-dependency, browser-safe & Node-safe 5-Tab Formula Excel (.xlsx) Builder.
 * Produces a valid PKZIP 2.0 OpenXML spreadsheet with live Excel formulas across 5 tabs:
 *   1. Assumptions (editable model inputs + live Unit Margin / Break-Even formulas)
 *   2. 60-Mo Cashflow (60 monthly rows with live revenue/margin/cash formulas linked to Tab 1)
 *   3. Profit First & LER (Real Revenue, 10th/25th transfers, Max Safe OpEx & LER formulas)
 *   4. Tornado & Scenarios (Sensitivity drivers, Market Boom/Recession/Weather & +3% APR DSCR)
 *   5. DCF, SAFE & Actuals (5-yr DCF WACC sensitivity, SAFE dilution & Forecast-vs-Actual tracker)
 */
import { evaluateViability } from "./viability_math.mjs";

const encoder = new TextEncoder();

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function escapeXml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function safeLabelText(raw) {
  let s = String(raw ?? "");
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  return escapeXml(s);
}

function colName(colIdx0) {
  let n = colIdx0 + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function buildSheetXml(rows) {
  const xmlRows = rows
    .map((cells, rIdx) => {
      const rNum = rIdx + 1;
      const cellXml = cells
        .map((cell, cIdx) => {
          const ref = `${colName(cIdx)}${rNum}`;
          if (cell === null || cell === undefined) {
            return `<c r="${ref}" t="inlineStr"><is><t></t></is></c>`;
          }
          if (typeof cell === "object" && cell !== null && "f" in cell) {
            const styleAttr = cell.s !== undefined ? ` s="${cell.s}"` : "";
            const cached =
              typeof cell.v === "number" && Number.isFinite(cell.v)
                ? `<v>${cell.v}</v>`
                : "";
            return `<c r="${ref}"${styleAttr}><f>${escapeXml(cell.f)}</f>${cached}</c>`;
          }
          if (typeof cell === "object" && cell !== null && "v" in cell) {
            const styleAttr = cell.s !== undefined ? ` s="${cell.s}"` : "";
            if (typeof cell.v === "number" && Number.isFinite(cell.v)) {
              return `<c r="${ref}"${styleAttr}><v>${cell.v}</v></c>`;
            }
            return `<c r="${ref}"${styleAttr} t="inlineStr"><is><t xml:space="preserve">${safeLabelText(cell.v)}</t></is></c>`;
          }
          if (typeof cell === "number" && Number.isFinite(cell)) {
            return `<c r="${ref}"><v>${cell}</v></c>`;
          }
          return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${safeLabelText(cell)}</t></is></c>`;
        })
        .join("");
      return `<row r="${rNum}">${cellXml}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${xmlRows}</sheetData>
</worksheet>`;
}

function buildZipStore(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, content } of entries) {
    const nameBytes = encoder.encode(name);
    const dataBytes = typeof content === "string" ? encoder.encode(content) : content;
    const sum = crc32(dataBytes);

    const lfh = new Uint8Array(30);
    const lv = new DataView(lfh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true); // STORED (no compression needed, 100% browser-safe)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, sum, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);

    localParts.push(lfh, nameBytes, dataBytes);

    const cdh = new Uint8Array(46);
    const cv = new DataView(cdh.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, sum, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);

    centralParts.push(cdh, nameBytes);
    offset += 30 + nameBytes.length + dataBytes.length;
  }

  let centralSize = 0;
  for (const p of centralParts) centralSize += p.length;

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  let totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let cursor = 0;
  for (const p of [...localParts, ...centralParts, eocd]) {
    out.set(p, cursor);
    cursor += p.length;
  }
  return out;
}

export function generateFinancialWorkbookXlsx(input) {
  const res = evaluateViability({ ...input, include60MonthSeries: true });
  const rows60 = res.sustainability5Years?.baseCase?.monthly;
  if (!rows60 || rows60.length === 0) {
    throw new Error("Target Monthly Units must be > 0 to build the 5-Tab Excel (.xlsx) workbook.");
  }

  const m = res.metrics;
  const inp = res.inputs;

  // Sheet 1: Assumptions (style s:1 bold header, s:2 highlight editable yellow input)
  const sheet1Rows = [
    [{ v: "Business Validator 5-Tab Live Model", s: 1 }, { v: "Editable Value", s: 1 }, { v: "Notes", s: 1 }],
    ["Archetype", inp.archetype, "saas | d2c | local | agency | marketplace | content"],
    ["Region", inp.region, "india | us_canada | uk_eu | sea | latam | mena"],
    ["Selling Price / Unit", { v: inp.price, s: 2 }, "Edit here to update linked formulas"],
    ["Realized Revenue / Unit", { v: m.realizedRevenuePerUnit, s: 2 }, "After discounts, take-rate, fees & refunds"],
    ["Direct Cost / Unit", { v: inp.directCost, s: 2 }, "COGS, shipping, packaging, API/tokens"],
    ["Fixed Monthly Overhead", { v: inp.fixedMonthly, s: 2 }, "Rent, software, baseline bills"],
    ["Owner Living Draw / Mo", { v: inp.ownerDraw, s: 2 }, "Market-rate founder salary"],
    ["Monthly Staff Payroll", { v: inp.monthlyLabor ?? 0, s: 2 }, "Used for Crabtree LER"],
    ["Paid CAC / Customer", { v: inp.cac, s: 2 }, "Paid acquisition cost"],
    ["Target Monthly Units", { v: inp.targetMonthlyUnits ?? 0, s: 2 }, "Steady-state monthly volume"],
    ["Working Capital (Opening)", { v: inp.workingCapital, s: 2 }, "Starting cash minus upfront capex"],
    ["Monthly Loan EMI", { v: m.monthlyLoanEmi, s: 2 }, "Computed EMI payment"],
    [
      "Profit Kept Per Sale (Live Formula)",
      { f: "B5-B6", v: m.contributionMargin, s: 1 },
      "Realized Revenue minus Direct Cost",
    ],
    [
      "Monthly Total Burn Incl Draw+EMI (Live)",
      { f: "B7+B8+B13", v: round2(inp.fixedMonthly + inp.ownerDraw + m.monthlyLoanEmi), s: 1 },
      "Total fixed obligations per month",
    ],
    [
      "Break-Even Units / Month (Live)",
      { f: "IF(B14>0,ROUNDUP(B15/B14,0),0)", v: m.breakEvenUnitsPerMonth ?? 0, s: 1 },
      "Sales needed monthly before profit",
    ],
    [
      "Directive Cap",
      res.guardrails.recommendedDirectiveCap,
      `Confidence: ${res.evidenceReport?.evidenceConfidencePct ?? 0}%`,
    ],
  ];

  // Sheet 2: 60-Mo Cashflow (rows 2..61 map to Months 1..60)
  const sheet2Rows = [
    [
      { v: "Month", s: 1 },
      { v: "Year", s: 1 },
      { v: "Units", s: 1 },
      { v: "Collected Revenue", s: 1 },
      { v: "Direct Costs", s: 1 },
      { v: "Ad Spend + Stock", s: 1 },
      { v: "Fixed + Tax + EMI", s: 1 },
      { v: "Net Cashflow (Formula)", s: 1 },
      { v: "Ending Cash (Formula)", s: 1 },
    ],
  ];

  for (let i = 0; i < rows60.length; i += 1) {
    const r = rows60[i];
    const rowNum = i + 2;
    const adPlusStock = round2(r.adSpend + r.extraStockCost);
    const fixedTaxEmi = round2(r.fixedCosts + r.profitTax + r.loanEmi);
    const cashFormula =
      i === 0 ? `Assumptions!$B$12+H${rowNum}` : `I${rowNum - 1}+H${rowNum}`;
    sheet2Rows.push([
      r.month,
      r.year,
      r.units,
      r.collectedRevenue,
      r.directCosts,
      adPlusStock,
      fixedTaxEmi,
      { f: `D${rowNum}-E${rowNum}-F${rowNum}-G${rowNum}`, v: r.netCashflow },
      { f: cashFormula, v: r.endingCash },
    ]);
  }
  sheet2Rows.push([
    { v: "5-Yr Totals", s: 1 },
    "",
    { f: "SUM(C2:C61)", v: round2(rows60.reduce((a, x) => a + x.units, 0)), s: 1 },
    { f: "SUM(D2:D61)", v: round2(rows60.reduce((a, x) => a + x.collectedRevenue, 0)), s: 1 },
    { f: "SUM(E2:E61)", v: round2(rows60.reduce((a, x) => a + x.directCosts, 0)), s: 1 },
    "",
    "",
    { f: "SUM(H2:H61)", v: round2(rows60.reduce((a, x) => a + x.netCashflow, 0)), s: 1 },
    { f: "I61", v: rows60[rows60.length - 1].endingCash, s: 1 },
  ]);

  // Sheet 3: Profit First & Simple Numbers CFO
  const pf = res.profitFirst;
  const sn = res.simpleNumbers;
  const sheet3Rows = [
    [{ v: "Profit First & Simple Numbers CFO", s: 1 }, { v: "Monthly Amount", s: 1 }, { v: "10th & 25th Each Transfer", s: 1 }],
    ["Monthly Real Revenue", pf?.monthlyRealRevenue ?? 0, ""],
    ["Profit Vault (Second Bank)", pf?.targetAccounts.profit.monthly ?? 0, { f: "B3/2", v: pf?.targetAccounts.profit.perTransfer10thAnd25th ?? 0 }],
    ["Owner's Pay", pf?.targetAccounts.ownerPay.monthly ?? 0, { f: "B4/2", v: pf?.targetAccounts.ownerPay.perTransfer10thAnd25th ?? 0 }],
    ["Tax Vault (Second Bank)", pf?.targetAccounts.tax.monthly ?? 0, { f: "B5/2", v: pf?.targetAccounts.tax.perTransfer10thAnd25th ?? 0 }],
    ["OpEx Cap (Max Healthy Monthly)", pf?.targetAccounts.opex.monthly ?? 0, { f: "B6/2", v: pf?.targetAccounts.opex.perTransfer10thAnd25th ?? 0 }],
    ["Total Monthly Labor (Simple Numbers)", sn.totalLaborMonthly ?? 0, ""],
    ["Labor Efficiency Ratio (LER = Real Rev / Labor)", { f: "IF(B7>0,B2/B7,0)", v: sn.laborEfficiencyRatio ?? 0, s: 1 }, sn.lerStatus],
    ["2-Mo Core Capital Target", sn.coreCapitalTarget ?? 0, sn.coreCapitalReady ? "Ready" : "Build Buffer"],
  ];

  // Sheet 4: Tornado Sensitivity, Scenarios & Lending
  const sheet4Rows = [
    [{ v: "Tornado Driver / Scenario Condition", s: 1 }, { v: "Monthly Value / Net", s: 1 }, { v: "Impact vs Base / Verdict", s: 1 }],
    ["Base Case Monthly Net", m.monthlyNetAtTarget ?? 0, res.guardrails.recommendedDirectiveCap],
    ["Stress Case Monthly Net (CAC+50%, Cost+15%, Rep-25%)", res.scenarios.stressCase.monthlyNetAtTarget ?? 0, `Stress DSCR: ${res.scenarios.stressCase.dscrAtTarget ?? "N/A"}`],
    ...(res.sensitivityTornado?.drivers ?? []).map((d) => [d.variable, d.shockedMonthlyValue, d.deltaMonthlyImpact]),
    ["Market Boom (+25% demand)", res.scenarioConditions.marketUpCase.monthlyNet ?? 0, res.scenarioConditions.marketUpCase.verdict],
    ["Market Recession (-30% demand)", res.scenarioConditions.marketDownRecession.monthlyNet ?? 0, res.scenarioConditions.marketDownRecession.verdict],
    ["Weather / Off-Season Shock", res.scenarioConditions.adverseWeatherShock.monthlyNet ?? 0, res.scenarioConditions.adverseWeatherShock.verdict],
    ["If Marketing Fails (2x CAC)", res.scenarioConditions.ifNoGoodMarketing.monthlyNet ?? 0, res.scenarioConditions.ifNoGoodMarketing.verdict],
    ["+3% Floating Loan APR DSCR", res.debtAndWorkingCapital.dscrAtPlus3Apr ?? 0, `CCC: ${res.debtAndWorkingCapital.cashConversionCycleDays} days`],
    ["Year-3 Failure Pre-Mortem", res.evidenceReport.evidenceConfidencePct ?? 0, res.evidenceReport.year3FailureObituary],
  ];

  // Sheet 5: DCF, SAFE Dilution & Post-Launch Forecast vs. Actuals Tracker
  const ed = res.equityAndDcf || {};
  const predRev = round2((m.realizedRevenuePerUnit ?? 0) * (inp.targetMonthlyUnits ?? 0));
  const sheet5Rows = [
    [{ v: "Valuation (DCF), SAFE Cap & Post-Launch Actuals", s: 1 }, { v: "Forecast / Base", s: 1 }, { v: "Actual / Formula", s: 1 }, { v: "Notes / Variance", s: 1 }],
    ["13-Week Trough Cash (Liquidity Low)", ed.week13LowestCash ?? 0, `Month ${ed.week13LowestMonth ?? 0}`, "Cash reserve check before Day 90"],
    ["5-Year DCF Enterprise Value", ed.enterpriseValueDcf ?? 0, ed.terminalExitValue ?? 0, `WACC ${ed.waccPct ?? 15}% | Exit ${ed.exitMultiple ?? 4}x`],
    ["SAFE Equity Raise Amount", { v: ed.raiseAmount ?? 0, s: 2 }, "", "Edit raise amount"],
    ["SAFE Post-Money Valuation Cap", { v: ed.valuationCap ?? 0, s: 2 }, "", "Edit valuation cap"],
    ["SAFE Investor Dilution % (Live)", { f: "IF(B5>0,ROUND((B4/B5)*100,1),0)", v: ed.safeDilutionPct ?? 0, s: 1 }, "", "Auto-computed raise / cap"],
    ["Option Pool %", { v: ed.optionPoolPct ?? 0, s: 2 }, "", "Employee equity pool"],
    ["Founder Ownership Post-Round % (Live)", { f: "MAX(0,100-B6-B7)", v: ed.founderOwnershipAfterRoundPct ?? 100, s: 1 }, ed.founderValueWithSafeRaise ?? 0, "Founder % and estimated Year-5 share value"],
    ["", "", "", ""],
    [{ v: "Post-Launch Forecast vs. Actual Calibration", s: 1 }, { v: "Day-0 Forecast", s: 1 }, { v: "Type Actual Here", s: 1 }, { v: "Drift Variance % (Live)", s: 1 }],
    ["Monthly Paid/Total Units", inp.targetMonthlyUnits ?? 0, { v: inp.targetMonthlyUnits ?? 0, s: 2 }, { f: "IF(B11>0,ROUND(((C11-B11)/B11)*100,1),0)", v: 0 }],
    ["Monthly Collected Revenue", predRev, { v: predRev, s: 2 }, { f: "IF(B12>0,ROUND(((C12-B12)/B12)*100,1),0)", v: 0 }],
    ["Blended CAC", m.blendedCac ?? 0, { v: m.blendedCac ?? 0, s: 2 }, { f: "IF(B13>0,ROUND(((C13-B13)/B13)*100,1),0)", v: 0 }],
    ["Fixed Monthly Burn", inp.fixedMonthly ?? 0, { v: inp.fixedMonthly ?? 0, s: 2 }, { f: "IF(B14>0,ROUND(((C14-B14)/B14)*100,1),0)", v: 0 }],
    ["", "", "", ""],
    [{ v: "VC Efficiency, EV Decision Tree & Waterfall", s: 1 }, { v: "Modeled Value", s: 1 }, { v: "Status / Base Rate", s: 1 }, { v: "Notes", s: 1 }],
    ["Burn Multiple", res.vcEfficiencyMetrics?.burnMultiple ?? 0, res.vcEfficiencyMetrics?.burnMultipleStatus ?? "N/A", "Net burn / Net new ARR (<1.5x healthy)"],
    ["Rule of 40 Score %", res.vcEfficiencyMetrics?.ruleOf40Score ?? 0, res.vcEfficiencyMetrics?.zeroSumTrap ? "ZERO_SUM_TRAP" : "Growth + Operating Margin %", ">=40% institutional target"],
    ["GTM Magic Number", res.vcEfficiencyMetrics?.magicNumber ?? 0, res.vcEfficiencyMetrics?.magicNumberVerdict ?? "N/A", ">=0.75x healthy GTM"],
    ["Paid-Only vs Blended Payback", res.vcEfficiencyMetrics?.paidOnlyPaybackPeriods ?? 0, `Blended: ${res.vcEfficiencyMetrics?.blendedPaybackPeriods ?? 0}p`, res.vcEfficiencyMetrics?.organicMaskingPaidRisk ? "Organic masks paid loss" : "Paid payback healthy"],
    ["Reference Class EV Year-5 Cash", res.referenceClassAndEv?.expectedValueYear5Cash ?? 0, `${res.referenceClassAndEv?.combinedSuccessProbPct ?? 0}% combined prob`, `Sector base rate: ${res.referenceClassAndEv?.archetypeBaseRateSurvivalPct ?? 35}%`],
    ...(res.leakyBucketWaterfall ?? [])
      .filter((w) => [1, 6, 12].includes(w.month))
      .map((w) => [`Waterfall Month ${w.month} Active`, w.endingCustomers, `+${w.newCustomers} new / -${w.churnedCustomers} churn`, w.leakyBucketFlag ? "LEAKY_BUCKET" : "Compounding"]),
  ];

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFF3CD"/></patternFill></fill>
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="3">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
    <xf numFmtId="0" fontId="0" fillId="2" borderId="0" xfId="0" applyFill="1"/>
  </cellXfs>
</styleSheet>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet4.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet5.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Assumptions" sheetId="1" r:id="rId1"/>
    <sheet name="60-Mo Cashflow" sheetId="2" r:id="rId2"/>
    <sheet name="Profit First &amp; LER" sheetId="3" r:id="rId3"/>
    <sheet name="Tornado &amp; Scenarios" sheetId="4" r:id="rId4"/>
    <sheet name="DCF, SAFE &amp; Actuals" sheetId="5" r:id="rId5"/>
  </sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet4.xml"/>
  <Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet5.xml"/>
  <Relationship Id="rId6" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  return buildZipStore([
    { name: "[Content_Types].xml", content: contentTypesXml },
    { name: "_rels/.rels", content: rootRelsXml },
    { name: "xl/workbook.xml", content: workbookXml },
    { name: "xl/_rels/workbook.xml.rels", content: workbookRelsXml },
    { name: "xl/styles.xml", content: stylesXml },
    { name: "xl/worksheets/sheet1.xml", content: buildSheetXml(sheet1Rows) },
    { name: "xl/worksheets/sheet2.xml", content: buildSheetXml(sheet2Rows) },
    { name: "xl/worksheets/sheet3.xml", content: buildSheetXml(sheet3Rows) },
    { name: "xl/worksheets/sheet4.xml", content: buildSheetXml(sheet4Rows) },
    { name: "xl/worksheets/sheet5.xml", content: buildSheetXml(sheet5Rows) },
  ]);
}

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}
