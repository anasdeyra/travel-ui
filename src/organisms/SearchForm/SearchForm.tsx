'use client';

import { DEFAULT_LOCALE, formatMessage, formatPlural, mergeMessages } from '@travel-ui/core';
import type { FlightSearch, IsoDate, LocaleProps, PlaceSuggestion, PluralMessage, SearchLeg, TravelerCounts, TripType } from '@travel-ui/core';
import { useEffect, useId, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef, FormEvent } from 'react';

import { Autosuggest, autosuggestDefaultMessages } from '../Autosuggest/Autosuggest';
import type { AutosuggestMessages } from '../Autosuggest/Autosuggest';
import { DateRangePicker, dateRangePickerDefaultMessages } from '../DateRangePicker/DateRangePicker';
import type { DateRangePickerMessages } from '../DateRangePicker/DateRangePicker';
import { PassengerStepper, passengerStepperDefaultMessages } from '../PassengerStepper/PassengerStepper';
import type { PassengerStepperMessages } from '../PassengerStepper/PassengerStepper';
import './SearchForm.css';

export type SearchFormMessages = Omit<AutosuggestMessages, 'label'> &
  DateRangePickerMessages &
  PassengerStepperMessages & {
    /** Legend of the trip type radio group. */
    tripType: string;
    roundTrip: string;
    oneWay: string;
    multiCity: string;
    /** Label of an origin field. */
    origin: string;
    /** Label of a destination field. */
    destination: string;
    /** Accessible name of the swap button. */
    swap: string;
    /** Summary of the dates disclosure. */
    dates: string;
    /** Summary of the travelers disclosure. Placeholder: `{count}`. */
    travelerCount: PluralMessage;
    /** Heading of a flight in a multi-city search. Placeholder: `{index}`. */
    flightN: string;
    addFlight: string;
    /** Accessible name of a remove button. Placeholder: `{index}`. */
    removeFlight: string;
    /** Submit button. */
    search: string;
    originRequired: string;
    destinationRequired: string;
    sameOriginDestination: string;
    returnRequired: string;
  };

export type SearchFormProps = Omit<ComponentPropsWithoutRef<'form'>, 'children' | 'onSubmit' | 'defaultValue' | 'onChange'> &
  LocaleProps<SearchFormMessages> & {
    /** Called with a complete, valid search. */
    onSearch?: ((search: FlightSearch) => void) | undefined;
    /** First selectable day ("today", from the consumer). Leg n's minimum is leg n-1's date. */
    min: IsoDate;
    defaultTripType?: TripType | undefined;
    defaultTravelers?: TravelerCounts | undefined;
    /** Suggestions for the field being typed in only. */
    suggestions?: readonly PlaceSuggestion[] | undefined;
    suggestionsLoading?: boolean | undefined;
    suggestionsFailed?: boolean | undefined;
    /** Called on every edit of an origin or destination text. The consumer fetches and passes `suggestions`. */
    onQueryChange?: ((field: { leg: number; end: 'origin' | 'destination' }, text: string) => void) | undefined;
    /** Most flights of a multi-city search, default 6. */
    maxLegs?: number | undefined;
    maxTravelers?: number | undefined;
  };

export const searchFormDefaultMessages: SearchFormMessages = /* @__PURE__ */ (() => {
  const { label: _label, ...autosuggestFields } = autosuggestDefaultMessages;
  return {
  ...autosuggestFields,
  ...dateRangePickerDefaultMessages,
  ...passengerStepperDefaultMessages,
  tripType: 'Trip type',
  roundTrip: 'Round trip',
  oneWay: 'One way',
  multiCity: 'Multi-city',
  origin: 'From',
  destination: 'To',
  swap: 'Swap origin and destination',
  dates: 'Dates',
  travelerCount: { one: '{count} traveler', other: '{count} travelers' },
  flightN: 'Flight {index}',
  addFlight: 'Add flight',
  removeFlight: 'Remove flight {index}',
  search: 'Search',
  originRequired: 'Choose where you fly from',
  destinationRequired: 'Choose where you fly to',
  sameOriginDestination: 'Choose a destination other than the origin',
  returnRequired: 'Choose a return date',
  };
})();

interface Leg {
  /** Stable React key: legs are added and removed in the middle. */
  id: number;
  origin: PlaceSuggestion | null;
  destination: PlaceSuggestion | null;
  date: IsoDate | null;
}
let legId = 0;
const newLeg = (over: Partial<Leg> = {}): Leg => ({ id: legId++, origin: null, destination: null, date: null, ...over });
const TYPES: readonly TripType[] = ['roundTrip', 'oneWay', 'multiCity'];

