# Business Validator Skill (`business-validator`)

A cross-agent skill built on the open [Agent Skills (`SKILL.md`)](https://agentskills.io) standard that works across **OpenAI Codex**, **Claude Code**, **Google Antigravity**, and any `SKILL.md`-compatible AI agent.

Instead of giving generic cheerleading, this skill forces any capable AI agent through a rigorous, evidence-first validation pipeline:
0. **Model & Tool Capability Gate**: Works across Codex, Claude Code, Antigravity, and other `SKILL.md` agents—while automatically refusing lightweight/mini/flash-lite models that cannot reliably execute deep multi-source research or multi-horizon sustainability modeling.
1. **Understand, Restate Hypothesis & Lock Location**: Classifies the business archetype, turns the pitch into a falsifiable one-sentence hypothesis, and requires the **exact target location/area**.
2. **Ask Only Missing Critical Questions**: Gathers location, target buyer urgency, pricing/take-rate/refunds, direct costs, acquisition plan, capacity, and runway before judging.
3. **Run Exhaustive Deep Research & Local Competitor Mapping ("Find the Catch")**: Runs multi-wave searches across web indexes, local directories/reviews, pricing pages, failure post-mortems, and regional regulations to find **existing operators already running that business in that exact area**, local saturation, and real CAC/margin benchmarks.
4. **Stress-Test Math, Strategy & Adversarial Panel**:
   - Computes Base Case **plus** Stress Case (`CAC +50%`, `direct cost +15%`, `retention -25%`) and Severe Case unit economics via `scripts/viability_math.mjs`.
   - Explicitly tests whether the user's **proposed strategy** fits or breaks in that exact business (including 90-day incumbent counter-moves).
   - Simulates a **3-Persona Adversarial Panel** (Skeptical Customer, Competitor CEO, Skeptical CFO) and ranks the **Riskiest Assumptions**.
5. **Deliver Scored Verdict (`GO` / `PIVOT` / `KILL`), Sustainability Forecast & Mom Test Plan**: Outputs a 100-point weighted scorecard, **6-month / 1–2 year / 3–5 year sustainability predictions**, survival thresholds, and cheap 7–14 day validation experiments + non-leading Mom Test interview questions.

---

## Repository Structure

```text
business-validator-skill/
├── SKILL.md                             # Core cross-agent skill instructions
├── README.md                            # Setup & usage guide
├── SECURITY.md                          # Security & privacy guardrails
├── LICENSE                              # MIT License
├── references/
│   ├── discovery-questions.md           # Archetype-specific intake questions
│   ├── deep-research-protocol.md        # Deep research checklist to find hidden catches
│   ├── strategy-stress-tests.md         # Failure-mode tests for common strategies
│   ├── adversarial-and-scoring.md       # 3-persona panel, assumptions matrix, 100-pt scorecard, Mom Test
│   └── verdict-rubric.md                # Directive mapping & structured report template
├── scripts/
│   └── viability_math.mjs               # Zero-dependency Node unit-economics & stress-test calculator
├── examples/
│   └── sample-evaluation.md             # End-to-end sample stress-test
└── tests/
    └── run_tests.mjs                    # Automated math, scenario, link & skill-compliance test suite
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
# Standard / D2C / Service example
node scripts/viability_math.mjs --price 49 --direct-cost 15 --fixed-monthly 2000 --cac 30 --repeat 3 --capital 10000 --target-monthly-units 120

# Subscription / SaaS example
node scripts/viability_math.mjs --price 29 --direct-cost 4 --fixed-monthly 1500 --cac 60 --monthly-churn 0.08 --capital 12000

# Marketplace example (15% take-rate on $100 GMV, 3% refund rate)
node scripts/viability_math.mjs --price 100 --take-rate 0.15 --refund-rate 0.03 --direct-cost 2 --fixed-monthly 2000 --cac 25 --repeat 6 --capital 15000
```

Run the full repository test suite (calculator edge cases, archetypes, frontmatter, and link checks):

```bash
node tests/run_tests.mjs
```

---

## Pushing This Local Repo to GitHub

1. Create a **Public** repository named `business-validator-skill` on GitHub (leave README/license unchecked so it starts empty).
2. Connect and push from `d:\REPO`:
   ```bash
   git remote add origin https://github.com/<your-github-username>/business-validator-skill.git
   git branch -M main
   git push -u origin main
   ```
