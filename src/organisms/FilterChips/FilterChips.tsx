'use client';

import { DEFAULT_LOCALE, formatMessage, formatMoney, formatPlural, mergeMessages } from '@travel-ui/core';
import type { FilterGroup, FilterKind, FilterOption, LocaleProps, PluralMessage } from '@travel-ui/core';
import { useRef, useState } from 'react';
import type { ComponentPropsWithoutRef } from 'react';

import './FilterChips.css';

export interface FilterChipsMessages {
  /** Legend of the stops group. */
  stopsGroup: string;
  /** Legend of the airlines group. */
  carrierGroup: string;
  /** Legend of the price group. */
  priceGroup: string;
  /** Legend of the amenities group. */
  amenityGroup: string;
  /** A stops chip. `{count}` is the number of stops; '=0' is the nonstop text. Same text as `StopsIndicator`. */
  stops: PluralMessage;
  /** A stops chip that means "this many or more". */
  stopsOrMore: PluralMessage;
  /** A price chip with a lower bound only. `{min}` is formatted money. */
  priceFrom: string;
  /** A price chip with an upper bound only. `{max}` is formatted money. */
  priceUpTo: string;
  /** A price chip with both bounds. `{min}`, `{max}`. */
  priceBetween: string;
  /** The button that clears every selection. */
  clear: string;
  /** Result count, in the status region and spoken after each chip's count. '=0' is the empty text. */
  results: PluralMessage;
}

export type FilterChipsProps = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'onChange' | 'defaultValue'> &
  LocaleProps<FilterChipsMessages> & {
    /** Filter groups with their options and counts. The consumer owns the facets. */
    groups: readonly FilterGroup[];
    /** Selected option ids (controlled). */
    value?: readonly string[] | undefined;
    /** Selected option ids (uncontrolled start). */
    defaultValue?: readonly string[] | undefined;
    /** Called with the new selection after each toggle or clear. */
    onChange?: ((ids: readonly string[]) => void) | undefined;
    /** The number of results after filtering. Set: a status region announces it. Unset: no region. */
    resultCount?: number | undefined;
  };

const defaultMessages: FilterChipsMessages = {
  stopsGroup: 'Stops',
  carrierGroup: 'Airlines',
  priceGroup: 'Price',
  amenityGroup: 'Amenities',
  stops: { '=0': 'Nonstop', one: '{count} stop', other: '{count} stops' },
  stopsOrMore: { one: '{count}+ stop', other: '{count}+ stops' },
  priceFrom: 'From {min}',
  priceUpTo: 'Up to {max}',
  priceBetween: '{min} – {max}',
  clear: 'Clear filters',
  results: { '=0': 'No results', one: '{count} result', other: '{count} results' },
};

const LEGEND = { stops: 'stopsGroup', carrier: 'carrierGroup', price: 'priceGroup', amenity: 'amenityGroup' } as const satisfies Record<FilterKind, keyof FilterChipsMessages>;

function label(option: FilterOption, m: FilterChipsMessages, locale: string): string {
  const v = option.value;
  switch (v.kind) {
    case 'stops':
      return formatPlural(v.orMore ? m.stopsOrMore : m.stops, v.stops, locale);
    case 'carrier':
      return v.carrier.name ?? v.carrier.iataCode;
    case 'price': {
      const min = v.min && (formatMoney(v.min, locale) ?? v.min.amount);
      const max = v.max && (formatMoney(v.max, locale) ?? v.max.amount);
      if (min && max) return formatMessage(m.priceBetween, { min, max }, locale);
      if (min) return formatMessage(m.priceFrom, { min }, locale);
      return formatMessage(m.priceUpTo, { max: max ?? '' }, locale);
    }
    case 'amenity':
      return v.label;
  }
}

/**
 * Result filters as toggle chips (stops, airlines, price buckets, amenities) with counts, a pressed state and an
 * announced result count. It never filters: the selection goes out through `onChange` and the consumer sends back
 * `groups` and `resultCount`. Native buttons in tab order; no roving focus.
 */
export function FilterChips({
  groups,
  value,
  defaultValue,
  onChange,
  resultCount,
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: FilterChipsProps) {
  const m = mergeMessages(defaultMessages, messages);
  const [inner, setInner] = useState<readonly string[]>(defaultValue ?? []);
  const root = useRef<HTMLDivElement>(null);
  const selected = value ?? inner;
  const commit = (ids: readonly string[]) => {
    if (value === undefined) setInner(ids);
    onChange?.(ids);
  };
  return (
    <div {...rest} ref={root} className={className ? `tui-filter-chips ${className}` : 'tui-filter-chips'}>
      {groups.map((group) => (
        <fieldset key={group.id} className="tui-filter-chips__group">
          <legend className="tui-filter-chips__legend">{m[LEGEND[group.kind]]}</legend>
          <div className="tui-filter-chips__chips">
            {group.options.map((option) => {
              const pressed = selected.includes(option.id);
              const count = option.count;
              // Nothing to show: not pressable, but still focusable and read, so it never vanishes under the traveler.
              const empty = count === 0 && !pressed;
              return (
                <button
                  key={option.id}
                  type="button"
                  className="tui-filter-chips__chip"
                  aria-pressed={pressed}
                  aria-disabled={empty ? 'true' : undefined}
                  onClick={() => {
                    if (empty) return;
                    commit(pressed ? selected.filter((id) => id !== option.id) : [...selected, option.id]);
                  }}
                >
                  {pressed ? (
                    <svg className="tui-filter-chips__check" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                      <path d="M3 8.5l3.2 3.2L13 4.8" />
                    </svg>
                  ) : null}
                  <span>{label(option, m, locale)}</span>
                  {count === undefined ? null : (
                    <>
                      {' '}
                      <span className="tui-filter-chips__count" aria-hidden="true">
                        {formatMessage('{count}', { count }, locale)}
                      </span>
                      <span className="tui-visually-hidden">{formatPlural(m.results, count, locale)}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
      {selected.length > 0 ? (
        <button
          type="button"
          className="tui-filter-chips__clear"
          onClick={() => {
            // Focus first: this button unmounts once the selection is empty.
            root.current?.querySelector<HTMLElement>('.tui-filter-chips__chip')?.focus();
            commit([]);
          }}
        >
          {m.clear}
        </button>
      ) : null}
      {resultCount === undefined ? null : (
        <p className="tui-filter-chips__status" role="status">
          {formatPlural(m.results, resultCount, locale)}
        </p>
      )}
    </div>
  );
}
