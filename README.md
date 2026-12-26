# Business Validator Skill (`business-validator`)

[![Skill & Calculator Tests](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill/actions/workflows/test.yml/badge.svg)](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill/actions/workflows/test.yml)
[![Deploy Web Simulator](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill/actions/workflows/pages.yml/badge.svg)](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

A cross-agent business validation suite built on the open [Agent Skills (`SKILL.md`)](https://agentskills.io) standard—plus a **zero-dependency Interactive Web Simulator**, **CLI Interview Wizard**, **MCP Server**, **Regional Benchmark Dataset**, and **5-Year Multi-Archetype Backtester** that work across **OpenAI Codex**, **Claude Code**, **Cursor**, and **Google Antigravity**.

![Business Validator 9-Book Preview](./assets/demo-preview.svg)

## Quick Start (3 Easy Ways to Use)

1. **Use with any AI (Codex, Claude, Antigravity):**
   ```bash
   npx skills add agravattanishkumar-sys/tanishkumars-business-skill
   ```
   Then ask: *"Test my business idea in [City]: I want to sell X for ₹/$Y using [this strategy]."*
2. **Open the Browser Calculator (Pin Plan A vs. Plan B):**
   ```bash
   npm run web
   ```
3. **Run the 5-Year Business Backtest or Terminal Wizard:**
   ```bash
   npm run backtest
   node bin/business-validator.mjs
   ```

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
5. **Adversarial Panel, 100-Pt Scorecard & Mom Test Plan (Phase 5)**: Challenges the business with 3 adversarial personas, ranks riskiest assumptions, forecasts 0–6 mo / 6–24 mo / 2–5 yr sustainability, and generates non-leading validation interview scripts.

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

### 2. Interactive CLI Wizard & Deliverable Exports
Run a guided terminal interview with unknown-buyer recommendations, capital allocation, loan DSCR checks, and instant exports (60-month Excel/Sheets `.csv`, 10-slide investor/bank pitch memo, and single-file HTML smoke-test page):

```bash
node bin/business-validator.mjs --out my-report.md --csv cashflow-60mo.csv --pitch-outline pitch.md --smoke-test pilot.html
# Or export the full 5-file institutional validation bundle (report + Tornado + cohorts + CSV + pitch + HTML + state) in one command:
node bin/business-validator.mjs --demo --bundle ./my-validation-bundle
```

See [SECURITY.md](./SECURITY.md) for the zero-dependency, zero-telemetry permission audit.

### 3. MCP Server Mode (Claude Desktop, Cursor, Codex, Antigravity)
Connect `scripts/mcp_server.mjs` as a local stdio MCP server in your `mcp_config.json` / `claude_desktop_config.json`:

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

Exposes four MCP tools: `evaluate_business_viability`, `backtest_business_archetypes`, `get_industry_benchmarks`, and `backtest_tycoon_strategies`.

---

## Testing, Backtesting & Evals

```bash
node tests/run_tests.mjs              # Full unit, MCP, CLI, link & frontmatter tests
node scripts/viability_math.mjs --self-test
node scripts/backtest_archetypes.mjs  # 5-year sustainability table across all 6 archetypes
node scripts/strategy_backtest.mjs     # Backtest Tata/Ambani/Adani/Zoho/Costco/Bezos/Spanx + ad tactics
node scripts/demo_showcase.mjs         # Live CLI walkthrough across all 5 books & 4 real case studies
node scripts/reddit_pain_miner.mjs --query "saas compliance" --offline-sample
node scripts/marketing_audit.mjs --archetype saas --max-cac 120 --headline "Cut COI Admin 80%" --guarantee "60-day refund" --cta "Start Trial" --has-schema
node scripts/market_pulse.mjs --offline-sample
python scripts/corporate_finance_dcf.py --self-test
node scripts/eval_harness.mjs          # Automated benchmark verification
```

---

## Before Pushing to GitHub (3-Step Publish Checklist)

1. **Set your Git author identity** (already set locally in `d:\REPO`, or customize globally):
   ```bash
   git config user.name "Tanishkumar's business skill"
   git config user.email "Agravattanishkumar@gmail.com"
   ```
2. **Create a Public `tanishkumars-business-skill` repo** under `agravattanishkumar-sys` on GitHub (and enable **GitHub Actions -> Pages** in repository settings to host the Web Simulator live).
3. **Push, enable GitHub Pages & optionally publish to npm**:
   ```bash
   git remote add origin https://github.com/agravattanishkumar-sys/tanishkumars-business-skill.git
   git branch -M main
   git push -u origin main
   npx skills add agravattanishkumar-sys/tanishkumars-business-skill
   # Optional: publish CLI/MCP package to npm
   npm publish --access public
   ```
