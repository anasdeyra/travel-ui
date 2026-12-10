import type { ReviewSummary } from '@travel-ui/core';

import { ratings } from '../../fixtures';

// Component-only fixtures, derived from the shared ones so a model change fails to compile here too.
export const reviewSummaries = {
  full: {
    score: ratings.score,
    bars: [
      { label: 'Cleanliness', value: 9.1, max: 10 },
      { label: 'Location', value: 8.8, max: 10 },
      { label: 'Service', value: 8.2, max: 10 },
      { label: 'Value for money', value: 7.9, max: 10 },
    ],
    source: { name: 'Example Reviews', url: 'https://example.com/reviews/hotel-1' },
  },
  stars: { score: { value: 4.5, max: 5, count: 312 } },
  noReviews: { score: ratings.noReviews },
  noSourceUrl: {
    score: ratings.score,
    bars: [{ label: 'Cleanliness', value: 9.1, max: 10 }],
    source: { name: 'Example Reviews' },
  },
  longLabels: {
    score: ratings.score,
    bars: [
      { label: 'Cleanliness of the rooms and of the shared spaces', value: 9.1, max: 10 },
      { label: 'Friendliness and helpfulness of the reception staff', value: 8.2, max: 10 },
    ],
    source: { name: 'Example Reviews of Verified Guests Worldwide', url: 'https://example.com/reviews/hotel-1' },
  },
} satisfies Record<string, ReviewSummary>;
