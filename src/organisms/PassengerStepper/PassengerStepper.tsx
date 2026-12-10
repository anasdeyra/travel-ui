'use client';

import { DEFAULT_LOCALE, formatMessage, formatPlural, mergeMessages } from '@travel-ui/core';
import type { LocaleProps, PluralMessage, TravelerCounts } from '@travel-ui/core';
import { useId, useState } from 'react';
import type { ComponentPropsWithoutRef, KeyboardEvent } from 'react';

import './PassengerStepper.css';

export interface PassengerStepperMessages {
  /** Row label for adults. */
  adultsLabel: string;
  /** Row label for children. */
  childrenLabel: string;
  /** Row label for infants. */
  infantsLabel: string;
  /** Row label for rooms. */
  roomsLabel: string;
  /** Spoken value of the adults spinbutton. Placeholder: `{count}`. */
  adults: PluralMessage;
  /** Spoken value of the children spinbutton. Placeholder: `{count}`. */
  children: PluralMessage;
  /** Spoken value of the infants spinbutton. Placeholder: `{count}`. */
  infants: PluralMessage;
  /** Spoken value of the rooms spinbutton. Placeholder: `{count}`. */
  rooms: PluralMessage;
  /** Accessible name of the minus button. */
  decrease: string;
  /** Accessible name of the plus button. */
  increase: string;
  /** Label of one child's age select. Placeholder: `{index}` (1-based). */
  childAge: string;
  /** First, empty option of an age select. */
  chooseAge: string;
  /** Age of an infant under one year. A number of years cannot say it. */
  ageUnderOne: string;
  /** Said when an increase is blocked by the traveler limit. Placeholder: `{count}`. */
  maxTravelersNote: PluralMessage;
  /** Said when an increase or decrease is blocked by the infant rule. */
  infantsNote: string;
  /** Shown under the rows when the stepper is invalid and no `errorMessage` is given. */
  childAgeRequired: string;
}

export type PassengerStepperProps = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'onChange' | 'defaultValue'> &
  LocaleProps<PassengerStepperMessages> & {
    value?: TravelerCounts | undefined;
    defaultValue?: TravelerCounts | undefined;
    onChange?: ((counts: TravelerCounts) => void) | undefined;
    /** Adults plus children, default 9. Infants on a lap do not take a seat. */
    maxTravelers?: number | undefined;
    /** Selectable child ages, default 2 to 17. */
    childAgeRange?: { min: number; max: number } | undefined;
    invalid?: boolean | undefined;
    /** Replaces the `childAgeRequired` text and implies `invalid`. */
    errorMessage?: string | undefined;
  };

export const passengerStepperDefaultMessages: PassengerStepperMessages = {
  adultsLabel: 'Adults',
  childrenLabel: 'Children',
  infantsLabel: 'Infants',
  roomsLabel: 'Rooms',
  adults: { one: '{count} adult', other: '{count} adults' },
  children: { one: '{count} child', other: '{count} children' },
  infants: { one: '{count} infant', other: '{count} infants' },
  rooms: { one: '{count} room', other: '{count} rooms' },
  decrease: 'Decrease',
  increase: 'Increase',
  childAge: 'Age of child {index}',
  chooseAge: 'Age',
  ageUnderOne: 'Under 1 year',
  maxTravelersNote: { one: 'Up to {count} traveler', other: 'Up to {count} travelers' },
  infantsNote: 'One infant per adult',
  childAgeRequired: 'Choose the age of each child',
};

const initial: TravelerCounts = { adults: 1, childAges: [], infants: 0 };
type RowKey = 'adults' | 'children' | 'infants' | 'rooms';
type Note = 'max' | 'infants' | null;

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const numberFormat = (locale: string, options?: Intl.NumberFormatOptions) => {
  try {
    return new Intl.NumberFormat(locale, options);
  } catch {
    return new Intl.NumberFormat(DEFAULT_LOCALE, options);
  }
};

