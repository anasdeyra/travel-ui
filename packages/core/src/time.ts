import type { PlaceLocalTime } from './model';
import { DEFAULT_LOCALE, safeIntl } from './intl';

export type DateTimeDisplay = 'time' | 'date' | 'dateTime';

const LOCAL_ISO = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?$/;
const DAY_MS = 86_400_000;

/** Reads the wall-clock digits of a local ISO 8601 date-time as UTC milliseconds. Never uses the viewer's zone. */
function parseLocal(dateTime: string): number | undefined {
  const m = LOCAL_ISO.exec(dateTime);
  if (!m) return undefined;
  const [y, mo, d, h, mi, s] = [m[1], m[2], m[3], m[4], m[5], m[6] ?? '0'].map(Number) as [number, number, number, number, number, number];
  const date = new Date(0);
  // setUTCFullYear, not Date.UTC: years 0-99 would be read as 1900-1999.
  date.setUTCFullYear(y, mo - 1, d);
  date.setUTCHours(h, mi, s, 0);
  // Rollover ("2026-02-30", "24:00") changes a field: reject.
  const same =
    date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d &&
    date.getUTCHours() === h && date.getUTCMinutes() === mi && date.getUTCSeconds() === s;
  return same ? date.getTime() : undefined;
}

const OPTIONS: Record<DateTimeDisplay, Intl.DateTimeFormatOptions> = {
  time: { hour: 'numeric', minute: '2-digit' },
  date: { weekday: 'short', day: 'numeric', month: 'short' },
  dateTime: { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' },
};

/**
 * Wall-clock formatting of a Place-local time: shows the clock exactly as read at the place, never converted to the
 * viewer's zone (FR-L7). `time.timeZone` is not used: the digits are formatted as UTC so no zone can shift them.
 * undefined when `dateTime` is not a local ISO 8601 date-time (no `Z`, no offset).
 */
export function formatPlaceLocalTime(time: PlaceLocalTime, display: DateTimeDisplay = 'time', locale: string = DEFAULT_LOCALE): string | undefined {
  const ms = parseLocal(time.dateTime);
  if (ms === undefined) return undefined;
  return safeIntl((l) => new Intl.DateTimeFormat(l, { ...OPTIONS[display], timeZone: 'UTC' }), locale).format(ms);
}

/** Calendar days between two Place-local times as read on each local clock (+1, -1, 0). undefined on invalid input. */
export function dayOffset(from: PlaceLocalTime, to: PlaceLocalTime): number | undefined {
  const a = parseLocal(from.dateTime);
  const b = parseLocal(to.dateTime);
  if (a === undefined || b === undefined) return undefined;
  return Math.floor(b / DAY_MS) - Math.floor(a / DAY_MS);
}

/** Signed Day offset for display: "+1", "-1" (digits and sign follow the locale). */
export function formatDayOffset(offset: number, locale: string = DEFAULT_LOCALE): string {
  return safeIntl((l) => new Intl.NumberFormat(l, { signDisplay: 'always' }), locale).format(offset);
}

const OFFSET = /^GMT(?:([+-])(\d{2}):(\d{2}))?$/;

/** UTC offset of `timeZone` at instant `ms`, in milliseconds. Throws RangeError on an unknown zone. */
function zoneOffset(timeZone: string, ms: number): number {
  const name = new Intl.DateTimeFormat('en', { timeZone, timeZoneName: 'longOffset' }).formatToParts(ms).find((p) => p.type === 'timeZoneName')?.value ?? '';
  const m = OFFSET.exec(name);
  if (!m) throw new RangeError(`unreadable offset "${name}"`);
  return m[1] ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) * 60_000 : 0;
}

/** Instant of a Place-local time. In a repeated or skipped hour, the offset in effect before the change wins (Temporal's "compatible"). */
function instant(time: PlaceLocalTime): number | undefined {
  const wall = parseLocal(time.dateTime);
  if (wall === undefined) return undefined;
  try {
    // A DST change shifts the offset; the offsets a day either side are the two candidates.
    const candidates = [zoneOffset(time.timeZone, wall - DAY_MS), zoneOffset(time.timeZone, wall + DAY_MS)];
    const offset = candidates.find((o) => zoneOffset(time.timeZone, wall - o) === o) ?? candidates[0]!;
    return wall - offset;
  } catch {
    return undefined;
  }
}

/**
 * Elapsed minutes between two Place-local times, through each place's UTC offset (correct across zones, the date line
 * and DST). For durations only, never to display a time (ADR 0007). undefined on invalid input, an unknown zone, or
 * when `to` is before `from`.
 */
export function elapsedMinutes(from: PlaceLocalTime, to: PlaceLocalTime): number | undefined {
  const a = instant(from);
  const b = instant(to);
  if (a === undefined || b === undefined || b < a) return undefined;
  return Math.round((b - a) / 60_000);
}
