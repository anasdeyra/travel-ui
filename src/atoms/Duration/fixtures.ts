import type { IsoDuration } from '@travel-ui/core';

// Duration shapes the shared base does not cover. Real providers send all of these.
export const durations = {
  short: 'PT45M',
  hoursOnly: 'PT13H',
  // Minutes beyond 59: providers do not always normalize.
  unnormalized: 'PT125M',
  withDays: 'P1DT2H30M',
  overDay: 'PT26H30M',
} satisfies Record<string, IsoDuration>;
