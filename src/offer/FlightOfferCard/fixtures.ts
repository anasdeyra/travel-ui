import type { Carrier, FlightOffer, Leg, Segment, SegmentEndpoint } from '@travel-ui/core';

import { maxContent as longLeg, nonstop, overnight, risky as riskyLeg } from '../../itinerary/ItineraryTimeline/fixtures';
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
  fareBrand: { name: 'Economy Standard', change: 'withFee', refund: 'notAllowed' },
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

// The other airlines the stories rotate through. Fake flights on plausible routes.
const airFrance: Carrier = { iataCode: 'AF', name: 'Air France' };
const emirates: Carrier = { iataCode: 'EK', name: 'Emirates' };
const ana: Carrier = { iataCode: 'NH', name: 'All Nippon Airways' };
const britishAirways: Carrier = { iataCode: 'BA', name: 'British Airways' };
const iberia: Carrier = { iataCode: 'IB', name: 'Iberia' };

const airport =
  (iataCode: string, cityName: string, name: string, timeZone: string) =>
  (dateTime: string): SegmentEndpoint => ({ location: { iataCode, cityName, name }, time: { dateTime, timeZone } });
const cdg = airport('CDG', 'Paris', 'Paris Charles de Gaulle', 'Europe/Paris');
const jfk = airport('JFK', 'New York', 'John F. Kennedy', 'America/New_York');
const dxb = airport('DXB', 'Dubai', 'Dubai International', 'Asia/Dubai');
const nrt = airport('NRT', 'Tokyo', 'Tokyo Narita', 'Asia/Tokyo');
const hnd = airport('HND', 'Tokyo', 'Tokyo Haneda', 'Asia/Tokyo');
const bkk = airport('BKK', 'Bangkok', 'Suvarnabhumi', 'Asia/Bangkok');
const lhr = airport('LHR', 'London', 'London Heathrow', 'Europe/London');
const mad = airport('MAD', 'Madrid', 'Adolfo Suárez Madrid–Barajas', 'Europe/Madrid');

const flight = (id: string, marketingCarrier: Carrier, marketingFlightNumber: string, departure: SegmentEndpoint, arrival: SegmentEndpoint, duration: string): Segment => ({
  id,
  departure,
  arrival,
  marketingCarrier,
  marketingFlightNumber,
  duration,
  cabin: 'economy',
  amenities: { wifi: { available: true, cost: 'paid' }, meal: { available: true, cost: 'free' }, power: true },
});
const leg = (segment: Segment): Leg => ({ id: segment.id, segments: [segment] });

const parisNewYork = leg(flight('af1', airFrance, '6', cdg('2027-01-12T10:30'), jfk('2027-01-12T12:50'), 'PT8H20M'));
const parisDubai: FlightOffer['legs'] = [
  leg(flight('ek1', emirates, '74', cdg('2027-01-12T10:00'), dxb('2027-01-12T19:45'), 'PT6H45M')),
  leg(flight('ek2', emirates, '73', dxb('2027-01-19T08:20'), cdg('2027-01-19T12:50'), 'PT7H30M')),
];
const anaOut: Segment = { ...out, id: 'nh1', marketingCarrier: ana, marketingFlightNumber: '105' };
const anaRoundTrip: FlightOffer['legs'] = [leg(anaOut), leg({ ...back, id: 'nh2', marketingCarrier: ana, marketingFlightNumber: '106' })];

export const oneWay: FlightOffer = { ...roundTrip, id: 'o10', legs: [parisNewYork], baggage: [{ carryOn: { quantity: 1 }, checked: { quantity: 1 } }] };

/** Three Legs that do not return to where they started. */
export const multiCity: FlightOffer = {
  ...roundTrip,
  id: 'o11',
  fareBrand: { name: 'Economy Standard', change: 'withFee', refund: 'withFee' },
  legs: [
    leg(anaOut),
    leg(flight('nh3', ana, '805', nrt('2027-01-17T17:00'), bkk('2027-01-17T22:05'), 'PT7H5M')),
    leg(flight('nh4', ana, '850', bkk('2027-01-22T09:45'), hnd('2027-01-22T17:40'), 'PT5H55M')),
  ],
};

/** Each Leg on a different airline, so no single name covers the Offer. */
export const mixedAirlines: FlightOffer = {
  ...roundTrip,
  id: 'o12',
  legs: [leg(flight('af2', airFrance, '662', cdg('2027-01-12T10:00'), dxb('2027-01-12T19:45'), 'PT6H45M')), parisDubai[1]!],
};

export const overnightStop: FlightOffer = {
  ...roundTrip,
  id: 'o13',
  fareBrand: { name: 'Economy Value', change: 'withFee', refund: 'notAllowed' },
  legs: [{ ...overnight, segments: [anaOut, ...overnight.segments.slice(1)] }],
};

export const repriced: FlightOffer = { ...oneWay, id: 'o3', previousPrice: { amount: '980.00', currency: 'EUR' } };
export const onRequest: FlightOffer = { ...roundTrip, id: 'o14', legs: parisDubai, fareBrand: { name: 'Economy Flex', change: 'withFee', refund: 'withFee' }, availability: { status: 'onRequest' } };
export const soldOut: FlightOffer = { ...roundTrip, id: 'o4', legs: parisDubai, fareBrand: { name: 'Economy Saver', change: 'withFee', refund: 'withFee' }, availability: { status: 'soldOut' } };
export const expired: FlightOffer = { ...roundTrip, id: 'o5', legs: anaRoundTrip, fareBrand: { name: 'Economy Full Flex', change: 'included', refund: 'included' }, expiresAt: '2027-01-01T00:00:00Z' };
export const notIncluded: FlightOffer = { ...roundTrip, id: 'o6', legs: parisDubai, fareBrand: { name: 'Economy Flex Plus', change: 'included', refund: 'included' }, priceBreakdown: withNotIncluded.breakdown! };
export const freeRules: FlightOffer = { ...oneWay, id: 'o15', fareBrand: { name: 'Economy Flex', change: 'included', refund: 'included' } };

/** The provider sent bags for the outbound flight only. */
export const bagsNotSent: FlightOffer = {
  ...roundTrip,
  id: 'o16',
  fareBrand: { name: 'Economy Value', change: 'withFee', refund: 'notAllowed' },
  legs: anaRoundTrip,
  baggage: [{ segmentIds: ['nh1'], carryOn: { quantity: 1 }, checked: { quantity: 2 } }],
};

/** A multi-city trip on three airlines: every risk, a Codeshare and the longest fare brand name. */
export const maxContent: FlightOffer = {
  ...risky,
  id: 'o8',
  legs: [
    longLeg,
    leg(flight('ba1', britishAirways, '8', hnd('2027-01-17T09:50'), lhr('2027-01-17T15:50'), 'PT15H')),
    leg(flight('ib1', iberia, '3163', lhr('2027-01-22T07:00'), mad('2027-01-22T10:20'), 'PT2H20M')),
  ],
  fareBrand: { name: 'World Traveller Select Pro', change: 'withFee', refund: 'withFee' },
  priceBreakdown: withNotIncluded.breakdown!,
  previousPrice: { amount: '980.00', currency: 'EUR' },
};

export const manyBags: FlightOffer = { ...roundTrip, id: 'o9', baggage: [{ carryOn: { quantity: 2 }, checked: { quantity: 4 } }] };
