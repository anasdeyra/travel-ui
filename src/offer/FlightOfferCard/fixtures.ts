import type { FlightOffer, Leg, Segment } from '@travel-ui/core';

import { maxContent as longLeg, minimal, nonstop, risky as riskyLeg } from '../../itinerary/ItineraryTimeline/fixtures';
import { standard as price, withNotIncluded } from '../PriceBreakdown/fixtures';

const out = nonstop.segments[0];
const back: Segment = {
  ...out,
  id: 'r1',
  departure: { location: out.arrival.location, time: { dateTime: '2027-01-19T17:00', timeZone: 'Asia/Tokyo' }, terminal: '1' },
  arrival: { location: out.departure.location, time: { dateTime: '2027-01-19T09:50', timeZone: 'America/Los_Angeles' }, terminal: '7' },
  duration: 'PT9H50M',
  cabin: 'economy',
};
const inbound: Leg = { id: 'back', segments: [back] };
const travelers: FlightOffer['travelers'] = [
  { id: 't1', type: 'adult' },
  { id: 't2', type: 'adult' },
  { id: 't3', type: 'child' },
];

export const roundTrip: FlightOffer = {
  id: 'o1',
  price: price.total,
  priceBreakdown: price.breakdown!,
  availability: { status: 'available' },
  legs: [nonstop, inbound],
  travelers,
  fareBrand: { name: 'Flex', change: 'withFee', refund: 'notAllowed' },
  baggage: [{ carryOn: { quantity: 1 }, checked: { quantity: 2 } }],
};

/** Self-transfer, short connection, airport change, Codeshare, and bags that differ by Segment. */
export const risky: FlightOffer = {
  ...roundTrip,
  id: 'o2',
  legs: [riskyLeg, inbound],
  availability: { status: 'limited', remaining: 3 },
  baggage: [
    { segmentIds: ['s2'], carryOn: { quantity: 1 }, checked: { quantity: 0 } },
    { carryOn: { quantity: 1 }, checked: { quantity: 2 } },
  ],
};

export const repriced: FlightOffer = { ...roundTrip, id: 'o3', previousPrice: { amount: '980.00', currency: 'EUR' } };
export const soldOut: FlightOffer = { ...roundTrip, id: 'o4', availability: { status: 'soldOut' } };
export const expired: FlightOffer = { ...roundTrip, id: 'o5', expiresAt: '2027-01-01T00:00:00Z' };
export const notIncluded: FlightOffer = { ...roundTrip, id: 'o6', priceBreakdown: withNotIncluded.breakdown! };

/** Only the required fields. */
export const minimalOffer: FlightOffer = {
  id: 'o7',
  price: { amount: '89.00', currency: 'EUR' },
  availability: { status: 'available' },
  legs: [minimal],
  travelers: [],
};

export const maxContent: FlightOffer = { ...risky, id: 'o8', legs: [longLeg, inbound], priceBreakdown: withNotIncluded.breakdown!, previousPrice: { amount: '980.00', currency: 'EUR' } };
