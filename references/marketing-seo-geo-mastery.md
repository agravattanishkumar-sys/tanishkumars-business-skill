# Marketing Survival, SEO / AEO / GEO, Copy Grader & Channel Paths

Combines *Corey Haines `marketingskills`*, *Marketing OS* (0–100 grader + 18 hooks), and *Claude Marketing* (SEO, AEO, GEO & channel audits) into zero-dependency scripts (`scripts/marketing_audit.mjs`) and exact survival rules.

---

## 1. The Marketing Survival Question ("What If Marketing Fails?")

Before recommending any channel, run the **`ifNoGoodMarketing`** scenario in `viability_math.mjs` (`2x CAC`, `-50% organic`, `-35% volume`):
- If **net cash stays positive**, the business survives on organic referrals, location footfall, or repeat subscriptions even when ads stumble.
- If **net cash turns deeply negative**, marketing IS the oxygen tank—you **must** pick a CAC-matched channel path, tighten copy before spending 1 rupee/dollar, and run a 7-day capped micro-test under `stopLossRule`.

---

## 2. Exact Marketing Path & Social Media Selector

Match the path strictly to `archetype` and `maxAllowableCacFor3xLtv` (never suggest paid ads when `maxAllowableCac < $25`):

| Business Type | Primary Growth Path (Do First) | Best Social / Discovery Platforms | Channel Trap to Avoid |
| :--- | :--- | :--- | :--- |
| **B2B SaaS / Tool** | High-intent Search + Comparison SEO/AEO + Cold Outbound | **LinkedIn** (pain demos), **YouTube** (how-to search) | Generic Instagram awareness ads |
| **D2C / Physical** | Before/After UGC Video + Prepaid Bundle Perks + WhatsApp CRM | **Instagram Reels**, **YouTube Shorts**, **Pinterest/TikTok** | Single cheap item cold ads killed by shipping/RTO |
| **Local / Food / Shop** | **Google Maps / Business Profile** (4.5+★) + Direct QR Cards + Office Bulk | **2–5 km Geo Reels** + **WhatsApp neighborhood groups** | Paying 25–35% aggregator sponsored fees on repeats |
| **Agency / Service** | Warm Referrals + Free 10-Min Audit Outbound + Retainer Case Proof | **LinkedIn** daily proof + **YouTube/X** teardowns | Broad Meta/Display brand ads |
| **Marketplace / Content** | Niche supply seeding (1 city/topic) + Owned Email/WhatsApp list | **Niche Communities (Reddit/WhatsApp)** + **YouTube/X** | Multi-city blitzscaling ads before liquidity |

---

## 3. Van Westendorp 4-Question Pricing Survey & `product-marketing-context.json`

Before locking prices, ask 10 target buyers:
1. *"At what price is this so cheap you'd doubt the quality?"* (Too Cheap)
2. *"At what price is this a great bargain?"* (Good Value)
3. *"At what price does it start feeling expensive, yet worth considering?"* (Expensive)
4. *"At what price is it too expensive to buy?"* (Too Expensive)

Keep reusable positioning (`targetBuyer`, `dreamOutcome`, `recommendedJsonLd`) inside `productMarketingContext` from `marketing_audit.mjs` so landing pages, ads, and emails stay 100% consistent.

---

## 4. Brand-Voice Calibration, 0–100 Copy Grader & SEO / AEO / GEO Readiness

Run `node scripts/marketing_audit.mjs --archetype <type> --max-cac <num> --voice-samples "sample1|sample2" --headline "..." --guarantee "..." --cta "..." --has-schema`:
- **Founder Brand-Voice Calibration (`brandVoiceProfile` + `calibratedOutreachTemplates`):** Analyzes 2–3 real founder messages (sentence length, energy, directness) and strips AI clichés (*delve, synergy, elevate, game-changer*) to generate natural cold emails and WhatsApp follow-ups matching the user's real voice.
- **Minimum Launch Standard:** Score `>= 80/100` (`STRONG`). Reject vague AI fluff (`synergy`, `world-class`, `revolutionize`).
- **SEO + AEO + GEO Checklist:** Put exact prices, city/service radius, and FAQ answers in crawlable HTML + valid **JSON-LD Schema** (`LocalBusiness` / `Product` / `SoftwareApplication`) so traditional search (SEO) **and** AI Answer Engines like ChatGPT/Gemini/Perplexity (AEO/GEO) cite your business accurately.
