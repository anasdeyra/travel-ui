import { describe, expect, it } from 'vitest';

import { ageOn, formatDate, monthsBetween } from './date';
import { asciiDigits, dateShape, dateText, isIsoDate, maskDate, parseDate, type DateShape } from './dateInput';

/** Types one character at a time, as the field does. */
const type = (text: string, shape: DateShape) => [...text].reduce((shown, char) => maskDate(shown + char, shown, shape), '');
const gb = dateShape('en-GB');
const us = dateShape('en');
const ja = dateShape('ja');

describe('dateShape', () => {
  it.each([
    ['en', '03/27/1988'],
    ['en-GB', '27/03/1988'],
    ['de', '27.03.1988'],
    ['ar', '27/03/1988'],
    ['ja', '1988/03/27'],
    ['en_US', '03/27/1988'],
  ])('%s writes %s', (locale, text) => {
    expect(dateText('1988-03-27', dateShape(locale))).toBe(text);
  });
});

describe('isIsoDate', () => {
  it('takes real dates only', () => {
    expect(['1988-02-29', '1988-02-30', '1989-02-29', '1988-13-01', '05/03/1988'].map(isIsoDate)).toEqual([true, false, false, false, false]);
  });

  it('keeps the Gregorian calendar in a locale that asks for another', () => {
    expect(dateText('1988-03-05', dateShape('en-u-ca-chinese'))).toBe('03/05/1988');
  });
});

describe('maskDate', () => {
  it.each([
    ['05031988', gb, '05/03/1988'],
    ['5/3/1988', gb, '05/03/1988'],
    ['531', gb, '05/31/'],
    ['27', gb, '27/'],
    ['03271988', us, '03/27/1988'],
    ['19880327', ja, '1988/03/27'],
    ['٠٥٠٣١٩٨٨', gb, '05/03/1988'],
    ['05/03/19881', gb, '05/03/1988'],
    ['19081988', gb, '19/08/1988'],
    ['20/3/1988', gb, '20/03/1988'],
    ['1988-03-27', gb, '1988-03-27'],
    ['2003-05-14', us, '2003-05-14'],
    ['19880327', us, '19880327'],
    ['1988-03-27', ja, '1988/03/27'],
  ])('typing %s shows %s', (typed, shape, shown) => {
    expect(type(typed, shape)).toBe(shown);
  });

  it('lets a person delete an added separator', () => {
    expect(maskDate('27', '27/', gb)).toBe('27');
  });

  it('leaves a pasted ISO date and a month name alone', () => {
    expect(maskDate('1988-03-05', '', gb)).toBe('1988-03-05');
    expect(maskDate('5 Mar', '5 Ma', gb)).toBe('5 Mar');
  });
});

describe('parseDate', () => {
  it.each([
    ['5/3/88', gb, 'en-GB'],
    ['03/05/1988', us, 'en'],
    ['1988-03-05', us, 'en'],
    ['5 March 1988', us, 'en'],
    ['March 5, 1988', gb, 'en-GB'],
    ['05MAR88', us, 'en'],
    ['05 MAR/MARS 1988', dateShape('fr'), 'fr'],
    ['5 mars 1988', dateShape('fr'), 'fr'],
    ['1988年3月5日', ja, 'ja'],
  ])('reads %s', (text, shape, locale) => {
    expect(parseDate(text, shape, locale, 2027)).toBe('1988-03-05');
  });

  it('swaps day and month only when the locale order is not a real date', () => {
    expect(parseDate('25/12/1988', us, 'en', 2027)).toBe('1988-12-25');
    expect(parseDate('05/12/1988', us, 'en', 2027)).toBe('1988-05-12');
  });

  it('keeps a two-digit year at or before the latest year', () => {
    expect(parseDate('05/03/27', gb, 'en-GB', 2027)).toBe('2027-03-05');
    expect(parseDate('05/03/28', gb, 'en-GB', 2027)).toBe('1928-03-05');
    expect(parseDate('05/03/31', gb, 'en-GB', 2057)).toBe('2031-03-05');
  });

  it.each(['31/02/1988', '05/03/198', '05/03', '5 jui 1988', 'soon', ''])('rejects %s', (text) => {
    expect(parseDate(text, dateShape('fr'), 'fr', 2027)).toBeUndefined();
  });
});

describe('ages and words', () => {
  it('counts whole years and months', () => {
    expect(ageOn('2025-03-14', '2027-03-13')).toBe(1);
    expect(ageOn('2025-03-14', '2027-03-14')).toBe(2);
    expect(ageOn('2024-02-29', '2026-02-28')).toBe(1);
    expect(monthsBetween('2026-07-28', '2027-03-14')).toBe(7);
  });

  it('writes the month as a word', () => {
    expect(formatDate('1988-03-05', 'en')).toBe('March 5, 1988');
    expect(formatDate('1988-03-05', 'fr')).toBe('5 mars 1988');
  });

  it('reads full-width and Arabic digits', () => {
    expect(asciiDigits('１２٣۴')).toBe('1234');
  });
});
