import { DEFAULT_LOCALE, safeIntl } from './intl';
import type { IsoDate } from './model';

const DAY_MS = 86_400_000;

const toUtc = (date: IsoDate): number => {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d);
};

/** Add whole days to an ISO calendar date. UTC arithmetic only: never local time, so no DST drift. */
export function addDays(date: IsoDate, days: number): IsoDate {
  return new Date(toUtc(date) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

/** Whole years from `birth` to `on`. A 29 February birthday counts from 1 March in other years. */
export function ageOn(birth: IsoDate, on: IsoDate): number {
  return Math.floor(monthsBetween(birth, on) / 12);
}

/** Whole months from `from` to `to`. */
export function monthsBetween(from: IsoDate, to: IsoDate): number {
  const [y1, m1, d1] = from.split('-').map(Number) as [number, number, number];
  const [y2, m2, d2] = to.split('-').map(Number) as [number, number, number];
  return (y2 - y1) * 12 + m2 - m1 - (d2 < d1 ? 1 : 0);
}

/** A calendar date in words: "March 5, 1988". The month name leaves no doubt about day and month. */
export function formatDate(date: IsoDate, locale: string = DEFAULT_LOCALE): string {
  return safeIntl((l) => new Intl.DateTimeFormat(l, { dateStyle: 'long', timeZone: 'UTC' }), locale).format(toUtc(date));
}

/** A short date or range for dense summaries: "Jan 12", "Jan 12 – 19". No year: searches are about the months ahead. */
export function formatDayRange(start: IsoDate, end: IsoDate | undefined, locale: string = DEFAULT_LOCALE): string {
  const format = safeIntl((l) => new Intl.DateTimeFormat(l, { day: 'numeric', month: 'short', timeZone: 'UTC' }), locale);
  return end && end !== start ? format.formatRange(toUtc(start), toUtc(end)) : format.format(toUtc(start));
}
