import { describe, expect, it } from 'vitest';
import {
  formatMoney,
  getChargeDatesInMonth,
  getMonthlyRub,
  getUserShare,
  toRub,
} from './index';

describe('currency & billing math', () => {
  it('computes user share for shared subscriptions', () => {
    const share = getUserShare({
      price: 399,
      shared: { totalPeople: 4, participants: [] },
    });
    expect(share).toBeCloseTo(99.75);
  });

  it('converts foreign cycles to monthly RUB', () => {
    const rub = getMonthlyRub({
      price: 20,
      currency: 'USD',
      cycle: 'month',
      shared: null,
    });
    expect(rub).toBe(1940);

    const yearly = getMonthlyRub({
      price: 1200,
      currency: 'RUB',
      cycle: 'year',
      shared: null,
    });
    expect(yearly).toBe(100);
  });

  it('converts FX currency using rates table', () => {
    expect(toRub(10, 'EUR')).toBe(1050);
    expect(formatMoney(16.99, 'USD')).toContain('$');
  });

  it('projects monthly recurring charges into future calendar months', () => {
    expect(getChargeDatesInMonth('2026-11-18', 'month', 2026, 11)).toEqual(['2026-12-18']);
    expect(getChargeDatesInMonth('2026-11-18', 'month', 2026, 9)).toEqual([]);
  });

  it('does not repeat one-time trials in future months', () => {
    expect(getChargeDatesInMonth('2026-11-14', 'month', 2026, 10, true)).toEqual(['2026-11-14']);
    expect(getChargeDatesInMonth('2026-11-14', 'month', 2026, 11, true)).toEqual([]);
  });
});
