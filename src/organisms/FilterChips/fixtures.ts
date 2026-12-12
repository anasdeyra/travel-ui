import type { FilterGroup } from '@travel-ui/core';

import { carriers } from '../../fixtures';

// Component-only fixtures, derived from the shared ones so a model change fails to compile here too.
const eur = (amount: string) => ({ amount, currency: 'EUR' });

export const filterGroups = {
  stops: {
    id: 'stops',
    kind: 'stops',
    options: [
      { id: 'stops-0', value: { kind: 'stops', stops: 0 }, count: 42 },
      { id: 'stops-1', value: { kind: 'stops', stops: 1 }, count: 63 },
      { id: 'stops-2', value: { kind: 'stops', stops: 2, orMore: true }, count: 23 },
    ],
  },
  carriers: {
    id: 'carriers',
    kind: 'carrier',
    options: [
      { id: 'carrier-af', value: { kind: 'carrier', carrier: carriers.af }, count: 31 },
      { id: 'carrier-ek', value: { kind: 'carrier', carrier: carriers.ek }, count: 18 },
      { id: 'carrier-jl', value: { kind: 'carrier', carrier: carriers.jl }, count: 9 },
    ],
  },
  price: {
    id: 'price',
    kind: 'price',
    options: [
      { id: 'price-low', value: { kind: 'price', max: eur('200.00') }, count: 27 },
      { id: 'price-mid', value: { kind: 'price', min: eur('200.00'), max: eur('400.00') }, count: 64 },
      { id: 'price-high', value: { kind: 'price', min: eur('400.00') }, count: 37 },
    ],
  },
  amenities: {
    id: 'amenities',
    kind: 'amenity',
    options: [
      { id: 'amenity-wifi', value: { kind: 'amenity', label: 'Wi-Fi' }, count: 55 },
      { id: 'amenity-meals', value: { kind: 'amenity', label: 'Meals included' }, count: 12 },
      // No result left with this amenity: the chip is aria-disabled until it is selected.
      { id: 'amenity-lounge', value: { kind: 'amenity', label: 'Lounge access' }, count: 0 },
    ],
  },
  // A bucket in USD next to EUR ones: each bucket shows its own currency, nothing is converted.
  mixedCurrency: {
    id: 'mixed-currency',
    kind: 'price',
    options: [
      { id: 'mixed-eur', value: { kind: 'price', max: eur('200.00') }, count: 14 },
      { id: 'mixed-usd', value: { kind: 'price', min: { amount: '250.00', currency: 'USD' } }, count: 9 },
    ],
  },
} satisfies Record<string, FilterGroup>;

export const allGroups: readonly FilterGroup[] = [filterGroups.stops, filterGroups.carriers, filterGroups.price, filterGroups.amenities];

/** Selected option ids. */
export const selections = {
  two: ['stops-0', 'carrier-af'],
} satisfies Record<string, readonly string[]>;
