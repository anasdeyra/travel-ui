import type { PlaceSuggestion } from '@travel-ui/core';

// Anonymized, real-shaped place suggestions. `hotelLong` is fictional.
export const placeSuggestions = {
  cdg: { id: 'pl-cdg', kind: 'airport', name: 'Paris Charles de Gaulle', iataCode: 'CDG', cityName: 'Paris', countryCode: 'FR' },
  ory: { id: 'pl-ory', kind: 'airport', name: 'Paris Orly', iataCode: 'ORY', cityName: 'Paris', countryCode: 'FR' },
  parisCity: { id: 'pl-par', kind: 'city', name: 'Paris', iataCode: 'PAR', countryCode: 'FR' },
  jfk: { id: 'pl-jfk', kind: 'airport', name: 'John F. Kennedy International', iataCode: 'JFK', cityName: 'New York', countryCode: 'US' },
  nrt: { id: 'pl-nrt', kind: 'airport', name: 'Narita International', iataCode: 'NRT', cityName: 'Tokyo', countryCode: 'JP' },
  dxb: { id: 'pl-dxb', kind: 'airport', name: 'Dubai International', iataCode: 'DXB', cityName: 'Dubai', countryCode: 'AE' },
  hotelLong: {
    id: 'pl-hotel',
    kind: 'property',
    name: 'Grand Fictional Palace Hotel and Convention Centre, Old Harbour District',
    cityName: 'Lisbon',
    countryCode: 'PT',
  },
  longAirport: {
    id: 'pl-long',
    kind: 'airport',
    name: 'Ninoy Aquino International Airport Terminal 3 Domestic and International Departures',
    iataCode: 'MNL',
    cityName: 'Manila',
    countryCode: 'PH',
  },
} satisfies Record<string, PlaceSuggestion>;

export const parisResults: readonly PlaceSuggestion[] = [placeSuggestions.parisCity, placeSuggestions.cdg, placeSuggestions.ory];
export const hotelResults: readonly PlaceSuggestion[] = [placeSuggestions.hotelLong];