/** Sets adults, children with ages, infants and rooms within the consumer's limits (APG spinbutton per row). */
export function PassengerStepper({
  value,
  defaultValue,
  onChange,
  maxTravelers = 9,
  childAgeRange = { min: 2, max: 17 },
  invalid,
  errorMessage,
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: PassengerStepperProps) {
  const m = mergeMessages(passengerStepperDefaultMessages, messages);
  const id = useId();
  const [inner, setInner] = useState<TravelerCounts>(defaultValue ?? initial);
  const [note, setNote] = useState<Note>(null);
  const counts = value ?? inner;
  const { adults, childAges, infants, rooms } = counts;
  const children = childAges.length;
  const num = numberFormat(locale);
  const isInvalid = Boolean(invalid || errorMessage);
  const errorId = `${id}-error`;

  const rows: { key: RowKey; label: string; text: PluralMessage; n: number; min: number; max: number; blocked: Note }[] = [
    { key: 'adults', label: m.adultsLabel, text: m.adults, n: adults, min: Math.max(1, infants, rooms ?? 1), max: maxTravelers - children, blocked: 'max' },
    { key: 'children', label: m.childrenLabel, text: m.children, n: children, min: 0, max: maxTravelers - adults, blocked: 'max' },
    { key: 'infants', label: m.infantsLabel, text: m.infants, n: infants, min: 0, max: adults, blocked: 'infants' },
    ...(rooms === undefined ? [] : [{ key: 'rooms' as const, label: m.roomsLabel, text: m.rooms, n: rooms, min: 1, max: adults, blocked: null }]),
  ];

  const commit = (next: TravelerCounts) => {
    setInner(next);
    onChange?.(next);
  };
  const set = (row: (typeof rows)[number], target: number) => {
    // A request above the limit says why; a request below the minimum says why only for the infant rule.
    const to = Math.min(Math.max(target, row.min), Math.max(row.max, row.min));
    if (target > row.max) setNote(row.blocked);
    else if (target < row.min && row.key === 'adults' && infants > 0 && row.min === infants) setNote('infants');
    if (to === row.n) return;
    if (target <= row.max && target >= row.min) setNote(null);
    switch (row.key) {
      case 'adults':
        return commit({ ...counts, adults: to });
      case 'infants':
        return commit({ ...counts, infants: to });
      case 'rooms':
        return commit({ ...counts, rooms: to });
      case 'children':
        return commit({ ...counts, childAges: to > children ? [...childAges, ...Array<null>(to - children).fill(null)] : childAges.slice(0, to) });
    }
  };
  const onKeyDown = (row: (typeof rows)[number]) => (e: KeyboardEvent<HTMLElement>) => {
    const target = { ArrowUp: row.n + 1, ArrowDown: row.n - 1, Home: row.min, End: row.max }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    set(row, target);
  };

  const ageText = (age: number) =>
    age === 0 ? m.ageUnderOne : numberFormat(locale, { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(age);
  const ages = Array.from({ length: Math.max(0, childAgeRange.max - childAgeRange.min + 1) }, (_, i) => childAgeRange.min + i);
  const note_ = note === 'max' ? formatPlural(m.maxTravelersNote, maxTravelers, locale) : note === 'infants' ? m.infantsNote : '';

  return (
    <div {...rest} className={className ? `tui-passenger-stepper ${className}` : 'tui-passenger-stepper'}>
      {rows.map((row) => {
        const labelId = `${id}-${row.key}`;
        return (
          <div key={row.key} role="group" aria-labelledby={labelId} className="tui-passenger-stepper__row">
            <span id={labelId} className="tui-passenger-stepper__label">
              {row.label}
            </span>
            <button
              type="button"
              tabIndex={-1}
              className="tui-passenger-stepper__button"
              aria-label={m.decrease}
              aria-disabled={row.n <= row.min ? 'true' : undefined}
              onClick={() => set(row, row.n - 1)}
            >
              {icon('M3 8h10')}
            </button>
            <span
              role="spinbutton"
              tabIndex={0}
              className="tui-passenger-stepper__value"
              aria-labelledby={labelId}
              aria-valuenow={row.n}
              aria-valuemin={row.min}
              aria-valuemax={Math.max(row.max, row.min)}
              aria-valuetext={formatPlural(row.text, row.n, locale)}
              onKeyDown={onKeyDown(row)}
            >
              {num.format(row.n)}
            </span>
            <button
              type="button"
              tabIndex={-1}
              className="tui-passenger-stepper__button"
              aria-label={m.increase}
              aria-disabled={row.n >= row.max ? 'true' : undefined}
              onClick={() => set(row, row.n + 1)}
            >
              {icon('M3 8h10M8 3v10')}
            </button>
          </div>
        );
      })}
      {children > 0 ? (
        <div className="tui-passenger-stepper__ages">
          {childAges.map((age, i) => {
            const selectId = `${id}-age-${i}`;
            const missing = age === null;
            return (
              <div key={i} className="tui-passenger-stepper__age">
                <label htmlFor={selectId}>{formatMessage(m.childAge, { index: i + 1 }, locale)}</label>
                <select
                  id={selectId}
                  className="tui-passenger-stepper__select"
                  value={age === null ? '' : String(age)}
                  aria-invalid={isInvalid && missing ? true : undefined}
                  aria-describedby={isInvalid && missing ? errorId : undefined}
                  onChange={(e) => commit({ ...counts, childAges: childAges.map((a, j) => (j === i ? (e.target.value === '' ? null : Number(e.target.value)) : a)) })}
                >
                  <option value="">{m.chooseAge}</option>
                  {ages.map((a) => (
                    <option key={a} value={a}>
                      {ageText(a)}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      ) : null}
      {isInvalid ? (
        <p id={errorId} className="tui-passenger-stepper__error">
          {errorMessage ?? m.childAgeRequired}
        </p>
      ) : null}
      <div role="status" className="tui-passenger-stepper__status">
        {note_}
      </div>
    </div>
  );
}
