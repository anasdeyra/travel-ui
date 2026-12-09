// Landing composition data: the shared fixtures, stepped. Typed, so a model change breaks compilation.
import type { Availability, Money } from '@travel-ui/core';

import { availability, money } from '../../fixtures';

export interface RepriceStep {
  price: Money;
  previous?: Money;
  availability: Availability;
}

/** What each "Reprice" click shows, in order; the last step wraps to the first. */
export const repriceSteps = [
  { price: money.usdBefore, availability: availability.limited3 },
  { price: money.usdPromo, previous: money.usdBefore, availability: availability.limited1 },
  { price: money.usdPromo, previous: money.usdBefore, availability: availability.soldOut },
] satisfies readonly RepriceStep[];
