'use client';

import { DEFAULT_LOCALE, addDays, daysBetween, formatMessage, formatPlural, mergeMessages } from '@travel-ui/core';
import type { DateRange, IsoDate, LocaleProps, PluralMessage } from '@travel-ui/core';
import { useEffect, useId, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef, KeyboardEvent } from 'react';

import './DateRangePicker.css';

export interface DateRangePickerMessages {
  /** Role of the first day of a flight range, appended to its date. */
  departureDate: string;
  /** Role of the last day of a flight range. */
  returnDate: string;
  /** Role of the first day of a stay range. */
  checkIn: string;
  /** Role of the last day of a stay range. */
  checkOut: string;
  /** Accessible name of the previous-month button. */
  previousMonth: string;
  /** Accessible name of the next-month button. */
  nextMonth: string;
  /** Status when nothing is picked, kind `flight`. */
  chooseDeparture: string;
  /** Status when only the first date is picked, kind `flight`. */
  chooseReturn: string;
  /** Status when nothing is picked, kind `stay`. */
  chooseCheckIn: string;
  /** Status when only the first date is picked, kind `stay`. */
  chooseCheckOut: string;
  /** Length of a complete range. Placeholder: `{count}`. */
  nightCount: PluralMessage;
  /** Accessible name of the first or last day. Placeholders: `{date}` and `{role}`. */
  dateWithRole: string;
  /** Shown under the grids when the picker is invalid and no `errorMessage` is given. */
  dateRequired: string;
}

export type DateRangePickerProps = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'onChange' | 'defaultValue'> &
  LocaleProps<DateRangePickerMessages> & {
    /** First selectable day ("today", from the consumer) and the first visible month when there is no value. */
    min: IsoDate;
    max?: IsoDate | undefined;
    value?: DateRange | null | undefined;
    defaultValue?: DateRange | null | undefined;
    onChange?: ((range: DateRange) => void) | undefined;
    mode?: 'range' | 'single' | undefined;
    kind?: 'flight' | 'stay' | undefined;
    invalid?: boolean | undefined;
    /** Replaces the `dateRequired` text and implies `invalid`. */
    errorMessage?: string | undefined;
  };

export const dateRangePickerDefaultMessages: DateRangePickerMessages = {
  departureDate: 'Departure',
  returnDate: 'Return',
  checkIn: 'Check-in',
  checkOut: 'Check-out',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  chooseDeparture: 'Choose a departure date',
  chooseReturn: 'Choose a return date',
  chooseCheckIn: 'Choose a check-in date',
  chooseCheckOut: 'Choose a check-out date',
  nightCount: { one: '{count} night', other: '{count} nights' },
  dateWithRole: '{date}, {role}',
  dateRequired: 'Choose a date',
};

const parts = (d: IsoDate) => d.split('-').map(Number) as [number, number, number];
const iso = (y: number, m: number, d: number): IsoDate => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const utc = (d: IsoDate) => new Date(Date.UTC(...(([y, m, day]) => [y, m - 1, day] as [number, number, number])(parts(d))));
const monthStart = (d: IsoDate): IsoDate => `${d.slice(0, 8)}01`;
const dow = (d: IsoDate) => utc(d).getUTCDay();
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

/** `date` moved by `n` months, the day clamped to the target month's length. */
function addMonths(date: IsoDate, n: number): IsoDate {
  const [y, m, d] = parts(date);
  const t = y * 12 + (m - 1) + n;
  const ny = Math.floor(t / 12);
  const nm = t % 12;
  return iso(ny, nm, Math.min(d, daysIn(ny, nm)));
}

/** Weeks of one month: seven slots per week, `null` outside the month. `month` is 0-based, `firstDay` 0 (Sunday) to 6. */
export function monthGrid(year: number, month: number, firstDay: number): (IsoDate | null)[][] {
  const lead = (new Date(Date.UTC(year, month, 1)).getUTCDay() - firstDay + 7) % 7;
  const slots: (IsoDate | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: daysIn(year, month) }, (_, i) => iso(year, month, i + 1)),
  ];
  while (slots.length % 7) slots.push(null);
  return Array.from({ length: slots.length / 7 }, (_, w) => slots.slice(w * 7, w * 7 + 7));
}

