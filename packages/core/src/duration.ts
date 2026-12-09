import { safeIntl, DEFAULT_LOCALE } from './intl';
import type { IsoDuration } from './model';

const ISO_DURATION = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/;

/**
 * Total minutes of an ISO 8601 duration. Days fold into hours; seconds round to the nearest minute.
 * undefined for invalid input, negative values, Y/M/W designators, or an empty duration (`P`, `PT`).
 */
export function parseIsoDuration(value: IsoDuration): number | undefined {
  const match = ISO_DURATION.exec(value);
  if (!match || match.slice(1).every((part) => part === undefined)) return undefined;
  // `P1DT` (a T with nothing after it) is not valid ISO 8601.
  if (value.endsWith('T')) return undefined;
  const [, d = '0', h = '0', m = '0', s = '0'] = match;
  const total = Math.round(Number(d) * 1440 + Number(h) * 60 + Number(m) + Number(s) / 60);
  return Number.isSafeInteger(total) ? total : undefined;
}

/** ISO 8601 duration for a whole number of minutes (`PT6H15M`), the form `Duration` takes; undefined passes through. */
export function minutesToIsoDuration(minutes: number | undefined): IsoDuration | undefined {
  return minutes === undefined ? undefined : `PT${Math.floor(minutes / 60)}H${minutes % 60}M`;
}

/**
 * "6h 15m" (narrow) or "6 hours, 15 minutes" (long), composed with Intl unit formats and a unit list.
 * Zero hours or minutes are omitted; 0 gives "0m". Days are never rolled up: 26 hours stays "26h".
 */
export function formatDuration(minutes: number, locale: string = DEFAULT_LOCALE, style: 'narrow' | 'long' = 'narrow'): string {
  const total = Math.max(0, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  const unit = (n: number, name: 'hour' | 'minute') =>
    safeIntl((l) => new Intl.NumberFormat(l, { style: 'unit', unit: name, unitDisplay: style }), locale).format(n);
  const parts: string[] = [];
  if (hours > 0) parts.push(unit(hours, 'hour'));
  if (mins > 0 || parts.length === 0) parts.push(unit(mins, 'minute'));
  return safeIntl((l) => new Intl.ListFormat(l, { type: 'unit', style }), locale).format(parts);
}
