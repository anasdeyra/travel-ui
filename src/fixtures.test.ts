import { describeConnection, elapsedMinutes, formatPlural, parseIsoDuration, type BaggageAllowance, type Leg, type Segment } from '@travel-ui/core';
import { describe, expect, it } from 'vitest';

import { availability, baggage, legs, money, offers, ratings, segments, travelers, zones } from './fixtures';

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

describe('connections', () => {
  // Offsets in December: Paris +01:00, Doha +03:00, Dubai +04:00, New York -05:00.
  const instant = (t: { dateTime: string }, offset: string) => Date.parse(`${t.dateTime}${offset}`);

  it('two-stop leg has 3 segments and each connection departs after the previous arrival', () => {
    const [a, b, c] = legs.twoStops.segments;
    expect(legs.twoStops.segments).toHaveLength(3);
    // a arrives DOH 03:30+03:00 = 00:30Z, b departs 05:10+03:00 = 02:10Z.
    expect(instant(b.departure.time, '+03:00')).toBeGreaterThan(instant(a.arrival.time, '+03:00'));
    // b arrives DXB 07:25+04:00 = 03:25Z, c departs 09:30+04:00 = 05:30Z.
    expect(instant(c.departure.time, '+04:00')).toBeGreaterThan(instant(b.arrival.time, '+04:00'));
    expect(a.arrival.location.iataCode).toBe(b.departure.location.iataCode);
    expect(b.arrival.location.iataCode).toBe(c.departure.location.iataCode);
  });

  it('two-stop connections stay on one calendar day', () => {
    const segs = legs.twoStops.segments;
    for (let i = 0; i < segs.length - 1; i++) {
      expect(segs[i]!.arrival.time.dateTime.slice(0, 10)).toBe(segs[i + 1]!.departure.time.dateTime.slice(0, 10));
    }
  });

  it('overnight connection crosses a calendar day at the same airport', () => {
    const [a, b] = legs.overnightConnection.segments;
    expect(a.arrival.location.iataCode).toBe(b.departure.location.iataCode);
    expect(a.arrival.time.timeZone).toBe(b.departure.time.timeZone);
    expect(a.arrival.time.dateTime.slice(0, 10)).toBe('2026-12-24');
    expect(b.departure.time.dateTime.slice(0, 10)).toBe('2026-12-25');
    // a arrives 23:40+01:00 = 22:40Z, b departs 08:15+01:00 = 07:15Z next day.
    expect(instant(b.departure.time, '+01:00')).toBeGreaterThan(instant(a.arrival.time, '+01:00'));
  });

  it('JFK departure resolves to the stated duration', () => {
    const { departure, arrival } = segments.jfkCdgLate;
    // 10:25-05:00 = 15:25Z, 23:40+01:00 = 22:40Z.
    expect((instant(arrival.time, '+01:00') - instant(departure.time, '-05:00')) / 60_000).toBe(7 * 60 + 15);
  });
});

// Durations are provider data, but a fixture whose duration contradicts its clocks shows two different times side by
// side in a molecule. Elapsed time comes from each place's UTC offset (elapsedMinutes), so DST and the date line count.
describe('durations match the clocks', () => {
  const allLegs: Leg[] = Object.values(legs);

  it.each(Object.entries(segments))('segment %s', (_, s: Segment) => {
    if (s.duration === undefined) return;
    expect(parseIsoDuration(s.duration)).toBe(elapsedMinutes(s.departure.time, s.arrival.time));
  });

  it.each(Object.entries(legs))('leg %s (first departure to last arrival)', (_, leg: Leg) => {
    if (leg.duration === undefined) return;
    const last = leg.segments[leg.segments.length - 1]!;
    expect(parseIsoDuration(leg.duration)).toBe(elapsedMinutes(leg.segments[0].departure.time, last.arrival.time));
  });

  it('every next Segment departs after the previous one lands', () => {
    for (const leg of allLegs) {
      for (let i = 0; i < leg.segments.length - 1; i++) {
        expect(elapsedMinutes(leg.segments[i]!.arrival.time, leg.segments[i + 1]!.departure.time), leg.id).toBeGreaterThan(0);
      }
    }
  });

  it('a leg has at most one Connection entry per Connection', () => {
    for (const leg of allLegs) expect(leg.connections?.length ?? 0, leg.id).toBeLessThanOrEqual(leg.segments.length - 1);
  });
});

