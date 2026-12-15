# Business Validator Skill (`business-validator`)

A cross-agent skill built on the open [Agent Skills (`SKILL.md`)](https://agentskills.io) standard that works across **OpenAI Codex**, **Claude Code**, **Google Antigravity**, and any `SKILL.md`-compatible AI agent.

Instead of giving generic encouragement, this skill makes the AI agent:
1. **Understand the business first** (offer, customer, business archetype, and proposed strategy).
2. **Ask only the missing critical questions** required to test survival (pricing, direct costs, acquisition channel, fixed overhead, runway, and strategy mechanics).
3. **Run deep research to find the hidden catch** (investigate real competitors, pricing, industry CAC/margin benchmarks, regulatory/platform traps, and industry failure post-mortems when search tools are available).
4. **Stress-test survival math & strategy fit** (does the business survive real-world unit economics, and does *this specific strategy* actually work for *this* business?).
5. **Deliver an honest verdict** (`SURVIVE`, `CONDITIONAL`, or `HIGH RISK OF FAILURE`), ranked failure modes, exact survival thresholds, and cheap 7–14 day validation experiments.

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
│   └── verdict-rubric.md                # Survival thresholds & report template
├── scripts/
│   └── viability_math.mjs               # Zero-dependency Node unit-economics calculator
└── examples/
    └── sample-evaluation.md             # End-to-end sample stress-test
```

---

## Installation (Codex, Claude Code, Antigravity)

> After pushing this repository to GitHub, replace `<your-github-username>` below with your GitHub handle.

### Option 1: Universal Skills CLI (`npx skills`)

Works across Codex, Claude Code, Antigravity, and other supported agents:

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

## Example Prompts

Once installed, ask your agent things like:
- *"Use the business-validator skill to test my idea: I want to launch a \$29/mo AI bookkeeping tool for local restaurants using cold email."*
- *"Will a neighborhood cloud kitchen survive if I compete by pricing 20% below restaurants on delivery apps?"*
- *"Stress-test my B2B agency strategy: \$1,500/mo retainers acquired via LinkedIn outbound."*

The agent will first ask you the missing financial and operational questions needed to evaluate the business honestly, then run the math and give a clear survival & strategy verdict.

---

## Optional Math Helper

Coding agents (or you) can also run the zero-dependency calculator directly with Node.js:

```bash
node scripts/viability_math.mjs --price 49 --direct-cost 15 --fixed-monthly 2000 --cac 30 --repeat 3 --capital 10000
```

---

## Security & Privacy

- **Zero-dependency script:** `scripts/viability_math.mjs` performs pure math only (no filesystem, network, or shell calls) with strict flag allowlisting.
- **Prompt-injection & query privacy:** Agents are instructed to treat fetched web content strictly as untrusted data and never send confidential user numbers or PII in search queries. See [SECURITY.md](./SECURITY.md).

---

## Pushing This Local Repo to GitHub

If you haven't created the GitHub repository yet:
1. Create a **Public** repository named `business-validator-skill` on GitHub (without initializing a README/license since this repo already has them).
2. Connect and push from `d:\REPO`:
   ```bash
   git remote add origin https://github.com/<your-github-username>/business-validator-skill.git
   git branch -M main
   git push -u origin main
   ```
