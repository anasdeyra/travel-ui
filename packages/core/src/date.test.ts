import { describe, expect, it } from 'vitest';

import { addDays, daysBetween } from './date';

describe('addDays', () => {
  it.each([
    ['2027-01-31', 1, '2027-02-01'],
    ['2027-12-31', 1, '2028-01-01'],
    ['2028-02-28', 1, '2028-02-29'],
    ['2028-02-29', 1, '2028-03-01'],
    ['2027-03-01', -1, '2027-02-28'],
    ['2027-01-01', -1, '2026-12-31'],
    ['2027-01-12', 0, '2027-01-12'],
  ])('%s + %i = %s', (date, days, expected) => expect(addDays(date, days)).toBe(expected));
});

describe('daysBetween', () => {
  it.each([
    ['2027-01-12', '2027-01-19', 7],
    ['2027-01-31', '2027-02-01', 1],
    ['2027-12-31', '2028-01-01', 1],
    ['2028-02-28', '2028-03-01', 2],
    ['2027-01-19', '2027-01-12', -7],
    ['2027-01-12', '2027-01-12', 0],
  ])('%s to %s = %i', (from, to, expected) => expect(daysBetween(from, to)).toBe(expected));
});
