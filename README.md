# Business Validator Skill (`business-validator`)

[![Skill & Calculator Tests](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill/actions/workflows/test.yml/badge.svg)](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill/actions/workflows/test.yml)
[![Deploy Web Simulator](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill/actions/workflows/pages.yml/badge.svg)](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill/actions/workflows/pages.yml)
[![Release Bundles](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill/actions/workflows/release.yml/badge.svg)](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill/actions/workflows/release.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

A **zero-dependency**, cross-agent business due-diligence suite built on the open [Agent Skills (`SKILL.md`)](https://agentskills.io) standard—powered by **50 Canonical Business Books**, **VC Capital-Efficiency Metrics (`Burn Multiple`, `Rule of 40`, `Magic Number`)**, **Reference-Class EV Decision Trees**, a **9-Tool MCP Server**, **4-Persona Multi-Agent Council Runner**, **Offline Stripe/UPI CSV Ledger Importer**, **Post-Launch Calibration Ledger**, **5-Tab Live-Formula Excel (`.xlsx`)**, **Interactive HTML Investor Dashboard (with SVG charts)**, and **5-Year Simulator** for **OpenAI Codex**, **Claude Code**, **Gemini CLI**, **Cursor**, and **Google Antigravity**.

**[Try Live Web Simulator (GitHub Pages)](https://agravattanishkumar-sys.github.io/tanishkumars-business-skill/web/)** · **[Watch Interactive Book Demo](https://agravattanishkumar-sys.github.io/tanishkumars-business-skill/web/demo.html)** · **[Share Verdict Cards (Discussions)](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill/discussions)** · **[Non-Tech Plain Guide](./FOR-NON-TECH-FOUNDERS.md)** · **[Real Case Studies](./examples/case-studies.md)** · **[Certification & Launch Guide](./LAUNCH_KIT.md)**

![3-Click Guided Demo Walkthrough](./assets/demo-walkthrough.gif)

![Sample Verdict Scorecard](./assets/demo-verdict-card.svg)

## Quick Start (4 Ways to Run)

1. **Install as a Cross-Agent Skill (Codex, Claude Code, Antigravity):**
   ```bash
   npx skills add agravattanishkumar-sys/tanishkumars-business-skill
   ```
   Then ask: *"Test my business idea in [City]: I want to sell X for ₹/$Y using [this strategy]."*
2. **Export the Full 9-File Diligence Bundle in One Command (`00-START-HERE.html`, `verdict-card.svg`, 5-Tab `.xlsx`, Interactive HTML + SVG Charts, CSV, Pitch, Report):**
   ```bash
   node bin/business-validator.mjs --demo --bundle ./my-validation-bundle
   ```
3. **Import Real Stripe/Razorpay CSVs, Run the 4-Persona Council, or Calibrate Post-Launch Actuals:**
   ```bash
   npm run council
   npm run ledger
   npm run review
   ```
4. **Open the Local Interactive Web Simulator:**
   ```bash
   npm run web
   ```

## Sample Output Proof (Why Founders Catch Hidden Failure Early)

| Real-World Test Case | Claimed Story | Validator Reality Check (`viability_math.mjs`) | Enforced Directive |
| :--- | :--- | :--- | :--- |
| **D2C Cold Brew ([Example](./examples/sample-evaluation.md))** | "$18 box, big Instagram growth" | `-25%` channel fees + `$22.50` CAC leaves `-4.50` cash per first order; runs out of cash before scale | **`KILL`** |
| **Austin Cloud Kitchen ([Example](./examples/cloud-kitchen-pivot-evaluation.md))** | "$16 bowls at 900/mo" | `25%` delivery app cut compresses Stress net margin & DSCR below `1.25x` | **`PIVOT`** |
| **B2B COI SaaS ([Example](./examples/saas-go-evaluation.md))** | "$79/mo subscription, 5% churn" | `>90%` contribution margin, `12.6x` LTV:CAC, survives 5+ years in Stress tests | **`GO_ELIGIBLE`** |

```mermaid
flowchart LR
  A["Phase 0: Model & Tool Gate"] --> B["Phase 1: Hypothesis & Location Lock"]
  B --> C["Phase 2: Intake + Buyer Wedge Fallback"]
  C --> D["Phase 3: Multi-Wave Web & Local Catch Research"]
  D --> E["Phase 4: Base/Stress Math, Loan DSCR, Capital Split & 5-Yr Sim"]
  E --> F["Phase 5: 100-Pt Go/Pivot/Kill Verdict, Permits & Mom Test"]
```

---

## Core Capabilities

1. **Model & Tool Capability Gate (Phase 0)**: Refuses lightweight/mini models from producing shallow false positives and verifies search availability.
2. **Proactive Target-Buyer Suggestions (Phase 2)**: If a founder doesn't know their target audience, proposes 2–3 high-WTP buyer segments for their offer and location.
3. **Exhaustive Deep Research & Visible Browser Transparency (Phase 3)**: Hunts down existing local operators, real pricing, review complaints, failure post-mortems, and Day-1 vs. revenue-threshold government permits—citing every website checked.
4. **Stress-Test Math, Loan DSCR, Capital Allocation & 5-Year Survival (Phase 4)**:
   - Models **Base Case**, **Stress Case** (`CAC +50%`, `direct cost +15%`, `retention -25%`), and **Severe Case**.
   - Computes **Loan EMI & Stress DSCR**, **Capital Allocation** across capex/ads/runway/permits/buffer, **12-Month Ramp Cashflow**, and **5-Year Sustainability (`yearsSurvived`)**.
   - Enforces deterministic `KILL` / `PIVOT` / `GO_ELIGIBLE` guardrails.
5. **Adversarial Panel, Council Runner & Forecast Calibration (Phase 5)**: Challenges the business with a 4-persona council (`--council`), detects optimism drift against Month-N actuals (`--review`), outputs a 9-file diligence bundle (5-tab live-formula `.xlsx`, interactive SVG HTML investor report, plain-English `"In Simple Words"` executive memo, and Mom Test scripts).
6. **Humanized Reality Guardrails (What AI Skills Usually Miss)**: Flags soul-crushing daily work (*Tuesday Grind Test*), real founder hourly wage, zero-salary family pressure, unwritten street rules (*udhaar credit, +30% landlord renewal spikes, COD RTO*), robotic AI clichés, and plain Hinglish/Spanish/Simple-English outreach scripts ([`humanized-reality-checks.md`](./references/humanized-reality-checks.md)).

---

## Repository Structure

```text
tanishkumars-business-skill/
├── SKILL.md                                     # Core cross-agent skill instructions
├── .claude-plugin/plugin.json                   # Claude Code plugin metadata
├── .mcp.json                                    # Zero-config Claude Code MCP wiring
├── assets/
│   └── demo-preview.svg                         # Visual 9-book capability preview banner
├── package.json                                 # Zero-dependency npm/CLI/MCP manifest
├── README.md                                    # Setup, CLI, Web UI, MCP & publish guide
├── CONTRIBUTING.md                              # Contribution & validation guidelines
├── SECURITY.md                                  # Security & privacy guardrails
├── LICENSE                                      # MIT License
├── .github/workflows/
│   ├── test.yml                                 # Automated tests, backtest & eval CI
│   └── pages.yml                                # GitHub Pages deploy for Web Simulator
├── bin/
│   └── business-validator.mjs                   # Interactive CLI wizard, --web, --backtest, --mcp
├── web/
│   ├── index.html                               # Interactive browser simulator (GitHub Pages ready)
│   ├── demo.html                                # Interactive 5-book video-style demo player
│   ├── styles.css
│   └── app.js                                   # Live 5-year SVG cash chart & Markdown export
├── data/
│   └── benchmarks.json                          # 6-region margins, fees, permits, catches & buyer wedges
├── references/
│   ├── discovery-questions.md                   # Location-first & unknown-buyer intake playbook
│   ├── niche-hidden-costs.md                    # Often-forgotten costs across Food, D2C, AI/SaaS, Repair & Agency
│   ├── deep-research-protocol.md                # Multi-wave catch, local operators & source transparency
│   ├── regional-presets.md                      # India, US/Canada, UK/EU, SEA, LATAM & MENA baselines
│   ├── capital-allocation-and-backtest.md       # Capital allocation profiles & 5-year horizon guide
│   ├── profit-first-operating-system.md         # Profit First 5-account cash-management & OpEx caps
│   ├── government-permits-and-precautions.md    # Loan rules (EMI/DSCR), Day-1 vs. threshold permits & precautions
│   ├── strategy-stress-tests.md                 # Failure-mode tests for common strategies
│   ├── strategy-architecture-playbook.md        # Rumelt Kernel, Playing to Win, 7 Powers & Blue Ocean ERRC
│   ├── tycoon-and-ad-playbooks.md               # Tata/Ambani/Adani/Zoho/Costco/Bezos/Spanx playbooks & CAC ad tactics
│   ├── offer-and-efficiency-playbook.md         # $100M Offers, Simple Numbers (LER), Zoho Arbitrage & Personal MBA
│   ├── mcp-workflows.md                         # Multi-MCP handoff safety gates for ad/storefront MCPs
│   ├── smoke-test-templates.md                  # Ready-to-run ad hooks, outreach scripts & deposit checklist
│   ├── adversarial-and-scoring.md               # 3-persona panel, assumptions matrix, 100-pt scorecard, Mom Test
│   └── verdict-rubric.md                        # Directive mapping, sustainability & 10-section template
├── scripts/
│   ├── viability_math.mjs                       # Unit-economics, loan, Monte Carlo, capital allocation & 5-yr engine
│   ├── backtest_archetypes.mjs                  # 5-year backtest across all 6 business archetypes
│   ├── strategy_backtest.mjs                    # Tycoon strategy backtester, custom turnaround & ad tactic matcher
│   ├── export_deliverables.mjs                  # 60-month Excel CSV, 10-slide pitch memo & HTML smoke-test generator
│   ├── mcp_server.mjs                           # Zero-dependency stdio MCP JSON-RPC 2.0 server
│   ├── demo_showcase.mjs                        # Live 5-book turnaround CLI walkthrough
│   ├── package_skill.mjs                        # Builds Claude Skill & Plugin release ZIPs
│   └── eval_harness.mjs                         # Automated benchmark evaluation harness
├── examples/
│   ├── sample-evaluation.md                     # KILL example (D2C cold brew)
│   ├── saas-go-evaluation.md                    # GO example (B2B niche SaaS)
│   ├── cloud-kitchen-pivot-evaluation.md        # PIVOT example (Austin delivery cloud kitchen)
│   ├── case-studies.md                          # Real-world post-mortem & 5-book turnaround case studies
│   └── video-demo-walkthrough.md                # 90-second video demo script & screen-recording guide
└── tests/
    ├── run_tests.mjs                            # Automated unit, MCP, CLI, link & frontmatter suite
    └── eval_prompts.md                          # 8 cross-agent benchmark prompts
```

---

## Installation as an Agent Skill (Codex, Claude Code, Antigravity)

> Works immediately once pushed to `https://github.com/agravattanishkumar-sys/tanishkumars-business-skill`.

### Universal Skills CLI (`npx skills`)

```bash
npx skills add agravattanishkumar-sys/tanishkumars-business-skill
# Or global:
npx skills add agravattanishkumar-sys/tanishkumars-business-skill -g
```

### Direct `git clone`, Claude `.zip` Upload & Plugin Mode
- **Claude Desktop / Claude.ai (`.zip` Skill Upload):** Run `npm run sync-local` (builds `dist/business-validator-skill.zip` with zero `.claude-plugin` clutter AND syncs `~/.claude/skills/business-validator`). Upload `dist/business-validator-skill.zip` under **Customize -> Skills**.
- **Claude Code Plugin + Auto-MCP:** Unzip `dist/business-validator-plugin.zip` and run `claude --plugin-dir ./business-validator-plugin` or `git clone https://github.com/agravattanishkumar-sys/tanishkumars-business-skill.git ~/.claude/skills/business-validator`.
- **Gemini CLI Native Extension:** `gemini extensions install https://github.com/agravattanishkumar-sys/tanishkumars-business-skill` (reads `gemini-extension.json` + `SKILL.md` + `scripts/mcp_server.mjs`).
- **OpenAI Codex / VS Code:** `git clone https://github.com/agravattanishkumar-sys/tanishkumars-business-skill.git ~/.agents/skills/business-validator` (or `.agents/skills/business-validator` in your project).
- **ChatGPT (Desktop/Web):** Upload `dist/business-validator-skill.zip` / paste `SKILL.md`, or run `npm run mcp-http` (`http://127.0.0.1:4174/mcp`) for local Streamable HTTP MCP connectors (zero paid external server needed).
- **Google Antigravity:** `git clone https://github.com/agravattanishkumar-sys/tanishkumars-business-skill.git ~/.gemini/config/skills/business-validator` (or `.agents/skills/business-validator` in a project).

---

## Interactive Web Simulator, CLI Wizard & MCP Server

### 1. Interactive Web Simulator (Zero Backend)
Launch locally in one command (or deploy directly to GitHub Pages via `.github/workflows/pages.yml`):

```bash
node bin/business-validator.mjs --web
```

Includes 9 archetype presets, 6 regional permit/benchmark profiles, 2-tier combo pricing mixer, receivable-lag & seasonality modeling, **"Fix My Business" Auto-Solver**, **Scenario A vs. B** comparison, **shareable URL hash links**, and Markdown report export.

### 2. Interactive CLI Wizard, Council, CSV Importer & Turnkey 9-File Bundle
Run a guided terminal interview, import real Stripe/Shopify/Razorpay/UPI CSVs locally (PII-stripped), run the 4-persona council, calibrate post-launch actuals, or generate the complete 9-file diligence pack (`00-START-HERE.html`, `verdict-card.svg`, `validation-report.md`, `investor-dashboard.html`, `financial-model-5tabs.xlsx`, `cashflow-60mo.csv`, `pitch-memo-10slides.md`, `smoke-test-pilot.html`, `founder-state.json`):

```bash
# Guided interview + exports
node bin/business-validator.mjs --out my-report.md --xlsx model-5tabs.xlsx --investor-html investor.html --verdict-card card.svg --csv cashflow-60mo.csv

# One-command 9-file turnkey bundle
node bin/business-validator.mjs --demo --bundle ./my-validation-bundle

# Multi-Agent Council Runner, Offline CSV Ledger Importer & Post-Launch Calibration
node scripts/council_runner.mjs --demo
node scripts/import_ledger.mjs --sample stripe --evaluate
node scripts/forecast_ledger.mjs --demo
```

See [SECURITY.md](./SECURITY.md) for the zero-dependency, zero-telemetry permission audit.

### 3. MCP Server Mode (9 Tools — Claude Desktop, Cursor, Codex, Antigravity)
Connect `scripts/mcp_server.mjs` (also published via root `server.json`) as a local stdio MCP server:

```json
{
  "mcpServers": {
    "business-validator": {
      "command": "node",
      "args": ["/path/to/tanishkumars-business-skill/scripts/mcp_server.mjs"]
    }
  }
}
```

Exposes 9 MCP tools: `evaluate_business_viability`, `backtest_business_archetypes`, `get_industry_benchmarks`, `backtest_tycoon_strategies`, `run_multi_agent_council`, `import_financial_ledger`, `calibrate_post_launch_forecast`, `audit_marketing_and_voice`, and `generate_investor_deliverables`.

---

## Testing, Backtesting & Evals

```bash
node tests/run_tests.mjs              # Full unit, MCP, CLI, link & frontmatter tests
node scripts/viability_math.mjs --self-test
node scripts/backtest_archetypes.mjs  # 5-year sustainability table across benchmarks
node scripts/strategy_backtest.mjs     # Backtest Tata/Ambani/Adani/Zoho/Costco/Bezos/Spanx + ad tactics
node scripts/council_runner.mjs --demo # 4-persona Multi-Agent Council Runner
node scripts/import_ledger.mjs --sample stripe --evaluate
node scripts/forecast_ledger.mjs --demo
node scripts/demo_showcase.mjs         # Live CLI walkthrough across case studies
node scripts/reddit_pain_miner.mjs --query "saas compliance" --offline-sample
node scripts/marketing_audit.mjs --archetype saas --max-cac 120 --headline "Cut COI Admin 80%" --guarantee "60-day refund" --cta "Start Trial" --has-schema
node scripts/market_pulse.mjs --offline-sample
python scripts/corporate_finance_dcf.py --self-test
node scripts/eval_harness.mjs          # Automated benchmark verification
node scripts/benchmark_accuracy.mjs    # 20-case historical failure vs. survivor calibration accuracy
node scripts/refresh_benchmarks.mjs --dry-run # Preview annual inflation/FX calibration adjustments
```

See [CHANGELOG.md](./CHANGELOG.md) for release history and [LAUNCH_KIT.md](./LAUNCH_KIT.md) for Official MCP Registry submission (`mcp-publisher`), Anthropic Plugin Portal steps, and Awesome-list entries.