describe('connection condition fixtures (one condition each)', () => {
  const facts = (leg: Leg) => describeConnection(leg.segments[0], leg.segments[1]!, leg.connections?.[0]);
  const NONE = { airportChange: false, terminalChange: undefined, overnight: false, selfTransfer: false, short: false };

  it.each([
    ['selfTransfer', legs.selfTransfer, { selfTransfer: true }],
    ['airportChange', legs.airportChange, { airportChange: true }],
    ['shortConnection', legs.shortConnection, { short: true }],
    ['terminalChange', legs.terminalChange, { terminalChange: { from: '2E', to: '2F' } }],
  ] as const)('%s', (_, leg, flag) => {
    // toEqual ignores undefined properties, so NONE's `terminalChange: undefined` matches a missing key.
    const { minutes: _minutes, ...flags } = facts(leg);
    expect(flags).toEqual({ ...NONE, ...flag });
  });

  it('the short connection is below its minimum connection time', () => {
    const minimum = parseIsoDuration(legs.shortConnection.connections[0]!.minimumConnectionTime!)!;
    expect(facts(legs.shortConnection).minutes).toBeLessThan(minimum);
  });

  it('the overnight connection is overnight', () => {
    expect(facts(legs.overnightConnection).overnight).toBe(true);
  });

  it('codeshareMulti has two marketing carriers and one codeshare', () => {
    const [a, b] = legs.codeshareMulti.segments;
    expect(a.marketingCarrier.iataCode).not.toBe(b.marketingCarrier.iataCode);
    expect(legs.codeshareMulti.segments.filter((s) => 'operatingCarrier' in s)).toHaveLength(1);
  });
});

describe('open-jaw offer', () => {
  it('the return starts at another airport than the one the outbound reaches', () => {
    const [outbound, back] = offers.openJaw.legs;
    const arrival = outbound.segments[outbound.segments.length - 1]!.arrival.location.iataCode;
    expect(back.segments[0].departure.location.iataCode).not.toBe(arrival);
  });
});

describe('rating fixtures', () => {
  it('values are within 0..max', () => {
    for (const r of Object.values(ratings)) {
      expect(r.value).toBeGreaterThanOrEqual(0);
      expect(r.value).toBeLessThanOrEqual(r.max);
    }
  });

  it('count is a non-negative integer when present', () => {
    for (const r of Object.values(ratings)) {
      if ('count' in r) {
        expect(Number.isInteger(r.count)).toBe(true);
        expect(r.count).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe('availability fixtures', () => {
  it('limited remaining counts are positive integers', () => {
    for (const a of Object.values(availability)) {
      if ('remaining' in a) {
        expect(Number.isInteger(a.remaining)).toBe(true);
        expect(a.remaining).toBeGreaterThan(0);
      }
    }
  });
});

describe('baggage fixtures', () => {
  const allowances: BaggageAllowance[] = Object.values(baggage);
  const bags = allowances.flatMap((a) => [a.carryOn, a.checked]).filter((b) => b !== undefined);

  it('quantities are integers >= 0', () => {
    for (const b of bags) {
      expect(Number.isInteger(b.quantity)).toBe(true);
      expect(b.quantity).toBeGreaterThanOrEqual(0);
    }
  });

  it('weights are positive with unit kg or lb', () => {
    for (const b of bags) {
      if (b.maxWeight) {
        expect(b.maxWeight.value).toBeGreaterThan(0);
        expect(['kg', 'lb']).toContain(b.maxWeight.unit);
      }
    }
  });

  it('scope ids exist in the shared travelers and segments', () => {
    const travelerIds = travelers.mixed.map((t) => t.id);
    const segmentIds = Object.values(segments).map((s) => s.id);
    for (const a of allowances) {
      for (const id of a.travelerIds ?? []) expect(travelerIds).toContain(id);
      for (const id of a.segmentIds ?? []) expect(segmentIds).toContain(id);
    }
  });
});
