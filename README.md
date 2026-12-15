# Business Validator Skill (`business-validator`)

A cross-agent skill built on the open [Agent Skills (`SKILL.md`)](https://agentskills.io) standard that works across **OpenAI Codex**, **Claude Code**, **Google Antigravity**, and any `SKILL.md`-compatible AI agent.

Instead of giving generic cheerleading, this skill forces flagship reasoning agents through a rigorous, location-aware validation pipeline:
1. **Model & Tool Capability Gate (Phase 0)**: Blocks lightweight/mini models from giving shallow false positives and checks live web-search availability.
2. **Understand, Restate Hypothesis & Lock Location**: Classifies the business archetype, locks in the exact target city/region, and turns the pitch into a falsifiable one-sentence hypothesis.
3. **Ask Only Missing Critical Questions**: Gathers target buyer urgency, pricing/discounts/platform fees/refunds, direct costs, blended paid/organic acquisition, capacity, upfront capex, and runway before judging.
4. **Exhaustive Deep Research ("Find the Catch" & Local Operators)**: Searches for real operators already running the business in that exact area, competitor pricing, live buyer complaints, failure post-mortems, and local regulatory/platform traps (with privacy and prompt-injection guardrails).
5. **Stress-Test Math, Strategy, Adversarial Panel & Sustainability**:
   - Computes Base Case, **Stress Case** (`CAC +50%`, `direct cost +15%`, `retention/repeat -25%`), and **Severe Case** unit economics via `scripts/viability_math.mjs`, with deterministic `KILL` / `PIVOT` / `GO_ELIGIBLE` guardrails.
   - Tests whether the **proposed strategy** fits or breaks in that exact business and simulates incumbent 90-day counter-moves.
   - Runs a **3-Persona Adversarial Panel** (Skeptical Customer, Competitor CEO, Skeptical CFO) and ranks the **Riskiest Assumptions**.
6. **Deliver Scored Verdict (`GO` / `PIVOT` / `KILL`), Mom Test Plan & Sustainability Forecast**: Outputs a 100-point weighted scorecard, 6-month / 1–2 year / 3–5 year sustainability prediction, and cheap 7–14 day validation experiments + Mom Test interview questions.

---

## Repository Structure

```text
business-validator-skill/
├── SKILL.md                                     # Core cross-agent skill instructions
├── README.md                                    # Setup, usage & pre-publish checklist
├── CONTRIBUTING.md                              # Contribution & validation guidelines
├── LICENSE                                      # MIT License
├── .github/workflows/test.yml                   # Automated CI workflow
├── references/
│   ├── discovery-questions.md                   # Location-first & archetype-specific intake
│   ├── deep-research-protocol.md                # Multi-wave catch & local competitor research
│   ├── regional-presets.md                      # Regional fee, tax, COD/RTO & compliance baselines
│   ├── capital-allocation-and-backtest.md       # Capital allocation profiles & 5-year horizon guide
│   ├── government-permits-and-precautions.md    # Loan rules (EMI/DSCR), Day-1 vs. threshold permits & precautions
│   ├── strategy-stress-tests.md                 # Failure-mode tests for common strategies
│   ├── adversarial-and-scoring.md               # 3-persona panel, assumptions matrix, 100-pt scorecard, Mom Test
│   └── verdict-rubric.md                        # Directive mapping, sustainability & report template
├── scripts/
│   ├── viability_math.mjs                       # Unit-economics, debt/loan, capital allocation & 5-yr simulator
│   └── backtest_archetypes.mjs                  # 5-year sustainability backtest across all business archetypes
├── examples/
│   ├── sample-evaluation.md                     # KILL example (D2C cold brew)
│   ├── saas-go-evaluation.md                    # GO example (B2B niche SaaS)
│   └── cloud-kitchen-pivot-evaluation.md        # PIVOT example (Austin delivery cloud kitchen)
└── tests/
    ├── run_tests.mjs                            # Automated math, guardrail, link & frontmatter suite
    └── eval_prompts.md                          # Cross-agent prompt evaluation benchmarks
```

---

## Installation (Codex, Claude Code, Antigravity)

> After pushing this repository to GitHub, replace `<your-github-username>` below with your GitHub handle.

### Option 1: Universal Skills CLI (`npx skills`)

```bash
# Install into the current project
npx skills add <your-github-username>/business-validator-skill

# Or install globally for all projects
npx skills add <your-github-username>/business-validator-skill -g
```

### Option 2: Direct `git clone` per Agent

- **OpenAI Codex**
  ```bash
  # Project-level
  git clone https://github.com/<your-github-username>/business-validator-skill.git .agents/skills/business-validator
  # Or global
  git clone https://github.com/<your-github-username>/business-validator-skill.git ~/.agents/skills/business-validator
  ```

- **Claude Code**
  ```bash
  # Project-level
  git clone https://github.com/<your-github-username>/business-validator-skill.git .claude/skills/business-validator
  # Or global
  git clone https://github.com/<your-github-username>/business-validator-skill.git ~/.claude/skills/business-validator
  ```

- **Google Antigravity**
  ```bash
  # Project-level
  git clone https://github.com/<your-github-username>/business-validator-skill.git .agents/skills/business-validator
  # Or global
  git clone https://github.com/<your-github-username>/business-validator-skill.git ~/.gemini/config/skills/business-validator
  ```

---

## Calculator & Test Suite

Run the zero-dependency unit-economics & stress-test calculator directly with Node.js:

```bash
# B2B SaaS with 30% organic share and $1,000 setup capex
node scripts/viability_math.mjs --price 79 --direct-cost 6 --fixed-monthly 1800 --cac 150 --organic-share 0.3 --monthly-churn 0.05 --capital 18000 --upfront-capex 1000 --target-monthly-units 60

# Delivery cloud kitchen with 25% aggregator fee, 3% refunds, 25% organic repeat, $5,000 fit-out capex, and an optional $5,000 loan at 12% APR
node scripts/viability_math.mjs --price 16 --platform-fee 0.25 --refund-rate 0.03 --direct-cost 5.6 --fixed-monthly 4200 --cac 8 --organic-share 0.25 --repeat 3 --capital 10000 --loan-amount 5000 --loan-apr 12 --loan-term-months 36 --upfront-capex 5000 --target-monthly-units 900

# Marketplace keeping 15% take-rate on $100 GMV
node scripts/viability_math.mjs --price 100 --take-rate 0.15 --refund-rate 0.03 --direct-cost 2 --fixed-monthly 2000 --cac 25 --repeat 6 --capital 15000
```

Run the full repository test suite and multi-archetype 5-year backtest:

```bash
node tests/run_tests.mjs
node scripts/backtest_archetypes.mjs
```

See [tests/eval_prompts.md](./tests/eval_prompts.md) to benchmark prompt behavior across Codex, Claude Code, and Antigravity.

---

## Before Pushing to GitHub (3-Step Publish Checklist)

1. **Set your real Git author identity** (replace placeholder values):
   ```bash
   git config user.name "Your Name"
   git config user.email "you@example.com"
   ```
2. **Update `<your-github-username>` in `README.md`** after creating a **Public** `business-validator-skill` repo on GitHub (without README/license initialization).
3. **Push and verify end-to-end installation**:
   ```bash
   git remote add origin https://github.com/<your-github-username>/business-validator-skill.git
   git branch -M main
   git push -u origin main
   npx skills add <your-github-username>/business-validator-skill
   ```
