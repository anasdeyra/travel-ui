import type { Leg, Money, Offer } from './model';

/** What an Offer shows (ADR 0008). Precedence: sold out > expired > repriced > bookable. */
export type OfferState = 'soldOut' | 'expired' | 'repriced' | 'bookable';
/** Which way a repriced Offer moved. `changed`: another currency or an amount that cannot be compared. */
export type RepriceDirection = 'up' | 'down' | 'changed';

// Same amount rule as formatMoney.
const AMOUNT = /^(-?)(\d+)(?:\.(\d+))?$/;
// An instant needs its offset: without one, Date.parse reads the runtime's zone and the server and the browser disagree.
const INSTANT_OFFSET = /(?:Z|[+-]\d\d:?\d\d)$/i;
const currency = (m: Money) => m.currency.trim().toUpperCase();

/**
 * Compares two Money values of one currency from their decimal strings, never through a float, so values beyond 2^53
 * stay exact and "0.10" equals "0.1". Returns undefined when the currencies differ or either amount is not a plain
 * decimal string: Money in two currencies has no order.
 */
export function compareMoney(a: Money, b: Money): -1 | 0 | 1 | undefined {
  if (currency(a) !== currency(b)) return undefined;
  const x = AMOUNT.exec(a.amount);
  const y = AMOUNT.exec(b.amount);
  if (!x || !y) return undefined;
  const parts = (m: RegExpExecArray) => {
    const int = m[2]!.replace(/^0+/, '');
    const frac = (m[3] ?? '').replace(/0+$/, '');
    return { negative: m[1] === '-' && (int !== '' || frac !== ''), int, frac };
  };
  const p = parts(x);
  const q = parts(y);
  if (p.negative !== q.negative) return p.negative ? -1 : 1;
  let magnitude: -1 | 0 | 1 = 0;
  if (p.int.length !== q.int.length) magnitude = p.int.length < q.int.length ? -1 : 1;
  else {
    const width = Math.max(p.frac.length, q.frac.length);
    const m = p.int + p.frac.padEnd(width, '0');
    const n = q.int + q.frac.padEnd(width, '0');
    magnitude = m === n ? 0 : m < n ? -1 : 1;
  }
  return p.negative ? ((-magnitude || 0) as -1 | 0 | 1) : magnitude;
}

/**
 * The state an Offer shows at the instant `now` (ISO 8601 with offset or Z). Expiry is known only when both `now` and
 * `expiresAt` are valid instants; `expiresAt` itself counts as expired. Never reads the clock (ADR 0008).
 */
export function offerState(offer: Offer, now?: string): OfferState {
  if (offer.availability.status === 'soldOut') return 'soldOut';
  if (now !== undefined && offer.expiresAt !== undefined && INSTANT_OFFSET.test(now) && INSTANT_OFFSET.test(offer.expiresAt)) {
    const at = Date.parse(now);
    const expires = Date.parse(offer.expiresAt);
    if (!Number.isNaN(at) && !Number.isNaN(expires) && expires <= at) return 'expired';
  }
  return offer.previousPrice === undefined ? 'bookable' : 'repriced';
}

/** Which way the price moved since `previousPrice`. undefined when the Offer was not repriced. */
export function repriceDirection(offer: Offer): RepriceDirection | undefined {
  if (offer.previousPrice === undefined) return undefined;
  const order = compareMoney(offer.price, offer.previousPrice);
  return order === 1 ? 'up' : order === -1 ? 'down' : 'changed';
}

export type TripKind = 'oneWay' | 'roundTrip' | 'openJaw' | 'multiCity';

/** One Leg is one way; two Legs whose ends mirror are a round trip; see isOpenJaw; anything else is multi-city. */
export function tripKind(legs: readonly Leg[]): TripKind {
  if (legs.length === 1) return 'oneWay';
  if (legs.length === 2) {
    const [outbound, back] = legs as readonly [Leg, Leg];
    const first = (leg: Leg) => code(leg.segments[0].departure.location.iataCode);
    const last = (leg: Leg) => code(leg.segments[leg.segments.length - 1]!.arrival.location.iataCode);
    if (last(outbound) === first(back) && first(outbound) === last(back)) return 'roundTrip';
    if (isOpenJaw(legs)) return 'openJaw';
  }
  return 'multiCity';
}

const code = (iata: string) => iata.trim().toUpperCase();

/**
 * Open-jaw: a round trip with exactly two Legs where exactly one end of the return differs from the outbound: the
 * return starts elsewhere than the outbound ended, or ends elsewhere than the outbound started (ADR 0007, 0008).
 * Two Legs that share no end (A→B, C→D) are a multi-city trip, not an open-jaw. A double open-jaw (A→B, C→D with A and
 * D in one metro area) is not detected: the model has no city codes. Same code rule as describeConnection.
 */
export function isOpenJaw(legs: readonly Leg[]): boolean {
  if (legs.length !== 2) return false;
  const [outbound, back] = legs as readonly [Leg, Leg];
  const first = (leg: Leg) => code(leg.segments[0].departure.location.iataCode);
  const last = (leg: Leg) => code(leg.segments[leg.segments.length - 1]!.arrival.location.iataCode);
  return (last(outbound) !== first(back)) !== (first(outbound) !== last(back));
}
