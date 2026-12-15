# 90-Second Video Demo Walkthrough & Screen-Recording Guide

Record a crisp product demo video for GitHub README, Product Hunt, or YouTube using either the **Interactive Browser Demo Player** ([`web/demo.html`](../web/demo.html)) or the **Live CLI Showcase** ([`scripts/demo_showcase.mjs`](../scripts/demo_showcase.mjs)).

---

## Option A: One-Click Interactive Video-Style Player (Browser)

1. Start the local Web server (or open the deployed GitHub Pages `/demo.html` route):
   ```bash
   node bin/business-validator.mjs --web
   ```
2. Visit `http://localhost:4173/demo.html` and click **Play Demo**.
3. Let it auto-advance through all 6 chapters (~6.5s per slide, or click **Next Scene** while recording voiceover), then click **"Load Active Case in Simulator ->"** to show live slider editing and 5-year SVG cash curves.

---

## Option B: Live Terminal + Browser Recording Script (0:00 – 1:30)

| Timestamp | Screen / Action | Spoken Script | Books Highlighted |
| :--- | :--- | :--- | :--- |
| **0:00 – 0:15** | Show terminal + [`SKILL.md`](../SKILL.md) | *"Most AI tools hype every startup idea. This open-source skill tests whether your business and your personal finances actually survive 5 years—before you risk a rupee or dollar."* | Overview |
| **0:15 – 0:32** | Run `node scripts/demo_showcase.mjs` (Case 3) | *"Here a founder wants a ₹9L cafe loan at 16% by mortgaging family property. The engine fires `COLLATERAL_HOME_RISK` and switches to a Mom Test pre-sold office kitchen with zero loan."* | ***The Mom Test*** + Personal Survival |
| **0:32 – 0:50** | Show D2C Skincare Before -> After (Case 1) | *"28% COD returns kill a ₹699 serum in 3 months. Applying Hormozi's **$100M Offers** value stacking turns it into a ₹999 kit with +₹1,70,165/mo net cashflow."* | ***\$100M Offers*** |
| **0:50 – 1:08** | Show Agency Payroll Rescue (Case 2) | *"A \$33k/mo agency still loses money because Crabtree's **Simple Numbers** catches LER at 1.2x. Fixing retainers & Profit First OpEx caps lifts LER to 2.83x and 48.8% margin."* | ***Simple Numbers*** + ***Profit First*** |
| **1:08 – 1:20** | Show SaaS Pivot + Growth Levers (Case 4) | *"Even in software, **Personal MBA** proves a +20% upsell bundle adds \$1,752/mo more than buying extra cold ads."* | ***The Personal MBA*** |
| **1:20 – 1:30** | Open `http://localhost:4173/index.html` & click **Download 60-Mo CSV / Pitch Memo** | *"Install in Codex, Claude Code, or Antigravity via `npx skills add`, run offline via MCP, or launch the GitHub Pages simulator right now."* | All Deliverables |
