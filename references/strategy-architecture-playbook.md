# Strategy Architecture & 2029+ Future-Proofing Playbook

Use these four foundational strategy books alongside [Strategy Stress-Tests](./strategy-stress-tests.md) and `scripts/strategy_backtest.mjs` (`strategyArchitecture`) to evaluate whether a user's strategy is **real**, **defensible against copycats**, and **future-proof for 2029+**.

---

## 1. *Good Strategy / Bad Strategy* (Richard Rumelt)

### Bad Strategy Red Flags (Call These Out Immediately)
1. **Fluff:** Buzzwords (*"AI-powered synergy"*, *"world-class quality"*, *"best customer service"*) with no concrete mechanism.
2. **Mistaking Goals for Strategy:** *"Hit ₹1 Crore in 6 months"* or *"Become #1 in my city"* is a goal, **not** a strategy explaining *how*.
3. **Failure to Face the Obstacle:** Ignoring the #1 bottleneck (e.g., high ad cost, thin margin, or saturated street).

### The 3-Part Kernel of Good Strategy
Every valid strategy must pass all three:
1. **Diagnosis:** Name the single hardest obstacle blocking this business right now.
2. **Guiding Policy:** Pick a clear approach to overcome or bypass that obstacle.
3. **Coherent Actions:** Make sure price, shop location, ad channels, and budget reinforce each other instead of fighting each other.

---

## 2. *Playing to Win* (A.G. Lafley & Roger Martin)

Check all **5 Strategic Choices** as one connected cascade:
1. **Winning Aspiration:** Clear, realistic profit & survival goal.
2. **Where to Play:** Exact narrow customer segment, city/area, channel, and product—never *"everyone everywhere."*
3. **How to Win:** Choose either **Genuine Structural Low Cost** OR **Clear Higher-Value Differentiation**—never get **Stuck in the Middle** (average value with no cost advantage).
4. **Capabilities Required:** Skills, equipment, permits, or partnerships needed to deliver that win.
5. **Management Systems:** Weekly Profit First (10th & 25th), LER, and LTV:CAC tracking.

---

## 3. *7 Powers* (Hamilton Helmer) — Will Rivals Copy & Crush You?

Every durable moat has a **Benefit** (higher value or lower cost) + a **Barrier** (why rivals can't copy it). Check which of the **7 Powers** protect the business:

1. **Scale Economies:** Lower cost per unit because you buy/ship/produce in larger volume.
2. **Network Economies:** Every new user makes the product more valuable for all other users (marketplaces, communities).
3. **Counter-Positioning:** A smart new business model that big incumbents *refuse* to copy because doing so would cannibalize their own high-rent/legacy profits.
4. **Switching Costs:** Painful or annoying for buyers to leave once onboarded (workflows, compliance records, annual AMC, data lock-in).
5. **Branding:** Buyers willingly pay more because of years of consistent trust and reputation.
6. **Cornered Resource:** Exclusive location lease, patent, key talent, or exclusive supplier contract.
7. **Process Power:** Complex daily operating habits that take competitors years to replicate.

> **Moat Rule:** If **0 of 7 Powers** exist, warn clearly: *Even if Year 1 makes money, local copycats will squeeze profits by Year 2–3 unless you intentionally build Switching Costs, Counter-Positioning, or a Cornered Resource.*

---

## 4. *Blue Ocean Strategy* (Kim & Mauborgne) — Escape Bloody Price Wars

When local competitors saturate an area (**Red Ocean**), build a **4-Action ERRC Grid** so the founder stops fighting 20 identical rivals on price:
- **Eliminate:** Which costly industry habits do customers dislike or ignore? *(e.g., fancy dine-in seating, 25% app commissions on repeat orders)*
- **Reduce:** What can you cut far below rivals to slash fixed/unit cost? *(e.g., 4 hero combos instead of a 40-item menu)*
- **Raise:** What 1–2 things can you deliver far better than nearby rivals? *(e.g., 15-min delivery, hygiene photo proof, outcome guarantee)*
- **Create:** What brand-new value can you offer that nobody nearby sells today? *(e.g., B2B office lunch pass, automated compliance audit log)*

---

## 5. Future-Proofing for 2029+ (Live Calibration & AI-Era Resilience)

To keep this repository just as accurate in **2029 and beyond**:
1. **Never treat static benchmark numbers as permanent truth:** Always calibrate stored baselines (`data/benchmarks.json`, `regional-presets.md`) against **live current-year web search** for current ad CPMs, API/compute costs, delivery commissions, inflation, and tax/permit thresholds.
2. **AI Commoditization Test:** Ask whether newer/cheaper AI models make this product trivially free in 12–24 months. Thin "prompt-wrapper" software or generic content without proprietary workflow data, compliance lock-in, or real-world delivery fails unless pivoted.
3. **AEO + Owned Distribution:** Optimize for **AI Answer Engines (AEO)** (clear public pricing, structured specs, verified reviews) alongside Google/social search, AND capture owned customer contacts (WhatsApp/email) so zero-click AI summaries never cut off repeat sales.
4. **AI-Powered LER:** Use AI automation for support, bookkeeping, scheduling, and QA so a small team maintains `LER >= 2.5x`.
