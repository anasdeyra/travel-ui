import { describe, expect, it } from 'vitest';

import { formatDuration, minutesToIsoDuration, parseIsoDuration } from './duration';

describe('parseIsoDuration', () => {
  it.each([
    ['PT6H15M', 375],
    ['PT45M', 45],
    ['PT13H', 780],
    ['PT125M', 125],
    ['PT23H45M', 1425],
    ['P1DT2H30M', 1590],
    ['PT26H30M', 1590],
    ['PT6H15M30S', 376],
    ['PT6H15M29S', 375],
    ['PT0M', 0],
    ['P1D', 1440],
    ['PT90S', 2],
  ])('%s -> %i minutes', (input, expected) => {
    expect(parseIsoDuration(input)).toBe(expected);
  });

  it.each(['', 'P', 'PT', 'P1DT', '6h15m', 'P1M', 'P1Y', 'P1W', '-PT1H', 'PT-1H', 'PT1.5H', 'pt1h', ' PT1H', 'PT1H '])(
    'rejects %j',
    (input) => {
      expect(parseIsoDuration(input)).toBeUndefined();
    },
  );

  it('rejects values beyond safe integers', () => {
    expect(parseIsoDuration(`PT${'9'.repeat(400)}H`)).toBeUndefined();
  });
});

describe('formatDuration', () => {
  it('en narrow and long', () => {
    expect(formatDuration(375, 'en', 'narrow')).toBe('6h 15m');
    expect(formatDuration(375, 'en', 'long')).toBe('6 hours, 15 minutes');
  });

  it('defaults to en narrow', () => {
    expect(formatDuration(375)).toBe('6h 15m');
  });

  it('omits zero parts', () => {
    expect(formatDuration(45)).toBe('45m');
    expect(formatDuration(780)).toBe('13h');
  });

  it('normalizes minutes', () => {
    expect(formatDuration(125)).toBe('2h 5m');
  });

  it('keeps hours only above 24h', () => {
    expect(formatDuration(1590)).toBe('26h 30m');
    expect(formatDuration(1590, 'en', 'long')).toBe('26 hours, 30 minutes');
  });

  it('zero is 0m', () => {
    expect(formatDuration(0)).toBe('0m');
  });

  it('uses the singular', () => {
    expect(formatDuration(60, 'en', 'long')).toBe('1 hour');
    expect(formatDuration(61, 'en', 'long')).toBe('1 hour, 1 minute');
  });

  it('falls back to en on an invalid locale tag', () => {
    expect(formatDuration(375, 'en_US')).toBe('6h 15m');
  });

  it.each(['fr', 'de', 'ar', 'ja'])('%s equals the Intl composition', (locale) => {
    for (const style of ['narrow', 'long'] as const) {
      const unit = (value: number, name: string) =>
        new Intl.NumberFormat(locale, { style: 'unit', unit: name, unitDisplay: style }).format(value);
      const expected = new Intl.ListFormat(locale, { type: 'unit', style }).format([unit(6, 'hour'), unit(15, 'minute')]);
      expect(formatDuration(375, locale, style)).toBe(expected);
    }
  });
});

describe('minutesToIsoDuration', () => {
  it('formats whole minutes, keeps days as hours, and round-trips through parseIsoDuration', () => {
    expect(minutesToIsoDuration(375)).toBe('PT6H15M');
    expect(minutesToIsoDuration(0)).toBe('PT0H0M');
    expect(minutesToIsoDuration(1560)).toBe('PT26H0M');
    for (const m of [0, 5, 60, 375, 1560]) expect(parseIsoDuration(minutesToIsoDuration(m)!)).toBe(m);
  });

  it('passes undefined through', () => {
    expect(minutesToIsoDuration(undefined)).toBeUndefined();
  });
});
