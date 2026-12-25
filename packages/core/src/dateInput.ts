import { DEFAULT_LOCALE, safeIntl } from './intl';
import type { IsoDate } from './model';

type Part = 'day' | 'month' | 'year';
/** How a locale writes a numeric date: "03/27/1988", "27.03.1988", "1988/03/27". */
export interface DateShape {
  readonly order: readonly Part[];
  readonly separator: string;
}

/** "19" and "20" start a year as often as a day. The next separator tells, or two digits that are no month. */
const MAYBE_YEAR = /^(19|20)(\d{0,2}$|\d\d\D|(?!0[1-9]|1[0-2])\d\d)/;
const COMPLETE = /^(\d{2}\D\d{2}\D\d{4}|\d{4}\D\d{2}\D\d{2})$/;

/** A real calendar date written YYYY-MM-DD. */
export const isIsoDate = (text: string): boolean => {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(text) ? Date.parse(`${text}T00:00:00Z`) : NaN;
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(text);
};

/** Arabic, Persian and full-width digits as 0-9. Each block starts at a multiple of 16. */
export const asciiDigits = (text: string): string => text.replace(/[٠-٩۰-۹０-９]/g, (c) => String(c.charCodeAt(0) & 15));

export function dateShape(locale: string = DEFAULT_LOCALE): DateShape {
  const parts = safeIntl((l) => new Intl.DateTimeFormat(l, { calendar: 'gregory', year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' }), locale).formatToParts(0);
  const isPart = (type: string): type is Part => type === 'day' || type === 'month' || type === 'year';
  return {
    order: parts.map((p) => p.type).filter(isPart),
    separator: /[/.-]/.exec(parts.map((p) => (p.type === 'literal' ? p.value : '')).join(''))?.[0] ?? '/',
  };
}

export function dateText(date: IsoDate, { order, separator }: DateShape): string {
  const [year, month, day] = date.split('-') as [string, string, string];
  const parts = { year, month, day };
  return order.map((part) => parts[part]).join(separator);
}

/**
 * Formats a date while it is typed: adds the separators, and the zero of "5/". Call it only with the caret at the end.
 * Deleting is left alone, and so are a month name and a year typed first, which `parseDate` reads once they are done.
 */
export function maskDate(raw: string, previous: string, shape: DateShape): string {
  const text = asciiDigits(raw);
  if (text.length < previous.length || /\p{L}/u.test(text)) return text;
  if (shape.order[0] !== 'year' && MAYBE_YEAR.test(text)) return text;
  const size = (at: number) => (shape.order[at] === 'year' ? 4 : 2);
  const parts = [''];
  for (const char of text) {
    let at = parts.length - 1;
    if (/\d/.test(char)) {
      if (parts[at]!.length === size(at)) {
        if (at === 2) break;
        at = parts.push('') - 1;
      }
      parts[at] += char;
      // 4 to 9 cannot start a two-digit day or month.
      if (size(at) === 2 && parts[at]!.length === 1 && char > '3') parts[at] = `0${char}`;
    } else if (parts[at] && at < 2) {
      if (size(at) === 2) parts[at] = parts[at]!.padStart(2, '0');
      parts.push('');
    }
  }
  const last = parts.length - 1;
  return parts.join(shape.separator) + (last < 2 && parts[last]!.length === size(last) ? shape.separator : '');
}

/** A real calendar date, or undefined. A two-digit year is the last one not after `latestYear`. */
function readDate(year: string, month: string | number, day: string, latestYear: number): IsoDate | undefined {
  if (year.length === 3) return undefined;
  const y = year.length < 3 ? latestYear - ((latestYear - Number(year)) % 100) : Number(year);
  const iso = [String(y).padStart(4, '0'), String(month).padStart(2, '0'), day.padStart(2, '0')].join('-');
  return isIsoDate(iso) ? iso : undefined;
}

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** 1 to 12 for a month name or its first letters, in English or the locale. Undefined when two months fit. */
function monthNumber(word: string, locale: string): number | undefined {
  if (word.length < 3) return undefined;
  const found = new Set<number>();
  for (const l of [locale, DEFAULT_LOCALE]) {
    const format = safeIntl((tag) => new Intl.DateTimeFormat(tag, { calendar: 'gregory', month: 'long', timeZone: 'UTC' }), l);
    for (let month = 0; month < 12; month++) if (plain(format.format(Date.UTC(2027, month))).startsWith(plain(word))) found.add(month + 1);
  }
  return found.size === 1 ? [...found][0] : undefined;
}

/**
 * Reads a date as people and passports write it: "5/3/88", "1988-03-05", "5 March 1988", "05 MAR/MARS 1988", "05MAR88".
 * Numbers follow the locale's order, unless only the other order is a real date ("25/12" in US English).
 */
export function parseDate(text: string, { order }: DateShape, locale: string, latestYear: number): IsoDate | undefined {
  const clean = asciiDigits(text).trim();
  const numbers = clean.match(/\d+/g) ?? [];
  const [a, b, c] = numbers as [string, string, string];
  if (numbers.length === 2) {
    const month = (clean.match(/\p{L}+/gu) ?? []).map((word) => monthNumber(word, locale)).find(Boolean);
    if (!month) return undefined;
    return a.length > 2 ? readDate(a, month, b, latestYear) : readDate(b, month, a, latestYear);
  }
  if (numbers.length !== 3) return undefined;
  if (a.length === 4) return readDate(a, b, c, latestYear);
  const at = (part: Part) => numbers[order.indexOf(part)]!;
  const [year, month, day] = [at('year'), at('month'), at('day')];
  return readDate(year, month, day, latestYear) ?? readDate(year, day, month, latestYear);
}

/** True once a masked numeric date has all its digits. */
export const isDateComplete = (text: string): boolean => COMPLETE.test(text);
