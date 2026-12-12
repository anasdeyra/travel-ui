import type { DateRange, IsoDate } from '@travel-ui/core';

// "Today" is a fixed fixture date: the component never reads the clock.
export const dates = {
  today: '2027-01-12',
  weekLater: '2027-01-19',
  monthEnd: '2027-01-31',
  leapDay: '2028-02-29',
  farMax: '2027-12-07',
  longStart: '2027-01-25',
  longEnd: '2027-03-10',
} satisfies Record<string, IsoDate>;

export const ranges = {
  week: { start: dates.today, end: dates.weekLater },
  long: { start: dates.longStart, end: dates.longEnd },
  startOnly: { start: dates.today },
} satisfies Record<string, DateRange>;
