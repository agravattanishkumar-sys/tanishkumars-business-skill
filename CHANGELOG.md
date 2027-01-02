# Changelog

All notable changes to `tanishkumars-business-skill` (`business-validator`) are documented here.

## [1.0.6] - 2027-01-02

### Fixed
- **Onboarding Wizard Quick Demo Buttons (`web/app.js`)**: Fixed array lookup via `findPresetInput()` so `Try Bad D2C Trap (KILL)` and `3. Stress-Test & View Verdict` switch cleanly across archetypes instead of retaining prior defaults.
- **Asset Cache-Busting (`web/index.html`)**: Added explicit version query parameters to `styles.css` and `app.js` so returning visitors on GitHub Pages receive fixes immediately, and bundled those fixes into the Release ZIPs.

## [1.0.5] - 2027-01-02

### Added
- **Saved Runs Side-by-Side Delta Comparator (`web/index.html`, `web/app.js`, `scripts/export_deliverables.mjs`)**: Compares the live scenario against any Saved Run in `localStorage` (`bv_saved_runs`) via `Compare Saved` (`#compareSavedRunBtn`), highlighting Verdict, Survival Horizon, 2-Year Win %, LTV:CAC, Monthly Net, Real Founder Hourly Wage, Break-Even Sales, and DSCR with green/red directional delta badges.
- **Community Discussions Link (`README.md`)**: Direct link to GitHub Discussions so founders can share their Verdict Card PNGs and feedback.

## [1.0.4] - 2027-01-02

### Added
- **Live "Human Reality Check" Panel & Saved Runs History (`localStorage`) in Web Simulator**: Surfaces the Tuesday Grind test, Real Founder Hourly Wage, burnout/family-salary alerts, unwritten street catches, and tone-localized 3-line negotiation scripts directly inside `web/index.html`, alongside 1-click Save/Load Run History.
- **Tone-Localized Pilot/Outreach Scripts & Anti-Slop Blind-Spot Gate**: Added `buildHumanLocalizedScripts()` (`simple`, `hinglish`, `spanish`, `boardroom`) in `scripts/export_deliverables.mjs`, `reportTone` support inside `scripts/marketing_audit.mjs`, and automatic `AI_SLOP_TONE` detection inside `lintReportForBlindSpots()`.

## [1.0.3] - 2027-01-02

### Added
- **4-Mode Plain Language & Regional Idiom Switcher (`reportTone`: `simple`, `hinglish`, `spanish`, `boardroom`)**: Adapts the *In Simple Words* summary inside the Web Simulator, Markdown reports, Interactive Investor HTML, CLI (`--tone`), and MCP (`generate_investor_deliverables`).
- **4-Frame Looping Animated Hero GIF (`assets/demo-walkthrough.gif`)**: Generated cleanly via `scripts/build_demo_gif.py` and featured in `README.md` alongside the interactive browser demo (`web/demo.html`).

## [1.0.2] - 2027-01-02

### Added
- **Humanized Reality Checks (`references/humanized-reality-checks.md` & `founderRealityCheck`)**: Checks what AI spreadsheets normally miss—a realistic "Rainy Tuesday Grind" test, Real Hourly Take-Home (`founderHoursPerWeek`), family cash stress, unwritten street rules (credit/udhaar, landlord renewal hikes, COD RTO), and 3-line plain-human negotiation scripts with zero AI clichés.
- **Native Currency Formatting & Custom Brand Headers (`fmtCurrency` / `currencyInfo`)**: Formats money natively (`₹`, `$`, `€`, `£`, `AED`) across Markdown reports, Investor HTML, and Verdict Card SVG/PNG, plus optional `#brandName` & `#currencyOverride` controls in the Web Simulator.
- **Plain-English Guide for Non-Technical Founders (`FOR-NON-TECH-FOUNDERS.md`)**: Explains step-by-step how non-coders can edit on GitHub.com, push via GitHub Desktop, turn on GitHub Pages, and share Verdict Cards for organic stars.

## [1.0.1] - 2026-12-26

### Added
- **Year-3 CPI & Ad-CPM Inflation Stress Toggle (`--year3-macro-stress` / `useInflationYear3Stress`)**: Applies regional 3-year CPI overhead and Ad-CPM CAC multipliers into Stress Case and 5-year simulations.
- **Side-by-Side Scenario A vs. B Verdict Card (SVG + Browser PNG Export)**: Compares pinned Scenario A vs. Scenario B turnaround directly on a `1200x630` share card (`verdict-card.svg` + in-browser HTML5 Canvas `.png` download).
- **3-Click Guided Onboarding Wizard (`#onboardingWizard`)**: Helps first-time Web Simulator visitors run a stress test in 10 seconds with one-click KILL & GO sample scenarios.
- **Cross-Manifest Audit & Publish Whitelist (`scripts/verify_manifests.mjs`)**: Verifies version parity across `package.json`, `server.json`, `.claude-plugin/plugin.json`, `gemini-extension.json`, `.mcp.json`, and `npm pack --dry-run` (60 whitelisted files).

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
