import type { Carrier, FlightSearch, PlaceSuggestion, SavedTraveler, SearchSuggestion } from '@travel-ui/core';

// Every person, number and code is made up. Airports and airlines are real public codes.
export const today = '2026-12-25';

export const paris: PlaceSuggestion = { id: 'par', kind: 'city', name: 'Paris', iataCode: 'PAR', cityName: 'Paris', countryCode: 'FR' };
export const newYork: PlaceSuggestion = { id: 'nyc', kind: 'city', name: 'New York', iataCode: 'NYC', cityName: 'New York', countryCode: 'US' };
export const lisbon: PlaceSuggestion = { id: 'lis', kind: 'airport', name: 'Humberto Delgado', iataCode: 'LIS', cityName: 'Lisbon', countryCode: 'PT' };
export const tunis: PlaceSuggestion = { id: 'tun', kind: 'airport', name: 'Tunis-Carthage', iataCode: 'TUN', cityName: 'Tunis', countryCode: 'TN' };
export const longName: PlaceSuggestion = { id: 'dfw', kind: 'airport', name: 'Dallas/Fort Worth International Airport', iataCode: 'DFW', cityName: 'Dallas-Fort Worth Metropolitan Area', countryCode: 'US' };
export const places: readonly PlaceSuggestion[] = [paris, newYork, lisbon, tunis, longName];

export const airlines: readonly Carrier[] = [
  { iataCode: 'AF', name: 'Air France' },
  { iataCode: 'DL', name: 'Delta Air Lines' },
  { iataCode: 'TP', name: 'TAP Air Portugal' },
  { iataCode: 'TU', name: 'Tunisair' },
];

export const savedTravelers: readonly SavedTraveler[] = [
  { id: 's1', givenName: 'Alex', familyName: 'Example', bornOn: '1988-03-27', loyalty: { program: 'AF', number: '000000001' }, loyaltyCards: [{ program: 'DL', number: '000000002' }] },
  { id: 's2', givenName: 'Noor', familyName: 'Example', bornOn: '2019-05-02' },
  { id: 's3', givenName: 'Maximiliana-Alexandrine', familyName: 'Exampleworth-Featherstonehaugh', bornOn: '1950-01-01', loyalty: { program: 'TP', number: '000000003' } },
];

const oneAdult = { adults: 1, childAges: [], infants: 0 };
export const toNewYork: FlightSearch = {
  tripType: 'roundTrip',
  legs: [
    { origin: paris, destination: newYork, date: '2027-01-12' },
    { origin: newYork, destination: paris, date: '2027-01-19' },
  ],
  travelers: { adults: 2, childAges: [], infants: 0 },
};
/** Out to New York, back from New York to Lisbon. */
export const openJaw: FlightSearch = { ...toNewYork, legs: [toNewYork.legs[0], { origin: newYork, destination: lisbon, date: '2027-01-19' }] };

export const suggestions: readonly SearchSuggestion[] = [
  { id: 'recent', search: toNewYork, recent: true },
  {
    id: 'lis',
    search: { tripType: 'roundTrip', legs: [{ origin: paris, destination: lisbon, date: '2027-02-06' }, { origin: lisbon, destination: paris, date: '2027-02-09' }], travelers: oneAdult },
    price: { amount: '89.00', currency: 'EUR' },
  },
  { id: 'tun', search: { tripType: 'oneWay', legs: [{ origin: paris, destination: tunis, date: '2027-03-02' }], travelers: oneAdult }, price: { amount: '124.00', currency: 'EUR' } },
];

/** Every criterion set, with the longest names. */
export const maxSearch: FlightSearch = {
  tripType: 'roundTrip',
  legs: [
    { origin: longName, destination: paris, date: '2027-01-12', departureTime: { from: '06:00', to: '12:00' }, arrivalTime: { to: '23:00' } },
    { origin: paris, destination: longName, date: '2027-01-19' },
  ],
  travelers: { adults: 2, childAges: [7, 11], infants: 1 },
  savedTravelers: [{ savedTravelerId: 's3', type: 'adult', givenName: 'Maximiliana-Alexandrine', familyName: 'Exampleworth-Featherstonehaugh', loyaltyCards: [{ program: 'TP', number: '000000003' }] }],
  cabin: 'premiumEconomy',
  maxStops: 1,
  maxDuration: 'PT18H',
  connectVia: ['JFK', 'ORD'],
  preferredAirlines: ['AF', 'DL'],
  excludedAirlines: ['TU'],
  alliance: 'skyTeam',
  fareType: 'corporate',
  fareConditions: { refundable: true, changeable: true, checkedBag: true },
  corporateCodes: [{ airline: 'AF', corporateCode: 'ACME01', tourCode: 'TOUR01', trackingReference: 'REF:000001' }],
};
