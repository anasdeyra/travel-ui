import type { TravelerCounts } from '@travel-ui/core';

export const counts = {
  single: { adults: 1, childAges: [], infants: 0 },
  family: { adults: 2, childAges: [8, null], infants: 1 },
  full: { adults: 7, childAges: [5, 9], infants: 0 },
  infantLimit: { adults: 1, childAges: [], infants: 1 },
  stay: { adults: 2, childAges: [], infants: 0, rooms: 1 },
  allAges: { adults: 2, childAges: [0, 17], infants: 0 },
} satisfies Record<string, TravelerCounts>;
