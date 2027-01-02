#!/usr/bin/env python3
"""
Generate a crisp, lightweight 4-frame looping GIF walkthrough (`assets/demo-walkthrough.gif`)
for README.md so visitors immediately see the 3-Click Wizard -> KILL catch -> Turnaround ->
5-Tab Excel & Verdict Card exports in 8 seconds.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path(__file__).resolve().parent.parent
OUT_GIF = REPO_ROOT / "assets" / "demo-walkthrough.gif"

W, H = 960, 540

def load_font(size, bold=False):
    candidates = (
        ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf"]
        if bold
        else ["C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf"]
    )
    for fp in candidates:
        p = Path(fp)
        if p.exists():
            try:
                return ImageFont.truetype(str(p), size)
            except OSError:
                pass
    return ImageFont.load_default()

F_TAG = load_font(18, bold=True)
F_H1 = load_font(34, bold=True)
F_SUB = load_font(20, bold=False)
F_CARD_T = load_font(17, bold=True)
F_CARD_V = load_font(28, bold=True)
F_FOOT = load_font(16, bold=False)

FRAMES = [
    {
        "step": "STEP 1 OF 4 · 3-CLICK WEB WIZARD (ZERO INSTALL)",
        "title": "Pick Any Business, Region & Price in 10 Seconds",
        "sub": "SaaS, D2C, Local Cafe, Agency, Marketplace or Content · 6 Global Regions",
        "accent": "#38bdf8",
        "badge": "TRY DEMO",
        "badge_bg": "#0284c7",
        "cards": [
            ("Business Type", "D2C Cold Brew Box", "#38bdf8"),
            ("Selling Price / COGS", "$18.00 / $13.50", "#f8fafc"),
            ("Platform Cut + Paid Ads", "25% Fee · $22.50 CAC", "#f59e0b"),
        ],
        "footer": "Open live Web Simulator or run: npx skills add agravattanishkumar-sys/tanishkumars-business-skill",
    },
    {
        "step": "STEP 2 OF 4 · AUTOMATIC CATCH & TRAP DETECTION",
        "title": "Catches Hidden Margin & Cashflow Traps Before You Spend",
        "sub": "Tests Base vs. Stress (+50% CAC, +15% Costs, -25% Retention), Permits & DSCR",
        "accent": "#ef4444",
        "badge": "VERDICT: KILL",
        "badge_bg": "#dc2626",
        "cards": [
            ("First-Order Cash Kept", "-$4.50 LOSS / SALE", "#ef4444"),
            ("Burn Multiple / Proof", "High Cash Burn · Guessed", "#f59e0b"),
            ("Tuesday Reality Check", "RTO returns eat ad ROI", "#ef4444"),
        ],
        "footer": "Protected against blind optimism: hard cashflow & municipal permit guardrails lock KILL.",
    },
    {
        "step": "STEP 3 OF 4 · 4-PERSONA COUNCIL + 50-BOOK TURNAROUND",
        "title": "AI Suggests Concrete Pricing, Bundle & Channel Fixes",
        "sub": "CFO · Municipal Auditor · Mom-Test Buyer · Strategy Red Team + 50-Book Canon",
        "accent": "#22c55e",
        "badge": "FIXED -> GO",
        "badge_bg": "#16a34a",
        "cards": [
            ("Fix-My-Business Pivot", "Prepaid 3-Pack @ $54", "#22c55e"),
            ("LTV:CAC / Stress Net", "4.8x -> 12.6x · Safe", "#38bdf8"),
            ("3-Book Track Selected", "$100M Offers -> Mom Test", "#a855f7"),
        ],
        "footer": "Switch output tone cleanly: Simple English · Hinglish (India) · Espanol · Boardroom VC",
    },
    {
        "step": "STEP 4 OF 4 · ONE-CLICK 9-FILE DILIGENCE BUNDLE",
        "title": "Export Excel, Interactive SVG HTML & Verdict Cards",
        "sub": "Ready for co-founders, bank loan officers, mentors, and investors",
        "accent": "#38bdf8",
        "badge": "9-FILE EXPORT",
        "badge_bg": "#2563eb",
        "cards": [
            ("5-Tab Live Excel (.xlsx)", "Assumptions -> DCF & SAFE", "#22c55e"),
            ("Interactive HTML Report", "Live SVG Charts & Print PDF", "#38bdf8"),
            ("Shareable Verdict Card", "1200x630 PNG / SVG", "#f59e0b"),
        ],
        "footer": "github.com/agravattanishkumar-sys/tanishkumars-business-skill · MIT License · Zero Dependencies",
    },
]

def render_frame(spec):
    img = Image.new("RGB", (W, H), "#0b1120")
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([22, 22, W - 22, H - 22], radius=20, fill="#0f172a", outline="#24324d", width=2)
    d.text((52, 50), spec["step"], fill=spec["accent"], font=F_TAG)

    d.rounded_rectangle([W - 255, 42, W - 48, 86], radius=22, fill=spec["badge_bg"])
    d.text((W - 235, 53), spec["badge"], fill="#ffffff", font=F_TAG)

    d.text((52, 102), spec["title"], fill="#f8fafc", font=F_H1)
    d.text((52, 154), spec["sub"], fill="#94a3b8", font=F_SUB)

    cw = 266
    gap = 24
    start_x = 52
    for idx, (label, val, col) in enumerate(spec["cards"]):
        x0 = start_x + idx * (cw + gap)
        y0, y1 = 218, 392
        d.rounded_rectangle([x0, y0, x0 + cw, y1], radius=14, fill="#131c31", outline="#334155", width=2)
        d.text((x0 + 18, y0 + 24), label, fill="#94a3b8", font=F_CARD_T)
        d.text((x0 + 18, y0 + 78), val, fill=col, font=F_CARD_V)

    d.rounded_rectangle([52, 428, W - 52, 488], radius=12, fill="#131c31", outline="#1e293b", width=1)
    d.text((70, 448), spec["footer"], fill="#cbd5e1", font=F_FOOT)
    return img.convert("P", palette=Image.ADAPTIVE)

def main():
    OUT_GIF.parent.mkdir(parents=True, exist_ok=True)
    imgs = [render_frame(spec) for spec in FRAMES]
    imgs[0].save(
        OUT_GIF,
        save_all=True,
        append_images=imgs[1:],
        duration=2200,
        loop=0,
        optimize=True,
    )
    print(f"Generated {OUT_GIF} ({OUT_GIF.stat().st_size} bytes)")

if __name__ == "__main__":
    main()
