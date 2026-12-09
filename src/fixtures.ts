// Lab-only fixtures base for stories and tests. Not part of @travel-ui/core, not emitted in dts.
// Anonymized: public airport and carrier data only, no personal data. `satisfies` makes a model change break compilation.
import type { Availability, BaggageAllowance, Carrier, FlightOffer, Leg, Location, Money, RatingValue, Segment, Traveler } from '@travel-ui/core';

export const money = {
  eur: { amount: '1234.50', currency: 'EUR' },
  // JPY has no minor unit: the amount carries no decimals.
  jpy: { amount: '12000', currency: 'JPY' },
  // KWD has three minor-unit digits.
  kwd: { amount: '123.450', currency: 'KWD' },
  usdPromo: { amount: '389.00', currency: 'USD' },
  usdBefore: { amount: '449.00', currency: 'USD' },
} satisfies Record<string, Money>;

export const places = {
  cdg: { iataCode: 'CDG', name: 'Paris Charles de Gaulle', cityName: 'Paris', countryCode: 'FR' },
  ory: { iataCode: 'ORY', name: 'Paris Orly', cityName: 'Paris', countryCode: 'FR' },
  dxb: { iataCode: 'DXB', name: 'Dubai International', cityName: 'Dubai', countryCode: 'AE' },
  nrt: { iataCode: 'NRT', name: 'Tokyo Narita', cityName: 'Tokyo', countryCode: 'JP' },
  akl: { iataCode: 'AKL', name: 'Auckland Airport', cityName: 'Auckland', countryCode: 'NZ' },
  hnl: { iataCode: 'HNL', name: 'Daniel K. Inouye International', cityName: 'Honolulu', countryCode: 'US' },
  jfk: { iataCode: 'JFK', name: 'John F. Kennedy International', cityName: 'New York', countryCode: 'US' },
  doh: { iataCode: 'DOH', name: 'Doha Hamad International', cityName: 'Doha', countryCode: 'QA' },
} satisfies Record<string, Location>;

/** IANA zone of each place above (ADR 0002: time zone belongs to the place). */
export const zones = {
  cdg: 'Europe/Paris',
  ory: 'Europe/Paris',
  dxb: 'Asia/Dubai',
  nrt: 'Asia/Tokyo',
  akl: 'Pacific/Auckland',
  hnl: 'Pacific/Honolulu',
  jfk: 'America/New_York',
  doh: 'Asia/Qatar',
} satisfies Record<keyof typeof places, string>;

export const carriers = {
  af: { iataCode: 'AF', name: 'Air France' },
  ek: { iataCode: 'EK', name: 'Emirates' },
  jl: { iataCode: 'JL', name: 'Japan Airlines' },
  nz: { iataCode: 'NZ', name: 'Air New Zealand' },
  // Logo-only mark and no dark variant upstream: logo tile class.
  nh: { iataCode: 'NH', name: 'All Nippon Airways' },
  // Real carrier with no mark in the bundled set: text fallback.
  ul: { iataCode: 'UL', name: 'SriLankan Airlines' },
  // Providers sometimes send a Carrier with no name; no mark either.
  noName: { iataCode: 'TU' },
} satisfies Record<string, Carrier>;

