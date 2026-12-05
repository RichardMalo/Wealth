# TrueWealth
> **An Atelier-Grade, Private Wealth & Stock Market Compounding Calculator**  
> *Minimalist Luxury | High Horology Precision | 100% Client-Side | Zero Tracking or Cloud Storage*

---

### Repository & Live Link
- **GitHub Repository:** [https://github.com/RichardMalo/Wealth](https://github.com/RichardMalo/Wealth) (`https://github.com/RichardMalo/Wealth.git`)
- **GitHub Pages (Live):** [https://richardmalo.github.io/Wealth/](https://richardmalo.github.io/Wealth/)

---

## Overview

**TrueWealth** illustrates the extraordinary power of long-term compounding across the many ways of growing your money. Built in the same architectural spirit and Prada-grade Milanese design language as **TrueMortgage**, it combines zero external UI/charting dependencies with a custom HiDPI Retina Canvas charting engine for microsecond interactive updates and complete client-side privacy.

---

## Key Features

### Flexible Age & Calendar Horizons
- **By Age Mode**: Default **Age 18 → Age 65** (with one-tap target pills for `45`, `55`, `60`, `65`, `70` and tactile hairline sliders).
- **By Date Mode**: Exact custom start date to end date calendar timelines (`10y`, `20y`, `30y`, `40y`, `47y`, or any custom date pair).

### S&P 500 Historical & Custom Return Benchmarks
- One-tap market presets: **S&P 500 Historical (10.2% nominal)**, **S&P 500 Real (7.0%)**, **Balanced 60/40 (8.0%)**, **Conservative (5.0%)**, and **High-Yield Savings (4.0%)** — plus full custom rate slider and `±0.5%` micro-steppers.
- **Starting Sum + Multi-Frequency Recurring Deposits**: Full support for **Weekly (52/yr)**, **Bi-Weekly (26/yr)**, **Monthly (12/yr)**, and **Yearly (1/yr)** contributions, plus **Step-Up by Age** (Career Ladder, Gradual, Peak Earner, or custom age milestones), **Step-Up by Time Frame** (increase deposits every 1, 2, 5, or custom years by a set dollar amount), annual percentage raises, yearly bonus lump sums, and one-time windfalls.
- **Real-World Precision**: Today's Dollars (inflation-adjusted) hero toggle, expense ratio / advisory fee drag modeling (`0%` to `5%`), exact CAGR or nominal compounding options, and Safe Withdrawal Rate (`4%` SWR) monthly retirement income.

### Interactive 8-Slide Retina Canvas Chart Suite
Zero-dependency HiDPI Canvas 2D engine with touch-swipe, keyboard navigation, hover scrubbing, dark-glass floating tooltips, fullscreen expand (`+`/`−`), and plain-English takeaway captions:
1. **Wealth Growth Over Time**: Stacked Starting Sum, Contributions, and Compound Growth gradients, real/nominal companion curve, Pinned Plan A violet ghost curve, and clickable Milestone Jewels.
2. **Annual Wealth Engine**: Stacked yearly bars contrasting your deposits against passive annual compounding gains.
3. **Cost of Waiting**: Visualizes the real dollar cost of delaying your start by 2, 5, 10, or 15 years.
4. **Many Ways to Grow**: Click-to-apply leaderboard comparing HYSA, 60/40, S&P 500, annual career escalation, extra boosts, and 2× deposits.
5. **Compounding Tipping Point**: Marks the exact crossover age/year where your money earns more per year than you contribute.
6. **Contribution Power Curve**: Dual-axis ending wealth & monthly 4% SWR income sweep — click any point to apply that deposit level.
7. **Market Scenarios & S&P 500 History**: Compares 4%–12% paths layered over an authentic **1928–2024 S&P 500 rolling historical window envelope** (10th–90th percentile).
8. **Final Wealth Breakdown**: Side-by-side Nominal Wealth (with optional Fee Drag cap) vs. Today's Purchasing Power.

### Executive Decision Suite
- **Pin & Compare (Plan A vs. Plan B)**: Live delta badges, Swap/Restore/Clear bar, and ghost trajectory comparison.
- **Reverse Goal-Seeker**: Analytically solves the exact Weekly/Bi-Weekly/Monthly/Yearly contribution needed to hit `$500k`, `$1M`, `$2M`, `$5M`, or any custom wealth goal.
- **Prada Wealth Horizons**: Interactive landmark cards (`⚡ Crossover`, `◈ First $100K`, `½ 50% Growth`, `★ Millionaire`, `♛ Target Horizon`) with click-to-locate halo row highlight in the schedule.
- **Data Portability**: Full Yearly & Period CSV export, one-click Executive Summary copy, shareable URL links, Dark/Light themes, and Print Statement mode (`@media print`).

---

## Development & Testing

```bash
npm install
npm run dev      # Local dev server (http://localhost:5174)
npm test         # Vitest unit test suite
npm run build    # TypeScript check + Vite production bundle
npm run test:e2e # Playwright browser E2E suite
```
