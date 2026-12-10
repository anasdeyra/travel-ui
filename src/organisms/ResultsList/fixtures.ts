import type { FlightOffer } from '@travel-ui/core';

import { availability, legs, offers } from '../../fixtures';

export { allGroups as filterGroups } from '../FilterChips/fixtures';

const { expiresAt: _expiresAt, priceBreakdown: _priceBreakdown, ...base } = offers.basic;
const choices = [legs.nonstop, legs.oneStop, legs.twoStops, legs.overnightConnection];

/** Deterministic Offers with unique ids: EUR prices from 180.00, mixed durations, a few sold out and one in USD. */
export function makeOffers(count: number): FlightOffer[] {
  return Array.from({ length: count }, (_, i) => {
    const currency = i === 7 ? 'USD' : 'EUR';
    return {
      ...base,
      id: `offer-${i}`,
      price: { amount: (180 + ((i * 37) % 900)).toFixed(2), currency },
      availability: i % 41 === 3 ? availability.soldOut : availability.available,
      legs: i % 5 === 0 ? offers.roundTrip.legs : [choices[(i * 7) % choices.length]!],
    };
  });
}

export const large = makeOffers(200);
// Not in price or duration order, so a sort visibly moves cards.
const five = makeOffers(5);
export const few: FlightOffer[] = [3, 0, 4, 2, 1].map((i) => five[i]!);
