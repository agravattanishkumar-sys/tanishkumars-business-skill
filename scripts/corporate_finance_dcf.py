#!/usr/bin/env python3
"""
Zero-dependency Python Corporate Finance DCF & WACC Sensitivity Calculator.
Inspired by awesome-claude-corporate-skills & financial-analyst skills.
Uses Python standard library only (no pip installs required).

Usage:
  python scripts/corporate_finance_dcf.py --self-test
  python scripts/corporate_finance_dcf.py --cashflows 10000,25000,45000,70000,95000 --wacc 0.15 --exit-multiple 4
"""
import argparse
import json
import sys


def compute_dcf(cashflows, wacc=0.15, exit_multiple=4.0):
    if not cashflows:
        raise ValueError("At least one annual cashflow value is required")
    if wacc <= 0 or wacc >= 1:
        raise ValueError("wacc must be between 0 and 1 (e.g. 0.15 for 15%)")
    if exit_multiple < 0:
        raise ValueError("exit_multiple cannot be negative")

    pv_cashflows = sum(cf / ((1.0 + wacc) ** (idx + 1)) for idx, cf in enumerate(cashflows))
    terminal_value = max(0.0, cashflows[-1] * exit_multiple)
    pv_terminal = terminal_value / ((1.0 + wacc) ** len(cashflows))
    enterprise_value = pv_cashflows + pv_terminal

    wacc_grid = []
    for rate in (0.10, 0.12, 0.15, 0.18, 0.22):
        pv_cf = sum(cf / ((1.0 + rate) ** (idx + 1)) for idx, cf in enumerate(cashflows))
        pv_tv = terminal_value / ((1.0 + rate) ** len(cashflows))
        wacc_grid.append({"waccPct": round(rate * 100, 1), "enterpriseValue": round(pv_cf + pv_tv, 2)})

    return {
        "years": len(cashflows),
        "waccPct": round(wacc * 100, 1),
        "exitMultiple": exit_multiple,
        "pvOperatingCashflows": round(pv_cashflows, 2),
        "terminalValue": round(terminal_value, 2),
        "pvTerminalValue": round(pv_terminal, 2),
        "enterpriseValueDcf": round(enterprise_value, 2),
        "waccSensitivityGrid": wacc_grid,
    }


def main():
    parser = argparse.ArgumentParser(description="Zero-dependency Corporate Finance DCF & WACC calculator")
    parser.add_argument("--cashflows", help="Comma-separated annual free cashflows (e.g. 12000,28000,45000,62000,85000)")
    parser.add_argument("--wacc", type=float, default=0.15, help="Discount rate (default 0.15)")
    parser.add_argument("--exit-multiple", type=float, default=4.0, help="Terminal cashflow multiple (default 4.0)")
    parser.add_argument("--self-test", action="store_true", help="Run built-in verification test")
    args = parser.parse_args()

    if args.self_test:
        res = compute_dcf([10000, 20000, 35000, 50000, 70000], wacc=0.15, exit_multiple=4.0)
        assert res["enterpriseValueDcf"] > 200000, f"Unexpected DCF output: {res}"
        print(json.dumps({"selfTest": "PASS", **res}))
        return

    if not args.cashflows:
        parser.print_help()
        sys.exit(1)

    flows = [float(x.strip()) for x in args.cashflows.split(",") if x.strip()]
    print(json.dumps(compute_dcf(flows, wacc=args.wacc, exit_multiple=args.exit_multiple), indent=2))


if __name__ == "__main__":
    main()