const swapIcon = (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false" className="tui-search-form__swap-icon">
    <path d="M3 5h10M10 2l3 3-3 3M13 11H3M6 8l-3 3 3 3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const removeIcon = (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
    <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

function formatDates(start: IsoDate | null, end: IsoDate | null, locale: string): string {
  if (!start) return '';
  const at = (d: IsoDate) => new Date(`${d}T00:00:00Z`);
  const options: Intl.DateTimeFormatOptions = { dateStyle: 'medium', timeZone: 'UTC', calendar: 'gregory' };
  const run = (l: string) => {
    const f = new Intl.DateTimeFormat(l, options);
    return end ? f.formatRange(at(start), at(end)) : f.format(at(start));
  };
  try {
    return run(locale);
  } catch {
    return run(DEFAULT_LOCALE);
  }
}

/** A flight search: round trip, one way or multi-city (an open-jaw is a two-leg multi-city), built from Autosuggest, DateRangePicker and PassengerStepper. */
export function SearchForm({
  onSearch,
  min,
  defaultTripType = 'roundTrip',
  defaultTravelers,
  suggestions = [],
  suggestionsLoading,
  suggestionsFailed,
  onQueryChange,
  maxLegs = 6,
  maxTravelers,
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: SearchFormProps) {
  const m = mergeMessages(searchFormDefaultMessages, messages);
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const [tripType, setTripType] = useState<TripType>(defaultTripType);
  const [legs, setLegs] = useState<Leg[]>(defaultTripType === 'multiCity' ? [newLeg(), newLeg()] : [newLeg()]);
  const [ret, setRet] = useState<IsoDate | null>(null);
  const [travelers, setTravelers] = useState<TravelerCounts>(defaultTravelers ?? { adults: 1, childAges: [], infants: 0 });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [field, setField] = useState<{ leg: number; end: 'origin' | 'destination' } | null>(null);
  const [focusTick, setFocusTick] = useState(0);

  // After a failed submit the disclosures with an error are open: focus the first invalid control in DOM order.
  useEffect(() => {
    if (focusTick > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"] button[tabindex="0"]')?.focus();
  }, [focusTick]);

  const multi = tripType === 'multiCity';
  const clear = (...keys: string[]) => setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !keys.includes(k))));
  const patch = (i: number, p: Partial<Leg>) => setLegs((ls) => ls.map((l, j) => (j === i ? { ...l, ...p } : l)));

  const changeType = (t: TripType) => {
    setTripType(t);
    setErrors({});
    if (t === 'multiCity') setLegs((ls) => (ls.length < 2 ? [...ls, newLeg({ origin: ls[0]?.destination ?? null })] : ls));
    else setLegs((ls) => ls.slice(0, 1));
    if (t !== 'roundTrip') setRet(null);
  };

  const setDate = (i: number, range: { start: IsoDate; end?: IsoDate | undefined }) => {
    setLegs((ls) => ls.map((l, j) => (j === i ? { ...l, date: range.start } : multi && j > i && l.date && l.date < range.start ? { ...l, date: null } : l)));
    if (tripType === 'roundTrip') setRet(range.end ?? null);
    clear(`t${i}`);
  };

  const validate = (): FlightSearch | undefined => {
    const e: Record<string, string> = {};
    const found: SearchLeg[] = [];
    legs.forEach((l, i) => {
      if (!l.origin) e[`o${i}`] = m.originRequired;
      if (!l.destination) e[`d${i}`] = m.destinationRequired;
      else if (l.origin && l.origin.id === l.destination.id) e[`d${i}`] = m.sameOriginDestination;
      if (!l.date) e[`t${i}`] = m.dateRequired;
      else if (tripType === 'roundTrip' && !ret) e[`t${i}`] = m.returnRequired;
      if (l.origin && l.destination && l.date) found.push({ origin: l.origin, destination: l.destination, date: l.date });
    });
    if (travelers.childAges.some((a) => a === null)) e['ages'] = m.childAgeRequired;
    setErrors(e);
    if (Object.keys(e).length > 0) {
      setOpen((o) => ({
        ...o,
        ...Object.fromEntries(Object.keys(e).filter((k) => k[0] === 't').map((k) => [`dates${k.slice(1)}`, true])),
        ...(e['ages'] ? { travelers: true } : {}),
      }));
      setFocusTick((t) => t + 1);
      return undefined;
    }
    const [first, ...others] = found;
    if (!first) return undefined;
    const legsOut: [SearchLeg, ...SearchLeg[]] =
      tripType === 'roundTrip' && ret ? [first, { origin: first.destination, destination: first.origin, date: ret }] : [first, ...others];
    return { tripType, legs: legsOut, travelers };
  };

  const onSubmit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const search = validate();
    if (search) onSearch?.(search);
  };

  const suggestFor = (leg: number, end: 'origin' | 'destination') => {
    const mine = field?.leg === leg && field.end === end;
    return {
      suggestions: mine ? suggestions : [],
      loading: mine ? suggestionsLoading : undefined,
      failed: mine ? suggestionsFailed : undefined,
      onInputChange: (text: string) => {
        setField({ leg, end });
        onQueryChange?.({ leg, end }, text);
      },
    };
  };

  const fieldMessages = (label: string) => ({ ...m, label });
  const total = travelers.adults + travelers.childAges.length + travelers.infants;
  const toggle = (key: string) => ({ open: open[key] ?? false, onToggle: (e: { currentTarget: HTMLDetailsElement }) => {
      const next = e.currentTarget.open;
      setOpen((o) => (o[key] === next ? o : { ...o, [key]: next }));
    },
  });

  return (
    <form {...rest} ref={formRef} noValidate onSubmit={onSubmit} className={className ? `tui-search-form ${className}` : 'tui-search-form'}>
      <fieldset className="tui-search-form__types">
        <legend className="tui-search-form__legend">{m.tripType}</legend>
        {TYPES.map((t) => (
          <label key={t} className="tui-search-form__type">
            <input type="radio" name={`${id}-type`} value={t} checked={tripType === t} onChange={() => changeType(t)} />
            {m[t]}
          </label>
        ))}
      </fieldset>

      {legs.map((leg, i) => {
        const prev = legs[i - 1]?.date;
        const dateError = errors[`t${i}`];
        const value = leg.date ? (tripType === 'roundTrip' && ret ? { start: leg.date, end: ret } : { start: leg.date }) : null;
        return (
          <div key={leg.id} role={multi ? 'group' : undefined} aria-label={multi ? formatMessage(m.flightN, { index: i + 1 }, locale) : undefined} className="tui-search-form__leg">
            {multi && (
              <div className="tui-search-form__leg-head" aria-hidden="true">
                <span className="tui-search-form__leg-title">{formatMessage(m.flightN, { index: i + 1 }, locale)}</span>
              </div>
            )}
            <div className="tui-search-form__places">
              <Autosuggest
                {...suggestFor(i, 'origin')}
                locale={locale}
                messages={fieldMessages(m.origin)}
                value={leg.origin}
                onChange={(p) => {
                  patch(i, { origin: p });
                  clear(`o${i}`, `d${i}`);
                }}
                errorMessage={errors[`o${i}`]}
              />
              <button
                type="button"
                className="tui-search-form__swap"
                aria-label={m.swap}
                onClick={() => {
                  patch(i, { origin: leg.destination, destination: leg.origin });
                  clear(`o${i}`, `d${i}`);
                }}
              >
                {swapIcon}
              </button>
              <Autosuggest
                {...suggestFor(i, 'destination')}
                locale={locale}
                messages={fieldMessages(m.destination)}
                value={leg.destination}
                onChange={(p) => {
                  patch(i, { destination: p });
                  clear(`o${i}`, `d${i}`);
                }}
                errorMessage={errors[`d${i}`]}
              />
            </div>
            <details className="tui-search-form__disclosure" {...toggle(`dates${i}`)}>
              <summary className="tui-search-form__summary">
                <span>{m.dates}</span>
                <span className="tui-search-form__chosen">{formatDates(leg.date, tripType === 'roundTrip' ? ret : null, locale)}</span>
              </summary>
              <div data-invalid={dateError ? 'true' : undefined}>
                <DateRangePicker
                  min={prev ?? min}
                  mode={tripType === 'roundTrip' ? 'range' : 'single'}
                  locale={locale}
                  messages={m}
                  value={value}
                  onChange={(r) => setDate(i, r)}
                  errorMessage={dateError}
                />
              </div>
            </details>
            {multi && i >= 2 && (
              <button
                type="button"
                className="tui-search-form__remove"
                aria-label={formatMessage(m.removeFlight, { index: i + 1 }, locale)}
                onClick={() => {
                  setLegs((ls) => ls.filter((_, j) => j !== i));
                  setErrors({});
                  addRef.current?.focus();
                }}
              >
                {removeIcon}
              </button>
            )}
          </div>
        );
      })}

      {multi && (
        <button
          type="button"
          ref={addRef}
          className="tui-search-form__add"
          aria-disabled={legs.length >= maxLegs ? 'true' : undefined}
          onClick={() => {
            if (legs.length >= maxLegs) return;
            setLegs((ls) => [...ls, newLeg({ origin: ls[ls.length - 1]?.destination ?? null })]);
          }}
        >
          {m.addFlight}
        </button>
      )}

      <details className="tui-search-form__disclosure" {...toggle('travelers')}>
        <summary className="tui-search-form__summary">{formatPlural(m.travelerCount, total, locale)}</summary>
        <PassengerStepper
          locale={locale}
          messages={m}
          value={travelers}
          maxTravelers={maxTravelers}
          onChange={(t) => {
            setTravelers(t);
            clear('ages');
          }}
          errorMessage={errors['ages']}
        />
      </details>

      <button type="submit" className="tui-search-form__submit">
        {m.search}
      </button>
    </form>
  );
}