export const segments = {
  // Departs 24 Dec in Paris, arrives 25 Dec in Dubai: Day offset +1.
  cdgDxbOvernight: {
    id: 'seg-cdg-dxb',
    departure: { location: places.cdg, time: { dateTime: '2026-12-24T21:30:00', timeZone: zones.cdg }, terminal: '2E' },
    arrival: { location: places.dxb, time: { dateTime: '2026-12-25T06:45:00', timeZone: zones.dxb }, terminal: '3' },
    marketingCarrier: carriers.ek,
    marketingFlightNumber: '74',
    duration: 'PT6H15M',
    cabin: 'economy',
  },
  // Crosses the date line eastbound: departs 28 Dec in Auckland, lands 27 Dec in Honolulu. Day offset -1.
  // Illustrative schedule; the shape and the offsets are real (NZDT UTC+13, HST UTC-10).
  aklHnlPreviousDay: {
    id: 'seg-akl-hnl',
    departure: { location: places.akl, time: { dateTime: '2026-12-28T00:30:00', timeZone: zones.akl } },
    arrival: { location: places.hnl, time: { dateTime: '2026-12-27T10:15:00', timeZone: zones.hnl } },
    marketingCarrier: carriers.nz,
    marketingFlightNumber: '10',
    duration: 'PT8H45M',
    cabin: 'economy',
  },
  dxbNrt: {
    id: 'seg-dxb-nrt',
    departure: { location: places.dxb, time: { dateTime: '2026-12-25T09:30:00', timeZone: zones.dxb }, terminal: '3' },
    arrival: { location: places.nrt, time: { dateTime: '2026-12-25T22:15:00', timeZone: zones.nrt }, terminal: '1' },
    marketingCarrier: carriers.ek,
    marketingFlightNumber: '318',
    duration: 'PT9H45M',
    cabin: 'economy',
  },
  // Codeshare: sold by Air France, flown by Japan Airlines.
  codeshare: {
    id: 'seg-cdg-nrt',
    departure: { location: places.cdg, time: { dateTime: '2026-12-26T13:00:00', timeZone: zones.cdg }, terminal: '2E' },
    arrival: { location: places.nrt, time: { dateTime: '2026-12-27T08:50:00', timeZone: zones.nrt }, terminal: '1' },
    marketingCarrier: carriers.af,
    marketingFlightNumber: '292',
    operatingCarrier: carriers.jl,
    duration: 'PT13H50M',
    cabin: 'economy',
  },
  // Two-stop leg CDG -> DOH -> DXB -> NRT. Both connections are on the same calendar day.
  cdgDoh: {
    id: 'seg-cdg-doh',
    departure: { location: places.cdg, time: { dateTime: '2026-12-24T20:00:00', timeZone: zones.cdg }, terminal: '1' },
    arrival: { location: places.doh, time: { dateTime: '2026-12-25T03:30:00', timeZone: zones.doh } },
    marketingCarrier: carriers.ek,
    marketingFlightNumber: '9001',
    duration: 'PT5H30M',
    cabin: 'economy',
  },
  dohDxb: {
    id: 'seg-doh-dxb',
    departure: { location: places.doh, time: { dateTime: '2026-12-25T05:10:00', timeZone: zones.doh } },
    arrival: { location: places.dxb, time: { dateTime: '2026-12-25T07:25:00', timeZone: zones.dxb }, terminal: '3' },
    marketingCarrier: carriers.ek,
    marketingFlightNumber: '9002',
    duration: 'PT1H15M',
    cabin: 'economy',
  },
  // Overnight connection at CDG: lands 24 Dec 23:40, next flight leaves 25 Dec 08:15.
  jfkCdgLate: {
    id: 'seg-jfk-cdg',
    departure: { location: places.jfk, time: { dateTime: '2026-12-24T10:25:00', timeZone: zones.jfk }, terminal: '1' },
    arrival: { location: places.cdg, time: { dateTime: '2026-12-24T23:40:00', timeZone: zones.cdg }, terminal: '2E' },
    marketingCarrier: carriers.af,
    marketingFlightNumber: '9003',
    duration: 'PT7H15M',
    cabin: 'economy',
  },
  cdgNrtMorning: {
    id: 'seg-cdg-nrt-morning',
    departure: { location: places.cdg, time: { dateTime: '2026-12-25T08:15:00', timeZone: zones.cdg }, terminal: '2E' },
    arrival: { location: places.nrt, time: { dateTime: '2026-12-26T04:50:00', timeZone: zones.nrt }, terminal: '1' },
    marketingCarrier: carriers.af,
    marketingFlightNumber: '9004',
    duration: 'PT12H35M',
    cabin: 'economy',
  },
} satisfies Record<string, Segment>;

