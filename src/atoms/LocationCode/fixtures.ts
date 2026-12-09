import type { Location } from '@travel-ui/core';

// A long, unbroken airport name as providers send it for some German airports. The name is data: the atom never translates it.
export const locations = {
  longGermanName: {
    iataCode: 'FRA',
    name: 'Flughafen Frankfurt am Main Internationaler Verkehrsflughafen Rhein-Main',
    cityName: 'Frankfurt am Main',
    countryCode: 'DE',
  },
} satisfies Record<string, Location>;
