import { afterEach, describe, expect, it } from 'vitest';

import type { PlaceLocalTime } from './model';
import { dayOffset, elapsedMinutes, formatDayOffset, formatPlaceLocalTime } from './time';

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
        elapsedMinutes(segments.cdgDxbOvernight.departure.time, segments.cdgDxbOvernight.arrival.time),
      ];
    });
    expect(outputs[0]).toEqual(['21:30', ref('2026-12-25T00:15:00', 'en-GB', { ...DATE, ...TIME }), ref('2026-12-24T23:59:00', 'en-GB', DATE), 1, 375]);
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

describe('elapsedMinutes', () => {
  it('fixtures: across zones and the date line', () => {
    const { cdgDxbOvernight: a, aklHnlPreviousDay: b, dxbNrt: c } = segments;
    expect(elapsedMinutes(a.departure.time, a.arrival.time)).toBe(6 * 60 + 15);
    expect(elapsedMinutes(b.departure.time, b.arrival.time)).toBe(8 * 60 + 45);
    expect(elapsedMinutes(c.departure.time, c.arrival.time)).toBe(7 * 60 + 45);
  });

  it('DST fall-back night: an overnight connection in Paris gains an hour', () => {
    // 23:40 CEST (+02:00) = 21:40Z; 08:15 CET (+01:00) = 07:15Z.
    expect(elapsedMinutes(at('2026-10-24T23:40'), at('2026-10-25T08:15'))).toBe(9 * 60 + 35);
  });

  it('DST spring-forward night: an overnight connection in Paris loses an hour', () => {
    // 23:40 CET (+01:00) = 22:40Z; 08:15 CEST (+02:00) = 06:15Z.
    expect(elapsedMinutes(at('2026-03-28T23:40'), at('2026-03-29T08:15'))).toBe(7 * 60 + 35);
  });

  it('repeated hour: the offset in effect before the change wins (the earlier instant)', () => {
    // 02:30 happens twice on 25 Oct; the first one is 00:30Z. 03:00 CET is 02:00Z.
    expect(elapsedMinutes(at('2026-10-25T02:30'), at('2026-10-25T03:00'))).toBe(90);
  });

  it('skipped hour: the offset in effect before the change wins', () => {
    // 02:30 does not exist on 29 Mar; read with +01:00 it is 01:30Z, the same instant as 03:30 CEST.
    expect(elapsedMinutes(at('2026-03-29T02:30'), at('2026-03-29T03:30'))).toBe(0);
  });

  it('half-hour and 45-minute zones', () => {
    // 10:00 Kolkata (+05:30) = 04:30Z; 10:00 Paris (+01:00) = 09:00Z; 10:00 Kathmandu (+05:45) = 04:15Z.
    expect(elapsedMinutes(at('2026-12-24T10:00', 'Asia/Kolkata'), at('2026-12-24T10:00'))).toBe(270);
    expect(elapsedMinutes(at('2026-12-24T10:00', 'Asia/Kathmandu'), at('2026-12-24T10:00', 'Asia/Kolkata'))).toBe(15);
  });

  it('zero for the same instant, read in two zones', () => {
    expect(elapsedMinutes(at('2026-12-24T21:30'), at('2026-12-25T00:30', 'Asia/Dubai'))).toBe(0);
  });

  it('undefined on invalid input, an unknown zone, or an end before the start', () => {
    expect(elapsedMinutes(at('nope'), evening)).toBeUndefined();
    expect(elapsedMinutes(evening, at('2026-12-25T06:45:00Z'))).toBeUndefined();
    expect(elapsedMinutes(at('2026-12-24T21:30', 'not/a-zone'), evening)).toBeUndefined();
    expect(elapsedMinutes(at('2026-12-25T06:45'), evening)).toBeUndefined();
  });
});