export const legs = {
  nonstop: { id: 'leg-nonstop', segments: [segments.codeshare], duration: 'PT13H50M' },
  oneStop: { id: 'leg-one-stop', segments: [segments.cdgDxbOvernight, segments.dxbNrt], duration: 'PT23H45M' },
  twoStops: { id: 'leg-two-stops', segments: [segments.cdgDoh, segments.dohDxb, segments.dxbNrt], duration: 'PT18H15M' },
  overnightConnection: { id: 'leg-overnight', segments: [segments.jfkCdgLate, segments.cdgNrtMorning], duration: 'PT28H25M' },
} satisfies Record<string, Leg>;

export const ratings = {
  stars4: { value: 4, max: 5 },
  stars3_5: { value: 3.5, max: 5 },
  score: { value: 8.6, max: 10, count: 1234 },
  oneReview: { value: 5, max: 5, count: 1 },
  noReviews: { value: 0, max: 10, count: 0 },
} satisfies Record<string, RatingValue>;

export const travelers = {
  mixed: [
    { id: 'trv-1', type: 'adult', givenName: 'Test', familyName: 'Adult' },
    { id: 'trv-2', type: 'child', givenName: 'Test', familyName: 'Child', age: 8 },
    { id: 'trv-3', type: 'infant', givenName: 'Test', familyName: 'Infant', age: 1 },
  ],
} satisfies Record<string, readonly Traveler[]>;

export const availability = {
  available: { status: 'available' },
  // One per CLDR plural category: en/fr `one`, ar `two`, `few`, `many`.
  limited1: { status: 'limited', remaining: 1 },
  limited2: { status: 'limited', remaining: 2 },
  limited3: { status: 'limited', remaining: 3 },
  limited11: { status: 'limited', remaining: 11 },
  onRequest: { status: 'onRequest' },
  soldOut: { status: 'soldOut' },
} satisfies Record<string, Availability>;

export const baggage = {
  standard: { carryOn: { quantity: 1 }, checked: { quantity: 1, maxWeight: { value: 23, unit: 'kg' } } },
  twoCheckedPounds: { carryOn: { quantity: 1 }, checked: { quantity: 2, maxWeight: { value: 50, unit: 'lb' } } },
  // Light fare: small cabin bag, no hold bag.
  carryOnOnly: { carryOn: { quantity: 1, maxWeight: { value: 8, unit: 'kg' } }, checked: { quantity: 0 } },
  // Basic fare: nothing included.
  nothingIncluded: { carryOn: { quantity: 0 }, checked: { quantity: 0 } },
  // Provider sent carry-on data only: checked is unknown, not zero.
  checkedNotSpecified: { carryOn: { quantity: 1 } },
  notSpecified: {},
  infant: { travelerIds: ['trv-3'], carryOn: { quantity: 0 }, checked: { quantity: 1, maxWeight: { value: 10, unit: 'kg' } } },
  perSegment: {
    segmentIds: ['seg-cdg-dxb'],
    carryOn: { quantity: 1, maxWeight: { value: 7, unit: 'kg' } },
    checked: { quantity: 1, maxWeight: { value: 23, unit: 'kg' } },
  },
} satisfies Record<string, BaggageAllowance>;

export const offers = {
  basic: {
    id: 'off-basic',
    price: money.eur,
    availability: availability.available,
    legs: [legs.oneStop],
    travelers: travelers.mixed,
    fareBrand: { name: 'Standard', change: 'withFee', refund: 'notAllowed' },
    baggage: [baggage.standard],
    expiresAt: '2026-12-09T12:00:00Z',
  },
  repriced: {
    id: 'off-repriced',
    price: money.usdPromo,
    previousPrice: money.usdBefore,
    availability: availability.limited3,
    legs: [legs.nonstop],
    travelers: travelers.mixed,
  },
  soldOut: {
    id: 'off-sold-out',
    price: money.jpy,
    availability: availability.soldOut,
    legs: [legs.nonstop],
    travelers: travelers.mixed,
  },
} satisfies Record<string, FlightOffer>;
