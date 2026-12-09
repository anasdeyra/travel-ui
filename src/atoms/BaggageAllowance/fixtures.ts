// Baggage shapes the shared base does not cover: bad provider data the atom must survive, never reproduced by the model's valid shapes.
import type { BaggageAllowance } from '@travel-ui/core';

export const baggageEdge = {
  // Negative piece count: treated as "not specified" for that bag, not as "none".
  negativeQuantity: { carryOn: { quantity: -1 }, checked: { quantity: 1, maxWeight: { value: 23, unit: 'kg' } } },
  // A zero weight limit is meaningless: the weight is left out.
  zeroWeight: { carryOn: { quantity: 1, maxWeight: { value: 0, unit: 'kg' } }, checked: { quantity: 1 } },
  // A fractional weight is shown as sent, never rounded.
  fractionalWeight: { carryOn: { quantity: 1, maxWeight: { value: 7.5, unit: 'kg' } }, checked: { quantity: 1, maxWeight: { value: 50.5, unit: 'lb' } } },
} satisfies Record<string, BaggageAllowance>;
