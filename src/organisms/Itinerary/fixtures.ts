import type { FlightOffer } from '@travel-ui/core';

import { baggage, legs, offers, travelers } from '../../fixtures';

// Derived from the shared offers, so a model change fails to compile here too.
const { baggage: _bags, priceBreakdown: _breakdown, fareBrand: _brand, expiresAt: _expires, ...bare } = offers.basic;

/** Itinerary fixtures: one per data condition of the stories. */
export const itineraries = {
  roundTrip: { ...offers.roundTrip, id: 'it-round-trip', fareBrand: { name: 'Standard' }, priceBreakdown: offers.basic.priceBreakdown },
  openJaw: { ...offers.openJaw, id: 'it-open-jaw', baggage: [baggage.standard] },
  // Three Legs: tripKind is multiCity.
  multiCity: { ...bare, id: 'it-multi-city', legs: [legs.nonstop, legs.openJawReturn, legs.nrtCdg], baggage: [baggage.standard] },
  // The infant has its own allowance, the first Segment has another, the whole offer a third.
  scopedBaggage: {
    ...offers.basic,
    id: 'it-scoped-baggage',
    baggage: [baggage.standard, baggage.infant, baggage.perSegment],
  },
  // The infant's allowance applies to the first Segment only: it keeps its route label.
  travelerAndSegmentBaggage: { ...offers.basic, id: 'it-traveler-segment-baggage', baggage: [{ ...baggage.infant, segmentIds: ['seg-cdg-dxb'] }] },
  // Adult, child, infant and one unnamed Traveler.
  mixedTravelers: {
    ...bare,
    id: 'it-mixed-travelers',
    legs: [legs.nonstop],
    travelers: [...travelers.mixed, ...travelers.missingNames.slice(0, 1)],
    baggage: [baggage.standard],
  },
  noBreakdown: { ...bare, id: 'it-no-breakdown', legs: [legs.nonstop, legs.nrtCdg], baggage: [baggage.standard] },
  selfTransfer: { ...bare, id: 'it-self-transfer', legs: [legs.selfTransfer], baggage: [baggage.standard] },
  // One Leg, one Traveler, one whole-offer allowance, no brand or breakdown: the loaded twin of the loading placeholder.
  oneLeg: { ...bare, id: 'it-one-leg', legs: [legs.nonstop], travelers: travelers.single, baggage: [baggage.standard] },
  longNames: { ...bare, id: 'it-long-names', legs: [legs.nonstop], travelers: travelers.longNames },
} satisfies Record<string, FlightOffer>;
