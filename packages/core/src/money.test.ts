import { describe, expect, it } from 'vitest';

import { formatMoney, sumMoney } from './money';

const intl = (locale: string, currency: string, amount: string, digits?: number) =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    ...(digits === undefined ? {} : { minimumFractionDigits: digits, maximumFractionDigits: digits }),
  }).format(amount as Intl.StringNumericLiteral);

describe('formatMoney', () => {
  it('formats common currencies in en', () => {
    expect(formatMoney({ amount: '1234.50', currency: 'EUR' }, 'en')).toBe('€1,234.50');
    expect(formatMoney({ amount: '389.00', currency: 'USD' }, 'en')).toBe('$389.00');
  });

  it('uses the currency minor unit: JPY 0 digits, KWD 3 digits', () => {
    expect(formatMoney({ amount: '12000', currency: 'JPY' }, 'en')).toBe('¥12,000');
    expect(formatMoney({ amount: '12000.00', currency: 'JPY' }, 'en')).toBe('¥12,000');
    expect(formatMoney({ amount: '123.450', currency: 'KWD' }, 'en')).toContain('123.450');
    expect(formatMoney({ amount: '123.4', currency: 'KWD' }, 'en')).toContain('123.400');
  });

  it('pads to the minor unit', () => {
    expect(formatMoney({ amount: '1234.5', currency: 'EUR' }, 'en')).toBe('€1,234.50');
    expect(formatMoney({ amount: '7', currency: 'EUR' }, 'en')).toBe('€7.00');
  });

  it('keeps extra significant decimals, never rounds', () => {
    expect(formatMoney({ amount: '10.005', currency: 'EUR' }, 'en')).toBe('€10.005');
    expect(formatMoney({ amount: '10.0050', currency: 'EUR' }, 'en')).toBe('€10.005');
  });

  it('handles negative and zero', () => {
    expect(formatMoney({ amount: '-120.00', currency: 'EUR' }, 'en')).toBe('-€120.00');
    expect(formatMoney({ amount: '0.00', currency: 'EUR' }, 'en')).toBe('€0.00');
  });

  it('is exact beyond 2^53', () => {
    expect(formatMoney({ amount: '12345678901234567.89', currency: 'USD' }, 'en')).toBe('$12,345,678,901,234,567.89');
  });

  it('returns undefined for an invalid amount', () => {
    for (const amount of ['12,50', 'abc', '', '1e3', ' 1.00', '1.', '.5']) {
      expect(formatMoney({ amount, currency: 'EUR' }, 'en')).toBeUndefined();
    }
  });

  it('returns undefined for an invalid currency', () => {
    expect(formatMoney({ amount: '1.00', currency: 'eu' }, 'en')).toBeUndefined();
    expect(formatMoney({ amount: '1.00', currency: '' }, 'en')).toBeUndefined();
  });

  it('falls back to en for an invalid locale', () => {
    expect(formatMoney({ amount: '1234.50', currency: 'EUR' }, 'en_US')).toBe('€1,234.50');
  });

  it('defaults to en', () => {
    expect(formatMoney({ amount: '1234.50', currency: 'EUR' })).toBe('€1,234.50');
  });

  it('prints negative zero without a sign', () => {
    expect(formatMoney({ amount: '-0.00', currency: 'EUR' }, 'en')).toBe('€0.00');
  });

  it.each(['fr', 'de', 'ar', 'ja'])('matches Intl in %s', (locale) => {
    expect(formatMoney({ amount: '1234.50', currency: 'EUR' }, locale)).toBe(intl(locale, 'EUR', '1234.50'));
    expect(formatMoney({ amount: '12000', currency: 'JPY' }, locale)).toBe(intl(locale, 'JPY', '12000'));
    expect(formatMoney({ amount: '10.005', currency: 'EUR' }, locale)).toBe(intl(locale, 'EUR', '10.005', 3));
  });
});

describe('sumMoney', () => {
  const eur = (amount: string) => ({ amount, currency: 'EUR' });

  it('adds exactly, with no float error', () => {
    expect(sumMoney([eur('0.1'), eur('0.2')])).toEqual(eur('0.3'));
    expect(sumMoney([eur('45.00'), eur('12.40'), eur('14.60')])).toEqual(eur('72.00'));
  });

  it('keeps the longest scale', () => {
    expect(sumMoney([eur('45.00'), eur('12.4')])).toEqual(eur('57.40'));
    expect(sumMoney([{ amount: '48200', currency: 'JPY' }, { amount: '11380', currency: 'JPY' }])).toEqual({ amount: '59580', currency: 'JPY' });
  });

  it('handles signs and values beyond 2^53', () => {
    expect(sumMoney([eur('10.00'), eur('-50.00')])).toEqual(eur('-40.00'));
    expect(sumMoney([eur('-0.05'), eur('0.03')])).toEqual(eur('-0.02'));
    expect(sumMoney([eur('9007199254740993.01'), eur('0.01')])).toEqual(eur('9007199254740993.02'));
  });

  it('returns undefined for an empty list, mixed currencies or a bad amount', () => {
    expect(sumMoney([])).toBeUndefined();
    expect(sumMoney([eur('1.00'), { amount: '1.00', currency: 'USD' }])).toBeUndefined();
    expect(sumMoney([eur('1.00'), eur('abc')])).toBeUndefined();
  });
});
