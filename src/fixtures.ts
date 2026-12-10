// Lab-only fixtures base for stories and tests. Not part of @travel-ui/core, not emitted in dts.
// Anonymized: public airport and carrier data only, no personal data. `satisfies` makes a model change break compilation.
import type {
  Availability,
  BaggageAllowance,
  Carrier,
  FlightOffer,
  Leg,
  Location,
  Money,
  PriceBreakdown,
  PriceLine,
  RatingValue,
  RoomOffer,
  Segment,
  Traveler,
  TravelerTypePrice,
} from '@travel-ui/core';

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
  kix: { iataCode: 'KIX', name: 'Osaka Kansai International', cityName: 'Osaka', countryCode: 'JP' },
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
  kix: 'Asia/Tokyo',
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
    duration: 'PT7H45M',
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
    duration: 'PT11H50M',
    cabin: 'economy',
  },
  // The same codeshare, with the operating carrier's own flight number as the provider sends it.
  codeshareOperatingNumber: {
    id: 'seg-cdg-nrt-operating-number',
    departure: { location: places.cdg, time: { dateTime: '2026-12-26T13:00:00', timeZone: zones.cdg }, terminal: '2E' },
    arrival: { location: places.nrt, time: { dateTime: '2026-12-27T08:50:00', timeZone: zones.nrt }, terminal: '1' },
    marketingCarrier: carriers.af,
    marketingFlightNumber: '292',
    operatingCarrier: carriers.jl,
    operatingFlightNumber: '5055',
    duration: 'PT11H50M',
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
  // Connection conditions at CDG, one per leg below. Lands 24 Dec 08:15, so no next departure is overnight.
  jfkCdgMorning: {
    id: 'seg-jfk-cdg-morning',
    departure: { location: places.jfk, time: { dateTime: '2026-12-23T19:00:00', timeZone: zones.jfk }, terminal: '1' },
    arrival: { location: places.cdg, time: { dateTime: '2026-12-24T08:15:00', timeZone: zones.cdg }, terminal: '2E' },
    marketingCarrier: carriers.af,
    marketingFlightNumber: '9010',
    duration: 'PT7H15M',
    cabin: 'economy',
  },
  // Departs Orly: from jfkCdgMorning, the traveler changes airports within Paris.
  oryDoh: {
    id: 'seg-ory-doh',
    departure: { location: places.ory, time: { dateTime: '2026-12-24T12:30:00', timeZone: zones.ory }, terminal: '1' },
    arrival: { location: places.doh, time: { dateTime: '2026-12-24T20:20:00', timeZone: zones.doh } },
    marketingCarrier: carriers.af,
    marketingFlightNumber: '9006',
    duration: 'PT5H50M',
    cabin: 'economy',
  },
  // Departs 45 min after jfkCdgMorning lands, from the same terminal.
  cdgDxbShort: {
    id: 'seg-cdg-dxb-short',
    departure: { location: places.cdg, time: { dateTime: '2026-12-24T09:00:00', timeZone: zones.cdg }, terminal: '2E' },
    arrival: { location: places.dxb, time: { dateTime: '2026-12-24T18:15:00', timeZone: zones.dxb }, terminal: '3' },
    marketingCarrier: carriers.ek,
    marketingFlightNumber: '9007',
    duration: 'PT6H15M',
    cabin: 'economy',
  },
  // Departs terminal 2F: from jfkCdgMorning (2E), a terminal change at the same airport.
  cdgNrt2F: {
    id: 'seg-cdg-nrt-2f',
    departure: { location: places.cdg, time: { dateTime: '2026-12-24T11:30:00', timeZone: zones.cdg }, terminal: '2F' },
    arrival: { location: places.nrt, time: { dateTime: '2026-12-25T07:05:00', timeZone: zones.nrt }, terminal: '1' },
    marketingCarrier: carriers.af,
    marketingFlightNumber: '9008',
    duration: 'PT11H35M',
    cabin: 'economy',
  },
  // Not a codeshare: follows `codeshare` at NRT, so a leg has two marketing carriers and one operating carrier.
  nrtKix: {
    id: 'seg-nrt-kix',
    departure: { location: places.nrt, time: { dateTime: '2026-12-27T11:30:00', timeZone: zones.nrt }, terminal: '1' },
    arrival: { location: places.kix, time: { dateTime: '2026-12-27T12:50:00', timeZone: zones.kix }, terminal: '1' },
    marketingCarrier: carriers.nh,
    marketingFlightNumber: '9011',
    duration: 'PT1H20M',
    cabin: 'economy',
  },
  // Return of the open-jaw trip: starts at Osaka, not at Tokyo where the outbound (`codeshare`) ends.
  kixCdg: {
    id: 'seg-kix-cdg',
    departure: { location: places.kix, time: { dateTime: '2027-01-05T10:30:00', timeZone: zones.kix }, terminal: '1' },
    arrival: { location: places.cdg, time: { dateTime: '2027-01-05T16:45:00', timeZone: zones.cdg }, terminal: '2E' },
    marketingCarrier: carriers.jl,
    marketingFlightNumber: '9005',
    duration: 'PT14H15M',
    cabin: 'economy',
  },
  // Return of the round trip: back from Tokyo to Paris. 11:00 JST = 02:00Z, 16:30 CET = 15:30Z.
  nrtCdg: {
    id: 'seg-nrt-cdg',
    departure: { location: places.nrt, time: { dateTime: '2027-01-05T11:00:00', timeZone: zones.nrt }, terminal: '2' },
    arrival: { location: places.cdg, time: { dateTime: '2027-01-05T16:30:00', timeZone: zones.cdg }, terminal: '2E' },
    marketingCarrier: carriers.jl,
    marketingFlightNumber: '9012',
    duration: 'PT13H30M',
    cabin: 'economy',
  },
  // Provider sent no duration: components fall back to the elapsed time of the clocks.
  dxbNrtNoDuration: {
    id: 'seg-dxb-nrt-no-duration',
    departure: { location: places.dxb, time: { dateTime: '2026-12-25T09:30:00', timeZone: zones.dxb }, terminal: '3' },
    arrival: { location: places.nrt, time: { dateTime: '2026-12-25T22:15:00', timeZone: zones.nrt }, terminal: '1' },
    marketingCarrier: carriers.ek,
    marketingFlightNumber: '318',
    cabin: 'economy',
  },
} satisfies Record<string, Segment>;

