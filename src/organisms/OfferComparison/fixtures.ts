import type { FlightOffer, Money } from '@travel-ui/core';

import { availability, baggage, legs, offers } from '../../fixtures';

const eur = (amount: string): Money => ({ amount, currency: 'EUR' });
const { priceBreakdown: _breakdown, expiresAt: _expires, ...base } = offers.basic;

// The same Legs and Travelers, sold as three fare brands with different bags and rules.
const light = {
  ...base,
  id: 'cmp-light',
  price: eur('1099.00'),
  baggage: [baggage.carryOnOnly],
  fareBrand: { name: 'Light', change: 'notAllowed', refund: 'notAllowed' },
} satisfies FlightOffer;
const classic = {
  ...base,
  id: 'cmp-classic',
  price: eur('1234.50'),
  baggage: [baggage.standard],
  fareBrand: { name: 'Classic', change: 'withFee', refund: 'notAllowed' },
} satisfies FlightOffer;
const flex = {
  ...base,
  id: 'cmp-flex',
  price: eur('1599.00'),
  baggage: [baggage.twoCheckedPounds],
  fareBrand: { name: 'Flex', change: 'included', refund: 'included' },
} satisfies FlightOffer;

const { fareBrand: _lightBrand, ...unbrandedLight } = light;
const { fareBrand: _flexBrand, ...unbrandedFlex } = flex;

/** OfferComparison fixtures: one per data condition of the stories. `now` is `instants.beforeExpiry` unless a story says otherwise. */
export const comparisons = {
  threeBrands: [light, classic, flex],
  twoOffers: [light, flex],
  // The Classic column was repriced up since the search.
  oneRepriced: [light, { ...classic, price: eur('1299.00'), previousPrice: eur('1234.50') }, flex],
  soldOutColumn: [light, { ...classic, availability: availability.soldOut }, flex],
  // Only the first three are shown.
  fourOffers: [light, classic, flex, { ...flex, id: 'cmp-fourth', price: eur('1699.00'), fareBrand: { name: 'Fourth' } }],
  // Same Legs, same bags and no brand rules: the toggle hides every row but the price.
  allSameBaggage: [
    { ...light, id: 'cmp-same-1', fareBrand: { name: 'Alpha' }, baggage: [baggage.standard] },
    { ...classic, id: 'cmp-same-2', fareBrand: { name: 'Beta' }, baggage: [baggage.standard] },
  ],
  // No brand name: the column header is "Offer 1".
  unbranded: [{ ...unbrandedLight, id: 'cmp-unbranded-1' }, { ...unbrandedFlex, id: 'cmp-unbranded-2' }],
  roundTrip: [
    { ...light, id: 'cmp-rt-1', legs: [legs.nonstop, legs.nrtCdg] },
    { ...flex, id: 'cmp-rt-2', legs: [legs.nonstop, legs.nrtCdg] },
  ],
} satisfies Record<string, readonly FlightOffer[]>;
