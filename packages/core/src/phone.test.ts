import { describe, expect, it } from 'vitest';

import { countryList, countryName } from './country';
import { callingCode, countryCodes, mobileLength, readPhone, toE164 } from './phone';

describe('calling codes', () => {
  it('lists every country once, each with a code and a name', () => {
    const codes = countryCodes();
    expect(codes.length).toBeGreaterThan(235);
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) {
      expect(callingCode(code)).toMatch(/^[1-9]\d{0,2}$/);
      expect(countryName(code, 'en')).not.toBe(code);
    }
  });

  it('has no calling code that starts another one', () => {
    const codes = [...new Set(countryCodes().map(callingCode))];
    for (const a of codes) expect(codes.filter((b) => b !== a && b.startsWith(a))).toEqual([]);
  });

  it('sorts names in the locale', () => {
    const names = countryList('fr').map((c) => c.name);
    expect(names.indexOf('Égypte')).toBeLessThan(names.indexOf('Finlande'));
  });
});

// Groups are shown split by a dot between hair spaces.
const dotted = (number: string) => number.replaceAll(' ', '\u200A·\u200A');

describe('readPhone', () => {
  it.each([
    ['0639980012', 'FR', 'FR', '6 39 98 00 12'],
    ['+33 (0)6 39 98 00 12', 'TN', 'FR', '6 39 98 00 12'],
    ['0033639980012', 'TN', 'FR', '6 39 98 00 12'],
    ['07700 900123', 'GB', 'GB', '7700 900123'],
    ['1 (202) 555-0123', 'US', 'US', '202 555 0123'],
    ['+1 416 555 0123', 'CA', 'CA', '416 555 0123'],
    ['+1 416 555 0123', 'FR', 'US', '416 555 0123'],
    ['٢٠١٢٣٤٥٦', 'TN', 'TN', '20 123 456'],
  ])('reads %s', (text, from, country, number) => {
    expect(readPhone(text, from)).toEqual({ country, number: dotted(number) });
  });

  it('waits for enough digits before it switches country', () => {
    expect(readPhone('+33', 'TN')).toEqual({ country: 'TN', number: '+33' });
  });

  it('never drops extra digits', () => {
    expect(readPhone('201234567', 'TN').number).toBe(dotted('20 123 456 7'));
  });

  it('leaves an unverified country as typed', () => {
    expect(mobileLength('DE')).toBeUndefined();
    expect(readPhone('0171-123 4567', 'DE').number).toBe('0171-123 4567');
  });
});

describe('toE164', () => {
  it('round-trips a Benin number', () => {
    expect(toE164(readPhone('+2290195992000', 'BJ'))).toBe('+2290195992000');
  });

  it.each([
    ['FR', '6 39 98 00 12', '+33639980012'],
    ['DE', '0171-123 4567', '+491711234567'],
    ['CI', '07 01 02 03 04', '+2250701020304'],
    ['BJ', '01 95 99 20 00', '+2290195992000'],
    ['HU', '06 20 123 4567', '+36201234567'],
    ['RU', '8 912 345 67 89', '+79123456789'],
    ['JM', '876 555 0123', '+18765550123'],
  ])('%s %s is %s', (country, number, e164) => {
    expect(toE164({ country, number })).toBe(e164);
  });
});
