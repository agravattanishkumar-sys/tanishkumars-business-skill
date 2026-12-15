# Multi-MCP Handoff & Execution Workflows

`business-validator-mcp` acts as the **pre-flight financial safety gate** before an agent touches live advertising, storefront, or CRM MCP servers.

---

## 1. Recommended Multi-MCP Stack Pattern

1. **Validate Unit Economics First (`evaluate_business_viability`):**
   - Pass user pricing, fees, COGS, fixed burn, loan terms, and target units.
   - Read `guardrails.recommendedDirectiveCap`, `metrics.maxAllowableCacFor3xLtv`, and `capitalAllocation.recommendedMonthlyAdBudgetCap`.
   - **Hard Gate:** If `recommendedDirectiveCap === "KILL"`, **stop**—never launch paid ad campaigns or create store inventory until pricing/costs change.
2. **Pull Regional Permits & Catches (`get_industry_benchmarks`):**
   - Check `mandatoryDay1Permits` and `silentCatches` for the target region (`india`, `us_canada`, `uk_eu`, `sea`, `latam`, `mena`) before provisioning storefront or payment gateways.
3. **Select Ad Tactics & Stop-Loss Rules (`backtest_tycoon_strategies`):**
   - Extract `advertisingPlan.cacTier`, `advertisingPlan.primaryAdTactics`, `advertisingPlan.avoidChannels`, and `advertisingPlan.stopLossRule`.

---

## 2. Handoff Guardrails for Downstream Execution MCPs

- **Before calling Meta Ads / Google Ads MCPs:**
  - Set daily/monthly campaign budget ceiling `<= recommendedMonthlyAdBudgetCap / 30` per day.
  - Configure automated pause rule matching `advertisingPlan.stopLossRule` (`1.5x maxAllowableCacFor3xLtv` spent with zero conversions).
  - Block broad cold campaigns if `advertisingPlan.cacTier === "MICRO (<10)"`.
- **Before calling Shopify / Storefront MCPs:**
  - Use `recommendations.fixMyBusiness.targetPriceForGo` or bundle pricing (`--tiers`) rather than launching unprofitable low-AOV single SKUs.
  - Enable prepaid/OTP verification if `data/benchmarks.json` flags high regional COD RTO (`15%–35%`).
