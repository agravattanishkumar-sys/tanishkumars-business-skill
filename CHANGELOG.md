# Changelog

All notable changes to `tanishkumars-business-skill` (`business-validator`) are documented here.

## [1.0.0] - 2026-12-26

### Added
- **Multi-Agent Council Runner (`scripts/council_runner.mjs` / `--council`)**: Runs 4 independent specialist reviewers (Unit-Economics CFO, Municipal/Permit Auditor, Mom-Test Skeptic, Strategy & Supply Red Team) with disagreement reconciliation and parallel subagent prompts.
- **Offline Real-Ledger CSV Importer (`scripts/import_ledger.mjs` / `--ledger`)**: Parses Stripe, Shopify, Razorpay/UPI, Tally, and bank CSVs offline with local email/phone PII hashing.
- **Post-Launch Forecast Ledger & Calibration (`scripts/forecast_ledger.mjs` / `--record-forecast`, `--review`)**: Tracks Day-0 predictions against real Month-N actuals to measure calibration accuracy, flag optimism bias, and recompute survival verdicts.
- **Self-Contained Interactive HTML Investor Report (`investor-dashboard.html`)**: Zero-dependency HTML report with live sensitivity sliders, 3 live SVG charts (36-month cash curve, unit-economics waterfall, Tornado bars), scenario presets, 4-persona council matrix, turnaround bridge, benchmark comparison, and Print-to-PDF boardroom CSS.
- **5-Tab Live-Formula Excel Workbook (`scripts/xlsx_builder.mjs` / `--xlsx`)**: Pure OpenXML `.xlsx` generator (`Assumptions`, `60-Mo Cashflow`, `Profit First & LER`, `Tornado & Scenarios`, `DCF, SAFE & Actuals`) with formula-injection guards.
- **Full 9-Tool MCP Parity & Official `server.json`**: Updated `scripts/mcp_server.mjs` and added `server.json` for Official MCP Registry, Glama, Smithery, and PulseMCP indexing.
- **Turnkey 9-File Bundle (`--bundle`), `00-START-HERE.html`, Shareable `verdict-card.svg`, Brand-Voice Calibrator & `doc-coauthoring` Blind-Spot Gate**: Automated one-command institutional diligence bundle plus CI workflows (`test.yml`, `pages.yml`, `release.yml`).
- **VC Efficiency Triad, Reference Class EV Tree, Channel Cohorts, Contradiction Detector, Live Benchmark Refresher & 50-Book Canon**: Added `Burn Multiple`, `Rule of 40`, `Magic Number`, Paid-Only vs. Blended payback, 3-node Expected Value (`EV`) decision tree, 12-month Leaky-Bucket customer waterfall, Paid-vs-Organic cohort split, story-vs-numbers contradiction alerts, full 50-book diagnostics + Web UI focus track selector (`references/fifty-books-master-canon.md`), `scripts/refresh_benchmarks.mjs`, and 20-case historical accuracy harness (`scripts/benchmark_accuracy.mjs`).