interface WeekInfoLocale {
  getWeekInfo?: () => { firstDay: number };
  weekInfo?: { firstDay: number };
}
/** First day of the week as a JS weekday (0 Sunday to 6). Monday when the runtime cannot say. */
function firstDayOf(locale: string): number {
  try {
    const l = new Intl.Locale(locale) as unknown as WeekInfoLocale;
    const first = (l.getWeekInfo?.() ?? l.weekInfo)?.firstDay;
    return first === undefined ? 1 : first % 7;
  } catch {
    return 1;
  }
}

const fmt = (locale: string, options: Intl.DateTimeFormatOptions) => {
  const o = { ...options, timeZone: 'UTC', calendar: 'gregory' };
  try {
    return new Intl.DateTimeFormat(locale, o);
  } catch {
    return new Intl.DateTimeFormat(DEFAULT_LOCALE, o);
  }
};

const numberFormat = (locale: string, options?: Intl.NumberFormatOptions) => {
  try {
    return new Intl.NumberFormat(locale, options);
  } catch {
    return new Intl.NumberFormat(DEFAULT_LOCALE, options);
  }
};

/** A month grid date picker for a range or one date. `Intl` only, the APG date grid, no clock reads (`min` is "today"). */
export function DateRangePicker({
  min,
  max,
  value,
  defaultValue,
  onChange,
  mode = 'range',
  kind = 'flight',
  invalid,
  errorMessage,
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: DateRangePickerProps) {
  const m = mergeMessages(dateRangePickerDefaultMessages, messages);
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const [inner, setInner] = useState<DateRange | null>(defaultValue ?? null);
  const range = value === undefined ? inner : value;
  const [focus, setFocus] = useState<IsoDate>(range?.start ?? min);
  const [view, setView] = useState<IsoDate>(monthStart(range?.start ?? min));

  const first = firstDayOf(locale);
  const lowest = monthStart(min);
  const highest = max ? iso(...(([y, mo]) => [y, mo - 1, daysIn(y, mo - 1)] as [number, number, number])(parts(max))) : undefined;
  const second = addMonths(view, 1);
  const visible = focus >= view && focus < addMonths(view, 2);
  const tabDate = visible ? focus : view;
  const stay = kind === 'stay';
  const isInvalid = Boolean(invalid || errorMessage);
  const errorId = `${id}-error`;

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    rootRef.current?.querySelector<HTMLElement>(`[data-date="${focus}"]`)?.focus();
  });

  const disabled = (d: IsoDate) => d < min || (max !== undefined && d > max);
  const pick = (d: IsoDate) => {
    setFocus(d);
    if (disabled(d)) return;
    const next: DateRange =
      mode === 'range' && range && range.end === undefined && (stay ? d > range.start : d >= range.start) ? { start: range.start, end: d } : { start: d };
    setInner(next);
    onChange?.(next);
  };
  const go = (to: IsoDate) => {
    const next = to < lowest ? lowest : highest && to > highest ? highest : to;
    setFocus(next);
    if (next < view) setView(monthStart(next));
    else if (next >= addMonths(view, 2)) setView(addMonths(monthStart(next), -1));
    moveFocus.current = true;
  };
  const shift = (n: number) => {
    const next = addMonths(view, n);
    if (n < 0 ? next < lowest : max !== undefined && addMonths(next, 1) > monthStart(max)) return;
    setView(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const rtl = rootRef.current ? getComputedStyle(rootRef.current).direction === 'rtl' : false;
    const sign = rtl ? -1 : 1;
    const offset = (dow(focus) - first + 7) % 7;
    const target: Record<string, IsoDate> = {
      ArrowLeft: addDays(focus, -sign),
      ArrowRight: addDays(focus, sign),
      ArrowUp: addDays(focus, -7),
      ArrowDown: addDays(focus, 7),
      Home: addDays(focus, -offset),
      End: addDays(focus, 6 - offset),
      PageUp: addMonths(focus, e.shiftKey ? -12 : -1),
      PageDown: addMonths(focus, e.shiftKey ? 12 : 1),
    };
    const next = target[e.key];
    if (!next) return;
    e.preventDefault();
    go(next);
  };

  const dayFmt = fmt(locale, { dateStyle: 'full' });
  const titleFmt = fmt(locale, { month: 'long', year: 'numeric' });
  const shortFmt = fmt(locale, { weekday: 'short' });
  const longFmt = fmt(locale, { weekday: 'long' });
  const numFmt = numberFormat(locale);
  const startRole = stay ? m.checkIn : m.departureDate;
  const endRole = stay ? m.checkOut : m.returnDate;

  const range2 = range?.end !== undefined ? range : null;
  let statusText: string;
  if (!range) statusText = stay ? m.chooseCheckIn : m.chooseDeparture;
  else if (mode === 'single') statusText = dayFmt.format(utc(range.start));
  else if (range.end === undefined) statusText = stay ? m.chooseCheckOut : m.chooseReturn;
  else {
    const nights = formatPlural(m.nightCount, daysBetween(range.start, range.end), locale);
    statusText = `${fmt(locale, { dateStyle: 'long' }).formatRange(utc(range.start), utc(range.end))} · ${nights}`;
  }

  const month = (monthDate: IsoDate) => {
    const [y, mo] = parts(monthDate);
    const titleId = `${id}-${monthDate}`;
    return (
      <div key={monthDate} className="tui-date-range-picker__month">
        <div id={titleId} className="tui-date-range-picker__title">
          {titleFmt.format(utc(monthDate))}
        </div>
        <table role="grid" aria-labelledby={titleId} aria-describedby={isInvalid ? errorId : undefined} className="tui-date-range-picker__grid" onKeyDown={onKeyDown}>
          <thead>
            <tr>
              {Array.from({ length: 7 }, (_, i) => {
                const day = utc(iso(2023, 0, 1 + ((first + i) % 7)));
                return (
                  <th key={i} scope="col" className="tui-date-range-picker__weekday">
                    <span aria-hidden="true">{shortFmt.format(day)}</span>
                    <span className="tui-visually-hidden">{longFmt.format(day)}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {monthGrid(y, mo - 1, first).map((week, w) => (
              <tr key={w}>
                {week.map((d, i) => {
                  if (!d) return <td key={i} role="gridcell" aria-hidden="true" />;
                  const isStart = range?.start === d;
                  const isEnd = range2?.end === d;
                  const inside = range2 !== null && d > range2.start && d < range2.end!;
                  const roleText = mode === 'range' ? (isEnd ? endRole : isStart ? startRole : undefined) : undefined;
                  const label = dayFmt.format(utc(d));
                  return (
                    <td key={i} role="gridcell" aria-selected={isStart || isEnd || inside}>
                      <button
                        type="button"
                        className="tui-date-range-picker__day"
                        tabIndex={d === tabDate ? 0 : -1}
                        data-date={d}
                        data-range={isEnd ? 'end' : isStart ? 'start' : inside ? 'middle' : undefined}
                        aria-label={roleText ? formatMessage(m.dateWithRole, { date: label, role: roleText }, locale) : label}
                        aria-disabled={disabled(d) ? 'true' : undefined}
                        onClick={() => pick(d)}
                      >
                        {numFmt.format(parts(d)[2])}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const chevron = (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

  return (
    <div {...rest} ref={rootRef} className={className ? `tui-date-range-picker ${className}` : 'tui-date-range-picker'}>
      <div className="tui-date-range-picker__nav">
        <button
          type="button"
          className="tui-date-range-picker__step"
          aria-label={m.previousMonth}
          aria-disabled={view <= lowest ? 'true' : undefined}
          onClick={() => shift(-1)}
        >
          {chevron}
        </button>
        <button
          type="button"
          className="tui-date-range-picker__step tui-date-range-picker__step--next"
          aria-label={m.nextMonth}
          aria-disabled={max !== undefined && second >= monthStart(max) ? 'true' : undefined}
          onClick={() => shift(1)}
        >
          {chevron}
        </button>
      </div>
      <div className="tui-date-range-picker__months">
        {month(view)}
        {month(second)}
      </div>
      <div role="status" className="tui-date-range-picker__status">
        {statusText}
      </div>
      {isInvalid ? (
        <p id={errorId} className="tui-date-range-picker__error">
          {errorMessage ?? m.dateRequired}
        </p>
      ) : null}
    </div>
  );
}
