// Price-only fixtures. Kept out of src/fixtures.ts: the shared tests require non-negative amounts within currency digits.
import type { Money } from '@travel-ui/core';

export const priceMoney = {
  refund: { amount: '-120.00', currency: 'EUR' },
  zero: { amount: '0.00', currency: 'EUR' },
  large: { amount: '1234567.89', currency: 'USD' },
  // Some providers pad JPY with decimals it does not have.
  jpyPadded: { amount: '12000.00', currency: 'JPY' },
} satisfies Record<string, Money>;
