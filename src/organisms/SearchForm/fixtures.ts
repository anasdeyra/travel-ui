import type { FlightSearch, PlaceSuggestion } from '@travel-ui/core';

import { placeSuggestions as places } from '../Autosuggest/fixtures';
import { counts } from '../PassengerStepper/fixtures';

export { dates } from '../DateRangePicker/fixtures';
export { counts };

export const placeSuggestions = {
  ...places,
  bos: { id: 'pl-bos', kind: 'airport', name: 'Boston Logan International', iataCode: 'BOS', cityName: 'Boston', countryCode: 'US' },
} satisfies Record<string, PlaceSuggestion>;

/** What the consumer's place search returns while the traveler types: every place the stories use. */
export const results: readonly PlaceSuggestion[] = [placeSuggestions.cdg, placeSuggestions.jfk, placeSuggestions.bos];

// Expected `onSearch` payloads. "Today" is 2027-01-12 (DateRangePicker fixtures).
export const searches = {
  roundTrip: {
    tripType: 'roundTrip',
    legs: [
      { origin: placeSuggestions.cdg, destination: placeSuggestions.jfk, date: '2027-01-14' },
      { origin: placeSuggestions.jfk, destination: placeSuggestions.cdg, date: '2027-01-21' },
    ],
    travelers: counts.single,
  },
  oneWay: {
    tripType: 'oneWay',
    legs: [{ origin: placeSuggestions.cdg, destination: placeSuggestions.jfk, date: '2027-01-14' }],
    travelers: counts.single,
  },
  openJaw: {
    tripType: 'multiCity',
    legs: [
      { origin: placeSuggestions.cdg, destination: placeSuggestions.jfk, date: '2027-01-14' },
      { origin: placeSuggestions.bos, destination: placeSuggestions.cdg, date: '2027-01-28' },
    ],
    travelers: counts.single,
  },
  multiCity3: {
    tripType: 'multiCity',
    legs: [
      { origin: placeSuggestions.cdg, destination: placeSuggestions.jfk, date: '2027-01-14' },
      { origin: placeSuggestions.jfk, destination: placeSuggestions.bos, date: '2027-01-16' },
      { origin: placeSuggestions.bos, destination: placeSuggestions.cdg, date: '2027-01-28' },
    ],
    travelers: counts.single,
  },
} satisfies Record<string, FlightSearch>;
