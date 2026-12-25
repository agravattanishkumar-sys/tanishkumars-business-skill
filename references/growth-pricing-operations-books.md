# Growth, Pricing Elasticity, Habit Retention & Operations Books Playbook

Every one of these **10 books** is wired directly into `scripts/viability_math.mjs` (`--viral-k`, `--price-elasticity`, `--habit-frequency`) and `scripts/marketing_audit.mjs`:

---

## 1. Acquisition, Channels & Viral Math
- ***\$100M Leads* (Alex Hormozi):** Computes `requiredDailyLeads` (`marketing_audit.mjs`) and enforces the **Rule of 100** (100 daily warm/cold reachouts or 100 mins content before buying unvalidated ads) across the Core Four lead channels.
- ***Traction* (Gabriel Weinberg & Justin Mares):** Runs the **Bullseye 3-Channel Shootout** across 19 possible channels—run 3 cheap \$50–\$200 tests across your top 3 Inner Ring channels for 7–14 days, keep #1, cut the rest.
- ***Hacking Growth* (Sean Ellis & Morgan Brown):** Models `--viral-k` (`K = invites × conversion %`) in `viability_math.mjs` to compound organic referrals, plus ranks growth fixes with **ICE (`Impact × Confidence × Ease`)**.

---

## 2. Conversion Copy & Sophistication Psychology
- ***Breakthrough Advertising* (Eugene Schwartz):** Classifies niche **Market Sophistication Stages 1–5** (`--sophistication 1..5`). In crowded Stage 4–5 categories, generic claims fail and drop scores—the offer **must** name a **Unique Mechanism** (`--mechanism`).
- ***Influence* (Robert Cialdini) & *Scientific Advertising* (Claude Hopkins):** Audits headlines/offers for Reciprocity (free checklist/audit), Social Proof numbers, Scarcity/Capacity caps, Authority/Guarantees, and mandatory UTM/QR/coupon attribution (`--has-tracking`).

---

## 3. Pricing Elasticity, Habit Retention & Stage Metrics
- ***Monetizing Innovation* (Ramanujam & Tacke) & *Strategy and Tactics of Pricing* (Nagle):** Pass `--price-elasticity` (e.g. `0.8` low vs. `2.2` elastic). Prevents blind `+15%` price hikes when high buyer sensitivity (`HIGH_PRICE_ELASTICITY_TRAP`) would cut volume more than margin gains.
- ***Hooked* (Nir Eyal):** Pass `--habit-frequency` (`daily | weekly | monthly | one_off`). Flags SaaS/content subscriptions stuck on one-off usage (`LOW_HABIT_RETENTION_RISK`) until a Trigger → Action → Variable Reward → Stored Investment loop is designed.
- ***Lean Analytics* (Croll & Yoskovitz):** Displays the model's exact **One Metric That Matters (OMTM)** in `operationsAndRetention.omtmAndStage` and `benchmarks.json`.

---

## 4. Founder Delegation & Throughput Bottleneck
- ***The E-Myth Revisited* (Michael Gerber):** Flags `E_MYTH_TECHNICIAN_TRAP` when `founderHoursPerWeek > 55` and `monthlyLabor === 0` (working *in* a stressful job rather than building SOPs).
- ***The Goal* (Eliyahu Goldratt — Theory of Constraints):** Identifies `goldrattPrimaryBottleneck` across Unit Margin Leak, Working-Capital Cash Lag, Fulfillment Capacity, Demand Generation, and Retention/Delegation so the founder fixes the real bottleneck first.
