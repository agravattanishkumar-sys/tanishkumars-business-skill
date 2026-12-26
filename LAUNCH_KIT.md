# GitHub Stars, Certification & Distribution Launch Kit

Everything needed to certify `tanishkumars-business-skill` across AI ecosystems and drive organic developer stars once commits are pushed.

---

## Step 1: Push Commits, Set Topics & Publish `v1.0.0` Release

1. **Push all local commits & tag `v1.0.0`** (triggers `.github/workflows/test.yml`, `.github/workflows/pages.yml`, and `.github/workflows/release.yml` automatically):
   ```bash
   git -C d:\REPO push origin main
   git -C d:\REPO tag -a v1.0.0 -m "v1.0.0: Institutional Business Validator Suite"
   git -C d:\REPO push origin v1.0.0
   ```
2. **Enable GitHub Pages** in `Settings -> Pages -> Source: GitHub Actions` so the Web Simulator goes live at:
   `https://agravattanishkumar-sys.github.io/tanishkumars-business-skill/web/`
3. **Update GitHub Repo "About" Sidebar** (gear icon on top-right of repo page):
   - **Website:** `https://agravattanishkumar-sys.github.io/tanishkumars-business-skill/web/`
   - **Description:** `Zero-dependency AI agent skill, 9-tool MCP server & browser simulator that stress-tests business ideas, local permits, loan DSCR & 5-year cash survival (Excel/HTML exports).`
   - **Topics:** `agent-skills`, `claude-code`, `codex`, `mcp-server`, `gemini-cli`, `startup-validation`, `unit-economics`, `financial-modeling`, `business-plan`, `antigravity`
4. **Optional npm publish** (enables zero-clone `npx` and Official MCP Registry `server.json` resolution):
   ```bash
   npm publish --access public
   ```

---

## Step 2: Get Certified & Listed Across Official Registries

1. **Official MCP Registry (`server.json` is already in repo root):**
   ```bash
   # Download mcp-publisher from https://github.com/modelcontextprotocol/registry/releases
   mcp-publisher login
   mcp-publisher validate
   mcp-publisher publish
   ```
2. **Smithery & Glama Verification:**
   - Sign in with GitHub on `https://smithery.ai` and `https://glama.ai`, claim `agravattanishkumar-sys/tanishkumars-business-skill`, and verify license + tool schemas.
3. **Anthropic Official Claude Plugin Directory:**
   - Run `claude plugin validate --strict` locally.
   - Submit via Anthropic's Developer Portal at `https://clau.de/plugin-directory-submission` (do **not** open a PR on `anthropics/claude-plugins-official`, as PRs are closed automatically).
4. **OpenSSF Best Practices Badge:**
   - Register at `https://www.bestpractices.dev` using your public GitHub URL and add the resulting passing badge to `README.md`.

---

## Step 3: Ready-to-Submit Pull Request Entries (Community Awesome Lists)

Unlike Anthropic's official repo, these popular GitHub lists actively merge PRs:

### For `ComposioHQ/awesome-claude-skills` & `BehiSecc/awesome-claude-skills`
```markdown
- [business-validator](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill) — Zero-dependency business stress-tester with multi-agent council runner, offline Stripe/UPI CSV ledger importer, 5-tab live-formula Excel (.xlsx) & interactive SVG HTML investor report exports, 5-year cashflow simulator, and 9-tool MCP server.
```

### For `punkpeye/awesome-mcp-servers` & `appcypher/awesome-mcp-servers`
```markdown
- [agravattanishkumar-sys/tanishkumars-business-skill](https://github.com/agravattanishkumar-sys/tanishkumars-business-skill) 📇 🏠 - Zero-dependency 9-tool MCP server for business unit-economics stress-testing, 4-persona council review, PII-stripped ledger CSV import, post-launch forecast calibration, and interactive investor reports.
```

---

## Step 4: Proof-First Launch Posts (Show HN, Reddit & LinkedIn/X)

### Hacker News (`Show HN`)
- **Title:** `Show HN: Zero-dependency AI skill & 9-tool MCP server to stress-test business math (Excel + interactive HTML out)`
- **Body:** Link directly to the Live Web Simulator (`https://agravattanishkumar-sys.github.io/tanishkumars-business-skill/web/`) and highlight how a D2C cold-brew scenario with 25% platform fees + thin margins gets capped at `KILL`, outputting a 5-tab live-formula `.xlsx` and standalone interactive SVG HTML dashboard with zero backend servers or npm dependencies.

### Reddit (`r/ClaudeAI`, `r/startups`, `r/SideProject`)
- Lead with concrete output proof (the Tornado sensitivity bars, Day-1 municipal permit catches, and Month-by-Month runway chart) and mention `npx skills add agravattanishkumar-sys/tanishkumars-business-skill` plus zero external telemetry (`SECURITY.md`).

---

## Step 5: How to Keep Updating Your Repo & Publishing New Versions

Whenever you make new changes or add new features in `d:\REPO`:

1. **Test, Audit Manifests & Sync Local Skill + ZIPs in One Command:**
   ```bash
   npm test
   npm run verify-manifests
   npm run accuracy
   npm run eval
   npm run sync-local
   ```
2. **Push Changes to GitHub `main`:**
   ```bash
   git -C d:\REPO add -A
   git -C d:\REPO commit -m "feat: describe your upgrade"
   git -C d:\REPO push origin main
   ```
3. **Cut a New Versioned GitHub Release + Publish to npm & MCP Registry:**
   - Bump `"version"` consistently in `package.json`, `server.json`, `.claude-plugin/plugin.json`, and `gemini-extension.json` (verified by `npm run verify-manifests`).
   - Run:
     ```bash
     git -C d:\REPO tag -a v1.0.1 -m "v1.0.1 release"
     git -C d:\REPO push origin v1.0.1
     npm publish --access public
     mcp-publisher validate && mcp-publisher publish
     ```
   - GitHub Actions (`.github/workflows/release.yml`) automatically attaches fresh `business-validator-skill.zip` and `business-validator-plugin.zip` files to every `v*` tag release!
