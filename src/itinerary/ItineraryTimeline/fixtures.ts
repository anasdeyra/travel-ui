import type { Leg, Segment, SegmentEndpoint } from '@travel-ui/core';

// Fake flights that follow the provider shape (Duffel / NDC). No real schedule.
const at = (iataCode: string, cityName: string, name: string, dateTime: string, timeZone: string, terminal?: string): SegmentEndpoint => ({
  location: { iataCode, cityName, name },
  time: { dateTime, timeZone },
  ...(terminal === undefined ? {} : { terminal }),
});

const united = { iataCode: 'UA', name: 'United Airlines' };
const ana = { iataCode: 'NH', name: 'All Nippon Airways' };

const laxNrt: Segment = {
  id: 's1',
  departure: at('LAX', 'Los Angeles', 'Los Angeles International', '2027-01-12T11:05', 'America/Los_Angeles', '7'),
  arrival: at('NRT', 'Tokyo', 'Tokyo Narita', '2027-01-13T15:55', 'Asia/Tokyo', '1'),
  marketingCarrier: united,
  marketingFlightNumber: '32',
  duration: 'PT11H50M',
  cabin: 'business',
  amenities: { wifi: { available: true, cost: 'paid' }, meal: { available: true, cost: 'free' }, power: true, seatPitch: 'more', seatType: 'fullFlat' },
};

export const nonstop: Leg = { id: 'out', segments: [laxNrt] };

/** A Codeshare after an airport change, below the minimum connection time, on separate tickets. */
export const risky: Leg = {
  id: 'risky',
  segments: [
    laxNrt,
    {
      id: 's2',
      departure: at('HND', 'Tokyo', 'Tokyo Haneda', '2027-01-13T18:05', 'Asia/Tokyo', '2'),
      arrival: at('KIX', 'Osaka', 'Kansai International', '2027-01-13T19:20', 'Asia/Tokyo'),
      marketingCarrier: united,
      marketingFlightNumber: '7975',
      operatingCarrier: ana,
      operatingFlightNumber: '31',
      cabin: 'economy',
      amenities: { wifi: { available: false }, meal: { available: true, cost: 'paid' }, power: false, seatPitch: 'standard' },
    },
  ],
  connections: [{ selfTransfer: true, minimumConnectionTime: 'PT3H' }],
};

/** Terminal change and a night in between. */
export const overnight: Leg = {
  id: 'overnight',
  segments: [
    laxNrt,
    {
      id: 's3',
      departure: at('NRT', 'Tokyo', 'Tokyo Narita', '2027-01-14T09:30', 'Asia/Tokyo', '2'),
      arrival: at('BKK', 'Bangkok', 'Suvarnabhumi', '2027-01-14T14:40', 'Asia/Bangkok'),
      marketingCarrier: ana,
      marketingFlightNumber: '805',
      cabin: 'economy',
    },
  ],
};

/** Only the required fields: codes and times. */
export const minimal: Leg = {
  id: 'min',
  segments: [
    {
      id: 's4',
      departure: { location: { iataCode: 'CDG' }, time: { dateTime: '2027-01-12T08:00', timeZone: 'Europe/Paris' } },
      arrival: { location: { iataCode: 'LHR' }, time: { dateTime: '2027-01-12T08:20', timeZone: 'Europe/London' } },
      marketingCarrier: { iataCode: 'AF' },
      marketingFlightNumber: '1680',
    },
  ],
};

/** Every field, every risk, a long airport name. */
export const maxContent: Leg = {
  ...risky,
  segments: [
    {
      ...laxNrt,
      departure: {
        ...laxNrt.departure,
        location: { iataCode: 'LAX', cityName: 'Los Angeles', name: 'Los Angeles International Airport, Tom Bradley International Terminal' },
      },
    },
    { ...risky.segments[1]!, departure: at('HND', 'Tokyo', 'Tokyo Haneda', '2027-01-14T00:30', 'Asia/Tokyo', '3'), arrival: at('KIX', 'Osaka', 'Kansai International', '2027-01-14T01:45', 'Asia/Tokyo', '1') },
  ],
};
