import { formatPlural } from '@travel-ui/core';
import { describe, expect, it } from 'vitest';

import { legs, money, offers, segments, zones } from './fixtures';

const amounts = [...Object.values(money), ...Object.values(offers).flatMap((o) => [o.price, ...('previousPrice' in o ? [o.previousPrice] : [])])];
const digits = (currency: string) => new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 0;

describe('money fixtures', () => {
  it('amounts are decimal strings', () => {
    for (const m of amounts) expect(m.amount).toMatch(/^\d+(\.\d+)?$/);
  });

  it('decimals match the currency minor unit (JPY 0, EUR 2, KWD 3)', () => {
    expect(digits('JPY')).toBe(0);
    expect(digits('EUR')).toBe(2);
    expect(digits('KWD')).toBe(3);
    for (const m of amounts) expect(m.amount.split('.')[1]?.length ?? 0).toBeLessThanOrEqual(digits(m.currency));
    expect(money.jpy.amount).not.toContain('.');
    expect(money.kwd.amount.split('.')[1]).toHaveLength(3);
  });
});

describe('place-local time fixtures', () => {
  const times = Object.values(segments).flatMap((s) => [s.departure.time, s.arrival.time]);

  it('dateTime carries no offset', () => {
    for (const t of times) expect(t.dateTime).not.toMatch(/[zZ]|[+-]\d\d:\d\d$/);
  });

  it('timeZone is a valid IANA zone', () => {
    for (const t of times) expect(() => new Intl.DateTimeFormat('en', { timeZone: t.timeZone })).not.toThrow();
    for (const z of Object.values(zones)) expect(() => new Intl.DateTimeFormat('en', { timeZone: z })).not.toThrow();
  });

  it('overnight segment spans one calendar day across zones (Day offset +1)', () => {
    const { departure, arrival } = segments.cdgDxbOvernight;
    expect(departure.time.dateTime.slice(0, 10)).toBe('2026-12-24');
    expect(arrival.time.dateTime.slice(0, 10)).toBe('2026-12-25');
    expect(departure.time.timeZone).toBe('Europe/Paris');
    expect(arrival.time.timeZone).toBe('Asia/Dubai');
  });

  it('date-line segment arrives the day before it departs (Day offset -1)', () => {
    const { departure, arrival } = segments.aklHnlPreviousDay;
    expect(departure.time.dateTime.slice(0, 10)).toBe('2026-12-28');
    expect(arrival.time.dateTime.slice(0, 10)).toBe('2026-12-27');
    // Auckland is UTC+13 and Honolulu UTC-10 in December.
    const dep = Date.parse(`${departure.time.dateTime}+13:00`);
    const arr = Date.parse(`${arrival.time.dateTime}-10:00`);
    expect((arr - dep) / 60_000).toBe(8 * 60 + 45);
  });

  it('wall-clock arrival resolves to a real instant after departure', () => {
    // Paris is UTC+1 and Dubai UTC+4 in December.
    const dep = Date.parse(`${segments.cdgDxbOvernight.departure.time.dateTime}+01:00`);
    const arr = Date.parse(`${segments.cdgDxbOvernight.arrival.time.dateTime}+04:00`);
    expect((arr - dep) / 60_000).toBe(6 * 60 + 15);
  });
});

describe('segments and legs', () => {
  it('segment ids are unique', () => {
    const ids = Object.values(segments).map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('codeshare has a different operating carrier', () => {
    expect(segments.codeshare.operatingCarrier.iataCode).not.toBe(segments.codeshare.marketingCarrier.iataCode);
  });

  it('resolves @travel-ui/core at runtime', () => {
    const plural = { '=0': 'Nonstop', one: '{count} stop', other: '{count} stops' };
    expect(formatPlural(plural, legs.oneStop.segments.length - 1)).toBe('1 stop');
    expect(formatPlural(plural, legs.nonstop.segments.length - 1)).toBe('Nonstop');
  });
});
