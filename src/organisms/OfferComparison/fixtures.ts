import type { FlightOffer, Leg, Money } from '@travel-ui/core';

import { availability, baggage, legs, offers, places } from '../../fixtures';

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

// One stop each, same times and duration: only the connecting airport differs (DXB vs DOH).
const viaDoh: Leg = {
  ...legs.oneStop,
  id: 'leg-one-stop-doh',
  segments: [
    { ...legs.oneStop.segments[0], arrival: { ...legs.oneStop.segments[0].arrival, location: places.doh } },
    { ...legs.oneStop.segments[1], departure: { ...legs.oneStop.segments[1].departure, location: places.doh } },
  ],
};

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
  // Same Legs and bags, no brand rules: the toggle hides every row but the price and Select.
  allSameBaggage: [
    { ...light, id: 'cmp-same-1', fareBrand: { name: 'Alpha' }, baggage: [baggage.standard] },
    { ...classic, id: 'cmp-same-2', fareBrand: { name: 'Beta' }, baggage: [baggage.standard] },
  ],
  // No brand name: the column header is "Offer 1".
  unbranded: [{ ...unbrandedLight, id: 'cmp-unbranded-1' }, { ...unbrandedFlex, id: 'cmp-unbranded-2' }],
  differentStop: [
    { ...light, id: 'cmp-dxb', legs: [legs.oneStop] },
    { ...flex, id: 'cmp-doh', legs: [viaDoh] },
  ],
  roundTrip: [
    { ...light, id: 'cmp-rt-1', legs: [legs.nonstop, legs.nrtCdg] },
    { ...flex, id: 'cmp-rt-2', legs: [legs.nonstop, legs.nrtCdg] },
  ],
} satisfies Record<string, readonly FlightOffer[]>;
