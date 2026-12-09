// Badge-only fixtures. Kept out of src/fixtures.ts: the shared tests require a positive integer count.
import type { Availability } from '@travel-ui/core';

export const badgeAvailability = {
  // A provider bug: nothing left, but not reported as sold out. The atom does not correct provider data.
  limitedZero: { status: 'limited', remaining: 0 },
  limitedFractional: { status: 'limited', remaining: 2.5 },
} satisfies Record<string, Availability>;