export const legs = {
  nonstop: { id: 'leg-nonstop', segments: [segments.codeshare], duration: 'PT11H50M' },
  oneStop: { id: 'leg-one-stop', segments: [segments.cdgDxbOvernight, segments.dxbNrt], duration: 'PT16H45M' },
  twoStops: { id: 'leg-two-stops', segments: [segments.cdgDoh, segments.dohDxb, segments.dxbNrt], duration: 'PT18H15M' },
  overnightConnection: { id: 'leg-overnight', segments: [segments.jfkCdgLate, segments.cdgNrtMorning], duration: 'PT28H25M' },
  // One Connection condition each, all from jfkCdgMorning (CDG 2E, 24 Dec 08:15).
  // Separately ticketed: Air France then Emirates on two tickets.
  selfTransfer: {
    id: 'leg-self-transfer',
    segments: [segments.jfkCdgMorning, segments.cdgDxbOvernight],
    duration: 'PT26H45M',
    connections: [{ selfTransfer: true }],
  },
  airportChange: { id: 'leg-airport-change', segments: [segments.jfkCdgMorning, segments.oryDoh], duration: 'PT17H20M', connections: [{}] },
  // 45 min connection below the provider's 1 h minimum connection time.
  shortConnection: {
    id: 'leg-short-connection',
    segments: [segments.jfkCdgMorning, segments.cdgDxbShort],
    duration: 'PT14H15M',
    connections: [{ minimumConnectionTime: 'PT1H' }],
  },
  terminalChange: { id: 'leg-terminal-change', segments: [segments.jfkCdgMorning, segments.cdgNrt2F], duration: 'PT22H05M' },
  codeshareMulti: { id: 'leg-codeshare-multi', segments: [segments.codeshare, segments.nrtKix], duration: 'PT15H50M' },
  openJawOutbound: { id: 'leg-open-jaw-outbound', segments: [segments.codeshare], duration: 'PT11H50M' },
  openJawReturn: { id: 'leg-open-jaw-return', segments: [segments.kixCdg], duration: 'PT14H15M' },
  nrtCdg: { id: 'leg-nrt-cdg', segments: [segments.nrtCdg], duration: 'PT13H30M' },
  noDuration: { id: 'leg-no-duration', segments: [segments.dxbNrtNoDuration] },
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
  single: [{ id: 'trv-single', type: 'adult', givenName: 'Test', familyName: 'Adult' }],
  family: [
    { id: 'trv-family-1', type: 'adult', givenName: 'Test', familyName: 'Adult One' },
    { id: 'trv-family-2', type: 'adult', givenName: 'Test', familyName: 'Adult Two' },
    { id: 'trv-family-3', type: 'child', givenName: 'Test', familyName: 'Child', age: 8 },
  ],
  longNames: [
    {
      id: 'trv-long',
      type: 'adult',
      givenName: 'Testfirstname-Verylongdoublebarrelled',
      familyName: 'Testsurname-Extremelylongcompound-Hyphenated',
    },
  ],
  // Providers may send a Traveler before names are known: no name, no age.
  missingNames: [
    { id: 'trv-unnamed-1', type: 'adult' },
    { id: 'trv-unnamed-2', type: 'child' },
  ],
  infantUnderOne: [{ id: 'trv-infant-0', type: 'infant', givenName: 'Test', familyName: 'Infant', age: 0 }],
  // Both names mean "test": Arabic and Japanese scripts, no personal data.
  scripts: [
    { id: 'trv-ar', type: 'adult', givenName: 'تجربة', familyName: 'اختبار' },
    { id: 'trv-ja', type: 'adult', givenName: 'テスト', familyName: '試験' },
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

/** Instants around `offers.basic.expiresAt`, so stories pass `now` and never read the clock (ADR 0008). */
export const instants = {
  beforeExpiry: '2026-12-09T11:45:00Z',
  atExpiry: '2026-12-09T12:00:00Z',
} as const;

const eur = (amount: string): Money => ({ amount, currency: 'EUR' });
const jpy = (amount: string): Money => ({ amount, currency: 'JPY' });

// travelers.mixed, one of each type. Shared by `mixed` and `discounted`.
const mixedTypes = [
  {
    travelerType: 'adult',
    count: 1,
    total: eur('632.30'),
    lines: [
      { kind: 'baseFare', amount: eur('520.00') },
      { kind: 'taxes', amount: eur('112.30') },
    ],
  },
  {
    travelerType: 'child',
    count: 1,
    total: eur('502.30'),
    lines: [
      { kind: 'baseFare', amount: eur('390.00') },
      { kind: 'taxes', amount: eur('112.30') },
    ],
  },
  {
    travelerType: 'infant',
    count: 1,
    total: eur('74.90'),
    lines: [
      { kind: 'baseFare', amount: eur('52.00') },
      { kind: 'taxes', amount: eur('22.90') },
    ],
  },
] satisfies readonly TravelerTypePrice[];
const serviceFee: PriceLine = { kind: 'fees', amount: eur('25.00'), label: 'Service fee' };

// Every breakdown adds up to its Offer's price (checked in fixtures.test.ts with BigInt minor units). Components never
// add, multiply or round any of it (ADR 0002).
export const priceBreakdowns = {
  // 632.30 + 502.30 + 74.90 + 25.00 = 1234.50.
  mixed: { travelerTypes: mixedTypes, lines: [serviceFee] },
  // As `mixed`, plus a signed discount: 1209.50 + 25.00 - 50.00 = 1184.50.
  discounted: { travelerTypes: mixedTypes, lines: [serviceFee, { kind: 'discount', amount: eur('-50.00') }] },
  // travelers.family: 2 x 52000 + 41000 = 145000. No minor unit.
  familyJpy: {
    travelerTypes: [
      {
        travelerType: 'adult',
        count: 2,
        perTraveler: jpy('52000'),
        total: jpy('104000'),
        lines: [
          { kind: 'baseFare', amount: jpy('44000') },
          { kind: 'taxes', amount: jpy('8000') },
        ],
      },
      {
        travelerType: 'child',
        count: 1,
        total: jpy('41000'),
        lines: [
          { kind: 'baseFare', amount: jpy('33000') },
          { kind: 'taxes', amount: jpy('8000') },
        ],
      },
    ],
  },
  // travelers.single: 98.250 + 25.200 = 123.450. Three minor-unit digits.
  kwd: {
    travelerTypes: [
      {
        travelerType: 'adult',
        count: 1,
        total: money.kwd,
        lines: [
          { kind: 'baseFare', amount: { amount: '98.250', currency: 'KWD' } },
          { kind: 'taxes', amount: { amount: '25.200', currency: 'KWD' } },
        ],
      },
    ],
  },
  // A room: 300.00 + 30.00 = 330.00 EUR. The accommodation tax is paid at the hotel in yen: shown apart, never added.
  localTaxOtherCurrency: {
    lines: [
      { kind: 'baseFare', amount: eur('300.00') },
      { kind: 'taxes', amount: eur('30.00'), label: 'VAT' },
      { kind: 'taxes', amount: jpy('600'), label: 'Accommodation tax', excludedFromTotal: true },
    ],
  },
} satisfies Record<string, PriceBreakdown>;

export const offers = {
  basic: {
    id: 'off-basic',
    price: money.eur,
    availability: availability.available,
    legs: [legs.oneStop],
    travelers: travelers.mixed,
    fareBrand: { name: 'Standard', change: 'withFee', refund: 'notAllowed' },
    baggage: [baggage.standard],
    expiresAt: instants.atExpiry,
    priceBreakdown: priceBreakdowns.mixed,
  },
  discounted: {
    id: 'off-discounted',
    price: eur('1184.50'),
    availability: availability.available,
    legs: [legs.oneStop],
    travelers: travelers.mixed,
    baggage: [baggage.standard],
    priceBreakdown: priceBreakdowns.discounted,
  },
  familyJpy: {
    id: 'off-family-jpy',
    price: jpy('145000'),
    availability: availability.available,
    legs: [legs.nonstop],
    travelers: travelers.family,
    priceBreakdown: priceBreakdowns.familyJpy,
  },
  kwd: {
    id: 'off-kwd',
    price: money.kwd,
    availability: availability.available,
    legs: [legs.nonstop],
    travelers: travelers.single,
    priceBreakdown: priceBreakdowns.kwd,
  },
  // Repriced up in the same currency (the "down" case is `repriced`).
  repricedUp: {
    id: 'off-repriced-up',
    price: eur('1299.00'),
    previousPrice: money.eur,
    availability: availability.limited2,
    legs: [legs.oneStop],
    travelers: travelers.mixed,
    baggage: [baggage.standard],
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
  // Open-jaw: out to Tokyo, back from Osaka. A property of the Offer's Legs, not of one Leg (ADR 0007).
  openJaw: {
    id: 'off-open-jaw',
    price: money.eur,
    availability: availability.available,
    legs: [legs.openJawOutbound, legs.openJawReturn],
    travelers: travelers.mixed,
  },
  // Round trip: out to Tokyo and back from Tokyo, so not open-jaw.
  roundTrip: {
    id: 'off-round-trip',
    price: money.eur,
    availability: availability.available,
    legs: [legs.nonstop, legs.nrtCdg],
    travelers: travelers.mixed,
    baggage: [baggage.standard],
  },
} satisfies Record<string, FlightOffer>;

// Hotel in Tokyo: cancellation deadlines are Place-local times in the hotel's zone.
const deluxeDouble = { id: 'room-deluxe-double', name: 'Deluxe Double Room', beds: '1 double bed', maxOccupancy: 2 };

export const rooms = {
  refundable: {
    id: 'room-refundable',
    price: jpy('54000'),
    pricePerNight: jpy('18000'),
    nights: 3,
    availability: availability.limited1,
    room: deluxeDouble,
    board: 'breakfast',
    cancellation: { refundable: true, freeUntil: { dateTime: '2026-12-22T18:00:00', timeZone: zones.nrt } },
    rating: ratings.score,
  },
  nonRefundable: {
    id: 'room-non-refundable',
    price: jpy('46500'),
    pricePerNight: jpy('15500'),
    nights: 3,
    availability: availability.available,
    room: { id: 'room-standard-double', name: 'Standard Double Room', beds: '1 double bed', maxOccupancy: 2 },
    board: 'roomOnly',
    cancellation: { refundable: false },
  },
  // Refundable with no stated deadline; a local tax in another currency, outside the total.
  localTaxOtherCurrency: {
    id: 'room-local-tax',
    price: eur('330.00'),
    pricePerNight: eur('110.00'),
    nights: 3,
    availability: availability.available,
    room: { id: 'room-superior-twin', name: 'Superior Twin Room', beds: '2 single beds', maxOccupancy: 2 },
    board: 'halfBoard',
    cancellation: { refundable: true },
    priceBreakdown: priceBreakdowns.localTaxOtherCurrency,
  },
  soldOut: {
    id: 'room-sold-out',
    price: jpy('61500'),
    pricePerNight: jpy('20500'),
    nights: 3,
    availability: availability.soldOut,
    room: { id: 'room-junior-suite', name: 'Junior Suite', beds: '1 king bed', maxOccupancy: 3 },
    board: 'allInclusive',
    cancellation: { refundable: false },
  },
  repriced: {
    id: 'room-repriced',
    price: jpy('57000'),
    previousPrice: jpy('54000'),
    pricePerNight: jpy('19000'),
    nights: 3,
    availability: availability.limited1,
    room: deluxeDouble,
    board: 'breakfast',
    cancellation: { refundable: true, freeUntil: { dateTime: '2026-12-22T18:00:00', timeZone: zones.nrt } },
    rating: ratings.score,
  },
  // 980.00 over 3 nights has no exact per-night amount, so the provider sends none.
  longName: {
    id: 'room-long-name',
    price: eur('980.00'),
    nights: 3,
    availability: availability.onRequest,
    room: {
      id: 'room-premier-deluxe-twin',
      name: 'Premier Deluxe Twin Room with Panoramic Ocean View, Private Balcony and Executive Lounge Access',
      beds: '2 single beds',
      maxOccupancy: 2,
    },
    board: 'fullBoard',
  },
} satisfies Record<string, RoomOffer>;
