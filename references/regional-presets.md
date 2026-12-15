# Regional Benchmarks, Payment Fees & Hidden-Cost Presets

Use these regional baselines during **Phase 3 (Deep Research)** and **Phase 4 (Stress-Testing)** when evaluating a business outside generic US assumptions. Always verify live local rates for the specific niche and city before finalizing numbers.

---

## 1. India

- **Payment & Platform Economics:**
  - UPI / RuPay gateway fees: typically **0%–0.5%** (or flat platform fee); Cards/Netbanking: **~2.0% + 18% GST**.
  - **D2C Cash-on-Delivery (COD) Catch:** Often **50%–75%** of D2C orders choose COD; Return-to-Origin (**RTO**) on COD orders commonly hits **15%–35%**, costing double forward + reverse logistics with ₹0 revenue.
  - Marketplace / Delivery commissions: Food aggregators (Swiggy/Zomato) commonly take **22%–32%+** effective commission plus ad boosts/packaging; quick-commerce/marketplaces often take **15%–30%**.
- **Paid Acquisition & Price Sensitivity:**
  - Meta/Google CPMs are much lower than the US, **but** average order values (₹399–₹1,499) and high COD RTO mean effective CAC per *delivered paid order* can still eat 35%–60% of margin.
- **Compliance & Licensing Triggers:**
  - GST registration threshold & e-commerce mandatory GST rules; **FSSAI** registration/state license for any food/beverage; Shop & Establishment / Municipal Trade License for offline spaces.

---

## 2. United States & Canada

- **Payment & Platform Economics:**
  - Stripe / Shopify Payments: **~2.9% + \$0.30** per card transaction.
  - Marketplace / App commissions: App Store / Google Play **15%–30%**; Amazon FBA + referral + PPC ads often consume **35%–50%** of gross retail price; DoorDash/UberEats **15%–30%**.
- **Paid Acquisition & Cost Structure:**
  - Cold Meta/TikTok B2C D2C CAC commonly runs **\$30–\$75+**; B2C SaaS CAC via paid social frequently hits **\$35–\$90+**.
  - Physical parcel shipping + returns (10%–20% in apparel/D2C) make sub-\$30 physical AOVs fragile unless bundled or high-repeat.
- **Compliance & Licensing Triggers:**
  - State sales tax nexus, local health department / cottage food laws, LLC/business license, commercial general liability insurance, and HIPAA/CCPA where applicable.

---

## 3. United Kingdom & European Union

- **Payment & VAT Catch:**
  - **VAT (19%–27% standard rate across EU; 20% UK):** Consumers see VAT-inclusive prices—make sure unit economics deduct VAT from gross ticket price *before* computing contribution margin.
  - Card fees: **~1.5%–2.9% + €0.25/£0.20**; strict **14-day distance-selling right of withdrawal** increases e-commerce return rates.
- **Compliance & Labor:**
  - Strict **GDPR** data compliance for SaaS/AI tools; higher employer payroll/social contributions for local service/retail staffing; local council licensing for food/hospitality.

---

## 4. Southeast Asia (Singapore, Indonesia, Philippines, Vietnam, Malaysia, Thailand)

- **Channel & Marketplace Dominance:**
  - Shopee / Lazada / TikTok Shop / Grab dominate discovery—platform commissions + campaign vouchers + affiliate fees frequently total **12%–25%+**.
  - Outside Singapore, **COD + chat-commerce (WhatsApp/LINE/Messenger)** remains common, requiring manual ops/COD verification to prevent fake orders.

---

## 5. LATAM & MENA (Brazil, Mexico, UAE, Saudi Arabia)

- **LATAM:**
  - High reliance on local instant rails (**Pix** in Brazil, **OXXO/SPEI** in Mexico), installment payments (with merchant financing cost), and import/customs duties on physical goods; MercadoLibre/Rappi fees take **15%–30%**.
- **MENA (UAE / Saudi Arabia):**
  - High digital spend per capita, **but** strict trade-license setup costs (mainland vs. free zone fees upfront), commercial rent deposits, and bilingual/localization expectations; COD still significant outside tier-1 card segments.

---

## How to Apply These Presets

1. Match the user's **Wave 1 location** to the matching region above.
2. Adjust `realizedRevenue` and `directCost` for local taxes (VAT/GST), COD RTO (`--refund-rate`), local gateway/aggregator commissions (`--platform-fee`), and realistic regional CAC.
3. Flag any upfront licensing/deposit cost inside `--upfront-capex` so runway reflects true launch cash.
