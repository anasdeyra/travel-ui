// Landing composition data: the shared fixtures, stepped. Typed, so a model change breaks compilation.
import type { FlightOffer } from '@travel-ui/core';

import { availability, legs, money, travelers } from '../../fixtures';

/** What each "Reprice" click shows, in order; the last step wraps to the first. Bookable, repriced down, sold out. */
export const repriceSteps = [
  { id: 'landing-before', price: money.usdBefore, availability: availability.limited3, legs: [legs.nonstop], travelers: travelers.mixed },
  {
    id: 'landing-promo',
    price: money.usdPromo,
    previousPrice: money.usdBefore,
    availability: availability.limited1,
    legs: [legs.nonstop],
    travelers: travelers.mixed,
  },
  { id: 'landing-sold-out', price: money.usdPromo, availability: availability.soldOut, legs: [legs.nonstop], travelers: travelers.mixed },
] satisfies readonly FlightOffer[];
