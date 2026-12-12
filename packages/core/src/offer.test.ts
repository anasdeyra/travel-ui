import { describe, expect, it } from 'vitest';

import type { Leg, Money, Offer } from './model';
import { compareMoney, isOpenJaw, offerState, repriceDirection, tripKind } from './offer';

const eur = (amount: string): Money => ({ amount, currency: 'EUR' });
const offer = (extra: Partial<Offer> = {}): Offer => ({ id: 'o', price: eur('100.00'), availability: { status: 'available' }, ...extra });
// Same shapes as the shared fixtures (src/fixtures.ts); core tests never import from src/.
const leg = (...codes: string[]): Leg => {
  const seg = (from: string, to: string) => ({
    id: `${from}-${to}`,
    departure: { location: { iataCode: from }, time: { dateTime: '2026-12-24T10:00', timeZone: 'Europe/Paris' } },
    arrival: { location: { iataCode: to }, time: { dateTime: '2026-12-24T12:00', timeZone: 'Europe/Paris' } },
    marketingCarrier: { iataCode: 'AF' },
    marketingFlightNumber: '1',
  });
  const segments = codes.slice(1).map((to, i) => seg(codes[i]!, to));
  return { id: codes.join('-'), segments: segments as unknown as Leg['segments'] };
};

describe('compareMoney', () => {
  it.each([
    ['1299.00', '1234.5', 1],
    ['1234.5', '1299.00', -1],
    ['-50.00', '0', -1],
    ['0', '-50.00', 1],
    ['-50', '-49.99', -1],
    ['0.10', '0.1', 0],
    ['-0', '0.00', 0],
    ['007', '7', 0],
    ['100', '99.999', 1],
    ['9007199254740993', '9007199254740992', 1],
    ['9007199254740993.01', '9007199254740993.1', -1],
  ] as const)('%s vs %s is %i', (a, b, expected) => {
    expect(compareMoney(eur(a), eur(b))).toBe(expected);
  });

  it('currencies compare trimmed and case-insensitive', () => {
    expect(compareMoney({ amount: '1', currency: ' eur ' }, eur('1'))).toBe(0);
  });

  it('another currency or an invalid amount has no order', () => {
    expect(compareMoney(eur('1'), { amount: '1', currency: 'USD' })).toBeUndefined();
    expect(compareMoney(eur('1,00'), eur('1'))).toBeUndefined();
    expect(compareMoney(eur('1e3'), eur('1'))).toBeUndefined();
    expect(compareMoney(eur(''), eur('1'))).toBeUndefined();
  });
});

describe('offerState', () => {
  const expiresAt = '2026-12-09T12:00:00Z';

  it('bookable, repriced, expired, sold out', () => {
    expect(offerState(offer())).toBe('bookable');
    expect(offerState(offer({ previousPrice: eur('90.00') }))).toBe('repriced');
    expect(offerState(offer({ expiresAt }), '2026-12-09T12:00:01Z')).toBe('expired');
    expect(offerState(offer({ availability: { status: 'soldOut' } }))).toBe('soldOut');
  });

  it('precedence: sold out > expired > repriced', () => {
    const all = offer({ availability: { status: 'soldOut' }, expiresAt, previousPrice: eur('90.00') });
    expect(offerState(all, expiresAt)).toBe('soldOut');
    expect(offerState({ ...all, availability: { status: 'available' } }, expiresAt)).toBe('expired');
  });

  it('expiresAt itself counts as expired, one second before does not', () => {
    expect(offerState(offer({ expiresAt }), expiresAt)).toBe('expired');
    expect(offerState(offer({ expiresAt }), '2026-12-09T11:59:59Z')).toBe('bookable');
    // Same instant, another offset.
    expect(offerState(offer({ expiresAt }), '2026-12-09T13:00:00+01:00')).toBe('expired');
  });

  it('no clock read: without now, or with an unparsable or offset-less instant, the Offer never expires', () => {
    expect(offerState(offer({ expiresAt: '2000-01-01T00:00:00Z' }))).toBe('bookable');
    expect(offerState(offer({ expiresAt }), 'tomorrow')).toBe('bookable');
    expect(offerState(offer({ expiresAt: 'soon' }), '2030-01-01T00:00:00Z')).toBe('bookable');
    expect(offerState(offer({ expiresAt: '2026-12-09T12:00:00' }), '2030-01-01T00:00:00Z')).toBe('bookable');
  });
});

describe('repriceDirection', () => {
  it('up, down, changed, or nothing', () => {
    expect(repriceDirection(offer({ price: eur('1299.00'), previousPrice: eur('1234.50') }))).toBe('up');
    expect(repriceDirection(offer({ price: eur('389.00'), previousPrice: eur('449.00') }))).toBe('down');
    expect(repriceDirection(offer({ previousPrice: eur('100') }))).toBe('changed');
    expect(repriceDirection(offer({ previousPrice: { amount: '100.00', currency: 'USD' } }))).toBe('changed');
    expect(repriceDirection(offer({ previousPrice: eur('n/a') }))).toBe('changed');
    expect(repriceDirection(offer())).toBeUndefined();
  });
});

describe('isOpenJaw', () => {
  it('round trip to and from the same airports is not open-jaw', () => {
    expect(isOpenJaw([leg('CDG', 'NRT'), leg('NRT', 'CDG')])).toBe(false);
    expect(isOpenJaw([leg('CDG', 'DXB', 'NRT'), leg('NRT', 'DOH', 'CDG')])).toBe(false);
  });

  it('the return starts elsewhere, or ends elsewhere', () => {
    expect(isOpenJaw([leg('CDG', 'NRT'), leg('KIX', 'CDG')])).toBe(true);
    expect(isOpenJaw([leg('CDG', 'NRT'), leg('NRT', 'ORY')])).toBe(true);
  });

  it('two Legs that share no end are multi-city, not open-jaw', () => {
    expect(isOpenJaw([leg('CDG', 'JFK'), leg('LAX', 'SFO')])).toBe(false);
    expect(isOpenJaw([leg('CDG', 'NRT'), leg('KIX', 'ORY')])).toBe(false);
  });

  it('codes compare trimmed and case-insensitive', () => {
    expect(isOpenJaw([leg('CDG', 'NRT'), leg(' nrt ', 'cdg')])).toBe(false);
  });

  it('one Leg, or more than two, is never open-jaw', () => {
    expect(isOpenJaw([])).toBe(false);
    expect(isOpenJaw([leg('CDG', 'NRT')])).toBe(false);
    expect(isOpenJaw([leg('CDG', 'NRT'), leg('NRT', 'KIX'), leg('KIX', 'CDG')])).toBe(false);
  });
});

describe('tripKind', () => {
  it('classifies legs', () => {
    expect(tripKind([leg('CDG', 'NRT')])).toBe('oneWay');
    expect(tripKind([leg('CDG', 'NRT'), leg('NRT', 'CDG')])).toBe('roundTrip');
    expect(tripKind([leg('CDG', 'DXB', 'NRT'), leg('NRT', 'DOH', 'CDG')])).toBe('roundTrip');
    expect(tripKind([leg('CDG', 'NRT'), leg('KIX', 'CDG')])).toBe('openJaw');
    expect(tripKind([leg('CDG', 'NRT'), leg('KIX', 'ORY')])).toBe('multiCity');
    expect(tripKind([leg('CDG', 'NRT'), leg('NRT', 'DXB'), leg('DXB', 'CDG')])).toBe('multiCity');
  });
});
