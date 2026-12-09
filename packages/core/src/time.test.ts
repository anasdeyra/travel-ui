import { afterEach, describe, expect, it } from 'vitest';

import type { PlaceLocalTime } from './model';
import { dayOffset, formatDayOffset, formatPlaceLocalTime } from './time';

const at = (dateTime: string, timeZone = 'Europe/Paris'): PlaceLocalTime => ({ dateTime, timeZone });
// Same shapes as the shared fixtures (src/fixtures.ts); core tests never import from src/.
const segments = {
  cdgDxbOvernight: { departure: { time: at('2026-12-24T21:30:00', 'Europe/Paris') }, arrival: { time: at('2026-12-25T06:45:00', 'Asia/Dubai') } },
  aklHnlPreviousDay: { departure: { time: at('2026-12-28T00:30:00', 'Pacific/Auckland') }, arrival: { time: at('2026-12-27T10:15:00', 'Pacific/Honolulu') } },
  dxbNrt: { departure: { time: at('2026-12-25T09:30:00', 'Asia/Dubai') }, arrival: { time: at('2026-12-25T22:15:00', 'Asia/Tokyo') } },
};
const evening = at('2026-12-24T21:30:00');
// ICU versions differ in the space before AM/PM (U+0020 or U+202F): compare with plain spaces.
const plain = (s: string | undefined) => s?.replace(/\s/g, ' ');
// Reference: the same wall-clock digits formatted by Intl as UTC.
const ref = (iso: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${iso}Z`));
const TIME = { hour: 'numeric', minute: '2-digit' } as const;
const DATE = { weekday: 'short', day: 'numeric', month: 'short' } as const;

describe('formatPlaceLocalTime', () => {
  it('en: 12-hour clock', () => {
    expect(plain(formatPlaceLocalTime(evening))).toBe('9:30 PM');
    expect(plain(formatPlaceLocalTime(evening, 'time', 'en'))).toBe('9:30 PM');
  });

  it('en-GB: 24-hour clock', () => {
    expect(formatPlaceLocalTime(evening, 'time', 'en-GB')).toBe('21:30');
  });

  it('date shows weekday, day and month; dateTime shows both', () => {
    expect(formatPlaceLocalTime(evening, 'date')).toBe('Thu, Dec 24');
    expect(plain(formatPlaceLocalTime(evening, 'dateTime'))).toContain('Thu, Dec 24');
    expect(plain(formatPlaceLocalTime(evening, 'dateTime'))).toContain('9:30 PM');
  });

  it('accepts seconds and fractions, ignores them in the output', () => {
    expect(formatPlaceLocalTime(at('2026-12-24T21:30'), 'time', 'en-GB')).toBe('21:30');
    expect(formatPlaceLocalTime(at('2026-12-24T21:30:45.123'), 'time', 'en-GB')).toBe('21:30');
  });

  it('rejects more than three fractional digits', () => {
    expect(formatPlaceLocalTime(at('2026-12-24T21:30:45.1234'), 'time', 'en-GB')).toBeUndefined();
  });

  it('midnight and end of day do not shift the date', () => {
    expect(formatPlaceLocalTime(at('2026-12-25T00:00:00'), 'dateTime', 'en-GB')).toBe(ref('2026-12-25T00:00:00', 'en-GB', { ...DATE, ...TIME }));
    expect(formatPlaceLocalTime(at('2026-12-25T00:00:00'), 'date')).toBe('Fri, Dec 25');
    expect(formatPlaceLocalTime(at('2026-12-24T23:59:00'), 'date')).toBe('Thu, Dec 24');
  });

  it.each(['fr', 'de', 'ar', 'ja'])('%s equals Intl output computed in the test', (locale) => {
    const iso = '2026-12-24T21:30:00';
    expect(formatPlaceLocalTime(evening, 'time', locale)).toBe(ref(iso, locale, TIME));
    expect(formatPlaceLocalTime(evening, 'date', locale)).toBe(ref(iso, locale, DATE));
    expect(formatPlaceLocalTime(evening, 'dateTime', locale)).toBe(ref(iso, locale, { ...DATE, ...TIME }));
  });

  it('invalid locale falls back to en', () => {
    expect(plain(formatPlaceLocalTime(evening, 'time', 'en_US'))).toBe('9:30 PM');
  });

  it.each(['2026-12-24T21:30:00Z', '2026-12-24T21:30:00+04:00', '2026-02-30T10:00', '2026-12-24T24:00', '2026-12-24T10:60', '2026-12-24', '2026-12-24 21:30', ''])(
    'invalid %j returns undefined',
    (dateTime) => {
      expect(formatPlaceLocalTime(at(dateTime))).toBeUndefined();
    },
  );

  it('does not use time.timeZone', () => {
    expect(formatPlaceLocalTime(at('2026-12-24T21:30:00', 'Asia/Dubai'), 'time', 'en-GB')).toBe('21:30');
    expect(formatPlaceLocalTime(at('2026-12-24T21:30:00', 'not/a-zone'), 'time', 'en-GB')).toBe('21:30');
  });
});

describe('viewer zone independence (FR-L7)', () => {
  const original = process.env['TZ'];
  afterEach(() => {
    if (original === undefined) delete process.env['TZ'];
    else process.env['TZ'] = original;
  });

  it('same output whatever the process time zone', () => {
    const outputs = ['Pacific/Kiritimati', 'America/Los_Angeles', 'UTC'].map((tz) => {
      process.env['TZ'] = tz;
      // Confirm the zone really changed, otherwise the test proves nothing.
      expect(new Date('2026-12-24T12:00:00Z').getTimezoneOffset()).toBe(tz === 'UTC' ? 0 : tz === 'Pacific/Kiritimati' ? -840 : 480);
      return [
        formatPlaceLocalTime(evening, 'time', 'en-GB'),
        formatPlaceLocalTime(at('2026-12-25T00:15:00'), 'dateTime', 'en-GB'),
        formatPlaceLocalTime(at('2026-12-24T23:59:00'), 'date', 'en-GB'),
        dayOffset(segments.cdgDxbOvernight.departure.time, segments.cdgDxbOvernight.arrival.time),
      ];
    });
    expect(outputs[0]).toEqual(['21:30', ref('2026-12-25T00:15:00', 'en-GB', { ...DATE, ...TIME }), ref('2026-12-24T23:59:00', 'en-GB', DATE), 1]);
    expect(outputs[1]).toEqual(outputs[0]);
    expect(outputs[2]).toEqual(outputs[0]);
  });
});

describe('dayOffset', () => {
  it('fixtures: overnight +1, date line -1, same day 0', () => {
    const { cdgDxbOvernight: a, aklHnlPreviousDay: b, dxbNrt: c } = segments;
    expect(dayOffset(a.departure.time, a.arrival.time)).toBe(1);
    expect(dayOffset(b.departure.time, b.arrival.time)).toBe(-1);
    expect(dayOffset(c.departure.time, c.arrival.time)).toBe(0);
  });

  it('counts calendar dates, not elapsed hours', () => {
    expect(dayOffset(at('2026-12-24T00:01'), at('2026-12-24T23:59'))).toBe(0);
    expect(dayOffset(at('2026-12-24T23:59'), at('2026-12-25T00:01'))).toBe(1);
  });

  it('month, year and leap day', () => {
    expect(dayOffset(at('2026-12-31T23:00'), at('2027-01-01T05:00'))).toBe(1);
    expect(dayOffset(at('2026-11-30T23:00'), at('2026-12-01T05:00'))).toBe(1);
    expect(dayOffset(at('2028-02-28T22:00'), at('2028-02-29T06:00'))).toBe(1);
    expect(dayOffset(at('2028-02-28T22:00'), at('2028-03-01T06:00'))).toBe(2);
    expect(dayOffset(at('2027-02-28T22:00'), at('2027-03-01T06:00'))).toBe(1);
  });

  it('two or more days', () => {
    expect(dayOffset(at('2026-12-24T22:00'), at('2026-12-26T06:00'))).toBe(2);
    expect(dayOffset(at('2026-12-26T06:00'), at('2026-12-24T22:00'))).toBe(-2);
  });

  it('undefined on invalid input', () => {
    expect(dayOffset(at('nope'), evening)).toBeUndefined();
    expect(dayOffset(evening, at('2026-12-25T06:45:00Z'))).toBeUndefined();
  });
});

describe('formatDayOffset', () => {
  it('en: explicit sign', () => {
    expect(formatDayOffset(1)).toBe('+1');
    expect(formatDayOffset(-1)).toBe('-1');
    expect(formatDayOffset(2, 'en')).toBe('+2');
  });

  it.each(['fr', 'de', 'ar', 'ja'])('%s equals Intl output', (locale) => {
    expect(formatDayOffset(1, locale)).toBe(new Intl.NumberFormat(locale, { signDisplay: 'always' }).format(1));
    expect(formatDayOffset(-1, locale)).toBe(new Intl.NumberFormat(locale, { signDisplay: 'always' }).format(-1));
  });

  it('invalid locale falls back to en', () => {
    expect(formatDayOffset(1, 'en_US')).toBe('+1');
  });
});
