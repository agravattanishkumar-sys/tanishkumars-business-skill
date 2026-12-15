# Smoke-Test Landing Page & Ad Creative Templates

Use these ready-to-customize templates during **Phase 5 (7–14 Day Validation Plan)** so founders test real buyer demand *before* spending major capital.

> **Skill Script Shortcut:** Generate a ready-to-host HTML waitlist/pre-order page in 1 second from the skill folder:
> `node ./scripts/export_deliverables.mjs --smoke-test --title "Pilot Offer" --price "$49" > smoke-test.html`

---

## 1. Three Ready-to-Test Ad & Outreach Hooks (Pick by CAC Tier)

### Hook A — Micro/Low CAC (`< $40`: Reels / TikTok / WhatsApp / Bag-Insert)
- **Visual/Opening (First 3 Seconds):** Show the exact messy workaround the customer hates (*"Still losing ₹X / 3 hours a week doing [old habit]?"*).
- **Offer CTA:** *"Pilot batch for [target city/group] at [Bundle Price] — reply 'PILOT' or reserve in 30 seconds."*
- **Pass Criteria:** ≥ 10 paid deposits or ≥ 5% checkout-intent click rate from 200 targeted views/messages.

### Hook B — Medium CAC (`$40–$150`: Google Search / Geo-Fenced Meta + Lead Magnet)
- **Headline:** *"[Outcome] for [Specific Buyer] in [City/Niche] — Free [Audit/Calculator/Sample] Before You Pay"*
- **Subhead:** *"Fixed [Price] with zero hidden [competitor complaint]."*
- **Pass Criteria:** Cost per qualified lead ≤ `maxAllowableCacFor3xLtv / 4` (assuming 25% lead-to-paid close).

### Hook C — High-Ticket B2B (`$150+`: LinkedIn / Cold Email Outbound)
- **3-Line Message:**
  1. *"Noticed [specific public trigger: e.g., managing 15+ Texas properties / hiring 4 new drivers]."*
  2. *"Most [role] teams lose [\$X/week or fine risk] chasing [specific manual task] in spreadsheets."*
  3. *"Can I send a free 5-minute audit on your current setup this Thursday? No pitch if it doesn't save you 5+ hrs/week."*
- **Pass Criteria:** ≥ 8% positive reply rate and ≥ 3 paid concierge pilots from 100 targeted outreach messages.

---

## 2. 15-Minute Deposit Smoke-Test Checklist
1. Export a simple landing page (`--smoke-test pilot.html`) or Google Form + Stripe/Razorpay payment link.
2. State **real price** upfront (free waitlists lie; paid ₹99/\$10 refundable deposits or pre-orders tell the truth).
3. Track **Visitors -> Checkout Clicks -> Paid Deposits** over 7–14 days before ordering inventory or signing a lease.
