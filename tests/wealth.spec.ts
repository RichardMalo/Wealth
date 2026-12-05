import { describe, expect, it } from 'vitest';
import {
  analyzeWealth,
  diffYearsExact,
  parseDate,
  parseUrlInputs,
  runSimulation,
  sanitizeInputs,
  serializeUrlInputs
} from '../src/core/wealth.js';
import {
  buildCsvFilename,
  buildExecutiveSummary,
  buildScheduleCsv,
  formatCompactMoney,
  formatLiveCurrencyInput,
  parseCurrencyInput
} from '../src/core/format.js';
import { DEFAULT_INPUTS } from '../src/core/presets.js';

describe('TrueWealth Core Financial Engine', () => {
  it('compounds a pure lump sum identically across weekly, bi-weekly, monthly, and yearly under CAGR (effective) compounding', () => {
    const base = {
      ...DEFAULT_INPUTS,
      mode: 'age' as const,
      startAge: 20,
      endAge: 30,
      startingSum: 10_000,
      contributionAmount: 0,
      annualReturn: 10,
      feeRate: 0,
      inflationRate: 0,
      compounding: 'effective' as const
    };
    const expected = 10_000 * Math.pow(1.1, 10); // $25,937.424601

    for (const frequency of ['weekly', 'bi-weekly', 'monthly', 'yearly'] as const) {
      const sim = runSimulation({ ...base, frequency });
      expect(sim.endingBalance).toBeCloseTo(expected, 4);
      expect(sim.totalInvested).toBeCloseTo(10_000, 6);
      expect(sim.totalGrowth).toBeCloseTo(expected - 10_000, 4);
    }
  });

  it('matches exact textbook ordinary annuity formula for monthly recurring contributions', () => {
    const sim = runSimulation({
      ...DEFAULT_INPUTS,
      mode: 'age',
      startAge: 18,
      endAge: 65, // 47 years = 564 months
      startingSum: 0,
      contributionAmount: 250,
      frequency: 'monthly',
      annualReturn: 12,
      feeRate: 0,
      inflationRate: 0,
      compounding: 'monthly',
      contributionTiming: 'end'
    });
    const r = 0.01;
    const n = 47 * 12;
    const expected = 250 * ((Math.pow(1 + r, n) - 1) / r);
    expect(sim.endingBalance).toBeCloseTo(expected, 2);
    expect(sim.totalPeriods).toBe(n);
    expect(sim.years.length).toBe(47);
  });

  it('applies beginning-of-period contribution timing (annuity due = ordinary * (1 + r))', () => {
    const base = {
      ...DEFAULT_INPUTS,
      startAge: 25,
      endAge: 45,
      startingSum: 0,
      contributionAmount: 500,
      frequency: 'monthly' as const,
      annualReturn: 9,
      feeRate: 0,
      compounding: 'monthly' as const
    };
    const endSim = runSimulation({ ...base, contributionTiming: 'end' });
    const startSim = runSimulation({ ...base, contributionTiming: 'start' });
    expect(startSim.endingBalance).toBeCloseTo(endSim.endingBalance * (1 + 0.09 / 12), 2);
  });

  it('accurately models an 18-year-old investing to age 65 in S&P 500 (10.2%)', () => {
    const a = analyzeWealth({
      ...DEFAULT_INPUTS,
      startAge: 18,
      endAge: 65,
      startingSum: 1000,
      contributionAmount: 250,
      frequency: 'monthly',
      annualReturn: 10.2,
      feeRate: 0.03,
      inflationRate: 2.5
    });

    expect(a.hasPlan).toBe(true);
    expect(a.plan.horizonYears).toBe(47);
    expect(a.plan.totalInvested).toBe(1000 + 250 * 12 * 47); // $142,000
    expect(a.plan.endingBalance).toBeGreaterThan(2_500_000);
    expect(a.plan.growthSharePct).toBeGreaterThan(93);
    expect(a.plan.realEndingBalance).toBeCloseTo(a.plan.endingBalance / Math.pow(1.025, 47), 2);
    expect(a.advantageOverHysa).toBeGreaterThan(2_000_000);
  });

  it('supports exact calendar date horizons including fractional dates', () => {
    expect(diffYearsExact(parseDate('2026-01-01'), parseDate('2066-01-01'))).toBeCloseTo(40, 6);
    const a = analyzeWealth({
      ...DEFAULT_INPUTS,
      mode: 'date',
      startDate: '2026-01-01',
      endDate: '2056-07-01', // 30.5 years
      startingSum: 10_000,
      contributionAmount: 100,
      frequency: 'weekly',
      annualReturn: 10.2
    });
    expect(a.plan.horizonYears).toBeGreaterThan(30.45);
    expect(a.plan.horizonYears).toBeLessThan(30.55);
    expect(a.plan.years.length).toBe(31);
  });

  it('tracks exact fee drag against a zero-fee twin run and warns on high fees', () => {
    const aHighFee = analyzeWealth({
      ...DEFAULT_INPUTS,
      startAge: 25,
      endAge: 65,
      startingSum: 10_000,
      contributionAmount: 500,
      annualReturn: 10,
      feeRate: 1.0
    });
    const aZeroFee = analyzeWealth({
      ...DEFAULT_INPUTS,
      startAge: 25,
      endAge: 65,
      startingSum: 10_000,
      contributionAmount: 500,
      annualReturn: 10,
      feeRate: 0
    });
    expect(aHighFee.plan.totalFeeDrag).toBeCloseTo(aZeroFee.plan.endingBalance - aHighFee.plan.endingBalance, 2);
    expect(aHighFee.plan.totalFeeDrag).toBeGreaterThan(500_000);
    expect(aHighFee.notes.some((n) => n.level === 'warn' && n.action?.patch.feeRate === 0.03)).toBe(true);
  });

  it('correctly applies annual contribution escalation, yearly lump sums, and one-time windfalls', () => {
    const base = analyzeWealth({
      ...DEFAULT_INPUTS,
      startAge: 25,
      endAge: 45,
      startingSum: 5000,
      contributionAmount: 500,
      annualEscalation: 0,
      annualLumpSum: 0,
      oneTimeBoost: 0
    });
    const accelerated = analyzeWealth({
      ...DEFAULT_INPUTS,
      startAge: 25,
      endAge: 45,
      startingSum: 5000,
      contributionAmount: 500,
      annualEscalation: 5,
      annualLumpSum: 2000,
      lumpSumTiming: 'start',
      oneTimeBoost: 10_000,
      oneTimeBoostDate: DEFAULT_INPUTS.startDate
    });
    expect(accelerated.plan.totalInvested).toBeGreaterThan(base.plan.totalInvested + 50_000);
    expect(accelerated.plan.endingBalance).toBeGreaterThan(base.plan.endingBalance);
  });

  it('round-trips inputs cleanly through URL query parameters', () => {
    const custom = sanitizeInputs({
      currency: 'CAD',
      mode: 'age',
      startAge: 22,
      endAge: 58,
      startingSum: 15_000,
      contributionAmount: 125,
      frequency: 'bi-weekly',
      annualReturn: 8.5,
      inflationRate: 2.2,
      feeRate: 0.2,
      annualEscalation: 3,
      annualLumpSum: 2500,
      lumpSumTiming: 'start',
      oneTimeBoost: 5000,
      oneTimeBoostDate: '2028-06-01',
      compounding: 'monthly',
      contributionTiming: 'start',
      safeWithdrawalRate: 3.5,
      showRealDollars: true
    });
    const qs = serializeUrlInputs(custom);
    const parsed = parseUrlInputs(qs);
    expect(parsed).not.toBeNull();
    const hydrated = sanitizeInputs(parsed!);
    expect(hydrated.currency).toBe('CAD');
    expect(hydrated.startAge).toBe(22);
    expect(hydrated.endAge).toBe(58);
    expect(hydrated.frequency).toBe('bi-weekly');
    expect(hydrated.contributionAmount).toBe(125);
    expect(hydrated.annualReturn).toBe(8.5);
    expect(hydrated.annualEscalation).toBe(3);
    expect(hydrated.showRealDollars).toBe(true);
  });

  it('formats compact money, live currency inputs, CSV exports, and executive summaries', () => {
    expect(formatCompactMoney(950, 'USD')).toBe('$950');
    expect(formatCompactMoney(125_000, 'USD')).toBe('$125k');
    expect(formatCompactMoney(2_450_000, 'USD')).toBe('$2.45M');
    expect(formatCompactMoney(1_200_000_000, 'GBP')).toBe('£1.2B');

    const masked = formatLiveCurrencyInput('1250000', 7);
    expect(masked.value).toBe('1,250,000');
    expect(masked.caret).toBe(9);
    expect(parseCurrencyInput('$1,250,000.50')).toBe(1_250_000.5);

    const a = analyzeWealth(DEFAULT_INPUTS);
    expect(buildCsvFilename(a, 'yearly')).toMatch(/^truewealth-USD-age18-65-10\.2pct-yearly\.csv$/);
    const csv = buildScheduleCsv(a, 'yearly');
    expect(csv.split('\n').length).toBe(48); // header + 47 years
    const brief = buildExecutiveSummary(a);
    expect(brief).toContain('TrueWealth — Executive Wealth Projection');
    expect(brief).toContain('Age 18 → Age 65');
  });
});
