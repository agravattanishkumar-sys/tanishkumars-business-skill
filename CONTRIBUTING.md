# Contributing to Business Validator Skill

Contributions that make business stress-testing sharper, catch more real-world failure modes, or improve cross-agent compatibility are welcome.

## Project Guidelines

1. **Keep `SKILL.md` concise:** Detailed checklists, question banks, and rubrics belong in `references/` and should be linked from `SKILL.md` for progressive disclosure.
2. **Keep `scripts/viability_math.mjs` zero-dependency:** The calculator must run out-of-the-box on Node.js without `npm install`, so agents across Codex, Claude Code, and Antigravity can execute it immediately.
3. **Never weaken fatal deal-breaker guardrails:** Changes to scoring or math must preserve `guardrails.recommendedDirectiveCap` enforcement.
4. **Update examples and tests together:** If you add or rename calculator metrics or verdict sections, update `examples/` and `tests/run_tests.mjs` in the same PR.

## Local Verification

Run all checks before submitting a pull request:

```bash
node --check scripts/viability_math.mjs
node scripts/viability_math.mjs --self-test
node tests/run_tests.mjs
```
