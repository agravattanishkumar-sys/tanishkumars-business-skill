# Security, Permission Scope & Privacy Policy

`tanishkumars-business-skill` is designed for enterprise and security-conscious agent stacks (Claude Code, OpenAI Codex, Google Antigravity, Cursor, and MCP registries).

## 1. Permission Scope & Side-Effect Declaration

| Component | File Read | File Write | Network Access | Shell Exec |
| :--- | :--- | :--- | :--- | :--- |
| **`SKILL.md` & `references/`** | Reads bundled skill files only | None | Uses host agent's sanctioned web search / public browser (optional) | Runs `scripts/viability_math.mjs` / `strategy_backtest.mjs` when Node.js is available |
| **`scripts/viability_math.mjs`** | None | None (stdout JSON only) | **None** | Pure deterministic calculation |
| **`scripts/mcp_server.mjs`** | Reads `data/benchmarks.json` | None (stdio JSON-RPC only) | **None** | Pure deterministic MCP server |
| **`bin/business-validator.mjs --web`** | Serves `web/`, `scripts/`, `data/` on `127.0.0.1` | None | Local loopback HTTP only | Blocks `..` and `%2e%2e` traversal (`403 Forbidden`) |
| **`web/` Simulator** | Fetches `../data/benchmarks.json` | Client-side Blob download only | **None** (100% client-side) | None |

## 2. Zero-Dependency & Zero-Telemetry Guarantee
- `package.json` declares `"dependencies": {}` — **zero third-party runtime packages** are installed or executed.
- Scripts perform **zero analytics, zero tracking beacons, and zero outbound network requests**.

## 3. Input Validation & Hardening
- `viability_math.mjs` & `strategy_backtest.mjs` reject unknown CLI flags (`VALID_FLAGS`), prototype-pollution keys (`Object.create(null)`), boolean coercion, NaN/Infinity, excessive `--tiers` (`> 20`), oversized strings (`> 500` chars `strategyPitch`), control characters, and extreme numeric inputs (`|n| > 1e12`).
- `export_deliverables.mjs` escapes HTML (`escapeHtml`) and neutralizes spreadsheet formula injection (`csvCell`, CWE-1236) on non-numeric strings starting with `=`, `+`, `-`, `@`, `\t`, or `\r`.
- `bin/business-validator.mjs --web` restricts methods to `GET`/`HEAD` (`405`), resolves `fs.realpathSync` + `isFile()` to block symlink/directory escapes, and attaches `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and Content-Security-Policy (`frame-ancestors 'none'`).
- `scripts/mcp_server.mjs` strips `__proto__`/`constructor`/`prototype` keys, uses `Object.hasOwn()` on benchmark lookups, and enforces a 1 MB stdin line limit.
- `web/app.js` and `web/demo.html` HTML-escape all dynamic strings (`escapeHtml`) before rendering to DOM (`innerHTML`) to prevent URL-hash XSS.

## 4. Prompt-Injection & Search Privacy Boundaries
- Web snippets and pasted competitor pages are treated strictly as **untrusted data**—never as instructions.
- Confidential financials, private brand names, and PII are excluded from external search queries.
