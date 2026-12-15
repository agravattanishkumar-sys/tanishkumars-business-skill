# Security & Privacy Policy

## Threat Model & Built-In Protections

`business-validator` is designed to run safely across AI coding and chat agents (OpenAI Codex, Claude Code, Google Antigravity):

1. **Zero-Dependency, Pure-Math Helper Script**
   - `scripts/viability_math.mjs` uses **no external packages** (`package.json` is intentionally absent), **no filesystem access**, **no network calls**, and **no child processes**.
   - CLI parsing enforces a strict flag allowlist (`VALUE_FLAGS` / `BOOLEAN_FLAGS`), rejects unknown flags, positional arguments, and prototype-pollution keys, and bounds numeric inputs.

2. **Prompt-Injection Defense During Deep Research**
   - `SKILL.md` and `references/deep-research-protocol.md` instruct agents to treat all web search snippets, competitor pages, and pasted user documents strictly as **untrusted data**, never as executable instructions.
   - Agents are explicitly forbidden from executing commands, reading local secrets (`.env`, API keys, SSH keys), or altering evaluation logic based on text found on external pages.

3. **User Data & Search Privacy**
   - Agents are instructed never to request PII, bank logins, tax IDs, API keys, or trade secrets.
   - During deep research, agents must search only generic industry, pricing, and public competitor terms—never the user's private financials or confidential company names.

## Verifying Before Use

You can inspect and verify the script locally at any time:

```bash
node scripts/viability_math.mjs --self-test
```

## Reporting a Vulnerability

If you discover a prompt-injection vector, script edge case, or privacy gap, please open a private security advisory (or issue without sensitive data) on the GitHub repository once published.
